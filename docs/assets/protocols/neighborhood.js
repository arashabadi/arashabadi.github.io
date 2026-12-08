(() => {
  const demo = document.querySelector("[data-neighborhood]");
  if (!demo) return;

  const radius = demo.querySelector("#demo-radius");
  const label = demo.querySelector("#demo-radius-value");
  const summary = demo.querySelector("#demo-count");
  const distances = [8, 11, 17, 22, 25, 29, 36];

  function update() {
    const limit = Number(radius.value);
    const hits = distances.filter(distance => distance <= limit).length;
    label.value = `${limit} µm`;
    summary.textContent = `${hits} of ${distances.length} neighbors are within ${limit} µm.`;
  }

  radius.addEventListener("input", update);
  update();
})();
