// Whole-site language switch. Each pair is [English, Persian].
(function () {
  const P = [["Home","خانه"],["Favorites","علاقه‌مندی‌ها"],["Music","موسیقی"],["Christmas","کریسمس"],["Yalda","یلدا"],["Bahargan","بهارگان"],["All","همه"],["Tree","درخت"],["Presents","کادوها"],["Room","اتاق"],["Card","کارت"],["Games","بازی‌ها"],["Secrets","رازها"],["SpongeBob","باب اسفنجی"],["Fal","فال"],["Sofreh","سفره"],["Game","بازی"],["Wish","آرزو"],["Editor","ویرایشگر"],["Mailbox","صندوق نامه"],["Password","رمز"],["Unlock","باز کردن"],
  ["Hang a letter for me","برایم نامه آویزان کن"],["Open one, then the advent doors","کادوها و درهای شمارش"],["Decorate it your way","به سلیقهٔ خودت بچین"],["Make one and save it","بساز و ذخیره کن"],["Write me a letter","برایم نامه بنویس"],["Name","اسم"],["Font","فونت"],["Letter","نامه"],["Put a gift in the envelope","یک کادو داخل پاکت بگذار"],["Seal the letter","مُهر کردن نامه"],["Save changes","ذخیرهٔ تغییرات"],["Read my letter","خواندن نامهٔ من"],["Close","بستن"],["No letters on the tree yet.","هنوز نامه‌ای روی درخت نیست."],["1 sealed letter is on the tree.","۱ نامهٔ مُهرشده روی درخت است."],
  ["Decorate the room","اتاق را تزئین کن"],["Tap to add, then drag into place.","بزن تا اضافه شود، بعد بکش سر جایش."],["Remove selected","حذف انتخاب‌شده"],["Empty the room","خالی کردن اتاق"],["Pixel night","شب پیکسلی"],["Cozy night","شب دنج"],["Snowy day","روز برفی"],["Sunset","غروب"],["Your presents","کادوهای تو"],["Tap to open.","برای باز کردن بزن."],["Make a card","کارت بساز"],["How well do you know me?","چقدر مرا می‌شناسی؟"],["Catch the gifts","کادوها را بگیر"],["Easter eggs","چیزهای پنهان"],
  ["Picture","تصویر"],["Color","رنگ"],["Red","قرمز"],["Green","سبز"],["Night blue","آبی شب"],["Plum","بنفش"],["Pixel room","اتاق پیکسلی"],["Fireplace","کنار شومینه"],["Yalda night","شب یلدا"],["Bikini Bottom","بیکینی باتم"],["Handwriting","دست‌خط"],["To","برای"],["From","از طرف"],["Message","متن"],["Download card","دانلود کارت"],
  ["Fal-e Hafez","فال حافظ"],["Get a fal","فال بگیر"],["Next fal","فال بعدی"],["Make a wish in your heart, then press the button.","نیت کن، بعد دکمه را بزن."],["Meaning","تفسیر"],["Happy Yalda. The longest night of the year, together.","شب یلدا مبارک. بلندترین شب سال، کنار هم."],["Hafez reading","فال حافظ بگیر"],["Set the Yalda spread","سفرهٔ یلدا بچین"],["Catch pomegranates","انار بگیر"],["Make a greeting card","کارت تبریک بساز"],["Tap an item, then drag it into place.","روی هر چیز بزن، بعد بکشش سر جایش."],["Clear the table","سفره را خالی کن"],["Catch the pomegranates","انارها را بگیر"],["Tap the pomegranates.","روی انارها بزن."],["Start","شروع"],["Christmas in Bikini Bottom","کریسمس در بیکینی باتم"]];
  let lang = "fa";
  try { lang = localStorage.getItem("lang") || "fa"; } catch {}
  document.documentElement.lang = lang;
  const map = new Map(P.map(([en, fa]) => (lang === "fa" ? [en, fa] : [fa, en])));
  const tr = (s) => { const t = s.trim(); return map.has(t) ? s.replace(t, map.get(t)) : s; };
  function walk(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = root.nodeType === 3 ? [root] : [];
    while (w.nextNode()) nodes.push(w.currentNode);
    for (const n of nodes) { const next = tr(n.data); if (next !== n.data) { if (n.parentNode.tagName === "OPTION" && !n.parentNode.hasAttribute("value")) n.parentNode.value = n.data; n.data = next; } }
  }
  const run = () => {
    walk(document.body);
    new MutationObserver((list) => list.forEach((m) => (m.type === "characterData" ? walk(m.target) : m.addedNodes.forEach(walk)))).observe(document.body, { childList: true, subtree: true, characterData: true });
    document.body.append(Object.assign(document.createElement("button"), { type: "button", className: "lang", textContent: lang === "fa" ? "EN" : "فارسی", onclick: () => { try { localStorage.setItem("lang", lang === "fa" ? "en" : "fa"); } catch {} location.reload(); } }));
  };
  run();
})();
