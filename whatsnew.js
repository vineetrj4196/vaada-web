// "What's new": shown once to people who already used Vowtrail, after an update. Also in Settings.
(() => {
  const SEEN = "vaada-whatsnew", VER = "2.3";
  Object.assign(STRINGS, {
    wnTitle:["What's new in Vowtrail","Vowtrail में नया क्या है"], wnLead:["We added these for you. Everything you saved is still here.","आपके लिए ये जोड़े हैं। आपका सहेजा सब कुछ यहीं है।"],
    wnOk:["Got it","समझ गया"], wnTry:["Show me Home","होम दिखाएँ"], sNew:["What's new","नया क्या है"], sNewSub:["Latest features","नए फ़ीचर"]
  });
  const tr = p => p[lang === "hi" ? 1 : 0];
  const LIST = [
    ["calendar","#4338ca",["Today card","आज का कार्ड"],["Home now shows what is due, late, owed to you and spent today.","होम पर आज के, देर वाले, मिलने वाले पैसे और आज का खर्च।"]],
    ["swipe","#c2410c",["Swipe to finish or snooze","खिसकाकर पूरा करें या टालें"],["Swipe a promise right to finish it, left to remind you later.","दाईं ओर पूरा, बाईं ओर बाद में याद।"]],
    ["wallet","#0e7490",["Part payments","थोड़ा-थोड़ा भुगतान"],["Record “₹1,000 paid of ₹3,000”. They can also tap “I have paid” on your link.","“₹3,000 में से ₹1,000 मिले” लिखें। वे लिंक पर “भुगतान कर दिया” भी दबा सकते हैं।"]],
    ["zap","#7c3aed",["Quick start","झटपट शुरू"],["One tap for Lent money, Tailor, Refund, Rent and more.","उधार, दर्ज़ी, रिफ़ंड, किराया वगैरह एक टैप में।"]],
    ["bell","#be185d",["Bills and budgets","बिल और बजट"],["Bill reminders, a budget for each category and a monthly report.","बिल रिमाइंडर, हर श्रेणी का बजट और महीने की रिपोर्ट।"]],
    ["eye","#475569",["Hide amounts","रकम छिपाएँ"],["Tap the eye on Home to blur every ₹ amount in public.","होम पर आँख दबाकर हर ₹ रकम धुंधली करें।"]],
    ["user","#2563eb",["Your profile","आपकी प्रोफ़ाइल"],["Add your name and WhatsApp number in Settings > Profile.","सेटिंग > प्रोफ़ाइल में नाम और WhatsApp नंबर जोड़ें।"]],
    ["globe","#0b7a61",["4 more languages","4 और भाषाएँ"],["ಕನ್ನಡ, தமிழ், తెలుగు and मराठी, in Settings > Appearance.","ಕನ್ನಡ, தமிழ், తెలుగు और मराठी, सेटिंग > दिखावट में।"]]
  ];
  const ico = n => window.lineIcon ? lineIcon(n) : "";

  window.openWhatsNew = () => {
    document.querySelector(".sheet.wn")?.remove();
    const done = () => { try { localStorage.setItem(SEEN, VER); } catch {} box.remove(); };
    const panel = h("div", {class:"panel", role:"dialog", "aria-modal":"true", "aria-label":t("wnTitle")},
      h("div", {class:"wnhead"}, ico("sparkles"), h("b", {}, t("wnTitle")), h("span", {}, t("wnLead"))),
      h("div", {class:"wnlist"}, ...LIST.map(([icon, color, title, text], n) =>
        h("div", {class:"wnrow", style:`--c:${color};--i:${n}`}, h("span", {class:"sico"}, ico(icon)), h("div", {}, h("b", {}, tr(title)), h("span", {class:"sub"}, tr(text)))))),
      h("div", {class:"row"}, button(t("wnTry"), () => { done(); go("home"); }), button(t("wnOk"), done, "primary")));
    const box = h("div", {class:"sheet wn", onclick:e => { if (e.target === box) done(); }}, panel);
    document.body.append(box);
    panel.querySelector(".primary").focus();
  };

  // Existing users (they have seen the welcome tour before) get it once per update; new users get the tour.
  function maybeShow(){
    let seen = "", old = false;
    try { seen = localStorage.getItem(SEEN) || ""; old = !!localStorage.getItem("vaada-welcome"); } catch {}
    if (seen === VER) return;
    if (!old) { try { localStorage.setItem(SEEN, VER); } catch {} return; }
    if (window.isSignedIn && !isSignedIn()) return; // after they sign in
    setTimeout(openWhatsNew, 700);
  }
  const after0 = window.afterLogin;
  window.afterLogin = () => { if (after0) after0(); maybeShow(); };
  maybeShow();
})();
