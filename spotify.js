// Live "now playing" from Spotify, read through Lanyard (Discord presence). No password or token is stored here.
const DISCORD_ID = ""; // put your Discord user ID between the quotes

(function () {
  if (!DISCORD_ID) return;
  const el = window.el;
  const art = el("img", { alt: "" }), label = el("small"), song = el("strong"), artist = el("span"), bar = el("i");
  const link = el("a", { className: "button", textContent: "Open in Spotify", target: "_blank", rel: "noopener" });
  const card = el("section", { className: "live", hidden: true },
    el("div", { className: "disc" }, art),
    el("div", { className: "info" }, label, song, artist, el("div", { className: "track" }, bar), link));
  document.querySelector("main").prepend(card);
  let now = null;
  const tick = () => {
    const t = now?.timestamps;
    bar.style.width = t ? `${Math.min(100, ((Date.now() - t.start) / (t.end - t.start)) * 100)}%` : "0";
  };
  async function load() {
    try {
      const r = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`, { cache: "no-store" });
      const { success, data } = await r.json();
      if (!success) return void (card.hidden = true);
      now = data.listening_to_spotify ? data.spotify : null;
      card.hidden = false;
      card.classList.toggle("playing", !!now);
      label.textContent = now ? "● Live on Spotify" : "Spotify";
      song.textContent = now ? now.song : "Nothing playing right now";
      artist.textContent = now ? now.artist : "";
      art.hidden = !now?.album_art_url;
      if (!art.hidden) art.src = now.album_art_url;
      link.hidden = !now?.track_id;
      if (now?.track_id) link.href = `https://open.spotify.com/track/${now.track_id}`;
      tick();
    } catch { card.hidden = true; }
  }
  load();
  setInterval(() => { if (!document.hidden) load(); }, 15000);
  setInterval(tick, 1000);
})();
