// The last tab: Settings. A menu of sections; each opens its own page with a back button.
(() => {
  const THEME = "vaada-theme", PREFS = "vaada-notify", VERSION = "2.3 · 19 Dec 2026";
  Object.assign(STRINGS, {
    settings:["Settings","सेटिंग"], prefs:["Settings","सेटिंग"], backTo:["Settings","सेटिंग"],
    gGeneral:["General","सामान्य"], gMoney:["Account and money","खाता और पैसे"], gApp:["App","ऐप"], gMore:["More","और"],
    sAppear:["Appearance","दिखावट"], sAppearSub:["Theme and language","थीम और भाषा"],
    sNotify:["Notifications","सूचनाएँ"], sNotifySub:["Reminders and alerts","रिमाइंडर और अलर्ट"],
    sAccount:["Profile","प्रोफ़ाइल"], sAccountSub:["Name, number, backup and log out","नाम, नंबर, बैकअप और लॉग आउट"],
    sPay:["Receive money","पैसे लें"], sPaySub:["Your UPI ID","आपकी UPI ID"],
    sData:["Backup and data","बैकअप और डेटा"], sDataSub:["Save, restore or delete","सहेजें, वापस लाएँ या हटाएँ"],
    sShort:["Shortcuts","शॉर्टकट"], sShortSub:["Faster ways to add","जल्दी जोड़ने के तरीके"],
    sPrivacy:["Privacy","गोपनीयता"], sPrivacySub:["Usage count","उपयोग की गिनती"],
    sInstall:["Install the app","ऐप इंस्टॉल करें"], sInstallSub:["iPhone and Android","iPhone और Android"],
    sSoon:["Coming soon","जल्द आ रहा है"], sSoonSub:["What we are building next","आगे क्या बन रहा है"],
    sAbout:["About Vowtrail","Vowtrail के बारे में"], sAboutSub:["Every feature explained","हर फ़ीचर समझें"],
    newTag:["New","नया"], version:["Version","संस्करण"], soonTag:["Soon","जल्द"],
    theme:["Theme","थीम"], thSystem:["System","फ़ोन जैसा"], thLight:["Light","लाइट"], thDark:["Dark","डार्क"],
    thNote:["System follows your phone's light or dark setting.","फ़ोन जैसा: फ़ोन की लाइट या डार्क सेटिंग के हिसाब से।"],
    nPhone:["Phone reminders","फ़ोन रिमाइंडर"], nPhoneSub:["9 AM notification when promises are due today or late","वादे आज के हों या देर हो तो सुबह 9 बजे सूचना"],
    nBudget:["Budget alerts","बजट अलर्ट"], nBudgetSub:["A warning when you pass 80% and 100% of your monthly budget","महीने के बजट का 80% और 100% पार होने पर चेतावनी"],
    nReplies:["Confirm-link replies","लिंक के जवाब"], nRepliesSub:["Show a pop-up when someone says yes or asks for a new date","कोई हाँ कहे या नई तारीख़ माँगे तो पॉप-अप"],
    nHaptic:["Vibration","कंपन"], nHapticSub:["A small buzz when you tap and save","टैप और सहेजने पर हल्का कंपन"],
    nDayBefore:["Day-before reminder","एक दिन पहले याद"], nDayBeforeSub:["A nudge the evening before a promise is due","वादे से एक शाम पहले याद"],
    nWeekly:["Sunday summary","रविवार का सार"], nWeeklySub:["What is due this week and what was kept","इस हफ़्ते क्या बाकी है और क्या पूरा हुआ"],
    nStreak:["Streak nudges","लगातार दिनों की याद"], nStreakSub:["Keep your daily check-in going","रोज़ की आदत बनाए रखें"],
    nInApp:["Shows inside the app","ऐप के अंदर दिखता है"], nNoPush:["This browser cannot show phone reminders.","यह ब्राउज़र फ़ोन रिमाइंडर नहीं दिखा सकता।"],
    budgetNear:["You have used 80% of this month's budget","इस महीने का 80% बजट खर्च हो गया"], budgetOver:["You are over this month's budget","इस महीने का बजट पार हो गया"],
    eraseNote:["Deletes every promise and expense on this phone, and from your account if signed in.","इस फ़ोन से हर वादा और खर्च हटाता है, साइन इन हो तो खाते से भी।"],
    soonHead:["What's coming to Vowtrail","Vowtrail में क्या आ रहा है"], soonLead:["We are building these next. They will appear in the app on their own; nothing to install.","ये अगले बन रहे हैं। ये ऐप में अपने आप आएँगे; कुछ इंस्टॉल नहीं करना।"],
    abWhat:["Vowtrail helps you remember promises, the ones people made to you and the ones you made, and keep track of daily spending. It is free.",
      "Vowtrail वादे याद रखने में मदद करता है, जो लोगों ने आपसे किए और जो आपने किए, और रोज़ का खर्च भी। यह मुफ़्त है।"],
    abPromises:["Promises","वादे"], abFollow:["Follow up","याद दिलाना"], abMoney:["Expenses","खर्च"], abKeep:["Your data","आपका डेटा"]
  });

  const LISTS = {
    abPromises:[
      ["Paste a message: copy a WhatsApp or SMS message and Vowtrail fills in the promise, person, date and amount.","मैसेज पेस्ट करें: WhatsApp या SMS मैसेज कॉपी करें, Vowtrail वादा, व्यक्ति, तारीख़ और रकम भर देगा।"],
      ["Add a promise by typing or speaking; words like “tomorrow” or “Friday” set the date.","लिखकर या बोलकर वादा जोड़ें; “कल” जैसे शब्दों से तारीख़ अपने आप लग जाती है।"],
      ["They owe me and I owe them, grouped as Late, Today, Coming up and Done. Swipe right to mark done.","उनका वादा और मेरा वादा: देर, आज, आने वाले और पूरे। पूरा करने के लिए दाईं ओर खिसकाएँ।"],
      ["Money promises: amounts, and totals of what is owed each way.","पैसे वाले वादे: रकम, और कितना मिलना और देना है।"],
      ["Proof and history: notes and photos on every promise. People: who finishes on time.","सबूत और इतिहास: हर वादे पर नोट और फ़ोटो। लोग: कौन समय पर करता है।"]],
    abFollow:[
      ["Reminder messages (gentle, again, firm) on WhatsApp, and Confirm by link with an optional UPI Pay button.","याद दिलाने के संदेश (नरम, दोबारा, सख़्त) WhatsApp पर, और लिंक से पक्का करें, UPI Pay बटन के साथ।"],
      ["Date-change history, the complaint helper with the 1915 helpline, calendar and phone reminders.","तारीख़ का इतिहास, 1915 हेल्पलाइन के साथ शिकायत सहायक, कैलेंडर और फ़ोन रिमाइंडर।"],
      ["AI helper: read a messy message or improve a complaint (sign-in, up to 20 a day).","AI सहायक: उलझा मैसेज पढ़े या शिकायत बेहतर करे (साइन इन, दिन में 20 तक)।"]],
    abMoney:[
      ["Expenses by category and UPI, cash or card; Quick expense in two taps.","श्रेणी और UPI, नकद या कार्ड से खर्च; दो टैप में झटपट खर्च।"],
      ["Today, last 7 days, month by month, budget, and Excel download.","आज, पिछले 7 दिन, हर महीना, बजट, और Excel डाउनलोड।"]],
    abKeep:[
      ["Without signing in, everything stays on this phone. A promise you make a link for is saved online for 90 days.","साइन इन के बिना सब इस फ़ोन में रहता है। जिस वादे का लिंक बनाते हैं वह 90 दिन ऑनलाइन रहता है।"],
      ["Sign in with an email code to back up online. English and Hindi. Works offline once opened.","ईमेल कोड से साइन इन करके ऑनलाइन बैकअप लें। अंग्रेज़ी और हिंदी। एक बार खुलने के बाद बिना इंटरनेट भी चलता है।"]]
  };

  const SOON = [
    ["users","#2563eb",["Group split","ग्रुप बँटवारा"],["Split a dinner or trip bill and see who has paid you back.","डिनर या ट्रिप का बिल बाँटें और देखें किसने पैसे लौटाए।"]],
    ["repeat","#7c3aed",["Repeating promises","दोहराने वाले वादे"],["Rent, maid salary and EMI added every month on their own.","किराया, सैलरी और EMI हर महीने अपने आप।"]],
    ["handshake","#0e7490",["Two-way promises","दोनों तरफ़ वादे"],["When both people use Vowtrail, the promise shows in both apps.","दोनों Vowtrail इस्तेमाल करें तो वादा दोनों ऐप में दिखे।"]],
    ["award","#c2410c",["Trust badge","भरोसे का बैज"],["Share a card like “Kept 9 of 10 promises”.","“10 में से 9 वादे निभाए” जैसा कार्ड शेयर करें।"]],
    ["calendar","#be185d",["Sunday summary","रविवार का सार"],["Every Sunday: what is due this week and what was kept.","हर रविवार: इस हफ़्ते क्या बाकी है, क्या पूरा हुआ।"]],
    ["mic","#4338ca",["Voice-note proof","आवाज़ का सबूत"],["Record what someone said and keep it with the promise.","किसी ने जो कहा उसे रिकॉर्ड करके वादे के साथ रखें।"]],
    ["chart","#0b7a61",["Money charts","पैसे के चार्ट"],["Owed to you and you owe, over time.","कितना मिलना है और देना है, समय के साथ।"]],
    ["crown","#b45309",["Vowtrail Pro","Vowtrail Pro"],["More AI, PDF reports and extra backup, for a small monthly price.","ज़्यादा AI, PDF रिपोर्ट और ज़्यादा बैकअप, छोटे मासिक दाम में।"]]
  ];
  const tr = pair => pair[lang === "hi" ? 1 : 0];

  // Notification and comfort choices, kept on this phone.
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(PREFS)) || {}; } catch {}
  window.notifyPref = key => prefs[key] !== false;
  const setPref = (key, on) => { prefs[key] = on; try { localStorage.setItem(PREFS, JSON.stringify(prefs)); } catch {} };

  // Vibration follows its switch.
  if (navigator.vibrate) {
    const vibrate = navigator.vibrate.bind(navigator);
    try { navigator.vibrate = (...a) => notifyPref("haptic") ? vibrate(...a) : false; } catch {}
  }

  // Budget alerts: a warning the moment spending crosses 80% or 100% of this month's budget.
  const spentNow = () => total(inMonth(plus(0).slice(0, 7)));
  let lastSpent = spentNow();
  const saveSpend = window.saveExpenses;
  window.saveExpenses = function (...a) {
    const ok = saveSpend.apply(this, a);
    if (ok) {
      const now = spentNow(), limit = budget();
      if (limit && notifyPref("budget")) {
        if (lastSpent <= limit && now > limit) setTimeout(() => toast("⚠ " + t("budgetOver")), 900);
        else if (lastSpent < limit * 0.8 && now >= limit * 0.8) setTimeout(() => toast("⚠ " + t("budgetNear")), 900);
      }
      lastSpent = now;
    }
    return ok;
  };

  // Theme: System, Light or Dark.
  const themeNow = () => { try { return localStorage.getItem(THEME) || "system"; } catch { return "system"; } };
  function setTheme(v){
    try { if (v === "system") localStorage.removeItem(THEME); else localStorage.setItem(THEME, v); } catch {}
    if (v === "system") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = v;
    const dark = v === "dark" || v === "system" && matchMedia("(prefers-color-scheme: dark)").matches;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0c0e1c" : "#4338ca");
    buzz(); render();
  }

  const ico = (name, color) => { const s = h("span", {class:"sico", style:color ? `--c:${color}` : ""}); if (window.lineIcon) s.append(lineIcon(name)); return s; };

  // A switch row. busy shows a spinner while something slow happens.
  window.switchRow = ({title, sub, on, disabled, tag, toggle}) => {
    const sw = h("button", {type:"button", role:"switch", class:"sw", "aria-checked":String(!!on), "aria-label":title, disabled:disabled || undefined,
      onclick:async () => { if (sw.classList.contains("busy")) return; sw.classList.add("busy"); try { await toggle(!on); } finally { sw.classList.remove("busy"); } }});
    return h("div", {class:"srow" + (disabled ? " off" : "")},
      h("div", {class:"stext"}, h("b", {}, title, tag ? h("span", {class:"pill"}, tag) : null), h("span", {class:"sub"}, sub)), sw);
  };

  // Pages. Each returns its content; the frame adds the title and back button.
  const pages = {
    appear:() => {
      const now = themeNow();
      const card = (v, icon, label) => h("button", {type:"button", class:"themecard", "aria-pressed":String(now === v), onclick:() => setTheme(v)},
        h("span", {class:"mock " + v}, h("i"), h("i"), h("i")), h("span", {class:"tl"}, ico(icon), t(label)));
      return [h("h2", {}, t("theme")),
        h("div", {class:"themes"}, card("system", "monitor", "thSystem"), card("light", "sun", "thLight"), card("dark", "moon", "thDark")),
        h("p", {class:"sub"}, t("thNote")),
        h("h2", {}, t("language")),
        h("div", {class:"chips langs"}, ...[["en","English"],["hi","हिन्दी"],["kn","ಕನ್ನಡ"],["ta","தமிழ்"],["te","తెలుగు"],["mr","मराठी"]].map(([v, name]) =>
          button(name, () => { lang = v; try { localStorage.setItem(LANG, v); } catch {} buzz(); render(); }, "", {"aria-pressed":String(lang === v), lang:v}))),
        !["en","hi"].includes(lang) && h("p", {class:"sub"}, "Main screens are translated; some details still show in English.")];
    },
    notify:() => {
      const p = window.pushControl, rows = [];
      if (p && p.supported() && !(p.iphoneBrowser() && !("PushManager" in window)))
        rows.push(switchRow({title:t("nPhone"), sub:t("nPhoneSub"), on:p.isOn(), toggle:async on => {
          const fake = h("button"); // turnOn shows its spinner on a button
          if (on) await p.turnOn(fake); else await p.turnOff();
          render();
        }}));
      else rows.push(h("div", {class:"srow off"}, h("div", {class:"stext"}, h("b", {}, t("nPhone")),
        h("span", {class:"sub"}, p && p.iphoneBrowser() ? t("pushIphone") : t("nNoPush")))));
      for (const [key, title, sub] of [["budget","nBudget","nBudgetSub"],["replies","nReplies","nRepliesSub"],["haptic","nHaptic","nHapticSub"]])
        rows.push(switchRow({title:t(title), sub:t(sub), on:notifyPref(key), tag:key === "haptic" ? null : t("nInApp"), toggle:on => { setPref(key, on); if (on && key === "haptic") buzz(); render(); }}));
      const soon = [["nDayBefore","nDayBeforeSub"],["nWeekly","nWeeklySub"],["nStreak","nStreakSub"]]
        .map(([a, b]) => switchRow({title:t(a), sub:t(b), on:false, disabled:true, tag:t("soonTag"), toggle:() => {}}));
      return [h("div", {class:"card slist"}, ...rows), h("h2", {}, t("sSoon")), h("div", {class:"card slist"}, ...soon)];
    },
    account:() => window.profilePage ? profilePage() : window.accountSection ? accountSection().slice(1) : [],
    pay:() => window.paymentsSection ? paymentsSection().slice(1) : [],
    privacy:() => window.statsSection ? statsSection().slice(1) : [],
    shortcuts:() => shortcuts ? shortcuts().slice(1) : [],
    install:() => [h("div", {class:"card"}, h("p", {}, t("installIphone")), h("p", {}, t("installAndroid")))],
    data:() => {
      const file = h("input", {type:"file", accept:".json,application/json", hidden:true, onchange:e => e.target.files[0] && e.target.files[0].text().then(restore)});
      let armed = false;
      const erase = button(t("eraseAll"), () => {
        if (!armed) { armed = true; erase.textContent = t("confirmDel"); return; }
        items = []; save(); expenses = []; saveExpenses();
        try { for (const k of [KEY, KEY + "-unreadable", SPEND, SPEND + "-unreadable", BUDGET]) localStorage.removeItem(k); } catch {}
        toast(t("erased")); go("home");
      }, "danger");
      return [h("p", {class:"sub"}, t("backupNote")),
        h("div", {class:"row"}, button(t("saveBackup"), saveBackup, "primary"), button(t("restore"), () => file.click())), file,
        h("h2", {}, t("eraseAll")), h("p", {class:"sub"}, t("eraseNote")), h("div", {class:"row"}, erase)];
    },
    soon:() => [h("div", {class:"soonhero"}, ico("rocket"), h("b", {}, t("soonHead")), h("span", {}, t("soonLead"))),
      h("div", {class:"soongrid"}, ...SOON.map(([icon, color, name, text], n) => h("div", {class:"sooncard", style:`--c:${color};--i:${n}`},
        ico(icon, color), h("b", {}, tr(name)), h("span", {class:"sub"}, tr(text)), h("span", {class:"pill"}, t("sSoon")))))],
    about:() => {
      const list = key => [h("h2", {}, t(key)),
        h("div", {class:"card"}, h("ul", {style:"margin:0;padding-left:18px"}, ...LISTS[key].map(words => h("li", {style:"margin:6px 0"}, tr(words)))))];
      return [h("p", {style:"font-weight:800;color:var(--brand);margin-bottom:4px"}, t("tagline")), h("p", {}, t("abWhat")),
        ...["abPromises","abFollow","abMoney","abKeep"].flatMap(list)];
    }
  };

  const MENU = [
    ["gGeneral", [["appear","palette","#7c3aed","sAppear","sAppearSub"],["notify","bell","#e0365a","sNotify","sNotifySub"]]],
    ["gMoney", [["account","user","#2563eb","sAccount","sAccountSub"],["pay","wallet","#0e7490","sPay","sPaySub"],["data","database","#475569","sData","sDataSub"]]],
    ["gApp", [["shortcuts","zap","#c2410c","sShort","sShortSub"],["privacy","shield","#0b7a61","sPrivacy","sPrivacySub"],["install","download","#4338ca","sInstall","sInstallSub"]]],
    ["gMore", [["whatsnew","sparkles","#7c3aed","sNew","sNewSub",true],["soon","rocket","#be185d","sSoon","sSoonSub"],["howto","sparkles","#2563eb","sHow","sHowSub"],["invite","users","#0e7490","sInvite","sInviteSub"],
      ["feedback","inbox","#c2410c","sFeedback","sFeedbackSub"],["about","info","#5f6481","sAbout","sAboutSub"]]]
  ];
  const TITLE = Object.fromEntries(MENU.flatMap(([, rows]) => rows.map(r => [r[0], r[3]])));

  const shortcuts = window.shortcutsSection;
  window.shortcutsSection = null;

  // Opening a page adds a history step, so the phone's own back button returns to the menu.
  const page = sub => pages[sub] || (window.extraPages || {})[sub];
  const open = sub => {
    if (sub === "howto") return window.openTour && openTour();
    if (sub === "whatsnew") return window.openWhatsNew && openWhatsNew();
    try { history.pushState({vtSub:sub}, ""); } catch {} go("settings", {sub});
  };
  const back = () => { if (history.state && history.state.vtSub) history.back(); else go("settings"); };
  addEventListener("popstate", () => { if (view.name === "settings" && view.sub) go("settings"); });
  window.openPrefs = () => go("settings");

  window.settingsScreen = () => {
    const sub = view.sub && page(view.sub) ? view.sub : "";
    if (sub) return [h("div", {class:"subhead"}, h("button", {type:"button", class:"backbtn", onclick:back, "aria-label":t("back")}, ico("back"), t("backTo"))),
      h("h1", {}, t(TITLE[sub])), ...page(sub)()];
    const session = (() => { try { return JSON.parse(localStorage.getItem("vaada-session")); } catch { return null; } })();
    return [h("h1", {}, t("settings")),
      h("button", {type:"button", class:"profile", onclick:() => open("account")}, h("img", {src:"icon-192.png", alt:"", width:"48", height:"48"}),
        h("div", {}, h("b", {}, session && (session.name || session.email) || "Vowtrail"), h("span", {}, session && session.email ? session.email : t("tagline"))), ico("chevron")),
      ...MENU.flatMap(([group, rows]) => [h("h2", {}, t(group)), h("div", {class:"menu"}, ...rows.map(([id, icon, color, title, subtitle, isNew]) =>
        h("button", {type:"button", class:"mrow", onclick:() => open(id)}, ico(icon, color),
          h("span", {class:"mt"}, h("b", {}, t(title), isNew ? h("span", {class:"pill new"}, t("newTag")) : null), h("span", {class:"sub"}, t(subtitle))),
          ico("chevron"))))]),
      h("p", {class:"sub", style:"text-align:center;margin-top:18px"}, "Vowtrail · " + t("version") + " " + VERSION)];
  };
  render();
})();
