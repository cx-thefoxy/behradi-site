// Realistic little objects and the room, painted with light and shadow on canvas.
(function () {
  const TAU = Math.PI * 2;
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lin = (g, x0, y0, x1, y1, ...stops) => { const s = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => s.addColorStop(i / (stops.length - 1), c)); return s; };
  const rad = (g, x, y, r0, r1, ...stops) => { const s = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach((c, i) => s.addColorStop(i / (stops.length - 1), c)); return s; };
  const shape = (g, d, fill) => { g.fillStyle = fill; g.fill(new Path2D(d)); };
  const oval = (g, x, y, rx, ry, fill, a = 0) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
  function strokes(g, x, y, rx, ry, n, len, colors, w) {
    g.lineCap = "round"; g.lineWidth = w;
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, r = Math.sqrt(rnd()), px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r, d = a + (rnd() - 0.5);
      g.strokeStyle = colors[(rnd() * colors.length) | 0];
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(d) * len, py + Math.sin(d) * len); g.stroke();
    }
  }
  const fur = (g, x, y, rx, ry) => { oval(g, x, y, rx, ry, lin(g, x, y - ry, x, y + ry, "#fff", "#d9d5cf")); strokes(g, x, y, rx, ry, (rx * ry) / 5, 7, ["#fff", "#f4f1ec", "#d6d1ca"], 1.6); };
  const red = (g, x0, x1) => lin(g, x0, 0, x1, 0, "#7d070d", "#e3232c", "#b30f17", "#640409");
  const shadow = (g, x, y, rx) => oval(g, x, y, rx, rx * 0.16, "rgba(0,0,0,.28)");

  const paint = {
    hat(g) {
      shape(g, "M42 164C46 92 82 38 134 32C184 28 212 74 214 150L190 160C184 112 168 86 148 82C170 108 180 138 182 170Z", red(g, 40, 215));
      shape(g, "M148 82C168 86 184 112 190 160L204 154C198 104 180 80 148 82Z", "rgba(0,0,0,.3)");
      shape(g, "M62 150C70 104 90 70 122 52C98 84 88 116 86 150Z", "rgba(255,255,255,.14)");
      for (let x = 46; x <= 186; x += 20) fur(g, x, 170 - Math.sin(((x - 40) / 150) * Math.PI) * 10, 21, 22);
      fur(g, 204, 162, 24, 24);
    },
    sock(g, variant) {
      g.strokeStyle = "#c9a44a"; g.lineWidth = 5; g.beginPath(); g.arc(136, 24, 14, 0, TAU); g.stroke();
      const leg = new Path2D("M70 60H160V146C160 160 170 166 182 176C214 200 194 238 158 232C134 228 106 208 82 188C68 176 70 164 70 146Z");
      g.fillStyle = red(g, 60, 205); g.fill(leg);
      g.save(); g.clip(leg);
      for (let y = 66; y < 240; y += 6) { g.fillStyle = "rgba(0,0,0,.09)"; g.fillRect(40, y, 190, 2); }
      g.fillStyle = "#f1ede6";
      if (variant === 1) { g.fillRect(40, 96, 190, 14); g.fillRect(40, 124, 190, 8); }
      if (variant === 2) for (let i = 0; i < 22; i++) oval(g, 75 + rnd() * 100, 70 + rnd() * 140, 5, 5, "#f1ede6");
      if (!variant) { g.strokeStyle = "#f1ede6"; g.lineWidth = 6; for (let a = 0; a < 3; a++) { g.beginPath(); g.moveTo(115 - 26 * Math.cos((a * Math.PI) / 3), 122 - 26 * Math.sin((a * Math.PI) / 3)); g.lineTo(115 + 26 * Math.cos((a * Math.PI) / 3), 122 + 26 * Math.sin((a * Math.PI) / 3)); g.stroke(); } }
      oval(g, 186, 222, 34, 30, "rgba(0,0,0,.36)"); oval(g, 70, 170, 26, 30, "rgba(0,0,0,.36)");
      g.restore();
      for (let x = 78; x <= 156; x += 19.5) fur(g, x, 56, 17, 24);
    },
    gift(g) {
      shadow(g, 122, 214, 96);
      g.fillStyle = lin(g, 40, 0, 170, 0, "#c4141c", "#8d0a11"); g.fillRect(40, 100, 130, 112);
      g.fillStyle = "#5e050a"; shape(g, "M170 100L204 80V188L170 212Z", "#5e050a");
      shape(g, "M32 84L68 62H214L180 84Z", "#e0343c");
      g.fillStyle = "#b50f18"; g.fillRect(32, 84, 148, 24); shape(g, "M180 84L214 62V86L180 108Z", "#6d060c");
      g.fillStyle = lin(g, 90, 0, 118, 0, "#a77d22", "#f8df8a", "#a77d22"); g.fillRect(92, 84, 26, 128);
      shape(g, "M92 84L128 62H154L118 84Z", "#f0d272");
      for (const d of [-1, 1]) { oval(g, 122 + d * 30, 52, 32, 17, lin(g, 0, 34, 0, 70, "#f8df8a", "#a77d22"), d * -0.4); oval(g, 122 + d * 32, 53, 16, 7, "#7c5a12", d * -0.4); }
      oval(g, 122, 66, 13, 12, "#e2bd55");
    },
    candy(g) {
      const p = new Path2D("M92 216V88C92 26 180 26 180 92");
      g.lineCap = "round"; g.strokeStyle = "#f4f1ec"; g.lineWidth = 34; g.stroke(p);
      g.lineCap = "butt"; g.setLineDash([18, 20]); g.strokeStyle = "#c4141c"; g.lineWidth = 34; g.stroke(p); g.setLineDash([]);
      g.strokeStyle = "rgba(255,255,255,.65)"; g.lineWidth = 6; g.stroke(new Path2D("M84 212V88C84 40 140 24 166 48"));
      g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 7; g.stroke(new Path2D("M105 214V90C105 46 164 46 166 90"));
    },
    book(g) {
      shadow(g, 122, 212, 90);
      g.fillStyle = "#e9e1cc"; g.fillRect(64, 44, 128, 168);
      for (let y = 196; y < 212; y += 4) { g.fillStyle = "#b9ae94"; g.fillRect(64, y, 128, 1); }
      g.fillStyle = lin(g, 50, 0, 180, 0, "#161b2b", "#35406a", "#222944"); g.fillRect(50, 34, 130, 162);
      g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(64, 34, 3, 162);
      g.strokeStyle = "#d8b65a"; g.lineWidth = 3; g.strokeRect(80, 56, 82, 54);
      g.fillStyle = "#b50f18"; shape(g, "M142 196V232L153 222L164 232V196Z", "#b50f18");
    },
    heart(g) {
      const d = "M120 212C20 140 30 48 84 46C110 46 120 74 120 74C120 74 130 46 156 46C210 48 220 140 120 212Z";
      shape(g, d, rad(g, 92, 84, 4, 150, "#ff8a8f", "#d3141f", "#6d040b"));
      oval(g, 80, 80, 20, 11, "rgba(255,255,255,.6)", -0.6);
    },
    cocoa(g) {
      shadow(g, 112, 212, 86);
      g.strokeStyle = "#a90e16"; g.lineWidth = 18; g.beginPath(); g.arc(170, 150, 30, -1.4, 1.5); g.stroke();
      shape(g, "M50 100H174V178C174 224 50 224 50 178Z", red(g, 50, 176));
      oval(g, 112, 100, 62, 17, "#e9e4dc"); oval(g, 112, 102, 54, 12, "#5b3420");
      for (const [x, y] of [[92, 98], [118, 104], [134, 96]]) { g.fillStyle = "#fffaf0"; g.beginPath(); g.roundRect(x - 11, y - 9, 22, 16, 6); g.fill(); }
      g.strokeStyle = "rgba(150,150,150,.45)"; g.lineWidth = 6; g.lineCap = "round";
      for (const x of [86, 118, 146]) g.stroke(new Path2D(`M${x} 80C${x - 20} 60 ${x + 20} 45 ${x} 18`));
    },
    cat(g) {
      shadow(g, 124, 222, 80);
      g.strokeStyle = "#17161a"; g.lineWidth = 22; g.lineCap = "round"; g.stroke(new Path2D("M160 206C222 214 224 160 194 146"));
      const coat = rad(g, 100, 100, 10, 160, "#47444d", "#19181c", "#0b0a0d");
      shape(g, "M76 218C60 160 76 124 100 108H144C172 132 186 178 170 218Z", coat);
      shape(g, "M70 76L68 20L102 46Q120 40 140 46L174 20L170 76C180 104 154 130 120 130C86 130 62 104 70 76Z", coat);
      strokes(g, 120, 172, 42, 44, 260, 8, ["#2c2a31", "#141318", "#3b3842"], 1.4);
      shape(g, "M76 58L76 32L94 47Z", "#8b5f66"); shape(g, "M164 58L164 32L146 47Z", "#8b5f66");
      for (const x of [98, 142]) { oval(g, x, 80, 13, 11, rad(g, x, 80, 1, 13, "#e8f77a", "#5f9e2c")); oval(g, x, 80, 3, 10, "#050505"); oval(g, x + 4, 76, 3, 3, "#fff"); }
      shape(g, "M114 97H126L120 104Z", "#b9777e");
      g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 1.2;
      for (const d of [-1, 1]) for (const dy of [-6, 2, 10]) { g.beginPath(); g.moveTo(120 + d * 14, 106); g.lineTo(120 + d * 66, 102 + dy); g.stroke(); }
      g.fillStyle = "#b50f18"; g.fillRect(92, 124, 56, 11); oval(g, 120, 140, 9, 9, rad(g, 117, 137, 1, 10, "#fff3b0", "#a47a14"));
      for (const x of [98, 142]) oval(g, x, 216, 18, 10, "#201f24");
    },
    candle(g) {
      oval(g, 120, 60, 58, 58, rad(g, 120, 60, 2, 58, "rgba(255,210,110,.8)", "rgba(255,180,60,0)"));
      oval(g, 120, 212, 62, 16, lin(g, 58, 0, 182, 0, "#8a6a1c", "#f3d98a", "#7a5c14"));
      g.fillStyle = lin(g, 90, 0, 150, 0, "#cfc5ae", "#fffaf0", "#b9ad94"); g.fillRect(90, 98, 60, 112);
      oval(g, 120, 98, 30, 9, "#f6eeda");
      shape(g, "M104 98V128C104 136 112 136 112 128V104Z", "#fffaf0");
      g.strokeStyle = "#222"; g.lineWidth = 3; g.beginPath(); g.moveTo(120, 98); g.lineTo(120, 82); g.stroke();
      shape(g, "M120 34C138 58 138 86 120 86C102 86 102 58 120 34Z", rad(g, 120, 72, 2, 40, "#fff", "#ffd35a", "#e8641c"));
    },
    wreath(g) {
      for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; strokes(g, 120 + Math.cos(a) * 74, 120 + Math.sin(a) * 74, 24, 24, 80, 14, ["#0f3d26", "#1c5c39", "#2b7a4b", "#14482d"], 2); }
      for (const a of [0.3, 1.2, 2.6, 3.5, 4.3, 5.4]) for (const [dx, dy] of [[0, 0], [12, 4], [4, 12]]) oval(g, 120 + Math.cos(a) * 76 + dx, 120 + Math.sin(a) * 76 + dy, 7.5, 7.5, rad(g, 117 + Math.cos(a) * 76 + dx, 117 + Math.sin(a) * 76 + dy, 1, 9, "#ff9a9a", "#c4141c", "#5e050a"));
      for (const d of [-1, 1]) { shape(g, `M120 190L${120 + d * 52} 168V210Z`, red(g, 60, 180)); shape(g, `M118 192L${120 + d * 22} 236L${120 + d * 36} 230Z`, "#8d0a11"); }
      oval(g, 120, 191, 13, 13, "#d3141f");
    },
    anar(g) { oval(g, 120, 140, 76, 72, "#c3122c"); shape(g, "M92 74L84 30L106 54L120 24L134 54L156 30L148 74Z", "#8c0c1e"); oval(g, 92, 114, 16, 20, "#f0606e"); },
    melon(g) { shape(g, "M20 110H220C214 230 26 230 20 110Z", "#1d6e28"); oval(g, 120, 110, 100, 34, "#dfeeb4"); oval(g, 120, 108, 88, 27, "#e32234"); for (const x of [70, 100, 132, 165]) oval(g, x, 108 + (x % 3) * 5, 7, 9, "#220606"); },
    samovar(g) { oval(g, 120, 150, 62, 62, "#d6a430"); shape(g, "M90 205H150L170 232H70Z", "#aa781e"); shape(g, "M96 70H144V95H96Z", "#aa781e"); oval(g, 120, 52, 42, 26, "#2a6e96"); shape(g, "M46 140H62V162H46ZM178 140H194V162H178Z", "#aa781e"); shape(g, "M108 110H122V190H108Z", "#ffe082"); },
    ajil(g) { shape(g, "M30 120H210C204 220 36 220 30 120Z", "#286eaa"); for (let i = 0; i < 26; i++) oval(g, 50 + rnd() * 140, 92 + rnd() * 34, 16, 13, ["#d8a05a", "#825028", "#96b450", "#f0dcaa"][i % 4]); },
    book(g) { shape(g, "M16 80L120 66L224 80V180L120 196L16 180Z", "#28785a"); shape(g, "M30 82L118 72V180L30 168Z", "#faeece"); shape(g, "M122 72L210 82V168L122 180Z", "#ecdcb8"); for (let y = 100; y < 160; y += 20) shape(g, `M44 ${y}H104V${y + 6}H44ZM136 ${y}H196V${y + 6}H136Z`, "#785a3c"); },
    tree(g) { shape(g, "M105 195H135V232H105Z", "#6b3f1f"); for (const [y, w] of [[205, 96], [160, 78], [115, 60]]) shape(g, `M120 ${y - 85}L${120 + w} ${y}H${120 - w}Z`, "#1f7a34"); shape(g, "M120 6L130 30L156 32L136 48L142 74L120 60L98 74L104 48L84 32L110 30Z", "#f2c531"); [[92, 180, "#e32234"], [150, 186, "#2a8ad6"], [118, 150, "#f2c531"], [145, 130, "#e32234"], [102, 118, "#2a8ad6"], [122, 88, "#e32234"], [70, 196, "#f2c531"], [174, 196, "#e32234"]].forEach(([x, y, c]) => oval(g, x, y, 11, 11, c)); },
  };

  // Turn a painted object into pixel art: shrink, hard edges, fewer colours, dark outline.
  function pixelate(src) {
    const n = 48, s = document.createElement("canvas"); s.width = s.height = n;
    const g = s.getContext("2d"); g.drawImage(src, 0, 0, n, n);
    const im = g.getImageData(0, 0, n, n), d = im.data, solid = [];
    for (let i = 0; i < d.length; i += 4) { solid.push(d[i + 3] > 120); d[i + 3] = solid[i / 4] ? 255 : 0; for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, Math.round(d[i + k] / 40) * 40); }
    solid.forEach((on, p) => { if (!on && [p - 1, p + 1, p - n, p + n].some((q) => solid[q])) d.set([28, 12, 24, 255], p * 4); });
    g.putImageData(im, 0, 0);
    const big = document.createElement("canvas"); big.width = big.height = 240;
    const b = big.getContext("2d"); b.imageSmoothingEnabled = false; b.drawImage(s, 0, 0, 240, 240);
    return big;
  }
  const cache = {};
  window.sprite = function (name, variant = 0) {
    // Hand-shaded pixel art for the objects people place and collect.
    if (["anar", "melon", "samovar", "ajil", "book", "candle", "gift", "wreath", "sock", "cocoa", "cat", "candy", "tree"].includes(name)) return `images/px/${name}.png`;
    const key = name + variant;
    if (!cache[key]) {
      const c = document.createElement("canvas"); c.width = c.height = 240; seed = 11 + variant;
      (paint[name] || paint.gift)(c.getContext("2d"), variant);
      cache[key] = pixelate(c).toDataURL();
    }
    return cache[key];
  };
})();
