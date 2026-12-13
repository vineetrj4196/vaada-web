// Counts each time Vaada is opened. Sends a random number and nothing typed by the person.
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
    usageNote:["When you open it, Vaada sends a random number for this phone, whether it opened as an app or in a browser, and which shared link you came from, so the maker can count users. Nothing you type is included.",
      "खोलने पर Vaada एक बेतरतीब नंबर, ऐप या ब्राउज़र, और किस लिंक से आए यह भेजता है। आपका लिखा कुछ नहीं जाता।"],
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

  document.addEventListener("visibilitychange", () => { if (!document.hidden) countOpen(); });
  countOpen();
  if (view.name === "settings") render();
})();
