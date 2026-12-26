// Render in the browser. Nothing in the report leaves the device.
export async function poster(r) {
  const canvas = document.createElement("canvas"),
    c = canvas.getContext("2d");
  canvas.width = 1080;
  canvas.height = 1520;
  const gold = "#f1cb88";
  await document.fonts.ready;
  const gradient = c.createLinearGradient(0, 0, 1080, 1520);
  gradient.addColorStop(0, "#101933");
  gradient.addColorStop(0.45, "#1b2f49");
  gradient.addColorStop(1, "#07101d");
  c.fillStyle = gradient;
  c.fillRect(0, 0, 1080, 1520);
  const halo = c.createRadialGradient(540, 328, 10, 540, 328, 450);
  halo.addColorStop(0, "#ffae5a36");
  halo.addColorStop(1, "#ffae5a00");
  c.fillStyle = halo;
  c.fillRect(0, 0, 1080, 900);
  for (let i = 1; i < 1300; i++) {
    c.fillStyle = i % 4 ? "#bbdeff61" : gold;
    c.fillRect((i * i * 17) % 1080, (i * 307) % 1520, (i % 3) + 1, (i % 3) + 1);
  }
  for (let k = 0; k < 4; k++) {
    c.fillStyle = ["#213758", "#192a44", "#111c31", "#081123"][k];
    c.beginPath();
    c.moveTo(0, 1520);
    for (let x = 0; x < 1080; x += 2) {
      const h =
        530 +
        k * 40 +
        100 * Math.sin(x / 290 + k * 7) +
        27 * Math.cos(x / 45 + k * 13) +
        8 * Math.sin(x / 7 + k) +
        7 * Math.cos(x * 3);
      c.lineTo(x, h);
    }
    c.lineTo(1080, 1520);
    c.fill();
  }
  c.fillStyle = "#081323f7";
  c.fillRect(70, 562, 940, 836);
  c.strokeStyle = "#bd9657";
  c.lineWidth = 2;
  c.strokeRect(35, 35, 1010, 1450);
  c.strokeRect(45, 45, 990, 1430);
  c.textAlign = "center";
  function line(text, y, size, col = gold, font = "XSerif, serif") {
    c.font = size + "px " + font;
    c.fillStyle = col;
    c.fillText(text, 540, y, 860);
  }
  line("玄枢", 155, 78, gold, "Brush,serif");
  line("A S T R O V E R S E", 202, 26);
  c.save();
  c.translate(540, 369);
  for (let i = 0; i < 72; i++) {
    c.rotate(Math.PI / 36);
    c.fillStyle = gold;
    c.fillRect(-1, -126, 2, i % 3 ? 9 : 17);
    if (i % 9 === 0) c.strokeRect(-62, -62, 124, 124);
  }
  for (let r of [39, 100, 135]) {
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.stroke();
  }
  c.restore();
  line(r.title, 666, 47, "#ffe9bb");
  line(
    new Date(r.id).toLocaleDateString("zh-CN"),
    726,
    25,
    "#97aac4",
    "sans-serif",
  );
  const lines = [];
  c.font = "30px sans-serif";
  for (const paragraph of r.text.split("\n")) {
    let s = "";
    for (const ch of paragraph) {
      if (c.measureText(s + ch).width > 825) {
        lines.push(s);
        s = "";
      }
      s += ch;
    }
    if (s) lines.push(s);
  }
  lines
    .slice(0, 10)
    .forEach((s, i) => line(s, 818 + i * 52, 30, "#e2e7f1", "sans-serif"));
  line(
    lines.length > 10
      ? "解读节选　·　仅供文化娱乐"
      : "玄枢星笺　·　仅供文化娱乐",
    1355,
    26,
  );
  const a = document.createElement("a");
  a.download = "玄枢星笺-" + r.id + ".png";
  a.href = canvas.toDataURL("image/png");
  a.click();
}
