// Extra Christmas sections: advent calendar, card maker, quiz, catching game, room themes.
(function () {
  const S = window.SITE, el = window.el;
  const main = document.querySelector("main");
  if (document.body.dataset.page !== "christmas" || !main.querySelector(".bigtree")) return;
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const section = (id, title, ...kids) => el("section", { className: "list", id }, el("h2", { textContent: title }), ...kids);
  const asked = new URLSearchParams(location.search).get("date");
  const now = asked && !isNaN(Date.parse(asked)) ? new Date(asked + "T12:00") : new Date();
  const before = main.querySelector("#eggs");
  const add = (node) => main.insertBefore(node, before);

  /* advent calendar */
  const today = now.getMonth() === 11 ? now.getDate() : 0;
  const note = el("p", { className: "advent-note", role: "status", textContent: "One door per day. Today's door has a red edge." });
  const opened = new Set(get("advent", []));
  const doors = el("div", { className: "advent" }, ...(S.advent || []).slice(0, 25).map((text, i) => {
    const day = i + 1;
    const b = el("button", { type: "button", textContent: day, disabled: day > today, className: `${day === today ? "today" : ""} ${opened.has(day) ? "open" : ""}` });
    b.onclick = () => { opened.add(day); set("advent", [...opened]); b.classList.add("open"); note.textContent = `December ${day}: ${text}`; };
    return b;
  }));
  add(section("advent", "Advent calendar", note, doors));

  /* card maker */
  const canvas = el("canvas", { width: 1080, height: 1350, className: "cardview" });
  const to = el("input", { maxLength: 24, dir: "auto", placeholder: "To / برای" });
  const text = el("textarea", { maxLength: 120, rows: 3, dir: "auto", placeholder: "Message / متن" });
  const font = el("select", null, ...[["Caveat", "Handwriting"], ["Pacifico", "Script"], ["Lalezar", "لاله‌زار"], ["Vazirmatn", "وزیرمتن"], ["Gulzar", "نستعلیق"]].map(([value, label]) => el("option", { value, textContent: label })));
  const look = el("select", null, ...["Red", "White", "Black"].map((v) => el("option", { value: v, textContent: v })));
  const tree = el("canvas");
  window.drawTree(tree);
  tree.addEventListener("drawn", () => paint());
  async function paint() {
    const [bg, ink] = { Red: ["#a80f18", "#fff"], White: ["#fff", "#111"], Black: ["#101014", "#fff"] }[look.value];
    const value = text.value || "Merry Christmas";
    try { await document.fonts.load(`60px "${font.value}"`, value + to.value); } catch {}
    const g = canvas.getContext("2d");
    g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
    g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(40, 40, 1000, 1270);
    g.drawImage(tree, 240, 80, 600, 750);
    g.fillStyle = ink; g.textAlign = "center"; g.direction = /[\u0600-\u06FF]/.test(value) ? "rtl" : "ltr";
    g.font = `66px "${font.value}", serif`;
    const lines = [""];
    for (const word of value.split(/\s+/)) {
      const tryLine = `${lines.at(-1)} ${word}`.trim();
      if (g.measureText(tryLine).width > 880 && lines.at(-1)) lines.push(word); else lines[lines.length - 1] = tryLine;
    }
    lines.slice(0, 4).forEach((l, i) => g.fillText(l, 540, 935 + i * 92, 900));
    g.font = `44px "${font.value}", serif`;
    if (to.value) g.fillText(to.value, 540, 875, 800);
  }
  [to, text, font, look].forEach((n) => (n.oninput = paint));
  const save = el("button", { type: "button", textContent: "Save card", onclick: async () => {
    await paint();
    canvas.toBlob((blob) => el("a", { href: URL.createObjectURL(blob), download: "christmas-card.png" }).click());
  } });
  add(section("card", "Make a card", el("div", { className: "wishform" }, el("label", null, "To", to), el("label", null, "Message", text), el("label", null, "Font", font), el("label", null, "Color", look), canvas, el("div", { className: "row" }, save))));
  paint();

  /* quiz, built from the real favorite lists */
  const lists = S.lists.filter((l) => l.items.length);
  const all = [...new Set(lists.flatMap((l) => l.items.map((i) => i.name)))];
  const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const box = el("div", { className: "quiz" });
  function play() {
    const questions = shuffle(lists).map((l) => {
      const answer = shuffle(l.items)[0].name;
      const wrong = shuffle(all.filter((n) => !l.items.some((i) => i.name === n))).slice(0, 2);
      return { title: l.title, answer, options: shuffle([answer, ...wrong]) };
    }).filter((q) => q.options.length === 3).slice(0, 5);
    let at = 0, score = 0;
    const ask = () => {
      const q = questions[at];
      if (!q) return box.replaceChildren(el("p", { textContent: `${score} of ${questions.length}. ${score === questions.length ? "You know me well." : "Read my favorites and try again."}` }), el("button", { textContent: "Play again", onclick: play }));
      let done = false;
      box.replaceChildren(el("p", { textContent: `Which one is in my ${q.title} list?` }), el("div", { className: "row" }, ...q.options.map((o) => {
        const b = el("button", { type: "button", textContent: o });
        b.onclick = () => {
          if (done) return; done = true;
          if (o === q.answer) score++;
          b.className = o === q.answer ? "right" : "wrong";
          [...b.parentNode.children].find((x) => x.textContent === q.answer).className = "right";
          setTimeout(() => { at++; ask(); }, 900);
        };
        return b;
      })));
    };
    ask();
  }
  play();
  add(section("quiz", "How well do you know me?", box));

  /* catching game */
  const field = el("canvas", { width: 600, height: 440, className: "game" });
  const g = field.getContext("2d");
  const result = el("p", { textContent: `Slide to move the stocking. Catch gifts, avoid coal. Best: ${get("best", 0)}` });
  let frame = 0, x = 300, drops = [], points = 0, end = 0, last = 0, next = 0;
  const move = (e) => { const r = field.getBoundingClientRect(); x = Math.max(40, Math.min(560, ((e.clientX - r.left) / r.width) * 600)); };
  field.onpointermove = field.onpointerdown = move;
  const pic = (src) => { const i = new Image(); i.onload = () => scene(); i.src = src; return i; };
  let giftImg, sockImg;
  function scene() {
    if (!giftImg || !sockImg) return;
    const sky = g.createLinearGradient(0, 0, 0, 440);
    sky.addColorStop(0, "#0a1633"); sky.addColorStop(1, "#35507e");
    g.fillStyle = sky; g.fillRect(0, 0, 600, 440);
    g.fillStyle = "#eef4fa"; g.beginPath(); g.ellipse(300, 470, 460, 60, 0, 0, 7); g.fill();
    for (const d of drops) {
      if (d.coal) {
        const c = g.createRadialGradient(d.x - 6, d.y - 7, 2, d.x, d.y, 20);
        c.addColorStop(0, "#777"); c.addColorStop(1, "#050505");
        g.fillStyle = c; g.beginPath(); [[-18, 2], [-9, -16], [10, -15], [19, 0], [8, 17], [-10, 15]].forEach(([a, b]) => g.lineTo(d.x + a, d.y + b)); g.fill();
      } else g.drawImage(giftImg, d.x - 26, d.y - 26, 52, 52);
    }
    g.drawImage(sockImg, x - 58, 328, 110, 110);
  }
  giftImg = pic(window.sprite("gift")); sockImg = pic(window.sprite("sock", 1));
  const start = el("button", { textContent: "Start" });
  function tick(t) {
    const dt = Math.min(40, t - (last || t)); last = t; end -= dt; next -= dt;
    if (next <= 0) { drops.push({ x: 30 + Math.random() * 540, y: -20, coal: Math.random() < 0.25 }); next = 520; }
    drops = drops.filter((d) => {
      d.y += dt * 0.22;
      if (d.y > 340 && d.y < 385 && Math.abs(d.x - x) < 46) { points = Math.max(0, points + (d.coal ? -2 : 1)); return false; }
      return d.y < 470;
    });
    scene();
    result.textContent = `Score ${points}. ${Math.ceil(Math.max(0, end) / 1000)} seconds left.`;
    if (end > 0) frame = requestAnimationFrame(tick);
    else { const best = Math.max(points, get("best", 0)); set("best", best); result.textContent = `Time. You scored ${points}. Best: ${best}`; start.disabled = false; }
  }
  start.onclick = () => { cancelAnimationFrame(frame); drops = []; points = 0; end = 30000; last = 0; next = 0; start.disabled = true; frame = requestAnimationFrame(tick); };
  scene();
  add(section("game", "Catch the gifts", result, field, el("div", { className: "row" }, start)));

  main.querySelector("h1").after(el("nav", { className: "jump", ariaLabel: "On this page" },
    ...[["tree", "Tree"], ["wish", "Letter"], ["presents", "Presents"], ["advent", "Calendar"], ["room", "Room"], ["card", "Card"], ["quiz", "Quiz"], ["game", "Game"], ["eggs", "Eggs"]]
      .map(([id, t]) => el("a", { href: `#${id}`, textContent: t }))));
})();
