(function () {
  const S = window.SITE;
  const page = document.body.dataset.page;
  const root = document.documentElement;

  // Builds elements with text only, so nothing typed in the editor can run as code.
  function el(tag, props, ...kids) {
    const node = Object.assign(document.createElement(tag), props || {});
    node.append(...kids.filter(Boolean));
    return node;
  }

  function spotify(url) {
    const m = String(url).match(/(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?|spotify:)(track|album|playlist|artist)[/:]([A-Za-z0-9]{22})/);
    return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}` : null;
  }
  window.spotifyEmbed = spotify;

  /* season: hats and stockings show by the visitor's date, then leave by themselves */
  const xmas = { auto: true, from: "12-01", to: "12-26", ...S.xmas };
  const asked = new URLSearchParams(location.search).get("date"); // preview: ?date=2026-12-30
  const now = asked && !isNaN(Date.parse(asked)) ? new Date(asked + "T12:00") : new Date();
  const today = `${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const inSeason = xmas.auto && (xmas.from <= xmas.to ? today >= xmas.from && today <= xmas.to : today >= xmas.from || today <= xmas.to);

  // Christmas and Yalda stay until the end of spring (June 21); after that Bahargan, until December.
  const winter = today >= "12-01" || today <= "06-21";
  const tabs = [...(winter || page === "christmas" ? [["christmas", "christmas.html", "Christmas"]] : []), ...(winter || page === "yalda" ? [["yalda", "yalda.html", "Yalda"]] : []), ...(!winter || page === "bahargan" ? [["bahargan", "bahargan.html", "Bahargan"]] : [])];
  const header = document.querySelector("header");
  const nav = el("nav");
  for (const [key, href, label] of [["home", "index.html", "Home"], ["favorites", "favorites.html", "Favorites"], ["music", "music.html", "Music"], ...tabs]) {
    nav.append(el("a", { href, textContent: label, ariaCurrent: key === page ? "page" : null }));
  }
  header.append(nav);

  /* easter eggs: remembered on the visitor's device */
  const EGGS = ["face", "banner", "sock", "star", "cat"];
  let found = [];
  try { found = JSON.parse(localStorage.getItem("eggs")) || []; } catch {}
  function toast(text) {
    document.querySelector(".toast")?.remove();
    const t = el("p", { className: "toast", textContent: text, role: "status" });
    document.body.append(t);
    setTimeout(() => t.remove(), 4000);
  }
  window.eggs = () => ({ found: found.length, total: EGGS.length });
  window.egg = (id) => {
    if (found.includes(id)) return;
    found.push(id);
    try { localStorage.setItem("eggs", JSON.stringify(found)); } catch {}
    toast(found.length === EGGS.length ? S.secret || "You found them all." : `Easter egg ${found.length} of ${EGGS.length}`);
    window.dispatchEvent(new Event("eggs"));
  };
  const taps = (node, times, then) => { let n = 0; node?.addEventListener("click", () => { if (++n % times === 0) then(); }); };
  window.taps = taps;

  const main = document.querySelector("main");
  const lists = S.lists.filter((l) => l.items.length);

  if (page === "home") {
    const picture = (cls, src, alt) => el("div", { className: `panel ${cls}${src ? "" : " tone"}` }, src && el("img", { src, alt }));
    const door = (href, title, text) => el("a", { className: "panel door tone", href }, el("h2", { textContent: title }), el("span", { textContent: text }));
    const count = lists.reduce((n, l) => n + l.items.length, 0);
    main.append(el("div", { className: "page" },
      S.banner && picture("banner", S.banner, ""),
      S.pfp && picture("face", S.pfp, S.name),
      el("div", { className: `panel who${S.pfp ? "" : " wide"}` },
        el("h1", { textContent: S.name }),
        el("p", { className: "handle", textContent: S.handle }),
        el("p", { textContent: S.bio })),
      door("favorites.html", "Favorites", lists.slice(0, 3).map((l) => l.title).join(", ") || "Nothing yet"),
      door("music.html", "Music", S.songs.length ? "Songs I keep playing" : "Nothing yet"),
      ...[["christmas", "Christmas", "Write me a letter"], ["yalda", "Yalda", "فال حافظ و کارت تبریک"], ["bahargan", "Bahargan", "شکوفه‌ای به درخت بزن"]]
        .filter(([key]) => (key === "bahargan") !== winter)
        .map(([key, title, text]) => el("a", { className: `panel door tone tree-door ${key}-door`, href: `${key}.html${location.search}` }, el("h2", { textContent: title }), el("span", { textContent: text })))));
    const face = main.querySelector(".face img");
    taps(face, 5, () => { if (S.pfp2) face.src = face.src.endsWith(S.pfp) ? S.pfp2 : S.pfp; window.egg("face"); });
    taps(main.querySelector(".banner"), 3, () => window.egg("banner"));
    if (count === 0) main.querySelector('a[href="favorites.html"] span').textContent = "Nothing yet";
  }

  if (page === "favorites") {
    main.append(el("h1", { className: "title", textContent: "Favorites" }));
    if (S.pfp2) main.append(el("img", { className: "side-face", src: S.pfp2, alt: "" }));
    main.append(el("nav", { className: "jump", ariaLabel: "Lists" }, ...lists.map((l, i) => el("a", { href: `#list-${i}`, textContent: l.title }))));
    lists.forEach((l, i) => main.append(el("section", { className: "list", id: `list-${i}` },
      el("h2", { textContent: l.title }),
      el("ul", { className: "items" }, ...l.items.map((it) => el("li", null,
        it.image && el("img", { src: it.image, alt: "", loading: "lazy" }),
        el("strong", { textContent: it.name, dir: "auto" }),
        it.note && el("span", { textContent: it.note, dir: "auto" })))))));
    if (!lists.length) main.append(el("p", { textContent: "Nothing here yet." }));
  }

  if (page === "music") {
    main.append(el("h1", { className: "title", textContent: "Music" }));
    const songs = S.songs.filter((s) => spotify(s.url));
    songs.forEach((s) => main.append(el("div", { className: "song" },
      el("iframe", { src: spotify(s.url), title: "Spotify player", loading: "lazy", allow: "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" }),
      s.note && el("p", { textContent: s.note, dir: "auto" }))));
    if (!songs.length) main.append(el("p", { textContent: "No songs added yet." }));
  }

  window.el = el;
  // Counts down to 00:00 on December 25, Tehran time, the moment the letters open.
  window.countdown = () => {
    const year = now.getFullYear();
    const target = Date.parse(`${now.getMonth() === 11 && now.getDate() > 26 ? year + 1 : year}-12-25T00:00:00+03:30`);
    const offset = asked ? now.getTime() - Date.now() : 0;
    const box = el("div", { className: "countdown", role: "timer" });
    const parts = ["days", "hours", "minutes", "seconds"].map((unit) => { const n = el("strong"); box.append(el("span", null, n, el("small", { textContent: unit }))); return n; });
    const tick = () => {
      const left = Math.floor((target - Date.now() - offset) / 1000);
      if (left <= 0) { box.replaceChildren(el("p", { textContent: "Merry Christmas!" })); return clearInterval(timer); }
      [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60].forEach((v, i) => (parts[i].textContent = String(v).padStart(2, "0")));
    };
    const timer = setInterval(tick, 1000);
    tick();
    return box;
  };
  if (inSeason && page === "home") main.prepend(window.countdown());
  if (inSeason) window.decorate?.(page);
  if (inSeason && page !== "editor" && page !== "mailbox") for (let i = 0; i < 36; i++) {
    const size = 3 + Math.random() * 5;
    document.body.append(el("i", { className: "snow", ariaHidden: "true", style: `left:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-duration:${9 + Math.random() * 12}s;animation-delay:-${Math.random() * 20}s` }));
  }
  window.christmas?.({ inSeason: winter, toast });
})();
