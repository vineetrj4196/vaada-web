// Records opens and which screens and buttons are used. Never anything typed by the person.
(() => {
  const config = window.VAADA_CONFIG || {};
  const DEVICE = "vaada-device", COUNTED = "vaada-counted", OFF = "vaada-nocount", FROM = "vaada-from";
  const GAP = 30 * 60 * 1000; // coming back within half an hour is the same visit

  // A shared link can end with ?from=name to show where people came from. The first one is kept.
  const query = new URLSearchParams(location.search), from = (query.get("from") || "").toLowerCase();
  if (query.has("from")) {
    if (/^[a-z0-9-]{1,20}$/.test(from) && !read(FROM)) try { localStorage.setItem(FROM, from); } catch {}
    query.delete("from");
    history.replaceState(null, "", location.pathname + (query.toString() ? "?" + query : "") + location.hash);
  }

  Object.assign(STRINGS, {
    usage:["Usage count","उपयोग की गिनती"],
    usageNote:["Vowtrail records which screens and buttons you use, your country and time zone, app or browser, and which shared link you came from. If you are signed in, this is linked to your email so the maker can see how the app is used. What you type is not included. You can turn this off.",
      "Vowtrail दर्ज करता है कि आप कौन से स्क्रीन और बटन इस्तेमाल करते हैं, आपका देश और टाइम ज़ोन, ऐप या ब्राउज़र, और किस लिंक से आए। साइन इन होने पर यह आपके ईमेल से जुड़ता है। आपका लिखा कुछ नहीं जाता। आप इसे बंद कर सकते हैं।"],
    gotIt:["OK","ठीक है"], settings:["Settings","सेटिंग"], prefs:["Settings","सेटिंग"],
    countOn:["Counting is on","गिनती चालू है"], countOff:["Counting is off","गिनती बंद है"]
  });

  let sending = false;
  window.countOpen = async () => {
    // Only the real website counts, not a copy being tested on a computer.
    if (sending || !config.url || !config.key || location.protocol !== "https:" && !window.countForTest) return;
    if (read(OFF) || Date.now() - Number(read(COUNTED) || 0) < GAP) return;
    sending = true;
    try {
      let device = read(DEVICE);
      if (!device) { device = crypto.randomUUID(); localStorage.setItem(DEVICE, device); }
      const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone || document.referrer.startsWith("android-app://");
      const reply = await fetch(config.url.replace(/\/+$/, "") + "/rest/v1/opens", {method:"POST", keepalive:true,
        headers:{apikey:config.key, "Content-Type":"application/json", Prefer:"return=minimal"},
        body:JSON.stringify({device, mode: installed ? "app" : "browser", source: read(FROM) || undefined})});
      // 409: the table still allows only one row per day.
      if (reply.ok || reply.status === 409) localStorage.setItem(COUNTED, String(Date.now()));
    } catch {} // counting must never disturb the app
    sending = false;
  };

  window.statsSection = () => {
    const on = !read(OFF);
    return [h("h2", {}, t("usage")), h("p", {class:"sub"}, t("usageNote")),
      h("div", {class:"row"}, button(t(on ? "countOn" : "countOff"), () => {
        try { if (on) localStorage.setItem(OFF, "1"); else localStorage.removeItem(OFF); } catch {}
        render(); countOpen();
      }, "", {"aria-pressed":String(on)}))];
  };

  // A message set on the admin page, shown until the person closes it.
  const SEEN = "vaada-notice-seen";
  window.showNotice = async () => {
    if (!config.url || !config.key) return;
    try {
      const reply = await fetch(config.url.replace(/\/+$/, "") + "/rest/v1/notice?select=message,active&id=eq.1", {headers:{apikey:config.key}});
      if (!reply.ok) return;
      const row = (await reply.json())[0], text = row && row.active ? String(row.message) : "";
      document.getElementById("notice")?.remove();
      if (!text || read(SEEN) === text) return;
      const bar = h("div", {id:"notice", role:"status", style:"display:flex;gap:10px;align-items:center;max-width:640px;margin:8px auto 0;padding:8px 8px 8px 16px;border-radius:16px;background:var(--tint);font-weight:600"},
        h("span", {style:"flex:1;min-width:0;overflow-wrap:anywhere"}, text),
        button("✕", () => { try { localStorage.setItem(SEEN, text); } catch {} bar.remove(); }, "", {"aria-label":"Close"}));
      document.getElementById("app").before(bar);
    } catch {} // the app works without it
  };
  showNotice();

  // What people do in the app: screen and button names only, sent a few at a time.
  let queue = [], timer;
  const newDevice = () => {
    let device = read(DEVICE);
    if (!device) { device = crypto.randomUUID(); localStorage.setItem(DEVICE, device); }
    return device;
  };
  window.sendEvents = async () => {
    clearTimeout(timer);
    if (!queue.length || !config.url || !config.key) return;
    const rows = queue.splice(0);
    const headers = {apikey:config.key, "Content-Type":"application/json", Prefer:"return=minimal"};
    try {
      // Signed in: the database notes who it was from the sign-in proof.
      const session = JSON.parse(read("vaada-session") || "null");
      if (session && session.expires > Date.now()) headers.Authorization = "Bearer " + session.access;
      await fetch(config.url.replace(/\/+$/, "") + "/rest/v1/events", {method:"POST", keepalive:true, headers, body:JSON.stringify(rows)});
    } catch {} // lost counts are fine; the app must not be disturbed
  };
  function track(kind, name){
    if (read(OFF) || location.protocol !== "https:" && !window.countForTest) return;
    try {
      const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone || document.referrer.startsWith("android-app://");
      queue.push({device:newDevice(), kind, name, mode:installed ? "app" : "browser", source:read(FROM) || null,
        tz:(Intl.DateTimeFormat().resolvedOptions().timeZone || "").slice(0, 40)});
    } catch { return; }
    if (queue.length >= 20) return sendEvents();
    clearTimeout(timer); timer = setTimeout(sendEvents, 2000);
  }

  // Watch the app's own actions without changing what they do.
  function watch(fn, before){
    const original = window[fn];
    if (typeof original === "function") window[fn] = function (...args) { try { before(...args); } catch {} return original.apply(this, args); };
  }
  watch("go", name => track("screen", name));
  watch("listen", () => track("action", "speak"));
  watch("readAloud", () => track("action", "listen"));
  watch("openQuick", () => track("action", "quick_expense"));
  watch("saveBackup", () => track("action", "backup"));
  watch("restore", () => track("action", "restore"));
  watch("exportCsv", () => track("action", "export_expenses"));
  // "seen" and "spendSeen" hold what was saved last time, so the difference is what just happened.
  watch("save", () => {
    const now = new Set(items.map(i => i.id));
    if (items.some(i => !seen.has(i.id))) track("action", "promise_added");
    if ([...seen.keys()].some(id => !now.has(id))) track("action", "promise_deleted");
    if (items.some(i => i.done && seen.has(i.id) && !JSON.parse(seen.get(i.id)).done)) track("action", "promise_done");
  });
  watch("saveExpenses", () => {
    const now = new Set(expenses.map(e => e.id));
    if (expenses.some(e => !spendSeen.has(e.id))) track("action", "expense_added");
    if ([...spendSeen.keys()].some(id => !now.has(id))) track("action", "expense_deleted");
  });
  document.addEventListener("click", e => {
    const link = e.target.closest?.("a[href]");
    if (!link) return;
    if (link.href.startsWith("https://wa.me/")) track("link", "whatsapp");
    else if (link.href.startsWith("https://calendar.google.com/")) track("link", "google_calendar");
  }, true);

  // Tell people once, in the app, what is recorded.
  if (!read("vaada-told") && !read(OFF)) {
    const bar = h("div", {id:"told", role:"status", style:"max-width:640px;margin:8px auto 0;padding:10px 14px;border-radius:16px;background:var(--tint);font-size:.9rem"},
      h("div", {}, t("usageNote")),
      h("div", {class:"row"},
        button(t("gotIt"), () => { try { localStorage.setItem("vaada-told", "1"); } catch {} bar.remove(); }),
        button(t("prefs"), () => window.openPrefs ? openPrefs() : go("settings"))));
    document.getElementById("app").before(bar);
  }

  document.addEventListener("visibilitychange", () => { if (document.hidden) sendEvents(); else countOpen(); });
  countOpen();
  track("screen", view.name);
  if (view.name === "settings") render();
})();
