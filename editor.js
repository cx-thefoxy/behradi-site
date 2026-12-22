(function () {
  const el = window.el;
  const main = document.querySelector("main");
  const DRAFT = "editor:draft", AUTH = "editor:auth";
  let data = structuredClone(window.SITE);
  let auth = null;      // { repo, branch, folder, token }
  let loadedSha = null; // version of content.js we started from
  let dirty = false;
  let status;

  const store = (s, k, v) => { try { v == null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const read = (s, k) => { try { return JSON.parse(s.getItem(k)); } catch { return null; } };

  /* ---------- GitHub ---------- */
  async function gh(path, options = {}) {
    const res = await fetch(`https://api.github.com/repos/${auth.repo}${path}`, {
      ...options, cache: "no-store",
      headers: { Authorization: `Bearer ${auth.token}`, Accept: "application/vnd.github+json" },
    });
    if (!res.ok) {
      const why = { 401: "The token is wrong or expired.", 403: "This token cannot write to the repository. Give it Contents: Read and write.", 404: "Repository, branch or folder not found.", 409: "The file changed on GitHub. Try again." };
      const err = new Error(why[res.status] || `GitHub error ${res.status}.`);
      err.status = res.status;
      throw err;
    }
    return res.json();
  }
  const filePath = (name) => "/contents/" + [auth.folder, name].filter(Boolean).join("/").split("/").map(encodeURIComponent).join("/");
  const toBase64 = (text) => { let s = ""; for (const b of new TextEncoder().encode(text)) s += String.fromCharCode(b); return btoa(s); };
  const fromBase64 = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
  const getContent = () => gh(`${filePath("content.js")}?ref=${encodeURIComponent(auth.branch)}`);
  const put = (name, base64, sha) => gh(filePath(name), { method: "PUT", body: JSON.stringify({ message: `Update ${name}`, content: base64, sha, branch: auth.branch }) });
  const asFile = (d) => `window.SITE = ${JSON.stringify(d, null, 2)};\n`;

  /* ---------- sign in ---------- */
  function gate(message) {
    const old = read(localStorage, AUTH) || {};
    const host = location.hostname.match(/^(.+)\.github\.io$/);
    const guess = host ? `${host[1]}/${location.pathname.split("/").length > 2 ? location.pathname.split("/")[1] : location.hostname}` : "";
    const field = (label, props) => { const input = el("input", props); return [el("label", null, label, input), input]; };
    const [repoL, repo] = field("Repository (username/name)", { value: old.repo || guess, required: true });
    const [branchL, branch] = field("Branch", { value: old.branch || "main", required: true });
    const [folderL, folder] = field("Folder inside the repository (usually empty)", { value: old.folder || "" });
    const [tokenL, token] = field("GitHub token", { type: "password", required: true, autocomplete: "current-password" });
    const keep = el("input", { type: "checkbox" });
    const note = el("p", { textContent: message || "", role: "status" });
    const form = el("form", null, repoL, branchL, folderL, tokenL,
      el("label", null, keep, "Keep me signed in on this device"),
      el("div", { className: "row" }, el("button", { textContent: "Sign in" })), note);
    form.onsubmit = async (e) => {
      e.preventDefault();
      auth = { repo: repo.value.trim(), branch: branch.value.trim(), folder: folder.value.trim().replace(/^\/|\/$/g, ""), token: token.value.trim() };
      note.textContent = "Signing in...";
      try {
        const info = await gh("");
        if (!info.permissions?.push) throw new Error("This token has no write access.");
        await load();
        store(sessionStorage, AUTH, auth);
        store(localStorage, AUTH, keep.checked ? auth : { ...auth, token: undefined });
        editor();
      } catch (err) { auth = null; note.textContent = err.message; }
    };
    const offline = el("button", { type: "button", textContent: "Edit without signing in" });
    offline.onclick = () => { auth = null; useDraft(); editor(); };
    main.replaceChildren(el("h1", { textContent: "Editor" }), form,
      el("p", { textContent: "Without signing in you can only download a file. Nothing on the live site changes." }),
      el("div", { className: "row" }, offline));
  }

  async function load() {
    const file = await getContent();
    loadedSha = file.sha;
    data = JSON.parse(fromBase64(file.content).replace(/^\s*window\.SITE\s*=\s*/, "").replace(/;\s*$/, ""));
    useDraft();
  }
  function useDraft() {
    const draft = read(localStorage, DRAFT);
    if (draft && confirm("You have unpublished changes on this device. Continue with them?")) { data = draft.data; loadedSha = draft.sha ?? loadedSha; dirty = true; }
  }

  /* ---------- editing ---------- */
  function changed() {
    dirty = true;
    const ok = store(localStorage, DRAFT, { data, sha: loadedSha });
    status.textContent = ok ? "Unpublished changes (draft saved on this device)." : "Unpublished changes. Too large to keep as a draft, so publish before closing.";
  }
  const button = (text, onclick) => el("button", { type: "button", textContent: text, onclick });
  function text(label, obj, key, tag = "input", placeholder = "") {
    const input = el(tag, { value: obj[key] || "", dir: "auto", placeholder });
    input.oninput = () => { obj[key] = input.value; changed(); };
    return el("label", null, label, input);
  }
  function shrink(file, max) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = el("canvas", { width: Math.round(img.width * k), height: Math.round(img.height * k) });
        const g = c.getContext("2d");
        g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bad image")); };
      img.src = url;
    });
  }
  function image(label, obj, key, max) {
    const box = el("div");
    const draw = () => {
      const input = el("input", { type: "file", accept: "image/*" });
      input.onchange = async () => {
        if (!input.files[0]) return;
        try { obj[key] = await shrink(input.files[0], max); changed(); draw(); }
        catch { alert("That picture could not be read. Try a JPG or PNG."); }
      };
      box.replaceChildren(el("label", null, label, input));
      if (obj[key]) box.append(el("img", { src: obj[key], alt: "", className: "thumb" }), el("div", { className: "row" }, button("Remove picture", () => { obj[key] = ""; changed(); draw(); })));
    };
    draw();
    return box;
  }
  function order(array, i, redraw) {
    const move = (to) => { [array[i], array[to]] = [array[to], array[i]]; changed(); redraw(); };
    return el("div", { className: "row" },
      i > 0 && button("Move up", () => move(i - 1)),
      i < array.length - 1 && button("Move down", () => move(i + 1)),
      button("Delete", () => { if (confirm("Delete this?")) { array.splice(i, 1); changed(); redraw(); } }));
  }

  function editor() {
    status = el("p", { role: "status", textContent: dirty ? "Unpublished changes." : "No changes yet." });
    const listBox = el("div"), songBox = el("div");
    const open = new Set();

    function drawLists() {
      listBox.replaceChildren(...data.lists.map((list, i) => {
        const items = list.items.map((item, j) => el("div", { className: "entry" },
          text("Name", item, "name"), text("Short note (optional)", item, "note"),
          image("Picture or cover (optional)", item, "image", 700), order(list.items, j, drawLists)));
        const fresh = el("input", { placeholder: "Add to this list", dir: "auto" });
        const form = el("form", { className: "row" }, fresh, el("button", { textContent: "Add" }));
        form.onsubmit = (e) => { e.preventDefault(); if (!fresh.value.trim()) return; list.items.push({ name: fresh.value.trim() }); changed(); drawLists(); };
        const box = el("details", { open: open.has(list) },
          el("summary", { textContent: `${list.title} (${list.items.length})` }),
          text("List name", list, "title"), form, ...items,
          el("p", { textContent: "This whole list:" }), order(data.lists, i, drawLists));
        box.ontoggle = () => box.open ? open.add(list) : open.delete(list);
        return box;
      }), button("New list", () => { const l = { title: "New list", items: [] }; data.lists.push(l); open.add(l); changed(); drawLists(); }));
    }

    function drawSongs() {
      const link = el("input", { placeholder: "https://open.spotify.com/track/...", inputMode: "url" });
      const form = el("form", { className: "row" }, link, el("button", { textContent: "Add song" }));
      form.onsubmit = (e) => {
        e.preventDefault();
        if (!window.spotifyEmbed(link.value)) return alert("Paste a full Spotify link. In Spotify: Share, then Copy link. Short spotify.link addresses do not work.");
        data.songs.push({ url: link.value.trim(), note: "" }); changed(); drawSongs();
      };
      songBox.replaceChildren(form, ...data.songs.map((song, i) => el("div", { className: "entry" },
        el("div", { className: "song" }, el("iframe", { src: window.spotifyEmbed(song.url) || "about:blank", title: "Spotify preview" })),
        text("Your note (optional)", song, "note"), order(data.songs, i, drawSongs))));
    }

    data.xmas = { auto: true, from: "12-01", to: "12-26", ...data.xmas };
    const auto = el("input", { type: "checkbox", checked: data.xmas.auto });
    auto.onchange = () => { data.xmas.auto = auto.checked; changed(); };
    const day = (label, key) => {
      const input = el("input", { value: data.xmas[key], placeholder: "MM-DD", maxLength: 5 });
      input.onchange = () => {
        if (!/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(input.value)) { input.value = data.xmas[key]; return alert("Write the date as month-day, for example 12-26."); }
        data.xmas[key] = input.value; changed();
      };
      return el("label", null, label, input);
    };
    const season = el("div", null, el("label", null, auto, "Show Christmas hats and stockings automatically"), day("First day (month-day)", "from"), day("Last day (month-day)", "to"));

    const publish = button(auth ? "Publish" : "Download content.js", async () => {
      if (!auth) {
        const a = el("a", { href: URL.createObjectURL(new Blob([asFile(data)], { type: "text/javascript" })), download: "content.js" });
        a.click();
        status.textContent = "Downloaded. Replace content.js on your host with this file.";
        return;
      }
      publish.disabled = true;
      try {
        status.textContent = "Publishing...";
        const current = await getContent();
        if (loadedSha && current.sha !== loadedSha && !confirm("The site was changed somewhere else since you opened it. Replace it with your version?")) { status.textContent = "Not published."; return; }
        const spots = [[data, "pfp"], [data, "banner"], [data, "pfp2"], ...data.lists.flatMap((l) => l.items.map((it) => [it, "image"]))];
        for (const [obj, key] of spots) {
          if (!obj[key]?.startsWith("data:")) continue;
          const name = `images/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
          await put(name, obj[key].split(",")[1]);
          obj[key] = name;
          changed();
        }
        const result = await put("content.js", toBase64(asFile(data)), current.sha);
        loadedSha = result.content.sha;
        dirty = false;
        store(localStorage, DRAFT, null);
        status.textContent = "Published. The live site updates in a minute or two.";
      } catch (err) {
        status.textContent = `Not published. ${err.message || "Check your connection."}`;
      } finally { publish.disabled = false; }
    });

    const out = button(auth ? "Sign out" : "Back", () => {
      store(sessionStorage, AUTH, null); store(localStorage, AUTH, null);
      auth = null; store(sessionStorage, "editor:open", null); lock();
    });
    const discard = button("Discard draft", () => { if (confirm("Throw away unpublished changes?")) { dirty = false; store(localStorage, DRAFT, null); location.reload(); } });

    main.replaceChildren(el("h1", { textContent: "Editor" }),
      el("h2", { className: "title", textContent: "You" }),
      text("Name", data, "name"), text("Handle", data, "handle"), text("About you", data, "bio", "textarea"),
      image("Profile picture", data, "pfp", 700), image("Banner", data, "banner", 1600), image("Second picture", data, "pfp2", 700),
      text("Message for someone who finds every easter egg", data, "secret"),
      el("h2", { className: "title", textContent: "Presents under the tree" }),
      ...(data.presents ||= ["", "", ""]).map((_, i) => text(`Present ${i + 1}`, data.presents, i)),
      el("h2", { className: "title", textContent: "Letters database" }), el("p", { textContent: "Fill both so visitors can send you letters. See README.txt." }),
      text("Supabase project URL", data.wishes ||= { url: "", key: "" }, "url"), text("Publishable (anon) key. Never the secret key.", data.wishes, "key"),
      season,
      el("h2", { className: "title", textContent: "Favorites" }), el("p", { textContent: "Empty lists stay hidden from visitors." }), listBox,
      el("h2", { className: "title", textContent: "Music" }), songBox,
      el("p", null, el("a", { href: "mailbox-7q4.html", textContent: "Open my mailbox" })),
      el("div", { className: "savebar" }, status, el("div", { className: "row" }, publish, discard, out)));
    drawLists(); drawSongs();
  }

  addEventListener("beforeunload", (e) => { if (dirty) e.preventDefault(); });

  /* ---------- password lock (only the hash is stored) ---------- */
  const PASS_HASH = "0fba16f78fd795de08d3064cf1e7ab91c2db957a19aaf93c81e02734542a1094";
  async function hash(text) {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(text), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode("behradi-studio"), iterations: 250000 }, key, 256);
    return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  function lock() {
    const input = el("input", { type: "password", required: true, autocomplete: "current-password" });
    const note = el("p", { role: "status" });
    const form = el("form", null, el("label", null, "Password", input), el("div", { className: "row" }, el("button", { textContent: "Unlock" })), note);
    form.onsubmit = async (e) => {
      e.preventDefault();
      if ((await hash(input.value)) !== PASS_HASH) { note.textContent = "Wrong password."; return; }
      store(sessionStorage, "editor:open", true); start();
    };
    main.replaceChildren(el("h1", { textContent: "Editor" }), form);
  }

  async function start() {
    if (!read(sessionStorage, "editor:open")) return lock();
    auth = read(sessionStorage, AUTH) || read(localStorage, AUTH);
    if (!auth?.token) { auth = null; return gate(); }
    try { await load(); editor(); }
    catch (err) { auth = null; gate(err.message); }
  }
  start();
})();
