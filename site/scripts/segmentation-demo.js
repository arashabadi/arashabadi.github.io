(() => {
  const demo = document.querySelector("[data-segmentation-demo]");
  if (!demo) return;

  const blank = demo.querySelector("#seg-blank");
  const blankValue = demo.querySelector("#seg-blank-value");
  const rule = demo.querySelector("#seg-rule");
  const position = demo.querySelector("#seg-position");
  const positionValue = demo.querySelector("#seg-position-value");
  const canvas = demo.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const tissue = Array.from({ length: 100 }, (_, i) => 20 + i);
  const examplePixel = 38;

  function percentile(sorted, proportion) {
    const index = (sorted.length - 1) * proportion;
    const lower = Math.floor(index);
    return sorted[lower] + (sorted[Math.ceil(index)] - sorted[lower]) * (index - lower);
  }

  function scale(pixels) {
    const low = percentile(pixels, 0.01);
    const high = percentile(pixels, 0.99);
    const value = Math.max(0, Math.min(1, (examplePixel - low) / (high - low)));
    return { low, high, value };
  }

  function showScale(selector, stats) {
    demo.querySelector(selector).textContent = `P1 ${stats.low.toFixed(1)} · P99 ${
      stats.high.toFixed(1)
    } · pixel 38 → ${stats.value.toFixed(2)}`;
  }

  function updateScale() {
    const percent = Number(blank.value);
    const blankCount = Math.round(tissue.length * percent / (100 - percent));
    const inTissue = scale(tissue);
    const wholePatch = scale([...Array(blankCount).fill(0), ...tissue]);
    blankValue.value = `${percent}%`;
    showScale("[data-tissue-scale]", inTissue);
    showScale("[data-patch-scale]", wholePatch);
    demo.querySelector("[data-scale-result]").textContent = percent
      ? "The input intensity can change when blank pixels enter the percentile calculation."
      : "With zero blank pixels, both calculations use the same pixel values.";
  }

  function label(text, x, y) {
    ctx.fillStyle = "#f6f2ea";
    ctx.font = "14px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(text, x, y);
  }

  function shape(x, y, radius, color, start, end) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(start, 0, end - start, canvas.height);
    ctx.clip();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawMasks(offset, mode) {
    const seam = 280;
    const center = seam + offset;
    const radius = 18;
    const overlap = 35;
    const guard = 12;
    const keepInCrop = offset < -radius;
    const seamExcluded = Math.abs(offset) < guard;

    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#151517";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#22302f";
      ctx.fillRect(24, 37, seam - 24, 114);
      if (mode !== "roi") {
        ctx.fillStyle = "#2b2b2f";
        ctx.fillRect(seam, 37, 256, 114);
      }
      if (mode === "resolve" || mode === "core") {
        ctx.fillStyle = "#45434a";
        ctx.fillRect(seam - overlap, 37, overlap * 2, 114);
      }
      if (mode === "core") {
        ctx.fillStyle = "#66502f";
        ctx.fillRect(seam - guard, 37, guard * 2, 114);
      }
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#cbc6bd";
      ctx.moveTo(seam, 29);
      ctx.lineTo(seam, 157);
      ctx.stroke();
      ctx.setLineDash([]);
      label(mode === "roi" ? "Analyzed crop" : "Left core", 145, 61);
      label(mode === "roi" ? "Outside crop" : "Right core", 415, 61);
      if (mode === "resolve") {
        shape(center - 4, 103, radius, "#f6f2ea", 24, seam + overlap);
        shape(center + 4, 103, radius, "#ff7a47", seam - overlap, 536);
        shape(center, 103, radius + 4, "#5fa39d", 24, 536);
      } else {
        const accepted = mode === "roi" ? keepInCrop : !seamExcluded;
        shape(center, 103, radius, accepted ? "#5fa39d" : "#ff7a47", 24, 536);
      }
      label(mode === "roi" ? "Crop edge" : mode === "core" ? "Seam guard" : "Shared pixels", seam, 173);
    }

    if (mode === "roi") {
      if (keepInCrop) return "The entire example mask fits in the crop. The edge rule keeps it.";
      if (offset >= radius) return "The example cell lies outside the crop.";
      return "The example mask touches or crosses the crop edge. The edge rule excludes it.";
    }
    if (mode === "core") {
      const owner = offset < 0 ? "left" : "right";
      return seamExcluded
        ? `The ${owner} core owns this centroid. The example seam guard excludes it from analysis.`
        : `The ${owner} core owns this centroid. It passes the example seam rule.`;
    }
    if (Math.abs(offset) >= overlap + radius - 4) {
      return "Only one patch sees the example cell. There is no second prediction to reconcile.";
    }
    return "Both patches see the example cell. If their predictions match, reconciliation keeps one object.";
  }

  function updateMasks() {
    const offset = Number(position.value);
    positionValue.value = `${offset > 0 ? "+" : ""}${offset} px`;
    demo.querySelector("[data-mask-result]").textContent = drawMasks(offset, rule.value);
  }

  blank.addEventListener("input", updateScale);
  rule.addEventListener("change", updateMasks);
  position.addEventListener("input", updateMasks);
  updateScale();
  updateMasks();
})();
