// "Confirm by link": the other person opens a link and says yes or suggests a new date.
(() => {
  const config = window.VAADA_CONFIG || {};
  const NAME = "vaada-myname";

  Object.assign(STRINGS, {
    askTitle:["Confirm by link","लिंक से पक्का करें"],
    askNote:["The promise and its date are saved online for 90 days. Anyone with the link can see them.","वादा और तारीख़ 90 दिन तक ऑनलाइन रहते हैं। लिंक वाला कोई भी इन्हें देख सकता है।"],
    yourName:["Your name (shown to them)","आपका नाम (उन्हें दिखेगा)"],
    makeLink:["Make a link","लिंक बनाएँ"], sendLink:["Send on WhatsApp","WhatsApp पर भेजें"], copyLink:["Copy link","लिंक कॉपी करें"],
    checkReply:["Check for reply","जवाब देखें"], waiting:["Waiting for their reply","जवाब का इंतज़ार है"],
    saidYes:["Confirmed","पक्का हुआ"], wantsDate:["Asks for a new date","नई तारीख़ माँगी है"],
    acceptDate:["Accept new date","नई तारीख़ मानें"], changed:["You changed this promise. Make a new link.","आपने वादा बदला है। नया लिंक बनाएँ।"],
    notReady:["Confirm links are not set up yet.","लिंक अभी चालू नहीं हैं।"],
    linkFail:["That did not work. Check your internet.","नहीं हो पाया। इंटरनेट जाँचें।"],
    linkGone:["This link has expired.","यह लिंक पुराना हो गया है।"],
    saysPaid:["Says they have paid","कहते हैं भुगतान कर दिया"], gotMoney:["Confirm I got it","मिल गया, पक्का करें"]
  });

  async function call(name, body) {
    const reply = await fetch(config.url.replace(/\/+$/, "") + "/rest/v1/rpc/" + name, {method:"POST", keepalive:true,
      headers:{apikey:config.key, "Content-Type":"application/json"}, body:JSON.stringify(body)});
    if (!reply.ok) throw Object.assign(new Error("request failed"), {status:reply.status});
    const text = await reply.text();
    return text ? JSON.parse(text) : null;
  }
  const failed = e => toast(t(e && e.status === 404 ? "notReady" : "linkFail"));
  const sentAs = i => i.date + "|" + i.text + (i.amount ? "|" + i.amount : "");
  const linkFor = i => new URL("confirm.html", location.href.split(/[?#]/)[0]).href + "#" + i.share.id + (lang === "hi" ? ".hi" : "");
  const remove = share => call("share_delete", {p_id:share.id, p_secret:share.secret}).catch(() => {});

  // Redraw only when nobody is typing, so a reply arriving never wipes what is being written.
  function redraw() {
    if (["home","detail"].includes(view.name) && !document.activeElement?.matches("input, textarea")) render();
  }

  // Copies the other person's answer onto the promise, and notes it in the history.
  function take(i, row) {
    if (!items.includes(i) || !i.share) return;
    if (!row) { delete i.share; save(); toast(t("linkGone")); return redraw(); }
    const answer = row.answer || "", newDate = row.new_date || "";
    if (answer === i.share.answer && newDate === i.share.newDate) return;
    Object.assign(i.share, {answer, newDate});
    if (answer) {
      const line = nameOf(i) + ": " + (answer === "yes" ? t("saidYes") : answer === "paid" ? t("saysPaid") : t("wantsDate") + " (" + nice(newDate) + ")");
      i.log.push(stamp() + " · " + line);
      if (!window.notifyPref || notifyPref("replies")) toast(line);
    }
    save(); redraw();
  }

  let lastCheck = 0;
  window.checkShares = async (only) => {
    if (!config.url || !only && Date.now() - lastCheck < 30000) return;
    if (!only) lastCheck = Date.now();
    for (const i of only ? [only] : items.filter(x => x.share && !x.done)) {
      try { take(i, await call("share_view", {p_id:i.share.id})); }
      catch (e) { if (only) failed(e); }
    }
  };

  async function make(i, name, btn, upi) {
    // With an amount, the link can also carry your UPI ID so they can pay from the page.
    if (upi && window.saveUpi && !saveUpi(upi, (window.myUpi && myUpi() || {}).name || name)) return toast(t("upiBad"));
    btn.classList.add("busy");
    try {
      try { localStorage.setItem(NAME, name); } catch {}
      const body = {p_body:i.text.slice(0, 300), p_from:name.slice(0, 40), p_due:i.date};
      const vpa = i.amount && window.myUpi && myUpi();
      const made = await call("share_create", i.amount ? {...body, p_amount:i.amount, p_upi:vpa ? vpa.id : ""} : body);
      if (i.share) remove(i.share);
      i.share = {id:made.id, secret:made.secret, sent:sentAs(i), answer:"", newDate:""};
      save(); render();
    } catch (e) { btn.classList.remove("busy"); failed(e); }
  }

  async function accept(i, btn) {
    btn.classList.add("busy");
    try {
      const row = await call("share_accept", {p_id:i.share.id, p_secret:i.share.secret});
      if (!row || row.answer !== "yes") return take(i, row); // they changed it meanwhile
      const from = i.date; i.date = row.due;
      Object.assign(i.share, {answer:"yes", newDate:"", sent:sentAs(i)});
      i.log.push(stamp() + " · " + t("acceptDate") + " (" + nice(i.date) + ")");
      noteMove(i, from);
      save(); render();
    } catch (e) { btn.classList.remove("busy"); failed(e); }
  }

  window.shareSection = i => {
    if (i.side !== "they" || i.done || !config.url) return [];
    const stale = i.share && i.share.sent !== sentAs(i);
    const title = h("h2", {}, t("askTitle"));
    if (!i.share || stale) {
      const name = h("input", {placeholder:t("yourName"), "aria-label":t("yourName"), maxlength:"40", value:read(NAME) || ""});
      const upi = i.amount > 0 && window.myUpi && h("input", {placeholder:t("upiId"), "aria-label":t("upiId"), autocomplete:"off", autocapitalize:"off",
        maxlength:"97", value:(myUpi() || {}).id || "", style:"margin-top:8px"});
      const btn = button(t("makeLink"), () => make(i, name.value.trim(), btn, upi ? upi.value.trim() : ""), "primary");
      return [title, stale && h("p", {class:"sub"}, t("changed")), name, upi, h("div", {class:"row"}, btn), h("p", {class:"sub"}, t("askNote"))];
    }
    const link = linkFor(i);
    const words = lang === "hi" ? `नमस्ते ${nameOf(i)}, कृपया पक्का करें: "${i.text}"${i.amount ? " (" + rupees(i.amount) + ")" : ""} (${nice(i.date)})। जवाब देने के लिए दबाएँ: ${link}`
      : `Hi ${nameOf(i)}, please confirm: "${i.text}"${i.amount ? " (" + rupees(i.amount) + ")" : ""} by ${nice(i.date)}. Tap to reply: ${link}`;
    const state = i.share.answer === "paid" ? "💵 " + t("saysPaid") : i.share.answer === "yes" ? "✓ " + t("saidYes")
      : i.share.answer === "date" ? "📅 " + t("wantsDate") + ": " + nice(i.share.newDate) : "⏳ " + t("waiting");
    const ok = i.share.answer === "date" && button(t("acceptDate"), () => accept(i, ok), "primary");
    return [title,
      h("div", {class:"card", role:"status"}, h("b", {}, state)),
      ok && h("div", {class:"row"}, ok),
      i.share.answer === "paid" && !i.done && h("div", {class:"row"}, button(t("gotMoney"), () => {
        const left = window.leftToPay ? leftToPay(i) : i.amount;
        if (left > 0) i.paid = (i.paid || []).concat({amount:left, on:plus(0)});
        i.done = true; i.doneOn = plus(0); i.log.push(stamp() + " · " + t("gotMoney"));
        if (save()) { celebrate(); toast(t("wellDone")); render(); }
      }, "primary")),
      h("div", {class:"row"}, h("a", {class:"btn" + (i.share.answer ? "" : " primary"), target:"_blank", rel:"noopener", href:(window.waTo ? waTo(i) : "https://wa.me/") + "?text=" + encodeURIComponent(words)}, t("sendLink"))),
      h("div", {class:"row"}, button(t("copyLink"), async () => {
        try { await navigator.clipboard.writeText(link); toast(t("copied")); } catch { toast(link); }
      }), button(t("checkReply"), async e => { const b = e.currentTarget; b.classList.add("busy"); try { await checkShares(i); } finally { b.classList.remove("busy"); } }))];
  };

  window.shareBadge = i => !i.share || i.done ? "" : i.share.answer === "paid" ? " · " + t("saysPaid") : i.share.answer === "yes" ? " · ✓ " + t("saidYes")
    : i.share.answer === "date" ? " · 📅 " + t("wantsDate") : "";

  // A deleted promise takes its link with it.
  const linked = () => new Map(items.filter(i => i.share).map(i => [i.id, i.share]));
  let known = linked();
  const original = window.save;
  window.save = function (...args) {
    const ok = original.apply(this, args);
    if (ok) {
      const ids = new Set(items.map(i => i.id));
      for (const [id, share] of known) if (!ids.has(id)) remove(share);
      known = linked();
    }
    return ok;
  };

  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkShares(); });
  render();
  checkShares();
})();
