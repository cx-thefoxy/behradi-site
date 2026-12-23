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
    yalda: [["fal", "Fal", "فال حافظ بگیر", "images/px/book.png"], ["sofreh", "Sofreh", "سفرهٔ یلدا بچین", "images/px/melon.png"],
      ["game", "Game", "انار بگیر", "images/px/anar.png"], ["card", "Card", "کارت تبریک بساز", "images/px/gift.png"]],
    bahargan: [["tree", "Tree", "شکوفه بزن", icon('<path d="M45 55h10v40H45z" fill="#5a3a24"/><circle cx="50" cy="40" r="34" fill="#a9c98a"/><g fill="#ffc1d3"><circle cx="34" cy="34" r="7"/><circle cx="60" cy="26" r="7"/><circle cx="64" cy="52" r="7"/></g>')],
      ["wish", "Wish", "آرزوی بهاری بنویس", icon('<path d="M12 24h76v54H12z" fill="#fffaf0" stroke="#2f6b45" stroke-width="4"/><path d="M12 24l38 30 38-30" fill="none" stroke="#2f6b45" stroke-width="4"/>')]],
  }[page];
  if (page === "christmas" && /christmas(\.html)?$/.test(location.pathname)) main.querySelector("h1")?.after(el("img", { className: "scene pixel", src: "images/room-pixel.gif", alt: "" }));
  if (page === "christmas" && !here) main.querySelector(".xhub")?.append(el("a", { href: `spongebob.html${location.search}`, className: "xcard" }, el("img", { src: "images/sb2.jpg", alt: "" }), el("h2", { textContent: "SpongeBob" }), el("span", { textContent: "کریسمس در بیکینی باتم" })));
  if (page === "spongebob") main.append(el("h1", { className: "title", textContent: "SpongeBob" }), el("nav", { className: "jump xsub" }, el("a", { href: `christmas.html${location.search}`, textContent: "All" })),
    el("div", { className: "gallery" }, ...[1, 5, 2, 3, 4, 6].map((i) => el("img", { src: `images/sb${i}.jpg`, alt: "SpongeBob Christmas", loading: "lazy" }))));
  if (page === "christmas" && /xmas-card/.test(location.pathname)) { main.querySelectorAll("section").forEach((n) => n.remove()); main.append(el("section", { className: "list" }, el("h2", { textContent: "Make a card" }), window.cardMaker("christmas"))); }
  if (!PARTS) return;
  // A living scene: it shifts a little with touch or tilt, with petals or embers in the air.
  const world = () => {
    const img = el("img", { src: page === "yalda" ? "images/room-yalda.gif" : "images/garden-bahar.jpg", alt: "", draggable: false });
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
    const LOCAL = [
      ["الا یا ایها الساقی ادر کأسا و ناولها\nکه عشق آسان نمود اول ولی افتاد مشکل‌ها", "راهی که انتخاب کرده‌ای آسان به نظر می‌آید ولی سختی دارد. صبور باش و جا نزن."],
      ["یوسف گمگشته بازآید به کنعان غم مخور\nکلبهٔ احزان شود روزی گلستان غم مخور", "آنچه از دست رفته یا منتظرش هستی برمی‌گردد. امیدت را نگه دار."],
      ["دوش وقت سحر از غصه نجاتم دادند\nواندر آن ظلمت شب آب حیاتم دادند", "گشایشی در راه است و تلاش‌هایت بی‌نتیجه نمی‌ماند."],
      ["درخت دوستی بنشان که کام دل به بار آرد\nنهال دشمنی برکن که رنج بی‌شمار آرد", "مهربانی و آشتی به سودت تمام می‌شود. کینه را کنار بگذار."],
      ["رسید مژده که ایام غم نخواهد ماند\nچنان نماند چنین نیز هم نخواهد ماند", "حال سخت گذراست. خبر خوبی نزدیک است."],
      ["سال‌ها دل طلب جام جم از ما می‌کرد\nوآنچه خود داشت ز بیگانه تمنا می‌کرد", "چیزی که بیرون دنبالش می‌گردی در خودت هست."],
      ["دیدی ای دل که غم عشق دگربار چه کرد\nچون بشد دلبر و با یار وفادار چه کرد", "دلخوری پیش آمده را با عجله قضاوت نکن. زمان کمک می‌کند."],
      ["اگر آن ترک شیرازی به دست آرد دل ما را\nبه خال هندویش بخشم سمرقند و بخارا را", "دل‌بستگی تازه‌ای شیرین است، ولی سنجیده ببخش و قول بده."],
    ];
    let seen = [];
    try { seen = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
    const poem = fa("نیت کن، بعد دکمه را بزن.", "verse"), meaning = el("div", { className: "tafsir", dir: "rtl", lang: "fa" });
    const fal = el("button", { type: "button", textContent: "فال بگیر", onclick: async () => {
      const left = Array.from({ length: TOTAL }, (_, i) => i + 1).filter((n) => !seen.includes(n));
      if (!left.length) { poem.textContent = "همهٔ ۴۹۵ غزل را دیده‌ای."; meaning.replaceChildren(); return; }
      const n = pick(left);
      fal.disabled = true; poem.textContent = "در حال گرفتن فال…"; meaning.replaceChildren();
      try {
        let d;
        for (const url of [`poem?url=%2Fhafez%2Fghazal%2Fsh${n}`, `poem/${2129 + n}`]) {
          try {
            const r = await fetch(`https://api.ganjoor.net/api/ganjoor/${url}`, { signal: AbortSignal.timeout(8000) });
            if (r.ok) { d = await r.json(); break; }
          } catch {}
        }
        const verses = d?.verses || [];
        const text = verses.map((v) => v.text).join("\n") || d?.plainText;
        if (!text) throw new Error("empty");
        poem.textContent = `غزل ${n.toLocaleString("fa-IR")}\n\n${text}`;
        const notes = d.poemSummary ? [d.poemSummary] : verses.map((v) => v.coupletSummary).filter(Boolean);
        meaning.replaceChildren(el("h3", { textContent: "تفسیر" }), ...(notes.length ? notes : ["برای این غزل تفسیری ثبت نشده."]).map((t) => fa(t)),
          el("a", { href: `https://ganjoor.net/hafez/ghazal/sh${n}`, textContent: "منبع: گنجور" }));
        seen.push(n); try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch {}
        fal.textContent = "فال بعدی";
      } catch {
        let used = [];
        try { used = JSON.parse(localStorage.getItem("hafez-local")) || []; } catch {}
        const rest = LOCAL.map((_, i) => i).filter((i) => !used.includes(i));
        if (!rest.length) poem.textContent = "گنجور در دسترس نیست و فال‌های ذخیره‌شده تمام شده‌اند.";
        else {
          const i = pick(rest); poem.textContent = LOCAL[i][0];
          meaning.replaceChildren(el("h3", { textContent: "تفسیر" }), fa(LOCAL[i][1]));
          used.push(i); try { localStorage.setItem("hafez-local", JSON.stringify(used)); } catch {}
        }
        fal.textContent = "فال بعدی";
      }
      fal.disabled = false;
    } });

    // Lay the Yalda spread: tap to add, drag into place.
    const room = el("div", { className: "room pixel" }, el("img", { className: "backdrop", src: "images/room-sofreh.gif", alt: "", draggable: false }));
    let items = [];
    try { items = JSON.parse(localStorage.getItem("sofreh")) || []; } catch {}
    const store = () => { try { localStorage.setItem("sofreh", JSON.stringify(items)); } catch {} };
    const place = (it) => {
      const t = el("img", { src: window.sprite(it.k), alt: it.k, className: "thing", draggable: false, style: `left:${it.x}%;top:${it.y}%;width:14%` });
      t.onpointerdown = (e) => { e.preventDefault(); t.setPointerCapture(e.pointerId); t.onpointermove = (m) => { const r = room.getBoundingClientRect(); it.x = Math.max(5, Math.min(95, ((m.clientX - r.left) / r.width) * 100)); it.y = Math.max(10, Math.min(92, ((m.clientY - r.top) / r.height) * 100)); t.style.left = `${it.x}%`; t.style.top = `${it.y}%`; }; };
      t.onpointerup = () => { t.onpointermove = null; store(); };
      room.append(t);
    };
    const tray = el("div", { className: "tray" }, ...["melon", "anar", "samovar", "ajil", "book", "candle"].map((k) => el("button", { type: "button", ariaLabel: k, onclick: () => { const it = { k, x: 30 + Math.random() * 40, y: 72 + Math.random() * 8 }; items.push(it); place(it); store(); } }, el("img", { src: window.sprite(k), alt: "" }))));
    const empty = el("button", { type: "button", textContent: "سفره را خالی کن", onclick: () => { items = []; store(); room.querySelectorAll(".thing").forEach((n) => n.remove()); } });
    if (here === "sofreh") items.forEach(place);

    // Catch the falling pomegranates.
    const field = el("div", { className: "catch" }), score = fa("۰ انار");
    let got = 0, timer = 0;
    const start = el("button", { type: "button", textContent: "شروع", onclick: () => {
      got = 0; score.textContent = "۰ انار"; start.disabled = true; let left = 25;
      timer = setInterval(() => {
        if (left-- <= 0) { clearInterval(timer); start.disabled = false; return; }
        const a = el("img", { src: window.sprite("anar"), alt: "انار", draggable: false, style: `left:${Math.random() * 82}%` });
        a.onpointerdown = () => { got += 1; score.textContent = `${got.toLocaleString("fa-IR")} انار`; a.remove(); };
        a.onanimationend = () => a.remove(); field.append(a);
      }, 700);
    } });

    // Time left until the next Yalda night (30 Azar, about 21 December).
    const count = el("div", { className: "count" });
    const tick = () => { const now = new Date(); let to = new Date(now.getFullYear(), 11, 21, 18); if (now > to) to.setFullYear(to.getFullYear() + 1); let t = Math.floor((to - now) / 1000);
      count.replaceChildren(...[["روز", 86400], ["ساعت", 3600], ["دقیقه", 60], ["ثانیه", 1]].map(([label, size]) => { const v = Math.floor(t / size); t %= size; return el("b", {}, el("span", { textContent: v.toLocaleString("fa-IR") }), el("small", { textContent: label })); })); };

    header(titleOf(), "شب یلدا مبارک. بلندترین شب سال، کنار هم.");
    if (!here) { main.querySelector(".scene, .world").after(count); tick(); setInterval(tick, 1000); }
    only("sofreh", section("Sofreh", fa("روی هر چیز بزن، بعد بکشش سر جایش."), tray, room, empty));
    only("game", section("Catch the pomegranates", fa("روی انارها بزن."), field, score, start));
    only("fal", section("Fal-e Hafez", world(), poem, meaning, fal));
    if (here === "card") main.append(section("Make a card", window.cardMaker("yalda")));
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
