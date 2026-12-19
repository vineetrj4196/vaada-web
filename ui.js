// Interactions on top of the screens: swipe to finish, counting tiles, a kept-on-time ring,
// colourful avatars, cards that come in one by one, and a welcome tour for new people.
(() => {
  const TOUR = "vaada-welcome", TIP = "vaada-swipetip";
  Object.assign(STRINGS, {
    swipeDone:["Done","पूरा"], swipeTip:["Tip: swipe a promise right to mark it done","टिप: वादा पूरा करने के लिए उसे दाईं ओर खिसकाएँ"],
    keptRing:["on time","समय पर"], undoDone:["Marked done","पूरा किया"],
    tourNext:["Next","आगे"], tourSkip:["Skip","छोड़ें"], tourGo:["Add my first promise","पहला वादा जोड़ें"],
    t1h:["1. Save it in seconds","1. सेकंडों में सहेजें"], t1p:["Ravi says “I will return your ₹2,000 by Friday”. Tap Add, or paste his WhatsApp message, and it is saved.","रवि कहता है “शुक्रवार तक तुम्हारे ₹2,000 लौटा दूँगा”। जोड़ें दबाएँ, या उसका WhatsApp मैसेज पेस्ट करें, बस।"],
    t2h:["2. Vowtrail remembers","2. Vowtrail याद रखता है"], t2p:["On Friday it shows in Today, and your phone can remind you at 9 AM. You never have to remember.","शुक्रवार को यह आज में दिखेगा, और फ़ोन सुबह 9 बजे याद दिला सकता है। आपको याद नहीं रखना।"],
    t3h:["3. Follow up in one tap","3. एक टैप में याद दिलाएँ"], t3p:["Send a polite WhatsApp reminder or a link. Ravi taps “Yes” or “I have paid”, and your app updates.","नरम WhatsApp संदेश या लिंक भेजें। रवि “हाँ” या “भुगतान कर दिया” दबाए, और आपका ऐप अपडेट हो जाए।"],
    tourSample:["Show me an example","उदाहरण दिखाएँ"], snoozeS:["Snooze","बाद में"], thanksS:["Say thanks","धन्यवाद कहें"]
  });

  // One fixed colour per person, so the same name always looks the same.
  const COLORS = [["#e8eafd","#4338ca"],["#e6efff","#2563eb"],["#f3e8ff","#7c3aed"],["#fff1e0","#c2410c"],["#e0f7fa","#0e7490"],["#fde8ef","#be185d"]];
  const DARK = [["#1f2550","#6d6af5"],["#172554","#93b4ff"],["#2e1065","#c4a5ff"],["#431407","#ffb07a"],["#083344","#67e3f0"],["#500724","#ff9cc0"]];
  const colorFor = name => {
    let n = 0; for (const ch of name.toLowerCase()) n = (n * 31 + ch.codePointAt(0)) >>> 0;
    return ((document.documentElement.dataset.theme ? document.documentElement.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches) ? DARK : COLORS)[n % COLORS.length];
  };

  const card0 = window.card;
  window.card = i => { const el = card0(i); el.dataset.id = i.id; return el; };

  // Count a tile up from its last value, so a change is easy to notice.
  const lastCount = {};
  function countUp(el, key, to){
    const from = key in lastCount ? lastCount[key] : 0;
    lastCount[key] = to;
    if (from === to) return;
    const start = performance.now(), time = 500;
    const step = now => {
      const k = Math.min(1, (now - start) / time);
      el.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(step); else { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
    };
    requestAnimationFrame(step);
  }

  function keptRing(hero){
    const done = items.filter(i => i.done && i.doneOn);
    if (done.length < 1) return;
    const kept = Math.round(done.filter(i => i.doneOn <= i.date).length / done.length * 100);
    const r = 27, len = 2 * Math.PI * r;
    const ring = h("div", {class:"ring", role:"img", "aria-label":kept + "% " + t("keptRing")});
    ring.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="track" cx="32" cy="32" r="${r}"/><circle class="fill" cx="32" cy="32" r="${r}" stroke-dasharray="${len}" stroke-dashoffset="${len}"/></svg>`;
    ring.append(h("div", {}, h("b", {}, kept + "%"), h("span", {}, t("keptRing"))));
    hero.classList.add("has-ring");
    hero.append(ring);
    requestAnimationFrame(() => requestAnimationFrame(() => ring.querySelector(".fill").style.strokeDashoffset = String(len * (1 - kept / 100))));
  }

  // Swipe a promise card to the right to finish it. A tap still opens it.
  function swipeable(el){
    const i = items.find(x => x.id === Number(el.dataset.id));
    if (!i || i.done || el.parentElement.classList.contains("swipe")) return;
    const wrap = h("div", {class:"swipe"}, h("div", {class:"hint", "aria-hidden":"true"}, h("i", {style:"font-style:normal"}, "✓"), t("swipeDone")),
      h("div", {class:"hint left", "aria-hidden":"true"}, t("snoozeS"), h("i", {style:"font-style:normal"}, "⏰")));
    el.replaceWith(wrap); wrap.append(el);
    let x0 = null, y0 = 0, dx = 0, moved = false, dir = 0;
    el.addEventListener("pointerdown", e => { if (e.button) return; x0 = e.clientX; y0 = e.clientY; dx = 0; moved = false; dir = 0; });
    el.addEventListener("pointermove", e => {
      if (x0 === null) return;
      const mx = e.clientX - x0, my = e.clientY - y0;
      if (!moved && Math.abs(my) > 10 && Math.abs(my) > Math.abs(mx)) { x0 = null; return; } // scrolling
      if (!moved && Math.abs(mx) > 10) { moved = true; dir = mx > 0 ? 1 : -1; el.setPointerCapture(e.pointerId); wrap.classList.add("dragging", dir > 0 ? "right" : "leftgo"); el.style.transition = "none"; }
      if (!moved) return;
      dx = dir > 0 ? Math.max(0, mx) : Math.min(0, mx);
      el.style.transform = `translateX(${dx}px)`;
      const ready = Math.abs(dx) > Math.min(120, wrap.offsetWidth * 0.35);
      if (ready !== wrap.classList.contains("ready")) { wrap.classList.toggle("ready", ready); if (ready) buzz(); }
    });
    const end = () => {
      if (x0 === null) return;
      x0 = null;
      if (!moved) return;
      el.style.transition = "transform .25s ease-out";
      if (wrap.classList.contains("ready") && dir > 0) {
        el.style.transform = "translateX(110%)";
        setTimeout(() => finish(i, wrap), 220);
      } else {
        el.style.transform = ""; wrap.classList.remove("dragging", "ready", "right", "leftgo");
        if (dir < 0 && Math.abs(dx) > Math.min(120, wrap.offsetWidth * 0.35) && window.openSnooze) setTimeout(() => openSnooze(i), 150);
      }
      // Stops the tap that ends a swipe from opening the promise.
      el.addEventListener("click", e => { e.stopPropagation(); e.preventDefault(); }, {capture:true, once:true});
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", () => { if (x0 !== null && moved) { el.style.transform = ""; wrap.classList.remove("dragging", "ready"); } x0 = null; });
  }

  function finish(i, wrap){
    const before = {done:i.done, doneOn:i.doneOn, log:i.log.length};
    i.done = true; i.doneOn = plus(0);
    i.log.push(stamp() + " · " + t("markDone"));
    if (!save()) { Object.assign(i, {done:before.done, doneOn:before.doneOn}); i.log.length = before.log; return render(); }
    try { localStorage.setItem(TIP, "1"); } catch {}
    celebrate(); wrap.classList.add("gone");
    setTimeout(() => {
      render();
      document.getElementById("undo")?.remove();
      const thanks = i.side === "they" && !i.sample && window.waTo && h("a", {class:"btn", target:"_blank", rel:"noopener",
        href:waTo(i) + "?text=" + encodeURIComponent(`${t("thanksMsg")}, ${nameOf(i)} 🙏 ("${i.text}")`)}, t("thanksS"));
      const bar = h("div", {id:"undo", role:"status"}, h("span", {}, "🎉 " + t("undoDone")), thanks || null, button(t("undo"), () => {
        i.done = before.done; i.doneOn = before.doneOn; i.log.length = before.log;
        save(); bar.remove(); render();
      }));
      document.body.append(bar);
      setTimeout(() => bar.remove(), 6000);
    }, 330);
  }

  // Welcome tour, shown once to someone with nothing saved yet.
  function tour(){
    let step = 0;
    const steps = [["🤝","t1h","t1p"],["⏰","t2h","t2p"],["🔗","t3h","t3p"]];
    const close = go2 => { try { localStorage.setItem(TOUR, "1"); } catch {} box.remove(); if (go2 === "sample") { if (window.addSample) addSample(); go("home"); } else if (go2) go("form"); };
    const body = h("div");
    const panel = h("div", {class:"panel", role:"dialog", "aria-modal":"true", "aria-label":"Vowtrail"}, body);
    const box = h("div", {class:"tour"}, panel);
    const draw = () => {
      const [emoji, head, text] = steps[step], last = step === steps.length - 1;
      body.replaceChildren(h("div", {class:"step"}, h("span", {class:"big", "aria-hidden":"true"}, emoji), h("h2", {}, t(head)), h("p", {}, t(text))),
        h("div", {class:"dots", "aria-hidden":"true"}, ...steps.map((_, n) => h("span", {class:n === step ? "on" : ""}))),
        h("div", {class:"row"}, last && !items.length ? button(t("tourSample"), () => close("sample")) : button(t("tourSkip"), () => close(false)),
          button(last ? t("tourGo") : t("tourNext"), () => { if (last) close(true); else { step++; buzz(); draw(); } }, "primary")));
      body.querySelector(".primary").focus();
    };
    // Swipe left or right inside the tour to move between steps.
    let sx = null;
    panel.addEventListener("pointerdown", e => sx = e.clientX);
    panel.addEventListener("pointerup", e => {
      if (sx === null) return;
      const d = e.clientX - sx; sx = null;
      if (d < -50 && step < steps.length - 1) { step++; draw(); } else if (d > 50 && step > 0) { step--; draw(); }
    });
    document.addEventListener("keydown", function esc(e){ if (e.key === "Escape" && box.isConnected) { close(false); document.removeEventListener("keydown", esc); } });
    document.body.append(box);
    draw();
  }

  // While any pop-up (What's new, Quick expense, Paste, Snooze, the tour...) is open, the page behind it stays still.
  // position:fixed is what stops iPhone Safari from scrolling the page underneath.
  let lockedAt = null;
  function lockCheck(){
    const open = !!document.querySelector(".sheet, .tour");
    if (open && lockedAt === null) {
      lockedAt = window.scrollY;
      Object.assign(document.body.style, {position:"fixed", top:-lockedAt + "px", left:"0", right:"0", overflow:"hidden"});
      document.documentElement.classList.add("locked");
    } else if (!open && lockedAt !== null) {
      const y = lockedAt; lockedAt = null;
      Object.assign(document.body.style, {position:"", top:"", left:"", right:"", overflow:""});
      document.documentElement.classList.remove("locked");
      window.scrollTo(0, y);
    }
  }
  new MutationObserver(lockCheck).observe(document.body, {childList:true});
  window.openTour = tour;
  let lastPlace = "";
  const render0 = window.render;
  window.render = function (...args) {
    const out = render0.apply(this, args);
    try {
      const app = document.getElementById("app"), place = app.dataset.place, fresh = place !== lastPlace;
      lastPlace = place;
      // Cards rise one by one when a screen opens, not on every small redraw.
      if (fresh) [...app.querySelectorAll(".item, .card, .tiles button, .hero")].slice(0, 14).forEach((el, n) => { el.classList.add("rise"); el.style.setProperty("--i", n); });
      app.querySelectorAll(".item .avatar").forEach(a => {
        const name = a.closest(".item")?.querySelector("b")?.textContent;
        const who = a.closest(".item")?.querySelector(".sub")?.textContent.split(" · ")[0];
        if (a.textContent.length === 1 && /\p{L}/u.test(a.textContent) && (who || name)) { const [bg, fg] = colorFor(who || name); a.style.background = bg; a.style.color = fg; }
      });
      if (view.name === "home") {
        const hero = app.querySelector(".hero");
        if (hero) {
          const small = hero.querySelector("small");
          if (small && small.textContent.endsWith("👋")) small.innerHTML = small.textContent.slice(0, -2).trimEnd().replace(/[&<>]/g, "") + ' <span class="wave">👋</span>';
          keptRing(hero);
        }
        app.querySelectorAll(".tiles button").forEach(b => { const num = b.querySelector("b"); if (num) countUp(num, b.dataset.tile, Number(num.textContent) || 0); });
        // An empty list gets clear next steps instead of only a sentence.
        const empty = app.querySelector(".empty");
        if (empty && !filter && !empty.querySelector(".row")) empty.append(h("div", {class:"row"},
          button("＋ " + t("addNew"), () => go("form"), "primary"),
          window.openPaste && button("📋 " + t("pasteTitle"), () => { go("form"); openPaste(); })));
        const open = [...app.querySelectorAll(".item[data-id]")];
        open.forEach(swipeable);
        let tipShown = false;
        try { tipShown = !!localStorage.getItem(TIP); } catch {}
        const first = app.querySelector(".swipe");
        if (first && !tipShown && !app.querySelector(".swipetip")) first.before(h("div", {class:"swipetip"}, h("i", {"aria-hidden":"true"}, "👉"), t("swipeTip")));
      }
    } catch {} // looks are extra; the app must keep working
    return out;
  };

  render();
  let seen = false;
  try { seen = !!localStorage.getItem(TOUR); } catch {}
  if (!seen && !items.length && !new URLSearchParams(location.search).size && (!window.isSignedIn || isSignedIn())) tour();
})();
