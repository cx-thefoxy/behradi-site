// The owner's mailbox. The database itself refuses to return letters before December 25.
(function () {
  const el = window.el, db = window.SITE.wishes;
  const main = document.querySelector("main");
  const title = el("h1", { className: "title", textContent: "Mailbox" });
  if (!db?.url || !db?.key) return main.append(title, el("p", { textContent: "Connect the letters database first. The steps are in README.txt." }));
  const base = db.url.replace(/\/$/, "");
  const post = async (path, body, token) => {
    const r = await fetch(base + path, { method: "POST", headers: { apikey: db.key, "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  };
  const email = el("input", { type: "email", required: true, autocomplete: "username" });
  const password = el("input", { type: "password", required: true, autocomplete: "current-password" });
  const status = el("p", { role: "status" });
  const list = el("div");
  const form = el("form", null, el("label", null, "Email", email), el("label", null, "Password", password), el("div", { className: "row" }, el("button", { textContent: "Open mailbox" })));
  form.onsubmit = async (e) => {
    e.preventDefault();
    status.textContent = "Opening...";
    try {
      const { access_token } = await post("/auth/v1/token?grant_type=password", { email: email.value, password: password.value });
      const letters = await post("/rest/v1/rpc/mailbox", {}, access_token);
      status.textContent = letters.length ? `${letters.length} opened.` : "Nothing to open yet. Letters unseal on December 25, Tehran time.";
      list.replaceChildren(...letters.map((l) => el("article", { className: "letter" },
        el("img", { src: window.sprite(l.gift), alt: l.gift }),
        el("p", { textContent: l.message, dir: "auto", style: `font-family:'${l.font.replace(/[^\w ]/g, "")}'` }),
        el("strong", { textContent: l.name, dir: "auto" }))));
    } catch { status.textContent = "Could not open. Check your email, password and setup."; }
  };
  const today = new Date();
  main.append(...[title, today.getMonth() === 11 && today.getDate() < 25 && window.countdown(), form, status, list].filter(Boolean));
})();
