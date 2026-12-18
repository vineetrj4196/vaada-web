// "Complaint helper": writes a complaint from a promise and its history. Nothing is sent by the app.
(() => {
  Object.assign(STRINGS, {
    cmpTitle:["Complaint helper","शिकायत सहायक"],
    cmpNote:["For a shop, company or service that has not done what it promised. Free.","दुकान, कंपनी या सेवा जिसने वादा पूरा नहीं किया। मुफ़्त।"],
    cmpOpen:["Write a complaint","शिकायत लिखें"], cmpCompany:["Company or person","कंपनी या व्यक्ति"],
    cmpTicket:["Ticket or order number (if any)","टिकट या ऑर्डर नंबर (अगर हो)"],
    cmpCall:["Call consumer helpline 1915","उपभोक्ता हेल्पलाइन 1915 पर कॉल करें"],
    cmpSite:["consumerhelpline.gov.in","consumerhelpline.gov.in"],
    cmpAI:["✨ Improve with AI","✨ AI से बेहतर करें"],
    cmpAINote:["Sends this complaint to an AI service to reword it. Needs sign-in.","इसे बेहतर लिखने के लिए शिकायत AI सेवा को भेजी जाती है। साइन इन ज़रूरी।"],
    cmpCheck:["Check the message before sending. 1915 is India's National Consumer Helpline.","भेजने से पहले संदेश जाँच लें। 1915 भारत की राष्ट्रीय उपभोक्ता हेल्पलाइन है।"]
  });

  let openFor = null;

  function draft(i, company, ticket){
    const lines = i.log.filter(e => typeof e === "string").slice(-10).map(e => "- " + e);
    const photos = i.log.filter(e => typeof e !== "string").length;
    const late = Math.round((new Date(plus(0) + "T00:00") - new Date(i.date + "T00:00")) / 86400000);
    const hi = lang === "hi";
    return [
      hi ? "विषय: वादा पूरा न होने की शिकायत" : "Subject: Complaint about a promise not kept",
      "",
      (hi ? "सेवा में: " : "To: ") + company,
      ticket && (hi ? "टिकट / ऑर्डर नंबर: " : "Ticket / order number: ") + ticket,
      "",
      hi ? `यह वादा किया गया था: "${i.text}"। तय तारीख़ ${nice(i.date)} थी।` : `This was promised: "${i.text}". It is due ${nice(i.date)}.`,
      late > 0 && (hi ? `अब ${late} दिन की देर हो चुकी है।` : `It is now ${late} day${late === 1 ? "" : "s"} late.`),
      i.moved > 0 && movedText(i.moved) + (hi ? "।" : "."),
      lines.length > 0 && "",
      lines.length > 0 && (hi ? "इतिहास:" : "History:"),
      ...lines,
      photos > 0 && (hi ? `मेरे पास सबूत की ${photos} फ़ोटो हैं।` : `I have ${photos} photo${photos === 1 ? "" : "s"} as proof.`),
      "",
      hi ? "कृपया 7 दिन के अंदर इसे पूरा करें या पैसे लौटाएँ, और लिखकर जवाब दें।" : "Please complete this or refund me within 7 days, and reply in writing.",
      "",
      hi ? "धन्यवाद।" : "Thank you."
    ].filter(x => typeof x === "string").join("\n");
  }

  window.complaintSection = i => {
    if (i.side !== "they" || i.done) return [];
    const head = [h("h2", {}, t("cmpTitle")), h("p", {class:"sub"}, t("cmpNote"))];
    if (openFor !== i.id) return [...head, h("div", {class:"row"}, button(t("cmpOpen"), () => { openFor = i.id; render(); }))];
    const company = h("input", {placeholder:t("cmpCompany"), "aria-label":t("cmpCompany"), maxlength:"60", value:nameOf(i)});
    const ticket = h("input", {placeholder:t("cmpTicket"), "aria-label":t("cmpTicket"), maxlength:"40", value:i.ticket || "", style:"margin-top:8px"});
    const text = h("textarea", {rows:"12", "aria-label":t("cmpTitle"), style:"margin-top:8px"});
    const send = h("a", {class:"btn primary", target:"_blank", rel:"noopener"}, t("whatsapp"));
    const link = () => send.href = "https://wa.me/?text=" + encodeURIComponent(text.value);
    const write = () => { text.value = draft(i, company.value.trim(), ticket.value.trim()); link(); };
    company.oninput = ticket.oninput = write;
    ticket.onchange = () => { i.ticket = ticket.value.trim(); save(); };
    text.oninput = link;
    write();
    const polish = window.aiPolish && button(t("cmpAI"), async () => {
      polish.classList.add("busy");
      try { const better = await aiPolish(text.value); if (better) { text.value = better; link(); } }
      catch (e) { toast(t(e.why || "aiFail")); }
      polish.classList.remove("busy");
    });
    return [...head, company, ticket, text,
      h("div", {class:"row"}, send, button(t("copy"), async () => {
        try { await navigator.clipboard.writeText(text.value); toast(t("copied")); } catch { text.select(); }
      })),
      window.aiPolish && h("div", {class:"row"}, polish), window.aiPolish && h("p", {class:"sub"}, t("cmpAINote")),
      h("div", {class:"row"}, h("a", {class:"btn", href:"tel:1915"}, "📞 " + t("cmpCall"))),
      h("div", {class:"row"}, h("a", {class:"btn", target:"_blank", rel:"noopener", href:"https://consumerhelpline.gov.in"}, t("cmpSite"))),
      h("p", {class:"sub"}, t("cmpCheck"))];
  };
  render();
})();
