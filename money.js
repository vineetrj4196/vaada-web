// Money promises: your UPI ID, so people who owe you can pay in one tap.
(() => {
  const UPI = "vaada-upi";
  const VPA = /^[A-Za-z0-9._-]{2,64}@[A-Za-z0-9]{2,32}$/;
  Object.assign(STRINGS, {
    payTitle:["Receive money (UPI)","पैसे लें (UPI)"],
    payNote:["For promises with an amount, your UPI ID is added to reminder messages and confirm links, so they can pay you in one tap. Vowtrail never handles the money.",
      "रकम वाले वादों में आपकी UPI ID याद दिलाने के संदेश और लिंक में जुड़ जाती है, ताकि वे एक टैप में भुगतान कर सकें। Vowtrail पैसे नहीं छूता।"],
    upiId:["Your UPI ID, like name@okbank","आपकी UPI ID, जैसे name@okbank"], upiName:["Name shown in UPI apps","UPI ऐप में दिखने वाला नाम"],
    upiSave:["Save UPI ID","UPI ID सहेजें"], upiRemove:["Remove","हटाएँ"],
    upiBad:["That does not look like a UPI ID.","यह UPI ID सही नहीं लगती।"], upiRemoved:["UPI ID removed","UPI ID हटा दी"]
  });

  window.validUpi = v => VPA.test(v);
  window.myUpi = () => {
    try { const u = JSON.parse(localStorage.getItem(UPI)); return u && VPA.test(u.id) ? u : null; } catch { return null; }
  };
  // Returns false when the ID is not valid. An empty ID removes it.
  window.saveUpi = (id, name) => {
    id = id.trim(); name = (name || "").trim().slice(0, 40);
    try {
      if (!id) { localStorage.removeItem(UPI); return true; }
      if (!VPA.test(id)) return false;
      localStorage.setItem(UPI, JSON.stringify({id, name}));
    } catch {}
    return true;
  };

  window.upiNote = i => {
    const u = myUpi();
    if (i.side !== "they" || i.done || !i.amount || !u) return "";
    return lang === "hi" ? `\n${rupees(i.amount)} UPI से भेजें: ${u.id}` : `\nPay ${rupees(i.amount)} by UPI to ${u.id}`;
  };

  window.paymentsSection = () => {
    const u = myUpi() || {id:"", name:""};
    const id = h("input", {placeholder:t("upiId"), "aria-label":t("upiId"), autocomplete:"off", autocapitalize:"off", maxlength:"97", value:u.id});
    const name = h("input", {placeholder:t("upiName"), "aria-label":t("upiName"), maxlength:"40", value:u.name, style:"margin-top:8px"});
    return [h("h2", {}, t("payTitle")), h("p", {class:"sub"}, t("payNote")), id, name,
      h("div", {class:"row"},
        button(t("upiSave"), () => {
          if (!id.value.trim()) return toast(t("upiBad"));
          if (!saveUpi(id.value, name.value)) return toast(t("upiBad"));
          toast(t("saved")); render();
        }, "primary"),
        u.id && button(t("upiRemove"), () => { saveUpi(""); toast(t("upiRemoved")); render(); }))];
  };
})();
