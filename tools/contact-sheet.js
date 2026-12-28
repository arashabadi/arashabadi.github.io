// Many moments of the homepage in one picture. Paste it into the console of the homepage, then for example:
//   sheet([["A", 20], ["A", 62], ["C", 20], ["F", 70]])     and   sheet() takes it away
globalThis.sheet = (moments = [], columns = 4) => {
  document.querySelector("#sheet")?.remove();
  if (!moments.length) return;
  const world = document.querySelector("#world"), all = document.createElement("canvas"), x = all.getContext("2d");
  const w = 1280 / columns, h = w * world.height / world.width, said = {};
  all.id = "sheet";
  all.width = 1280;
  all.height = Math.ceil(moments.length / columns) * (h + 4);
  all.style.cssText = "background:#555;height:auto;inset:0;position:fixed;width:100%;z-index:999";
  moments.forEach(([part, k], i) => {
    line.leap(line.at(part, k));
    for (let n = 0; n < 50; n++) line.frame(1 / 30);
    const a = i % columns * w, b = Math.floor(i / columns) * (h + 4);
    x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--ground");
    x.fillRect(a, b, w - 4, h);
    x.drawImage(world, a, b, w - 4, h);
    x.fillStyle = "#e08a00";
    x.font = "13px sans-serif";
    x.fillText(part + k, a + 5, b + 14);
    said[part + k] = line.M.said.replace(/<[^>]+>/g, "");
  });
  document.body.append(all);
  return said;
};
