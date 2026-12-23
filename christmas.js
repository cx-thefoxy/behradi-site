// The Christmas page: tree, private letters, presents, room, easter eggs.
(function () {
  const S = window.SITE;
  const FONTS = [["Caveat", "Handwriting"], ["Pacifico", "Script"], ["Shippori Mincho", "Manga"], ["Lalezar", "لاله‌زار"], ["Vazirmatn", "وزیرمتن"], ["Gulzar", "نستعلیق"]];
  const GIFTS = ["gift", "candy", "book", "heart", "cocoa", "cat"];
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  // The writer's private key. It stays in this browser and is what lets them reopen their letter.
  function myKey() {
    let k = get("letterKey", null);
    if (!k) { k = Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join(""); set("letterKey", k); }
    return k;
  }

  window.christmas = function ({ inSeason, toast }) {
    if (document.body.dataset.page !== "christmas") return;
    const el = window.el, main = document.querySelector("main");
    if (!inSeason) { main.append(el("h1", { className: "title", textContent: "Christmas" }), el("p", { textContent: "The tree comes back in December." })); return; }
    const section = (title, id, ...kids) => el("section", { className: "list", id }, el("h2", { textContent: title }), ...kids);
    const image = (name, className) => el("img", { src: window.sprite(name), alt: "", className: className || "", draggable: false });

    /* tree */
    const tree = el("div", { className: "bigtree", id: "tree" });
    const canvas = el("canvas", { ariaHidden: "true" });
    window.drawTree(canvas);
    const star = el("button", { type: "button", className: "star", ariaLabel: "Star" });
    star.innerHTML = `<svg viewBox="0 0 64 64"><path d="M32 3L40 23L61 25L45 39L50 60L32 49L14 60L19 39L3 25L24 23Z" fill="#e9bd45" stroke="#8a6a1c" stroke-width="2"/></svg>`;
    window.taps(star, 3, () => window.egg("star"));
    tree.append(canvas, star);
    const SPOTS = [[160,88],[140,128],[178,140],[128,175],[190,192],[158,212],[110,240],[212,238],[150,256],[180,282],[96,292],[230,296],[128,306],[204,330],[72,332],[252,340],[160,340],[106,352],[168,168],[240,270],[86,262],[160,120]];
    const count = el("p");
    let own = null, total = 0;
    const reader = el("div", { className: "verse reader", dir: "auto", hidden: true });
    const read = () => { if (!own) return; reader.hidden = false; reader.style.fontFamily = `'${own.font}'`; reader.replaceChildren(el("p", { textContent: `${own.name}:` }), el("p", { textContent: own.message }), el("button", { type: "button", textContent: "Close", onclick: () => { reader.hidden = true; } })); reader.scrollIntoView({ block: "center" }); };
    const readBtn = el("button", { type: "button", textContent: "Read my letter", hidden: true, onclick: read });
    const hang = (n) => {
      total = n;
      tree.querySelectorAll(".bauble").forEach((b) => b.remove());
      SPOTS.slice(0, n).forEach(([x, y], i) => {
        const b = el("button", { type: "button", className: "bauble", ariaLabel: "A sealed letter", onclick: () => (i === 0 && own ? read() : toast("A sealed letter. Only its writer can read it.")) });
        if (i === 0 && own) b.classList.add("mine");
        b.style.left = `${x / 3.2}%`; b.style.top = `${(y * 0.82 + 10) / 4}%`; tree.append(b);
      });
      count.textContent = n ? `${n} sealed ${n === 1 ? "letter is" : "letters are"} on the tree.` : "No letters on the tree yet.";
    };

    /* letters */
    const db = S.wishes?.url && S.wishes?.key ? S.wishes : null;
    const rpc = async (fn, body = {}) => {
      const r = await fetch(`${db.url.replace(/\/$/, "")}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: db.key, "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error(r.status);
      return r.status === 204 ? null : r.json().catch(() => null);
    };
    const name = el("input", { required: true, maxLength: 30, dir: "auto", placeholder: "Your name / اسمت" });
    const message = el("textarea", { required: true, maxLength: 2000, dir: "auto", rows: 7, className: "paper", placeholder: "Dear Behradi... / بهرادی عزیز..." });
    const font = el("select", null, ...FONTS.map(([value, label]) => el("option", { value, textContent: label })));
    font.onchange = () => { message.style.fontFamily = `'${font.value}'`; };
    let gift = "gift";
    const picker = el("div", { className: "picker", role: "group", ariaLabel: "Gift" }, ...GIFTS.map((g) => {
      const b = el("button", { type: "button", ariaLabel: g }, image(g));
      b.dataset.gift = g;
      b.onclick = () => choose(g);
      return b;
    }));
    const choose = (g) => { gift = GIFTS.includes(g) ? g : "gift"; picker.querySelectorAll("button").forEach((b) => (b.ariaPressed = String(b.dataset.gift === gift))); };
    const send = el("button", { textContent: "Seal the letter" });
    const state = el("p", { className: "hint", role: "status" });
    const form = el("form", { className: "wishform" },
      el("label", null, "Name", name), el("label", null, "Font", font), el("label", null, "Letter", message),
      el("p", { textContent: "Put a gift in the envelope" }), picker, send, state, readBtn, reader);
    function fill(l) {
      own = l; readBtn.hidden = false; hang(Math.max(total, 1));
      name.value = l.name; message.value = l.message; font.value = l.font; choose(l.gift); font.onchange();
      send.textContent = "Save changes";
      state.textContent = "This is your letter. You can change it until Christmas, from this browser.";
    }
    choose(gift); font.onchange();
    form.onsubmit = async (e) => {
      e.preventDefault();
      const w = { name: name.value.trim(), message: message.value.trim(), font: font.value, gift };
      if (!w.name || !w.message) return toast("Write your name and your letter.");
      send.disabled = true;
      try {
        if (db) { await rpc("save_letter", { p_key: myKey(), p_name: w.name, p_message: w.message, p_font: w.font, p_gift: w.gift }); hang(await rpc("letter_count")); }
        else { set("letter", w); hang(1); }
        fill(w); toast("Sealed. It opens on Christmas.");
      } catch { toast("Not sent. It may be closed, or your connection dropped."); }
      send.disabled = false;
    };
    async function load() {
      const local = get("letter", null);
      if (!db) {
        state.textContent = "Letters are not connected yet. This one stays on your device and will not reach Behradi.";
        hang(local ? 1 : 0); if (local) { name.value = local.name; message.value = local.message; font.value = local.font; choose(local.gift); font.onchange(); }
        return;
      }
      try {
        hang(await rpc("letter_count"));
        const mine = await rpc("my_letter", { p_key: myKey() });
        if (mine?.[0]) fill(mine[0]);
      } catch { count.textContent = "The letters could not load. Check your connection and reload."; }
    }

    /* presents */
    let opened = get("opened", []);
    const presents = el("div", { className: "presents" }, ...(S.presents || []).filter(Boolean).map((text, i) => {
      const b = el("button", { type: "button", ariaLabel: `Open present ${i + 1}` }, image("gift"));
      const show = () => { b.className = "open"; b.removeAttribute("aria-label"); b.replaceChildren(el("span", { textContent: text, dir: "auto" })); };
      if (opened.includes(i)) show();
      b.onclick = () => { show(); if (!opened.includes(i)) set("opened", (opened = [...opened, i])); };
      return b;
    }));

    /* room */
    const room = el("div", { className: "room" });
    const backdrop = el("img", { className: "backdrop", alt: "", draggable: false });
    room.append(backdrop, el("span", { className: "fire" }));
    const themes = { pixel: "Pixel night", night: "Cozy night", day: "Snowy day", sunset: "Sunset" };
    let theme = get("roomtheme2", "pixel");
    if (!themes[theme]) theme = "pixel";
    const pick = el("select", { ariaLabel: "Room theme" }, ...Object.entries(themes).map(([value, textContent]) => el("option", { value, textContent })));
    const show = () => { backdrop.src = `images/room-${pick.value}.${pick.value === "pixel" ? "gif" : "jpg"}`; room.classList.toggle("pixel", pick.value === "pixel"); };
    pick.value = theme; show();
    pick.onchange = () => { set("roomtheme2", pick.value); show(); };
    const looks = el("div", { className: "row" }, pick);
    let items = get("room", []), selected = -1;
    const remove = el("button", { type: "button", textContent: "Remove selected", disabled: true });
    function place() {
      room.querySelectorAll(".thing").forEach((n) => n.remove());
      items.forEach((it, i) => {
        const t = image(it.k, `thing ${it.k}${i === selected ? " on" : ""}`);
        const move = () => { t.style.left = `${it.x}%`; t.style.top = `${it.y}%`; t.style.zIndex = Math.round(it.y); };
        move();
        t.onpointerdown = (e) => {
          e.preventDefault(); t.setPointerCapture(e.pointerId);
          selected = i; remove.disabled = false;
          room.querySelectorAll(".thing").forEach((n) => n.classList.toggle("on", n === t));
          t.onpointermove = (m) => {
            const r = room.getBoundingClientRect();
            it.x = Math.max(4, Math.min(96, ((m.clientX - r.left) / r.width) * 100));
            it.y = Math.max(8, Math.min(90, ((m.clientY - r.top) / r.height) * 100));
            move();
          };
          t.onpointerup = t.onpointercancel = () => { t.onpointermove = null; set("room", items); };
        };
        room.append(t);
      });
    }
    const tray = el("div", { className: "picker" }, ...["tree", "wreath", "sock", "gift", "candle", "cocoa", "cat", "candy"].map((k) =>
      el("button", { type: "button", ariaLabel: `Add ${k}`, onclick: () => {
        if (items.length >= 24) return toast("The room is full. Remove something first.");
        const start = { tree: [52, 62], wreath: [75, 22], sock: [68, 47], candle: [66, 33], cocoa: [84, 34], cat: [42, 82] }[k] || [30 + Math.random() * 30, 82];
        items.push({ k, x: start[0], y: start[1] }); selected = items.length - 1; remove.disabled = false; set("room", items); place();
        if (k === "cat") window.egg("cat");
      } }, image(k))));
    remove.onclick = () => { items.splice(selected, 1); selected = -1; remove.disabled = true; set("room", items); place(); };
    const clear = el("button", { type: "button", textContent: "Empty the room", onclick: () => { items = []; selected = -1; remove.disabled = true; set("room", items); place(); } });

    /* eggs */
    const score = el("p");
    const tally = () => { const e = window.eggs(); score.textContent = `Found ${e.found} of ${e.total}.` + (e.found === e.total ? ` ${S.secret || ""}` : ""); };
    addEventListener("eggs", tally); tally();

    main.append(el("h1", { className: "title", textContent: "Christmas" }), window.countdown(), tree, count,
      section("Write me a letter", "wish", el("p", { textContent: "Nobody else can read it. I cannot open it until Christmas. You can reread and change yours until then." }), form),
      section("Your presents", "presents", el("p", { textContent: "Tap to open." }), presents),
      section("Decorate the room", "room", el("p", { textContent: "Tap to add, then drag into place." }), looks, tray, room, el("div", { className: "row" }, remove, clear)),
      section("Easter eggs", "eggs", score, el("ul", null, ...["Someone's face likes attention.", "The banner is worth knocking on.", "Check a stocking more than once.", "The top of the tree is shy.", "The room is missing a pet."].map((t) => el("li", { textContent: t })))));
    place(); load();
  };
})();
