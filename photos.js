// Real pictures for favorites that have none of their own: AniList for manga, anime and characters, Wikipedia for the rest.
// A picture uploaded in the editor always wins.
(function () {
  if (document.body.dataset.page !== "favorites") return;
  const lists = window.SITE.lists.filter((l) => l.items.length);
  const json = async (url, options) => { const r = await fetch(url, options); if (!r.ok) throw new Error(r.status); return r.json(); };
  const anilist = async (kind, name) => {
    const query = kind === "CHARACTER"
      ? "query($s:String){Character(search:$s){image{large}}}"
      : `query($s:String){Media(search:$s,type:${kind},sort:SEARCH_MATCH){coverImage{large:extraLarge}}}`;
    const { data } = await json("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, variables: { s: name } }) });
    return (data.Character?.image || data.Media?.coverImage)?.large;
  };
  const wiki = async (name) => (await json(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`)).thumbnail?.source;
  const find = (title, name) => /manga/i.test(title) ? anilist("MANGA", name) : /anime/i.test(title) ? anilist("ANIME", name) : /character/i.test(title) ? anilist("CHARACTER", name) : wiki(name);

  lists.forEach((list, i) => {
    const cards = document.querySelectorAll(`#list-${i} li`);
    list.items.forEach(async (item, j) => {
      if (item.image) return;
      const key = `photo:${list.title}:${item.name}`;
      try {
        let src; try { src = localStorage.getItem(key); } catch {}
        src ||= await find(list.title, item.name);
        if (!src) return;
        const img = window.el("img", { alt: item.name, src });
        img.onload = () => { cards[j].prepend(img); try { localStorage.setItem(key, src); } catch {} };
      } catch {} // offline or blocked: the drawn cover stays
    });
  });
  document.querySelector("main").append(window.el("p", { className: "hint", textContent: "Pictures: AniList and Wikipedia." }));
})();
