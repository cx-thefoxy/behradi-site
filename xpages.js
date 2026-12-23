// Christmas is several pages: christmas.html is the front, each xmas-*.html shows its own parts.
(function () {
  const el = window.el, main = document.querySelector("main");
  const sections = [...main.querySelectorAll(":scope > section")];
  if (!sections.length) return;
  const pages = [
    ["tree", "Tree", "Hang a letter for me", ["wish"], () => window.sprite("tree")],
    ["presents", "Presents", "Open one, then the advent doors", ["presents", "advent"], () => window.sprite("gift")],
    ["room", "Room", "Decorate it your way", ["room"], () => "images/room-pixel.gif"],
    ["card", "Card", "Make one and save it", ["card"], () => window.sprite("sock")],
    ["games", "Games", "Catch gifts, take the quiz", ["game", "quiz"], () => window.sprite("candy")],
    ["secrets", "Secrets", "Easter eggs and more", [], () => window.sprite("cat")], // everything not listed above
  ];
  const pageOf = (s) => (pages.find((p) => p[3].includes(s.id)) || pages[pages.length - 1])[0];
  const here = document.body.dataset.sub || "";
  // links to a section (or old #tree addresses) go to the page that holds it
  function follow() {
    const hash = location.hash.slice(1);
    const section = sections.find((s) => s.id === hash);
    const page = section ? pageOf(section) : pages.find((p) => p[0] === hash)?.[0];
    if (page && page !== here) location.replace(`xmas-${page}.html${location.search}${section ? "#" + hash : ""}`);
  }
  addEventListener("hashchange", follow);
  follow();

  main.querySelector(":scope > .jump")?.remove();
  const title = main.querySelector("h1");
  const rest = [...main.children].slice([...main.children].indexOf(title) + 1);
  const countdown = main.querySelector(".countdown");
  if (!here) {
    rest.forEach((n) => n !== countdown && n.classList.add("away"));
    main.append(el("div", { className: "xhub" }, ...pages.map(([id, name, text, , picture]) =>
      el("a", { href: `xmas-${id}.html${location.search}`, className: `xcard x-${id}` },
        el("img", { src: picture(), alt: "" }), el("h2", { textContent: name }), el("span", { textContent: text })))));
    return;
  }
  title.textContent = pages.find((p) => p[0] === here)[1];
  title.after(el("nav", { className: "jump xsub", ariaLabel: "Christmas pages" },
    el("a", { href: `christmas.html${location.search}`, textContent: "All" }),
    ...pages.map(([id, name]) => el("a", { href: `xmas-${id}.html${location.search}`, textContent: name, ariaCurrent: id === here ? "page" : "false" }))));
  sections.forEach((s) => s.classList.toggle("away", pageOf(s) !== here));
  if (here !== "tree") rest.filter((n) => !sections.includes(n)).forEach((n) => n.classList.add("away"));
})();
