// One card maker for Christmas and Yalda.
window.cardMaker = function (kind) {
  const el = window.el, yalda = kind === "yalda";
  const canvas = el("canvas", { className: "scene pixel", width: 1200, height: 900 });
  const pick = (label, list) => el("label", null, label, el("select", null, ...list.map(([value, textContent]) => el("option", { value, textContent }))));
  const scene = pick("Picture", yalda ? [["room-yalda.gif", "Yalda night"], ["room-sofreh.gif", "Fireplace"]] : [["room-pixel.gif", "Pixel room"], ["sb2.jpg", "SpongeBob"], ["sb4.jpg", "Bikini Bottom"]]);
  const paper = pick("Color", [["#7a1426", "Red"], ["#163f2c", "Green"], ["#1b2458", "Night blue"], ["#3a1640", "Plum"]]);
  const font = pick("Font", [["Lalezar", "لاله‌زار"], ["Gulzar", "نستعلیق"], ["Vazirmatn", "وزیرمتن"], ["Caveat", "Handwriting"]]);
  const to = el("input", { maxLength: 30, dir: "auto" }), from = el("input", { maxLength: 30, dir: "auto" });
  const msg = el("textarea", { rows: 3, maxLength: 120, dir: "auto", value: yalda ? "شب یلدایت مبارک" : "Merry Christmas" });
  const $ = (n) => n.querySelector("select").value;
  const images = {};
  const load = (src) => images[src] || (images[src] = Object.assign(new Image(), { src: `images/${src}`, onload: () => draw() }));
  function draw() {
    const c = canvas.getContext("2d"), img = load($(scene)), family = `'${$(font)}', Vazirmatn, Vz, sans-serif`;
    c.fillStyle = $(paper); c.fillRect(0, 0, 1200, 900);
    c.imageSmoothingEnabled = false;
    if (img.complete && img.naturalWidth) { const k = Math.max(1100 / img.width, 550 / img.height), w = 1100 / k, h = 550 / k; c.drawImage(img, (img.width - w) / 2, (img.height - h) / 2, w, h, 50, 50, 1100, 550); }
    // gold pixel frame with corner blocks
    c.strokeStyle = "#f2c85b"; c.lineWidth = 10; c.strokeRect(20, 20, 1160, 860); c.strokeRect(45, 45, 1110, 560);
    c.fillStyle = "#f2c85b"; for (const x of [8, 1156]) for (const y of [8, 856]) c.fillRect(x, y, 36, 36);
    for (let i = 0; i < 70; i++) { c.fillStyle = "rgba(255,240,200,.55)"; c.fillRect(30 + ((i * 197) % 1140), 615 + ((i * 83) % 250), 6, 6); }
    c.textAlign = "center"; c.fillStyle = "#fff4d6";
    const lines = [""];
    c.font = `64px ${family}`;
    for (const word of msg.value.split(/\s+/)) { const next = `${lines.at(-1)} ${word}`.trim(); if (c.measureText(next).width > 1040 && lines.at(-1)) lines.push(word); else lines[lines.length - 1] = next; }
    lines.slice(0, 2).forEach((line, i) => c.fillText(line, 600, 700 + i * 76 - (lines.length > 1 ? 20 : 0), 1080));
    c.font = `34px ${family}`; c.fillStyle = "#f2c85b";
    const fa = document.documentElement.lang === "fa";
    c.fillText([to.value && `${fa ? "برای" : "To"} ${to.value}`, from.value && `${fa ? "از طرف" : "From"} ${from.value}`].filter(Boolean).join("   •   "), 600, 848, 1080);
  }
  const save = el("button", { type: "button", textContent: "Download card", onclick: () => { const a = el("a", { href: canvas.toDataURL("image/png"), download: `${kind}-card.png` }); document.body.append(a); a.click(); a.remove(); } });
  const box = el("div", { className: "cardmaker" }, canvas, scene, paper, font, el("label", null, "To", to), el("label", null, "From", from), el("label", null, "Message", msg), save);
  box.oninput = box.onchange = () => { draw(); document.fonts?.load(`40px '${$(font)}'`).then(draw); };
  draw(); document.fonts?.ready.then(draw);
  return box;
};
