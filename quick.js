// Shortcuts for adding an expense in a few seconds. Uses index.html and expenses.js.
(() => {
  Object.assign(STRINGS, {
    quick:["Quick expense","झटपट खर्च"], tapCat:["Type the amount, then tap what it was for. It saves at once.","रकम लिखें, फिर किस पर खर्च हुआ वह दबाएँ। तुरंत सहेज जाएगा।"],
    addAgain:["Add again with one tap","एक टैप में फिर जोड़ें"], close:["Close","बंद करें"], undo:["Undo","वापस लें"], removed:["Removed","हटा दिया"],
    shortcuts:["Shortcuts","शॉर्टकट"],
    sc1:["⚡ Quick expense button on Home and Money.","⚡ होम और खर्च पर झटपट खर्च बटन।"],
    sc2:["Double-tap the Money tab at the bottom.","नीचे खर्च बटन को दो बार दबाएँ।"],
    sc3:["Android: press and hold the Vowtrail icon, then choose Add expense.","Android: Vowtrail आइकन दबाकर रखें, फिर Add expense चुनें।"],
    sc4:["iPhone: in the Shortcuts app, make a shortcut with Open URLs using the link below. Then Settings, Accessibility, Touch, Back Tap, Double Tap, choose it. It opens in Safari, so sign in there once to keep both in step.",
      "iPhone: Shortcuts ऐप में नीचे वाले लिंक से Open URLs शॉर्टकट बनाएँ। फिर Settings, Accessibility, Touch, Back Tap, Double Tap में उसे चुनें। यह Safari में खुलता है, इसलिए वहाँ एक बार साइन इन करें।"],
    sc5:["Computer: press E.","कंप्यूटर: E दबाएँ।"], copyLink:["Copy quick link","लिंक कॉपी करें"]
  });

  let sheet = null, undoTimer;
  const lastPay = () => expenses.length ? expenses.reduce((a, b) => a.id > b.id ? a : b).pay : "upi";

  function close(){ if (sheet) { sheet.remove(); sheet = null; } }

  function showUndo(entry){
    document.getElementById("undo")?.remove();
    const bar = h("div", {id:"undo", role:"status"}, h("span", {}, t("added") + " " + rupees(entry.amount) + " · " + categoryName(entry.cat)),
      button(t("undo"), () => {
        expenses = expenses.filter(e => e.id !== entry.id); saveExpenses(); bar.remove(); toast(t("removed")); render();
      }));
    document.body.append(bar);
    clearTimeout(undoTimer); undoTimer = setTimeout(() => bar.remove(), 6000);
  }

  function add(fields){
    const entry = {id:Date.now(), note:"", pay:lastPay(), ...fields, date:plus(0), updated:0};
    expenses.push(entry);
    if (!saveExpenses()) { expenses.pop(); return; }
    close(); buzz(); render(); showUndo(entry);
  }

  // The expenses entered more than once, most frequent first.
  function frequent(){
    const seen = new Map();
    for (const e of expenses) {
      const key = [e.cat, e.amount, e.note, e.pay].join("|");
      seen.set(key, {e, n:(seen.get(key)?.n || 0) + 1});
    }
    return [...seen.values()].filter(x => x.n > 1).sort((a,b) => b.n - a.n).slice(0, 4).map(x => x.e);
  }

  // Has its own number pad, because a phone will not open the keyboard by itself.
  window.openQuick = (preset = {}) => {
    close(); stopVoice();
    let amount = /^\d{1,9}(\.\d{1,2})?$/.test(preset.amount || "") ? preset.amount : "";
    let pay = lastPay();
    const shown = h("output", {class:"padshow"});
    const draw = () => shown.textContent = "₹ " + (amount || "0");
    const press = key => {
      if (key === "⌫") amount = amount.slice(0, -1);
      else if (key === ".") { if (!amount.includes(".")) amount = (amount || "0") + "."; }
      else if (/^\d{0,8}(\.\d?)?$/.test(amount)) amount = amount === "0" ? key : amount + key;
      buzz(); draw();
    };
    const pick = cat => {
      const value = Number(amount);
      if (!(value > 0)) return toast(t("needAmount"));
      add({amount:Math.round(value * 100) / 100, cat, pay, note:String(preset.note || "").slice(0, 80)});
    };
    const repeat = frequent();
    const panel = h("div", {class:"panel", role:"dialog", "aria-modal":"true", "aria-label":t("quick")},
      h("div", {class:"padhead"}, h("b", {}, "⚡ " + t("quick")), button("✕", close, "", {"aria-label":t("close")})),
      shown,
      h("div", {class:"pad"}, ...["1","2","3","4","5","6","7","8","9",".","0","⌫"].map(k => button(k, () => press(k)))),
      h("div", {class:"pays", role:"group", "aria-label":t("paidBy")}, ...choose(PAYMENTS, pay, payTile, p => pay = p)),
      h("p", {class:"sub"}, t("payHow")),
      h("p", {class:"sub"}, t("tapCat")),
      h("div", {class:"cats"}, ...CATEGORIES.map(([c]) => h("button", {type:"button", "data-cat":c, onclick:() => pick(c)}, catTile(c)))),
      repeat.length > 0 && h("p", {class:"sub"}, t("addAgain")),
      repeat.length > 0 && h("div", {class:"chips"}, ...repeat.map(e =>
        button(icon(e.cat) + " " + (e.note || categoryName(e.cat)) + " " + rupees(e.amount), () => add({amount:e.amount, cat:e.cat, pay:e.pay, note:e.note})))));
    sheet = h("div", {class:"sheet", onclick:e => { if (e.target === sheet) close(); }}, panel);
    draw();
    document.body.append(sheet);
    sheet.press = press;
  };

  // Double tap on the Money tab. Timed by hand: the tab is redrawn after the first tap.
  let lastTap = 0;
  document.addEventListener("click", e => {
    if (!e.target.closest('nav button[data-tab="money"]')) return;
    const now = Date.now();
    if (now - lastTap < 500) { lastTap = 0; openQuick(); } else lastTap = now;
  }, true);

  document.addEventListener("keydown", e => {
    if (sheet) {
      if (e.key === "Escape") close();
      else if (/^[0-9.]$/.test(e.key)) sheet.press(e.key);
      else if (e.key === "Backspace") { e.preventDefault(); sheet.press("⌫"); }
    } else if (e.key.toLowerCase() === "e" && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) {
      e.preventDefault(); openQuick();
    }
  });

  window.shortcutsSection = () => {
    const link = location.origin + location.pathname + "?quick";
    return [h("h2", {}, t("shortcuts")),
      h("div", {class:"card"}, ...["sc1","sc2","sc3","sc4","sc5"].map(k => h("p", {class:"sub"}, t(k))),
        h("p", {class:"sub", style:"overflow-wrap:anywhere"}, link),
        h("div", {class:"row"}, button(t("copyLink"), async () => {
          try { await navigator.clipboard.writeText(link); toast(t("copied")); } catch {}
        }, "primary")))];
  };

  // Links used by the home icon menu and phone shortcuts. A link only fills in the form;
  // saving always needs a tap, so nobody else's link can add an expense.
  const query = new URLSearchParams(location.search);
  if (query.has("quick") || query.has("new")) {
    history.replaceState(null, "", location.pathname + location.hash);
    if (query.has("new")) go("form");
    else openQuick({amount:query.get("amount"), note:query.get("note")});
  }
  render();
})();
