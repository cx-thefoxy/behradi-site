// Yalda and Bahargan pages.
(function () {
  const el = window.el, main = document.querySelector("main"), page = document.body.dataset.page;
  const section = (title, ...kids) => el("section", { className: "list" }, el("h2", { textContent: title }), ...kids);
  const fa = (text, className) => el("p", { textContent: text, dir: "rtl", lang: "fa", className: className || "" });
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  // Like Christmas: a front page of cards, then one page per part (yalda-*.html, bahargan-*.html).
  const here = document.body.dataset.sub || "";
  const icon = (c) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${c}</svg>`)}`;
  const PARTS = {
    yalda: [["fal", "Fal", "فال حافظ بگیر", icon('<path d="M10 22q22-10 40 4q18-14 40-4v58q-22-8-40 4q-18-12-40-4z" fill="#fffaf0" stroke="#6b4a2b" stroke-width="4"/><path d="M50 26v58" stroke="#6b4a2b" stroke-width="3"/>')],
      ["card", "Card", "کارت تبریک بساز", icon('<path d="M14 20h72v60H14z" fill="#b3142a"/><path d="M22 28h56v44H22z" fill="#fffaf0"/><circle cx="50" cy="50" r="12" fill="#b3142a"/>')]],
    bahargan: [["tree", "Tree", "شکوفه بزن", icon('<path d="M45 55h10v40H45z" fill="#5a3a24"/><circle cx="50" cy="40" r="34" fill="#a9c98a"/><g fill="#ffc1d3"><circle cx="34" cy="34" r="7"/><circle cx="60" cy="26" r="7"/><circle cx="64" cy="52" r="7"/></g>')],
      ["wish", "Wish", "آرزوی بهاری بنویس", icon('<path d="M12 24h76v54H12z" fill="#fffaf0" stroke="#2f6b45" stroke-width="4"/><path d="M12 24l38 30 38-30" fill="none" stroke="#2f6b45" stroke-width="4"/>')]],
  }[page];
  if (!PARTS) return;
  // A living scene: it shifts a little with touch or tilt, with petals or embers in the air.
  const world = () => {
    const img = el("img", { src: page === "yalda" ? "images/room-yalda.jpg" : "images/garden-bahar.jpg", alt: "", draggable: false });
    const air = el("div", { className: `air ${page}` }, ...Array.from({ length: 28 }, () => el("i", { style: `left:${Math.random() * 100}%;animation-duration:${6 + Math.random() * 8}s;animation-delay:-${Math.random() * 14}s;scale:${0.4 + Math.random()}` })));
    const box = el("div", { className: "world" }, img, air);
    const look = (x, y) => { const k = 0.25; img.style.translate = `${-x * 22 * k}% ${-y * 5 * k}%`; };
    const clamp = (n) => Math.max(-1, Math.min(1, n));
    box.onpointermove = (e) => { const r = box.getBoundingClientRect(); look(clamp(((e.clientX - r.left) / r.width) * 2 - 1), clamp(((e.clientY - r.top) / r.height) * 2 - 1)); };
    addEventListener("deviceorientation", (e) => { if (e.gamma != null) look(clamp(e.gamma / 25), clamp((e.beta - 45) / 30)); });
    return box;
  };
  const name = page === "yalda" ? "Yalda" : "Bahargan";
  const link = (file) => `${file}.html${location.search}`;
  const header = (title, greeting) => {
    main.append(el("h1", { className: "title", textContent: title }));
    if (!here) main.append(fa(greeting), world(), el("div", { className: "xhub" }, ...PARTS.map(([id, label, text, src]) =>
      el("a", { href: link(`${page}-${id}`), className: "xcard" }, el("img", { src, alt: "" }), el("h2", { textContent: label }), el("span", { textContent: text })))));
    else main.append(el("nav", { className: "jump xsub", ariaLabel: `${name} pages` }, el("a", { href: link(page), textContent: "All" }),
      ...PARTS.map(([id, label]) => el("a", { href: link(`${page}-${id}`), textContent: label, ariaCurrent: id === here ? "page" : "false" }))));
  };
  const titleOf = () => here ? PARTS.find((p) => p[0] === here)[1] : name;
  const only = (id, node) => { if (here === id) main.append(node); };

  if (page === "yalda") {
    // Full ghazals and their meanings come from Ganjoor. Numbers already drawn are remembered, so none repeats on this device.
    const TOTAL = 495, KEY = "hafez-seen";
    let seen = [];
    try { seen = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
    const poem = fa("نیت کن، بعد دکمه را بزن.", "verse"), meaning = el("div", { className: "tafsir", dir: "rtl", lang: "fa" });
    const fal = el("button", { type: "button", textContent: "فال بگیر", onclick: async () => {
      const left = Array.from({ length: TOTAL }, (_, i) => i + 1).filter((n) => !seen.includes(n));
      if (!left.length) { poem.textContent = "همهٔ ۴۹۵ غزل را دیده‌ای."; meaning.replaceChildren(); return; }
      const n = pick(left);
      fal.disabled = true; poem.textContent = "در حال گرفتن فال…"; meaning.replaceChildren();
      try {
        const r = await fetch(`https://api.ganjoor.net/api/ganjoor/poem?url=/hafez/ghazal/sh${n}`);
        if (!r.ok) throw new Error(r.status);
        const d = await r.json(), verses = d.verses || [];
        const text = verses.map((v) => v.text).join("\n") || d.plainText;
        if (!text) throw new Error("empty");
        poem.textContent = `غزل ${n.toLocaleString("fa-IR")}\n\n${text}`;
        const notes = d.poemSummary ? [d.poemSummary] : verses.map((v) => v.coupletSummary).filter(Boolean);
        meaning.replaceChildren(el("h3", { textContent: "تفسیر" }), ...(notes.length ? notes : ["برای این غزل تفسیری ثبت نشده."]).map((t) => fa(t)),
          el("a", { href: `https://ganjoor.net/hafez/ghazal/sh${n}`, textContent: "منبع: گنجور" }));
        seen.push(n); try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch {}
        fal.textContent = "فال بعدی";
      } catch { poem.textContent = "فال دریافت نشد. اینترنت را بررسی کن و دوباره بزن."; }
      fal.disabled = false;
    } });

    // Greeting card drawn over the Yalda room.
    const canvas = el("canvas", { className: "scene", width: 1200, height: 900 });
    const to = el("input", { maxLength: 30, placeholder: "برای…", dir: "auto", ariaLabel: "برای" });
    const msg = el("textarea", { rows: 2, maxLength: 80, value: "شب یلدایت مبارک", dir: "auto", ariaLabel: "متن" });
    const bg = new Image();
    const draw = () => {
      const c = canvas.getContext("2d");
      c.drawImage(bg, 0, 0, 1200, 900);
      c.fillStyle = "rgba(20,5,10,.7)"; c.fillRect(0, 720, 1200, 180);
      c.fillStyle = "#ffe9b8"; c.textAlign = "center"; c.direction = "rtl";
      c.font = "bold 58px Vz, sans-serif"; c.fillText(msg.value, 600, 800, 1140);
      c.font = "36px Vz, sans-serif"; if (to.value) c.fillText(`برای ${to.value}`, 600, 865, 1140);
    };
    bg.onload = draw; bg.src = "images/room-yalda.jpg"; to.oninput = msg.oninput = draw;
    const save = el("button", { type: "button", textContent: "دانلود کارت", onclick: () => { const a = el("a", { href: canvas.toDataURL("image/jpeg", 0.92), download: "yalda-card.jpg" }); document.body.append(a); a.click(); a.remove(); } });

    header(titleOf(), "شب یلدا مبارک. بلندترین شب سال، کنار هم.");
    only("fal", section("Fal-e Hafez", world(), poem, meaning, fal));
    only("card", section("Yalda card", canvas, to, msg, save));
  }

  if (page === "bahargan") {
    const WISHES = ["دلت مثل باغ سبز باشد.", "امسال خبر خوب زیاد بشنوی.", "یک روز آرام با آهنگ دلخواهت.", "هرچه کاشتی گل بدهد."];
    const tree = el("div", { className: "blossoms" });
    const wish = fa("روی درخت بزن تا شکوفه بدهد.", "verse");
    const bloom = (x, y) => { tree.append(el("i", { style: `left:${x}%;top:${y}%` })); if (tree.children.length > 80) tree.firstChild.remove(); };
        const add = el("button", { type: "button", textContent: "شکوفه بزن", onclick: () => { bloom(12 + Math.random() * 76, 6 + Math.random() * 48); wish.textContent = pick(WISHES); } });
    tree.onclick = (e) => { const r = tree.getBoundingClientRect(); bloom(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100); wish.textContent = pick(WISHES); };
    let saved = "";
    try { saved = localStorage.getItem("spring-wish") || ""; } catch {}
    const note = fa(saved || "آرزویت اینجا می‌ماند.", "verse");
    const input = el("textarea", { rows: 3, maxLength: 300, dir: "auto", value: saved, ariaLabel: "آرزو" });
    const keep = el("button", { type: "button", textContent: "نگه دار", onclick: () => {
      const text = input.value.trim(); if (!text) return;
      note.textContent = text; try { localStorage.setItem("spring-wish", text); } catch {}
    } });
    header(titleOf(), "جشن بهارگان مبارک.");
    only("tree", section("Blossom tree", tree, wish, add));
    only("wish", section("Spring wish", note, input, keep));
  }
})();
