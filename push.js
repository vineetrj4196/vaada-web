// Phone reminders: a notification at 9 AM when promises are due or late.
// Only the due dates of open promises are sent online, never what the promise says.
(() => {
  const config = window.VAADA_CONFIG || {};
  const ON = "vaada-push";
  Object.assign(STRINGS, {
    pushTitle:["Phone reminders","फ़ोन रिमाइंडर"],
    pushNote:["A notification at 9 AM when promises are due today or late. Only the due dates are saved online, not what the promise says.",
      "जब वादे आज के हों या देर हो, सुबह 9 बजे सूचना। सिर्फ़ तारीख़ें ऑनलाइन रहती हैं, वादे की बात नहीं।"],
    pushOn:["Reminders are on","रिमाइंडर चालू हैं"], pushOff:["Turn on reminders","रिमाइंडर चालू करें"], pushStop:["Turn off","बंद करें"],
    pushIphone:["iPhone: first add Vowtrail to the Home Screen (Share → Add to Home Screen) and open it from there.",
      "iPhone: पहले Vowtrail को Home Screen पर जोड़ें (Share → Add to Home Screen) और वहीं से खोलें।"],
    pushNo:["This browser cannot show reminders.","यह ब्राउज़र रिमाइंडर नहीं दिखा सकता।"],
    pushBlocked:["Notifications are blocked. Allow them for Vowtrail in your phone settings.","सूचनाएँ बंद हैं। फ़ोन की सेटिंग में Vowtrail के लिए चालू करें।"],
    pushFail:["Could not turn on reminders. Check your internet.","रिमाइंडर चालू नहीं हुए। इंटरनेट जाँचें।"]
  });

  const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const iphoneBrowser = () => /iphone|ipad/i.test(navigator.userAgent) && !navigator.standalone;
  const isOn = () => { try { return localStorage.getItem(ON) === "1"; } catch { return false; } };
  const key = s => { const b = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - s.length % 4) % 4)); return Uint8Array.from(b, c => c.charCodeAt(0)); };

  async function rpc(name, body){
    const reply = await fetch(config.url.replace(/\/+$/, "") + "/rest/v1/rpc/" + name, {method:"POST", keepalive:true,
      headers:{apikey:config.key, "Content-Type":"application/json"}, body:JSON.stringify(body)});
    if (!reply.ok) throw Object.assign(new Error("failed"), {status:reply.status});
  }
  async function current(){ return (await navigator.serviceWorker.ready).pushManager.getSubscription(); }

  // Sends the due dates of open promises. Called after every save while reminders are on.
  window.pushSync = async (strict) => {
    if (!isOn() || !supported()) return;
    try {
      const sub = await current();
      if (!sub) { localStorage.removeItem(ON); return; }
      const json = sub.toJSON();
      const dates = [...new Set(items.filter(i => !i.done).map(i => i.date))].sort().slice(0, 200);
      await rpc("push_save", {p_endpoint:json.endpoint, p_p256dh:json.keys.p256dh, p_auth:json.keys.auth,
        p_dates:dates, p_lang:lang, p_tz:-new Date().getTimezoneOffset()});
    } catch (e) { if (strict) throw e; } // otherwise tried again on the next save
  };

  async function turnOn(btn){
    if (Notification.permission === "denied") return toast(t("pushBlocked"));
    btn.classList.add("busy");
    try {
      if (await Notification.requestPermission() !== "granted") { btn.classList.remove("busy"); return toast(t("pushBlocked")); }
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:key(config.push)});
      localStorage.setItem(ON, "1");
      await pushSync(true);
      toast(t("pushOn")); render();
    } catch { try { localStorage.removeItem(ON); } catch {} btn.classList.remove("busy"); toast(t("pushFail")); }
  }
  async function turnOff(){
    try { localStorage.removeItem(ON); } catch {}
    try {
      const sub = await current();
      if (sub) { await rpc("push_remove", {p_endpoint:sub.endpoint}).catch(() => {}); await sub.unsubscribe(); }
    } catch {}
    render();
  }

  // For the Settings switch.
  window.pushControl = {supported, iphoneBrowser, isOn, turnOn, turnOff};
  window.pushSection = () => {
    if (!config.url || !config.push) return [];
    const head = [h("h2", {}, t("pushTitle")), h("p", {class:"sub"}, t("pushNote"))];
    if (iphoneBrowser() && !("PushManager" in window)) return [...head, h("p", {class:"sub"}, t("pushIphone"))];
    if (!supported()) return [...head, h("p", {class:"sub"}, t("pushNo"))];
    if (isOn()) return [...head, h("div", {class:"row"}, h("div", {class:"card", role:"status", style:"margin:0"}, h("b", {}, "🔔 " + t("pushOn"))), button(t("pushStop"), turnOff))];
    const btn = button("🔔 " + t("pushOff"), () => turnOn(btn), "primary");
    return [...head, h("div", {class:"row"}, btn)];
  };

  // Keep the server's dates in step, a little after each change.
  let timer;
  const original = window.save;
  window.save = function (...args) {
    const ok = original.apply(this, args);
    if (ok && isOn()) { clearTimeout(timer); timer = setTimeout(pushSync, 3000); }
    return ok;
  };
  // Once a day is enough when nothing changes, so a done promise stops reminding.
  pushSync();
})();
