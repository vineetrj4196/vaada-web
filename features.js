// More everyday features: Today card, snooze, templates, filters, hidden amounts, part payments,
// thank-you, contacts, report card, category budgets, bills, invite, backup reminder, sample, feedback.
(() => {
  const config = window.VAADA_CONFIG || {};
  const HIDE = "vaada-hide", BILLS = "vaada-bills", CATB = "vaada-catbudget", LASTB = "vaada-lastbackup", FIRST = "vaada-firstseen", NAG = "vaada-backupnag";
  const tr = pair => pair[lang === "hi" ? 1 : 0];
  Object.assign(STRINGS, {
    todayCard:["Today","आज"], dueToday:["due today","आज के"], lateN:["late","देर से"], owedYou:["owed to you","आपको मिलना है"], youOwe:["you owe","आपको देना है"],
    spentTodayS:["spent today","आज खर्च"], billsSoon:["bills due soon","बिल जल्द"], report:["Report","रिपोर्ट"], bills:["Bills","बिल"], paste:["Paste","पेस्ट"],
    hideAmt:["Hide amounts","रकम छिपाएँ"], showAmt:["Show amounts","रकम दिखाएँ"],
    snooze:["Snooze","बाद में"], snoozeTo:["Remind me","याद दिलाएँ"], snoozed:["Snoozed to","इस दिन तक टाला"], pickDay:["Pick a day","दिन चुनें"],
    templates:["Quick start","झटपट शुरू"],
    fMoney:["Money only","सिर्फ़ पैसे"], fOld:["Late 7+ days","7+ दिन देर"], fLink:["Has link","लिंक वाले"], fPerson:["Everyone","सब लोग"], fClear:["Clear","हटाएँ"],
    payments:["Payments","भुगतान"], paidOf:["paid of","चुकाया, कुल"], leftS:["left","बाकी"], addPay:["Add payment","भुगतान जोड़ें"], paidFull:["Paid in full","पूरा चुका दिया"],
    payAmount:["Amount paid","चुकाई रकम"], paidLine:["Paid","चुकाया"], allPaid:["Fully paid. Promise kept!","पूरा चुका दिया। वादा पूरा!"],
    sayThanks:["Send a thank-you","धन्यवाद भेजें"], thanksMsg:["Thank you for keeping your word","वादा निभाने के लिए धन्यवाद"],
    pickContact:["Pick from contacts","कॉन्टैक्ट से चुनें"],
    sampleNote:["This is a sample promise. Try swiping it right on Home to finish it, or remove it.","यह एक नमूना वादा है। होम पर इसे दाईं ओर खिसकाकर पूरा करें, या हटा दें।"],
    removeSample:["Remove sample","नमूना हटाएँ"], sampleTag:["Sample","नमूना"],
    repTitle:["Monthly report","महीने की रिपोर्ट"], repBack:["Got back","वापस मिला"], repPaid:["You paid","आपने चुकाया"], repKept:["Promises kept","वादे पूरे"],
    repOnTime:["on time","समय पर"], repSpent:["Spent","खर्च"], repTop:["Most spent on","सबसे ज़्यादा खर्च"], repStar:["Most reliable","सबसे भरोसेमंद"], repShare:["Share","शेयर करें"],
    catTitle:["Category budgets","श्रेणी के बजट"], catEdit:["Set budgets","बजट रखें"], catNone:["Set a monthly limit for Food, Travel and more.","खाना, यात्रा आदि के लिए महीने की सीमा रखें।"],
    catNear:["80% of the budget used","बजट का 80% खर्च"], catOver:["over budget","बजट से ज़्यादा"],
    billTitle:["Bill reminders","बिल रिमाइंडर"], billAdd:["Add a bill","बिल जोड़ें"], billName:["Bill name, like Electricity","बिल का नाम, जैसे बिजली"],
    billAmt:["Usual amount (optional)","सामान्य रकम (ज़रूरी नहीं)"], billDay:["Due on day of month (1–28)","महीने की तारीख़ (1–28)"],
    billPaid:["Paid","चुकाया"], billDueIn:["due in","इतने दिन में"], billDays:["days","दिन"], billDueToday:["due today","आज देना है"], billLate:["late by","देर"],
    billNone:["Add electricity, mobile, rent or card bills and see when each is due.","बिजली, मोबाइल, किराया या कार्ड बिल जोड़ें और देखें कब देना है।"],
    billSaved:["Bill paid and added to expenses","बिल चुकाया और खर्च में जुड़ा"], billNeed:["Write a name and a day from 1 to 28.","नाम और 1 से 28 तक की तारीख़ लिखें।"],
    billLocal:["Bills are kept on this phone and in your backup file.","बिल इस फ़ोन और बैकअप फ़ाइल में रहते हैं।"],
    backupNag:["You have not saved a backup in a while. Save one so nothing is lost.","काफ़ी समय से बैकअप नहीं लिया। कुछ न खोए, इसलिए अभी बैकअप लें।"], backupNow:["Back up now","अभी बैकअप लें"], later:["Later","बाद में"],
    sInvite:["Invite friends","दोस्तों को बुलाएँ"], sInviteSub:["Share Vowtrail","Vowtrail शेयर करें"],
    inviteText:["I use Vowtrail to never forget a promise or the money people owe me. It's free, try it:","मैं Vowtrail इस्तेमाल करता हूँ ताकि कोई वादा या उधार न भूलूँ। यह मुफ़्त है, आज़माइए:"],
    copyInvite:["Copy link","लिंक कॉपी करें"], moreShare:["More apps","और ऐप"],
    sFeedback:["Send feedback","सुझाव भेजें"], sFeedbackSub:["Tell us what to improve","बताइए क्या बेहतर करें"],
    fbHow:["How do you like Vowtrail?","Vowtrail कैसा लगा?"], fbText:["What should we improve or add?","क्या बेहतर करें या जोड़ें?"], fbSend:["Send","भेजें"],
    fbThanks:["Thank you! Your message reached the team.","धन्यवाद! आपका संदेश टीम तक पहुँच गया।"], fbFail:["Could not send. Check your internet and try again.","नहीं भेज पाए। इंटरनेट जाँचकर फिर कोशिश करें।"],
    fbNeed:["Write a few words first.","पहले कुछ शब्द लिखें।"], fbPrivate:["Only your message, rating and language are sent, plus your email if you are signed in.","सिर्फ़ आपका संदेश, रेटिंग और भाषा जाती है, साइन इन हो तो ईमेल भी।"],
    sHow:["How it works","यह कैसे काम करता है"], sHowSub:["Three quick examples","तीन छोटे उदाहरण"]
  });

  const money = n => inr(Math.round(n * 100) / 100);
  const paidSum = i => (i.paid || []).reduce((n, p) => n + Math.round(p.amount * 100), 0) / 100;
  window.leftToPay = i => Math.max(0, Math.round(((i.amount || 0) - paidSum(i)) * 100) / 100);
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const ico = name => window.lineIcon ? lineIcon(name) : "";

  // WhatsApp straight to the person when their number is saved (10 digits means India).
  window.waTo = i => {
    let d = String(i.phone || "").replace(/\D/g, "");
    if (d.length === 10) d = "91" + d;
    return d.length >= 11 ? "https://wa.me/" + d : "https://wa.me/";
  };
  // The UPI line asks only for what is still due.
  window.upiNote = i => {
    const u = window.myUpi && myUpi(), due = leftToPay(i);
    if (i.side !== "they" || i.done || !due || !u) return "";
    return lang === "hi" ? `\n${money(due)} UPI से भेजें: ${u.id}` : `\nPay ${money(due)} by UPI to ${u.id}`;
  };
  const badge0 = window.shareBadge;
  window.shareBadge = i => (badge0 ? badge0(i) : "") + (i.amount && paidSum(i) && !i.done ? " · " + money(paidSum(i)) + " " + t("paidLine").toLowerCase() : "") + (i.sample ? " · " + t("sampleTag") : "");

  // A small sheet that slides up, used by several features.
  function sheet(title, build){
    document.querySelector(".sheet.x")?.remove();
    const close = () => box.remove();
    const panel = h("div", {class:"panel", role:"dialog", "aria-modal":"true", "aria-label":title},
      h("div", {class:"padhead"}, h("b", {}, title), button("✕", close, "", {"aria-label":t("close")})), ...build(close));
    const box = h("div", {class:"sheet x", onclick:e => { if (e.target === box) close(); }}, panel);
    document.body.append(box);
    panel.querySelector("input, button.primary")?.focus();
    return close;
  }
  document.addEventListener("keydown", e => { if (e.key === "Escape") document.querySelector(".sheet.x")?.remove(); });

  // ---------- Snooze ----------
  window.openSnooze = i => sheet(t("snoozeTo"), close => {
    const pick = n => { const to = typeof n === "string" ? n : plus(n); if (!to) return;
      i.date = to; i.log.push(stamp() + " · " + t("snoozed") + " " + nice(to)); if (save()) { toast(t("snoozed") + " " + nice(to)); close(); render(); } };
    const day = h("input", {type:"date", min:plus(1), "aria-label":t("pickDay")});
    return [h("div", {class:"chips"}, ...[["tomorrow",1],["in3",3],["week",7]].map(([k, n]) => button(t(k), () => pick(n)))),
      h("label", {}, t("pickDay")), day, h("div", {class:"row"}, button(t("save"), () => pick(day.value), "primary"))];
  });

  // ---------- Templates on the Add screen ----------
  const nextFirst = () => { const d = new Date(); d.setMonth(d.getMonth() + 1, 1); return iso(d); };
  const TEMPLATES = [
    ["wallet", ["Lent money","उधार दिया"], ["Return the money I lent","मेरे दिए पैसे लौटाना"], "they", 7],
    ["shop", ["Tailor","दर्ज़ी"], ["Stitch and deliver my clothes","मेरे कपड़े सिलकर देना"], "they", 7],
    ["inbox", ["Refund","रिफ़ंड"], ["Refund for my order","मेरे ऑर्डर का रिफ़ंड"], "they", 7],
    ["phone", ["Repair","मरम्मत"], ["Come and fix it","आकर ठीक करना"], "they", 2],
    ["house", ["Deposit","डिपॉज़िट"], ["Return my deposit","मेरा डिपॉज़िट लौटाना"], "they", 30],
    ["repeat", ["Borrowed","उधार लिया"], ["Return the money I borrowed","उधार लिए पैसे लौटाना"], "me", 7],
    ["calendar", ["Rent","किराया"], ["Pay the rent","किराया देना"], "me", 0]
  ];
  function templateRow(){
    return h("div", {class:"tpl"}, h("span", {class:"sub"}, t("templates")), h("div", {class:"tplrow"}, ...TEMPLATES.map(([icon, name, text, side, days]) =>
      h("button", {type:"button", onclick:() => {
        window.prefill = {text:tr(text), side, date:days ? plus(days) : nextFirst(), who:document.getElementById("who")?.value || ""};
        go("form"); document.getElementById("money")?.focus();
      }}, ico(icon), tr(name)))));
  }

  // ---------- Contacts ----------
  window.contactButton = (who, phone) => {
    if (!("contacts" in navigator && "select" in navigator.contacts)) return null;
    return button(t("pickContact"), async () => {
      try {
        const [c] = await navigator.contacts.select(["name", "tel"], {multiple:false});
        if (!c) return;
        if (c.name && c.name[0]) who.value = c.name[0];
        if (c.tel && c.tel[0]) phone.value = c.tel[0].replace(/[^\d+]/g, "");
      } catch {}
    });
  };

  // ---------- Filters on Home ----------
  const extra = {money:false, old:false, link:false, person:""};
  const list0 = window.homeList;
  window.homeList = box => {
    const all = items;
    const old = plus(-7);
    items = items.filter(i => (!extra.money || i.amount > 0) && (!extra.old || !i.done && i.date < old) && (!extra.link || i.share) &&
      (!extra.person || i.who.toLowerCase() === extra.person));
    try { list0(box); } finally { items = all; }
  };
  function filterRow(){
    const chip = (key, label) => button(t(label), () => { extra[key] = !extra[key]; buzz(); render(); }, "", {"aria-pressed":String(extra[key])});
    const names = [...new Set(items.map(i => i.who.toLowerCase()))].sort();
    const person = h("select", {"aria-label":t("people"), class:"fsel", onchange:e => { extra.person = e.target.value; render(); }},
      h("option", {value:""}, t("fPerson")), ...names.map(n => { const o = h("option", {value:n}, items.find(i => i.who.toLowerCase() === n).who); if (n === extra.person) o.selected = true; return o; }));
    const any = extra.money || extra.old || extra.link || extra.person;
    return h("div", {class:"chips filters"}, chip("money", "fMoney"), chip("old", "fOld"), chip("link", "fLink"), names.length > 1 ? person : null,
      any ? button(t("fClear"), () => { Object.assign(extra, {money:false, old:false, link:false, person:""}); render(); }) : null);
  }

  // ---------- Hide amounts ----------
  let hidden = !!load(HIDE, false);
  const applyHide = () => document.body.classList.toggle("hide-money", hidden);
  const RUPEE = /₹\s?[\d,]+(?:\.\d+)?/g;
  function wrapMoney(root){
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
    while (it.nextNode()) { const n = it.currentNode; if (n.nodeValue.includes("₹") && !n.parentElement.closest("textarea, input, .padshow, .amt-m, script, style")) nodes.push(n); }
    for (const n of nodes) {
      const parts = n.nodeValue.split(RUPEE), found = n.nodeValue.match(RUPEE);
      if (!found) continue;
      const frag = document.createDocumentFragment();
      parts.forEach((p, x) => { if (p) frag.append(p); if (found[x]) frag.append(h("span", {class:"amt-m"}, found[x])); });
      n.replaceWith(frag);
    }
  }
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 || n.nodeType === 3) wrapMoney(n.nodeType === 3 ? n.parentElement || document.body : n); })))
    .observe(document.body, {childList:true, subtree:true});
  const eye = () => button(ico(hidden ? "eyeoff" : "eye"), () => { hidden = !hidden; store(HIDE, hidden); applyHide(); render(); }, "eye", {"aria-label":t(hidden ? "showAmt" : "hideAmt"), "aria-pressed":String(hidden)});

  // ---------- Bills ----------
  const cleanBills = list => (Array.isArray(list) ? list : []).map(b => ({id:Number(b.id) || Date.now(), name:String(b.name || "").slice(0, 40),
    amount:Math.max(0, Math.round((Number(b.amount) || 0) * 100) / 100), day:Math.min(28, Math.max(1, Math.floor(Number(b.day) || 1))),
    lastPaid:/^\d{4}-\d\d$/.test(b.lastPaid) ? b.lastPaid : ""})).filter(b => b.name).slice(0, 50);
  let bills = cleanBills(load(BILLS, []));
  const saveBills = () => store(BILLS, bills);
  // The next due date: this month's day, or next month's once this month is paid.
  function billDue(b){
    const now = new Date(), month = iso(now).slice(0, 7);
    const d = new Date(now.getFullYear(), now.getMonth() + (b.lastPaid >= month ? 1 : 0), b.day);
    return iso(d);
  }
  const daysTo = day => Math.round((new Date(day + "T00:00") - new Date(plus(0) + "T00:00")) / 864e5);
  function billState(b){
    const n = daysTo(billDue(b));
    return n < 0 ? [t("billLate") + " " + (-n) + " " + t("billDays"), "late"] : n === 0 ? [t("billDueToday"), "today"] : [t("billDueIn") + " " + n + " " + t("billDays"), n <= 3 ? "today" : ""];
  }
  const billsSoon = () => bills.filter(b => daysTo(billDue(b)) <= 3).length;
  function payBill(b){
    const due = billDue(b);
    b.lastPaid = due.slice(0, 7); saveBills();
    if (b.amount) { expenses.push({id:Date.now(), amount:b.amount, cat:"bills", pay:"upi", note:b.name, date:plus(0), updated:0}); saveExpenses(); }
    toast(t("billSaved")); buzz(); render();
  }
  const editBill = old => sheet(old ? old.name : t("billAdd"), close => {
    const name = h("input", {placeholder:t("billName"), "aria-label":t("billName"), maxlength:"40", value:old ? old.name : ""});
    const amt = h("input", {inputmode:"decimal", placeholder:t("billAmt"), "aria-label":t("billAmt"), value:old && old.amount ? old.amount : "", style:"margin-top:8px"});
    const day = h("input", {inputmode:"numeric", placeholder:t("billDay"), "aria-label":t("billDay"), value:old ? old.day : "", style:"margin-top:8px"});
    const ok = () => {
      const d = Number(day.value);
      if (!name.value.trim() || !(d >= 1 && d <= 28)) return toast(t("billNeed"));
      const b = {id:old ? old.id : Date.now(), name:name.value.trim(), amount:Number(amt.value.replace(/[,\s₹]/g, "")) || 0, day:d, lastPaid:old ? old.lastPaid : ""};
      bills = cleanBills(old ? bills.map(x => x.id === old.id ? b : x) : bills.concat(b)); saveBills(); close(); render();
    };
    return [name, amt, day, h("div", {class:"row"}, old && button(t("del"), () => { bills = bills.filter(x => x.id !== old.id); saveBills(); close(); render(); }, "danger"), button(t("save"), ok, "primary")),
      h("p", {class:"sub"}, t("billLocal"))];
  });
  function billsCard(){
    const rows = bills.slice().sort((a, b) => billDue(a).localeCompare(billDue(b))).map(b => {
      const [label, cls] = billState(b);
      return h("div", {class:"billrow"}, h("button", {type:"button", class:"billname", onclick:() => editBill(b)}, h("b", {}, b.name), h("span", {class:"sub " + cls}, nice(billDue(b)) + " · " + label + (b.amount ? " · " + money(b.amount) : ""))),
        button(t("billPaid"), () => payBill(b), cls ? "primary" : ""));
    });
    return h("div", {class:"card"}, h("div", {class:"cardhead"}, h("b", {}, t("billTitle")), button("＋ " + t("billAdd"), () => editBill(null))),
      ...(rows.length ? rows : [h("p", {class:"sub"}, t("billNone"))]));
  }

  // ---------- Category budgets ----------
  let catBudget = load(CATB, {});
  const catSpent = c => total(inMonth(plus(0).slice(0, 7)).filter(e => e.cat === c));
  let catEditing = false;
  function catCard(){
    const set = CATEGORIES.filter(([c]) => catBudget[c] > 0);
    const body = catEditing
      ? [h("div", {class:"catedit"}, ...CATEGORIES.map(([c]) => h("label", {}, icon(c) + " " + categoryName(c),
          h("input", {inputmode:"decimal", "data-c":c, placeholder:"₹ 0", value:catBudget[c] || ""})))),
        h("div", {class:"row"}, button(t("save"), e => {
          e.currentTarget.closest(".card").querySelectorAll("input[data-c]").forEach(x => { const n = Number(x.value.replace(/[,\s₹]/g, "")) || 0; if (n > 0) catBudget[x.dataset.c] = n; else delete catBudget[x.dataset.c]; });
          store(CATB, catBudget); catEditing = false; toast(t("saved")); render();
        }, "primary"))]
      : set.length ? set.map(([c]) => {
          const spent = catSpent(c), lim = catBudget[c], over = spent > lim;
          return h("div", {class:"barrow"}, h("div", {class:"barhead"}, h("span", {}, icon(c) + " " + categoryName(c)), h("b", {class:over ? "late" : ""}, money(spent) + " / " + money(lim))),
            h("div", {class:"bar" + (over ? " over" : "")}, h("span", {style:`width:${Math.min(100, spent / lim * 100)}%`})));
        }) : [h("p", {class:"sub"}, t("catNone"))];
    return h("div", {class:"card"}, h("div", {class:"cardhead"}, h("b", {}, t("catTitle")), !catEditing && button(t("catEdit"), () => { catEditing = true; render(); })), ...body);
  }
  // Alerts when one category passes 80% or 100% (follows the Budget alerts switch).
  const catNow = () => Object.fromEntries(CATEGORIES.map(([c]) => [c, catSpent(c)]));
  let catLast = catNow();
  const saveSpend = window.saveExpenses;
  window.saveExpenses = function (...a) {
    const ok = saveSpend.apply(this, a);
    if (ok) {
      const now = catNow();
      if (!window.notifyPref || notifyPref("budget")) for (const [c, lim] of Object.entries(catBudget)) {
        if (!(lim > 0)) continue;
        if (catLast[c] <= lim && now[c] > lim) { setTimeout(() => toast("⚠ " + categoryName(c) + ": " + t("catOver")), 1800); break; }
        if (catLast[c] < lim * 0.8 && now[c] >= lim * 0.8) { setTimeout(() => toast("⚠ " + categoryName(c) + ": " + t("catNear")), 1800); break; }
      }
      catLast = now;
    }
    return ok;
  };

  // ---------- Monthly report ----------
  function report(){
    const m = plus(0).slice(0, 7);
    const flow = side => items.filter(i => i.side === side && i.amount).reduce((n, i) =>
      n + (i.paid || []).filter(p => p.on.startsWith(m)).reduce((s, p) => s + p.amount, 0) + (i.done && (i.doneOn || "").startsWith(m) ? leftToPay(i) : 0), 0);
    const done = items.filter(i => i.done && (i.doneOn || "").startsWith(m)), onTime = done.filter(i => i.doneOn <= i.date).length;
    const spent = total(inMonth(m));
    const cats = CATEGORIES.map(([c]) => [c, total(inMonth(m).filter(e => e.cat === c))]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
    const people = {}; done.filter(i => i.side === "they" && i.doneOn <= i.date).forEach(i => people[i.who] = (people[i.who] || 0) + 1);
    const star = Object.entries(people).sort((a, b) => b[1] - a[1])[0];
    const title = new Date(m + "-01T00:00").toLocaleDateString(locale(), {month:"long", year:"numeric"});
    return {title, back:flow("they"), out:flow("me"), done:done.length, onTime, spent, top:cats[0], star};
  }
  window.openReport = () => sheet(t("repTitle"), () => {
    const r = report();
    const tile = (label, value, cls) => h("div", {class:"rtile " + (cls || "")}, h("span", {}, label), h("b", {}, value));
    const text = `Vowtrail · ${r.title}\n${t("repBack")}: ${money(r.back)}\n${t("repPaid")}: ${money(r.out)}\n${t("repKept")}: ${r.done} (${r.onTime} ${t("repOnTime")})\n${t("repSpent")}: ${money(r.spent)}`;
    return [h("div", {class:"repcard"}, h("small", {}, r.title), h("b", {}, money(r.back) + " " + t("repBack").toLowerCase()),
        h("span", {}, r.done + " " + t("repKept").toLowerCase() + " · " + r.onTime + " " + t("repOnTime"))),
      h("div", {class:"rgrid"}, tile(t("repBack"), money(r.back), "good"), tile(t("repPaid"), money(r.out)), tile(t("repKept"), r.done + " / " + r.onTime + " " + t("repOnTime")),
        tile(t("repSpent"), money(r.spent)), r.top ? tile(t("repTop"), icon(r.top[0]) + " " + categoryName(r.top[0])) : null, r.star ? tile(t("repStar"), r.star[0]) : null),
      h("div", {class:"row"}, h("a", {class:"btn primary", target:"_blank", rel:"noopener", href:"https://wa.me/?text=" + encodeURIComponent(text)}, t("whatsapp")),
        button(t("copy"), async () => { try { await navigator.clipboard.writeText(text); toast(t("copied")); } catch {} }))];
  });

  // ---------- Home: the Today card replaces the money line ----------
  window.owedLine = () => {
    const today = items.filter(i => !i.done && i.date === plus(0)).length, late = items.filter(i => !i.done && i.date < plus(0)).length;
    const sum = s => items.filter(i => !i.done && i.side === s).reduce((n, i) => n + leftToPay(i), 0);
    const spent = total(expenses.filter(e => e.date === plus(0))), soon = billsSoon();
    const stat = (value, label, cls, go2) => h("button", {type:"button", class:"tstat " + (cls || ""), onclick:go2}, h("b", {}, String(value)), h("span", {}, label));
    return h("div", {class:"todaycard"},
      h("div", {class:"cardhead"}, h("b", {}, t("todayCard") + " · " + nice(plus(0))), eye()),
      h("div", {class:"tstats"},
        stat(today, t("dueToday"), today ? "today" : "", () => { filter = "today"; render(); }),
        stat(late, t("lateN"), late ? "late" : "", () => { filter = "late"; render(); }),
        stat(money(sum("they")), t("owedYou"), "good", () => { side = "they"; extra.money = true; render(); }),
        stat(money(sum("me")), t("youOwe"), "", () => { side = "me"; extra.money = true; render(); }),
        stat(money(spent), t("spentTodayS"), "", () => go("money")),
        soon ? stat(soon, t("billsSoon"), "today", () => go("money")) : null),
      h("div", {class:"tacts"}, window.openPaste && button("📋 " + t("paste"), () => { go("form"); openPaste(); }),
        button(t("report"), () => openReport()), button(t("bills"), () => { go("money"); setTimeout(() => document.querySelector(".billrow, .bills-anchor")?.scrollIntoView({block:"center"}), 200); })));
  };

  // ---------- Backup reminder ----------
  if (!load(FIRST, 0)) store(FIRST, Date.now());
  const backup0 = window.saveBackup;
  window.saveBackup = async () => {
    const name = "vowtrail-backup-" + plus(0) + ".json";
    const all = {app:"vaada", version:3, promises:items, expenses, budget:read(BUDGET) || "", bills, catBudgets:catBudget};
    const file = new File([JSON.stringify(all)], name, {type:"application/json"});
    store(LASTB, Date.now());
    if (navigator.canShare && navigator.canShare({files:[file]})) {
      try { await navigator.share({files:[file]}); render(); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    const url = URL.createObjectURL(file);
    h("a", {href:url, download:name}).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    render();
  };
  void backup0;
  const restore0 = window.restore;
  window.restore = text => {
    restore0(text);
    try {
      const d = JSON.parse(text);
      if (Array.isArray(d.bills)) { bills = cleanBills(d.bills.concat(bills.filter(b => !d.bills.some(x => x.id === b.id)))); saveBills(); }
      if (d.catBudgets && typeof d.catBudgets === "object") { catBudget = {...catBudget, ...d.catBudgets}; store(CATB, catBudget); }
      render();
    } catch {}
  };
  function backupBanner(){
    const signedIn = (() => { try { return !!JSON.parse(localStorage.getItem("vaada-session")); } catch { return false; } })();
    const last = load(LASTB, 0) || load(FIRST, Date.now()), nag = load(NAG, 0);
    if (signedIn || items.length + expenses.length < 3 || Date.now() - last < 30 * 864e5 || Date.now() < nag) return null;
    return h("div", {class:"nag", role:"status"}, h("span", {}, t("backupNag")),
      h("div", {class:"row"}, button(t("backupNow"), () => saveBackup(), "primary"), button(t("later"), () => { store(NAG, Date.now() + 7 * 864e5); render(); })));
  }

  // ---------- Sample promise for new people ----------
  window.addSample = () => {
    if (items.length) return;
    items.push({id:Date.now(), side:"they", who:lang === "hi" ? "रवि" : "Ravi", text:lang === "hi" ? "मेरे दिए ₹500 लौटाना" : "Return the ₹500 I lent",
      date:plus(-1), done:false, doneOn:"", firm:0, log:[stamp() + " · " + t("sampleTag")], moved:0, ticket:"", amount:500, paid:[], phone:"", sample:true});
    save(); render();
  };

  // ---------- Settings pages: invite and feedback ----------
  const appLink = () => new URL("./?from=invite", location.href.split(/[?#]/)[0]).href;
  window.extraPages = {
    invite:() => {
      const text = t("inviteText") + " " + appLink();
      return [h("div", {class:"invitecard"}, h("img", {src:"icon-192.png", alt:"", width:"64", height:"64"}), h("b", {}, "Vowtrail"),
          h("span", {}, t("tagline")), h("small", {}, t("inviteText"))),
        h("div", {class:"row"}, h("a", {class:"btn primary", target:"_blank", rel:"noopener", href:"https://wa.me/?text=" + encodeURIComponent(text)}, t("whatsapp"))),
        h("div", {class:"row"}, button(t("copyInvite"), async () => { try { await navigator.clipboard.writeText(appLink()); toast(t("copied")); } catch { toast(appLink()); } }),
          navigator.share && button(t("moreShare"), () => navigator.share({title:"Vowtrail", text:t("inviteText"), url:appLink()}).catch(() => {})))];
    },
    feedback:() => {
      let rating = 0;
      const stars = h("div", {class:"stars", role:"radiogroup", "aria-label":t("fbHow")});
      const drawStars = () => stars.replaceChildren(...[1,2,3,4,5].map(n => h("button", {type:"button", role:"radio", "aria-checked":String(n === rating), "aria-label":n + " / 5",
        class:n <= rating ? "on" : "", onclick:() => { rating = n; buzz(); drawStars(); }}, "★")));
      drawStars();
      const text = h("textarea", {rows:"5", maxlength:"1000", placeholder:t("fbText"), "aria-label":t("fbText")});
      const send = button(t("fbSend"), async () => {
        if (!text.value.trim()) { toast(t("fbNeed")); return text.focus(); }
        send.classList.add("busy");
        try {
          const headers = {apikey:config.key, "Content-Type":"application/json"};
          const token = window.signedInToken ? await signedInToken() : null;
          if (token) headers.Authorization = "Bearer " + token;
          const r = await fetch(config.url.replace(/\/+$/, "") + "/rest/v1/rpc/feedback_send", {method:"POST", headers,
            body:JSON.stringify({p_rating:rating || null, p_message:text.value.trim().slice(0, 1000), p_lang:lang, p_version:"2.2"})});
          if (!r.ok) throw new Error(r.status);
          toast(t("fbThanks")); text.value = ""; rating = 0; drawStars();
        } catch { toast(t("fbFail")); }
        send.classList.remove("busy");
      }, "primary");
      return [h("h2", {}, t("fbHow")), stars, h("h2", {}, t("fbText")), text, h("div", {class:"row"}, send), h("p", {class:"sub"}, t("fbPrivate"))];
    }
  };

  // ---------- Detail screen additions ----------
  const detail0 = window.detailScreen;
  window.detailScreen = () => {
    const out = detail0(), i = current();
    if (!i) return out;
    const add = [];
    if (i.sample) add.push(h("div", {class:"nag"}, h("span", {}, t("sampleNote")),
      h("div", {class:"row"}, button(t("removeSample"), () => { items = items.filter(x => x !== i); save(); go("home"); }))));
    if (i.amount > 0) {
      const got = paidSum(i), left = leftToPay(i), pct = Math.min(100, got / i.amount * 100);
      const amt = h("input", {inputmode:"decimal", placeholder:t("payAmount"), "aria-label":t("payAmount")});
      const addPay = full => {
        const n = full ? left : Math.round(Number(amt.value.replace(/[,\s₹]/g, "")) * 100) / 100;
        if (!(n > 0)) return toast(t("needAmount"));
        i.paid = (i.paid || []).concat({amount:Math.min(n, left || n), on:plus(0)});
        i.log.push(stamp() + " · " + t("paidLine") + " " + money(Math.min(n, left || n)));
        if (leftToPay(i) <= 0 && !i.done) { i.done = true; i.doneOn = plus(0); celebrate(); toast(t("allPaid")); }
        save(); render();
      };
      add.push(h("h2", {}, t("payments")), h("div", {class:"card"},
        h("div", {class:"barhead"}, h("span", {}, money(got) + " " + t("paidOf") + " " + money(i.amount)), h("b", {class:left ? "" : "good"}, money(left) + " " + t("leftS"))),
        h("div", {class:"bar"}, h("span", {style:`width:${pct}%`})),
        ...(i.paid || []).map((p, x) => h("div", {class:"payrow"}, h("span", {}, nice(p.on)), h("b", {}, money(p.amount)),
          button("✕", () => { i.paid.splice(x, 1); if (i.done && leftToPay(i) > 0) { i.done = false; i.doneOn = ""; } save(); render(); }, "", {"aria-label":t("del")}))),
        !i.done && h("div", {class:"row"}, amt, button(t("addPay"), () => addPay(false), "primary")),
        !i.done && h("div", {class:"row"}, button(t("paidFull"), () => addPay(true)))));
    }
    if (!i.done) add.push(h("div", {class:"row"}, button("⏰ " + t("snooze"), () => openSnooze(i))));
    if (i.done && i.side === "they") add.push(h("div", {class:"row"}, h("a", {class:"btn primary", target:"_blank", rel:"noopener",
      href:waTo(i) + "?text=" + encodeURIComponent(`${t("thanksMsg")}, ${nameOf(i)} 🙏 ("${i.text}")`)}, "🎉 " + t("sayThanks"))));
    out.splice(2, 0, ...add);
    return out;
  };

  // ---------- Put the pieces on screen ----------
  const render0 = window.render;
  window.render = function (...a) {
    const r = render0.apply(this, a);
    try {
      applyHide();
      const app = document.getElementById("app");
      if (view.name === "home") {
        const search = app.querySelector('input[type="search"]');
        if (search && !app.querySelector(".filters")) search.after(filterRow());
        const banner = backupBanner(), hero = app.querySelector(".hero");
        if (banner && hero && !app.querySelector(".nag")) hero.after(banner);
      }
      if (view.name === "form" && !view.id && !app.querySelector(".tpl")) app.querySelector('label[for="text"]')?.before(templateRow());
      if (view.name === "money" && !app.querySelector(".bills-anchor")) {
        const anchor = app.querySelector(".month");
        const block = h("div", {class:"bills-anchor"}, billsCard(), catCard(), h("div", {class:"row"}, button(t("repTitle"), () => openReport())));
        if (anchor) anchor.before(block); else app.append(block);
        const hdr = app.querySelector("h1"); if (hdr && !app.querySelector(".eye")) hdr.append(eye());
      }
      wrapMoney(app);
    } catch {}
    return r;
  };
  render();
})();
