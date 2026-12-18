// "Paste a message": turns a copied chat message into a filled-in promise form.
// Works on the phone with no outside service. The optional AI button uses ai.js-style call below.
(() => {
  const config = window.VAADA_CONFIG || {};
  Object.assign(STRINGS, {
    pasteBtn:["📋 Paste a message","📋 मैसेज पेस्ट करें"],
    pasteTitle:["Paste a message","मैसेज पेस्ट करें"],
    pasteHelp:["Copy a WhatsApp or SMS message, paste it here, and Vowtrail fills in the promise, person, date and amount. Check it before saving.",
      "WhatsApp या SMS मैसेज कॉपी करके यहाँ पेस्ट करें। Vowtrail वादा, व्यक्ति, तारीख़ और रकम भर देगा। सहेजने से पहले जाँच लें।"],
    pasteHere:["Paste the message here","मैसेज यहाँ पेस्ट करें"], pasteFromClip:["Paste","पेस्ट"], pasteFill:["Fill the form","फ़ॉर्म भरें"],
    pasteEmpty:["Paste a message first.","पहले मैसेज पेस्ट करें।"],
    aiFill:["✨ Fill with AI","✨ AI से भरें"],
    aiNote:["AI sends this message to an AI service to read it. Needs sign-in. Up to 20 a day.","AI यह मैसेज पढ़ने के लिए AI सेवा को भेजता है। साइन इन ज़रूरी। दिन में 20 तक।"],
    aiSignIn:["Sign in (About → Settings) to use AI.","AI के लिए साइन इन करें (जानकारी → सेटिंग)।"],
    aiLimit:["You have used today's AI limit. Try tomorrow.","आज की AI सीमा पूरी हो गई। कल कोशिश करें।"],
    aiOff:["AI is not set up yet.","AI अभी चालू नहीं है।"], aiFail:["AI did not work. Check your internet.","AI नहीं चला। इंटरनेट जाँचें।"]
  });

  const MONTHS = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
  const WEEK = [["sunday","ravivar","itwar","रविवार"],["monday","somvar","सोमवार"],["tuesday","mangalvar","मंगलवार"],["wednesday","budhvar","बुधवार"],
    ["thursday","guruvar","veervar","गुरुवार"],["friday","shukravar","शुक्रवार"],["saturday","shanivar","शनिवार"]];
  // A day and month with no year means the next time that date comes round.
  const upcoming = (day, month, year) => {
    const now = new Date(), y = year ? (year < 100 ? 2000 + year : year) : now.getFullYear();
    let d = new Date(y, month, day);
    if (d.getMonth() !== month) return "";
    if (!year && iso(d) < plus(0)) d = new Date(y + 1, month, day);
    return iso(d);
  };

  function findDate(text){
    const s = " " + text.toLowerCase() + " ";
    let m = s.match(/\b(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?\b/);
    if (m && +m[2] >= 1 && +m[2] <= 12) { const d = upcoming(+m[1], +m[2] - 1, m[3] && +m[3]); if (d) return d; }
    m = s.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/) ||
        s.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{1,2})(?:st|nd|rd|th)?\b/);
    if (m) { const [day, mon] = isNaN(m[1]) ? [+m[2], m[1]] : [+m[1], m[2]]; const d = upcoming(day, MONTHS.indexOf(mon)); if (d) return d; }
    const plain = parseDate(text);
    if (plain) return plain;
    for (let n = 0; n < 7; n++) if (WEEK[n].some(w => s.includes(w))) return plus((n - new Date().getDay() + 7) % 7 || 7);
    if (/next month|agle mahine|अगले महीने/.test(s)) { const d = new Date(); d.setMonth(d.getMonth() + 1); return iso(d); }
    if (/\bkal\b|कल/.test(s)) return plus(1);
    return "";
  }

  function findAmount(text){
    const m = text.match(/(?:₹|\brs\.?|\binr)\s*([\d,]+(?:\.\d{1,2})?)/i) || text.match(/([\d,]+(?:\.\d{1,2})?)\s*(?:rupees?|rupaye|rs\b|₹|रुपये|रुपए)/i);
    const n = m ? Number(m[1].replace(/,/g, "")) : 0;
    return n > 0 && n <= 1e9 ? String(n) : "";
  }

  // WhatsApp copies look like "[12/12/26, 9:21 pm] Ravi: text" or "12/12/26, 9:21 pm - Ravi: text".
  const HEADER = /^\[?\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4},?\s+\d{1,2}[:.]\d{2}(?:[:.]\d{2})?\s*(?:[ap]\.?\s?m\.?)?\]?\s*[-–]?\s*([^:]{1,40}):\s*(.*)$/i;
  window.parseMessage = raw => {
    const lines = String(raw || "").split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    let who = "", parts = [];
    for (const line of lines) {
      const m = line.match(HEADER);
      if (m) { who = m[1].trim(); parts.push(m[2]); } else parts.push(line);
    }
    if (!who && lines.length) {
      const m = lines[0].match(/^([A-Za-zऀ-ॿ][A-Za-zऀ-ॿ .]{0,28}):\s+(.+)$/);
      if (m && m[1].trim().split(/\s+/).length <= 3) { who = m[1].trim(); parts[0] = m[2]; }
    }
    const text = parts.join(" ").replace(/\s+/g, " ").replace(/<media omitted>/gi, "").trim().slice(0, 300);
    const mine = /\bi(?:'ll| will| shall)\b|\bmain\b.*\b(dunga|dungi|karunga|karungi|aunga|bhejunga|de dunga)\b|मैं.*(दूँगा|दूंगा|करूँगा|करूंगा|आऊँगा|भेजूँगा)/i.test(text);
    const isMe = /^(you|me|आप)$/i.test(who);
    return {text, who: isMe ? "" : who, date: findDate(text), amount: findAmount(text), side: mine && (isMe || !who) ? "me" : "they"};
  };

  async function callAI(body){
    const token = window.signedInToken ? await signedInToken() : null;
    if (!token) throw Object.assign(new Error("sign in"), {why:"aiSignIn"});
    const reply = await fetch(config.url.replace(/\/+$/, "") + "/functions/v1/ai-assist", {method:"POST",
      headers:{apikey:config.key, Authorization:"Bearer " + token, "Content-Type":"application/json"},
      body:JSON.stringify({...body, text:body.text.slice(0, 2000), today:plus(0), lang})});
    if (reply.status === 429) throw Object.assign(new Error("limit"), {why:"aiLimit"});
    if (reply.status === 404) throw Object.assign(new Error("off"), {why:"aiOff"});
    if (!reply.ok) throw Object.assign(new Error("failed"), {why:"aiFail"});
    return reply.json();
  }
  window.aiPolish = async text => String((await callAI({mode:"polish", text})).text || "").slice(0, 4000);
  async function askAI(message){
    const r = await callAI({mode:"extract", text:message});
    // The answer is checked like anything typed by hand.
    return {text:String(r.text || "").slice(0, 300), who:String(r.who || "").slice(0, 40),
      date:/^\d{4}-\d\d-\d\d$/.test(r.date) ? r.date : "", amount:Number(r.amount) > 0 && Number(r.amount) <= 1e9 ? String(Number(r.amount)) : "",
      side:r.side === "me" ? "me" : "they"};
  }
  window.askAI = askAI;

  let sheet = null;
  const close = () => { sheet?.remove(); sheet = null; };
  function fill(found){
    if (!found.text) return toast(t("pasteEmpty"));
    close(); window.prefill = found; go("form");
  }

  window.openPaste = () => {
    close(); stopVoice();
    const box = h("textarea", {rows:"6", placeholder:t("pasteHere"), "aria-label":t("pasteHere")});
    const clip = navigator.clipboard && navigator.clipboard.readText && button(t("pasteFromClip"), async () => {
      try { box.value = await navigator.clipboard.readText(); } catch { box.focus(); }
    });
    const ai = config.url && button(t("aiFill"), async () => {
      if (!box.value.trim()) return toast(t("pasteEmpty"));
      ai.classList.add("busy");
      try { fill(await askAI(box.value)); }
      catch (e) { ai.classList.remove("busy"); toast(t(e.why || "aiFail")); }
    });
    const panel = h("div", {class:"panel", role:"dialog", "aria-modal":"true", "aria-label":t("pasteTitle")},
      h("div", {class:"padhead"}, h("b", {}, t("pasteTitle")), button("✕", close, "", {"aria-label":t("close")})),
      h("p", {class:"sub"}, t("pasteHelp")), box,
      h("div", {class:"row"}, clip, button(t("pasteFill"), () => box.value.trim() ? fill(parseMessage(box.value)) : toast(t("pasteEmpty")), "primary")),
      ai && h("div", {class:"row"}, ai), ai && h("p", {class:"sub"}, t("aiNote")));
    sheet = h("div", {class:"sheet", onclick:e => { if (e.target === sheet) close(); }}, panel);
    document.body.append(sheet);
    box.focus();
  };
  document.addEventListener("keydown", e => { if (sheet && e.key === "Escape") close(); });

  window.pasteButton = () => h("div", {class:"row", style:"margin-bottom:10px"}, button(t("pasteBtn"), openPaste));

  // A message shared to Vowtrail from another app arrives as ?share=<text> (see the Android share menu).
  const query = new URLSearchParams(location.search);
  if (query.has("share")) {
    const text = query.get("share").slice(0, 2000);
    history.replaceState(null, "", location.pathname + location.hash);
    // After every part of the app has loaded, so a later redraw does not empty the form.
    addEventListener("load", () => fill(parseMessage(text)));
  }
  render();
})();
