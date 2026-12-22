// Christmas: a hat on each title and stockings by the name.
(function () {
  const img = (src, className) => Object.assign(document.createElement("img"), { src, className, alt: "", draggable: false });
  window.decorate = function (page) {
    const titles = page === "home" ? document.querySelectorAll(".who h1, a.door h2") : document.querySelectorAll("h1.title");
    titles.forEach((title) => {
      const text = title.textContent, first = document.createElement("span");
      first.className = "hatted";
      first.append(text[0], img(window.sprite("hat"), "hat"));
      title.replaceChildren(first, text.slice(1));
      title.setAttribute("aria-label", text);
    });
    const host = document.querySelector(page === "home" ? ".who" : "main");
    if (!host || page === "editor" || page === "mailbox") return;
    const row = document.createElement("div");
    row.className = "stockings";
    for (let i = 0; i < (page === "home" ? 3 : 2); i++) {
      const s = document.createElement("span");
      s.append(img(window.sprite("sock", i)));
      let n = 0;
      s.onclick = () => { if (++n === 3) window.egg("sock"); s.classList.remove("swing"); void s.offsetWidth; s.classList.add("swing"); };
      row.append(s);
    }
    host.prepend(row);
  };
})();
