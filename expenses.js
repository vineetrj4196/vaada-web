// Expense tracking. Uses the globals defined in index.html.
const SPEND = "vaada-expenses", BUDGET = "vaada-budget";
const CATEGORIES = [["food","🍽️"],["travel","🛵"],["bills","💡"],["shop","🛍️"],["health","💊"],["home","🏠"],["fun","🎬"],["other","📦"]];
const PAYMENTS = ["upi","cash","card"];

Object.assign(STRINGS, {
  expenses:["My expenses","मेरा खर्च"], spentMonth:["Spent this month","इस महीने का खर्च"], spentToday:["Today","आज"],
  amount:["Amount","रकम"], category:["Category","किस पर"], paidBy:["How did you pay?","कैसे भुगतान किया?"], payHow:["Just a note for your records. Vowtrail never sends or takes money.","सिर्फ़ आपके हिसाब के लिए। Vowtrail पैसे न भेजता है न लेता है।"], spendIntro:["Your own daily spending. Money people owe you, or you owe them, is on Home under They owe me and I owe them.","आपका अपना रोज़ का खर्च। लोगों से लेना या उन्हें देना होम पर उनका वादा और मेरा वादा में है।"], noteOpt:["Note (optional)","नोट (ज़रूरी नहीं)"],
  addSpend:["Add expense","खर्च जोड़ें"], saveChange:["Save changes","बदलाव सहेजें"], needAmount:["Enter an amount.","रकम लिखें।"], added:["Added","जुड़ गया"],
  food:["Food","खाना"], travel:["Travel","यात्रा"], bills:["Bills","बिल"], shop:["Shopping","खरीदारी"], health:["Health","सेहत"], unused:["Home","होम"],
  house:["House","घर"], fun:["Fun","मनोरंजन"], other:["Other","अन्य"], upi:["UPI","UPI"], cash:["Cash","नकद"], card:["Card","कार्ड"],
  daily:["Last 7 days","पिछले 7 दिन"], perDay:["Daily average","रोज़ का औसत"],
  monthly:["Month by month","महीने के हिसाब से"],
  byCategory:["Where it went","पैसा कहाँ गया"], noSpend:["No expenses in this month.","इस महीने कोई खर्च नहीं।"],
  budget:["Monthly budget","महीने का बजट"], setBudget:["Set budget","बजट रखें"], left:["left of","बचे, कुल"], over:["over your budget of","ज़्यादा, बजट"],
  csv:["Download for Excel","Excel के लिए डाउनलोड"], prev:["Previous month","पिछला महीना"], next:["Next month","अगला महीना"]
});

const categoryName = c => t(c === "home" ? "house" : c);
// Tile and switch contents: a big icon above the name, and an icon for each way to pay.
const PAY_ICON = {upi:"📱", cash:"💵", card:"💳"};
const catTile = c => h("span", {class:"tile-in"}, h("span", {class:"ico", "aria-hidden":"true"}, icon(c)), h("span", {}, categoryName(c)));
const payTile = p => h("span", {class:"tile-in"}, h("span", {"aria-hidden":"true"}, PAY_ICON[p]), h("span", {}, t(p)));
const marked = (buttons, values) => { buttons.forEach((b, x) => b.dataset.cat = values[x]); return buttons; };
const icon = c => CATEGORIES.find(x => x[0] === c)[1];

// Accepts only well-formed entries, from storage, backup files or the account.
function cleanExpenses(list){
  if (!Array.isArray(list)) throw new Error("not a list");
  return list.map(e => {
    const amount = Math.round(Number(e && e.amount) * 100) / 100;
    if (!(amount > 0 && amount <= 1e9) || !/^\d{4}-\d\d-\d\d$/.test(e.date)) throw new Error("bad expense");
    return {id: Number(e.id) || Date.now() + Math.floor(Math.random()*1e6), amount,
      cat: CATEGORIES.some(x => x[0] === e.cat) ? e.cat : "other", pay: PAYMENTS.includes(e.pay) ? e.pay : "upi",
      note: String(e.note || ""), date: e.date, updated: Number(e.updated) || 0};
  });
}

let expenses = [], spendSeen;
try { expenses = cleanExpenses(JSON.parse(read(SPEND) || "[]")); }
catch { try { localStorage.setItem(SPEND + "-unreadable", read(SPEND)); } catch {} }
function rememberExpenses(){ spendSeen = new Map(expenses.map(e => [e.id, signature(e)])); }
rememberExpenses();

// Same change tracking as promises, so backup knows what is new or deleted.
function saveExpenses(){
  const now = Date.now(), ids = new Set(expenses.map(e => e.id));
  for (const e of expenses) if (spendSeen.get(e.id) !== signature(e)) e.updated = now;
  try {
    localStorage.setItem(SPEND, JSON.stringify(expenses));
    for (const id of spendSeen.keys()) if (!ids.has(id)) deleted[id] = now;
    for (const id of ids) delete deleted[id];
    localStorage.setItem(DEL, JSON.stringify(deleted));
  } catch { toast(t("full")); return false; }
  rememberExpenses();
  if (window.afterSave) window.afterSave();
  return true;
}

const rupees = n => new Intl.NumberFormat(locale(), {style:"currency", currency:"INR", minimumFractionDigits:Number.isInteger(n) ? 0 : 2, maximumFractionDigits:2}).format(n);
const short = n => "₹" + new Intl.NumberFormat(locale(), {notation:"compact", maximumFractionDigits:1}).format(n);
const total = list => list.reduce((sum, e) => sum + Math.round(e.amount * 100), 0) / 100;
const inMonth = m => expenses.filter(e => e.date.startsWith(m));
const budget = () => Number(read(BUDGET)) || 0;

const blank = () => ({id:null, amount:"", cat:"food", pay:"upi", note:"", date:""});
let draft = blank(), month = plus(0).slice(0,7);

function meter(spent){
  const limit = budget();
  if (!limit) return null;
  const over = spent > limit;
  return h("div", {}, h("div", {class:"meter" + (over ? " over" : "")}, h("span", {style:`width:${Math.min(100, spent / limit * 100)}%`})),
    h("small", {}, rupees(Math.round(Math.abs(limit - spent) * 100) / 100) + " " + t(over ? "over" : "left") + " " + rupees(limit)));
}

// Small card shown on the home screen.
window.moneyCard = () => {
  const spent = total(inMonth(plus(0).slice(0,7)));
  return h("button", {type:"button", class:"item money", onclick:() => go("money")},
    h("span", {class:"avatar", "aria-hidden":"true"}, "₹"),
    h("span", {class:"text"}, h("span", {class:"sub"}, t("spentMonth")), h("b", {}, rupees(spent))),
    h("span", {class:"chevron", "aria-hidden":"true"}, "›"));
};

// A row of buttons where exactly one is selected.
function choose(values, selected, label, pick){
  const buttons = values.map(v => button(label(v), () => {
    pick(v); buzz();
    buttons.forEach((b, x) => b.setAttribute("aria-pressed", String(values[x] === v)));
  }));
  buttons.forEach((b, x) => b.setAttribute("aria-pressed", String(values[x] === selected)));
  return buttons;
}

function submitExpense(){
  const amount = Math.round(Number(draft.amount.replace(/[,\s₹]/g, "")) * 100) / 100;
  if (!(amount > 0 && amount <= 1e9)) return toast(t("needAmount"));
  const before = expenses.slice();
  const entry = {id:draft.id || Date.now(), amount, cat:draft.cat, pay:draft.pay, note:draft.note.trim(), date:draft.date || plus(0), updated:0};
  const at = expenses.findIndex(e => e.id === entry.id);
  if (at < 0) expenses.push(entry); else expenses[at] = entry;
  if (!saveExpenses()) { expenses = before; return; }
  toast(t(at < 0 ? "added" : "saved") + " " + rupees(amount));
  month = entry.date.slice(0,7);
  draft = {...blank(), cat:entry.cat, pay:entry.pay}; // keep the last choice for the next one
  render(); window.scrollTo(0,0);
}

function shiftMonth(step){
  const [y, m] = month.split("-").map(Number);
  month = iso(new Date(y, m - 1 + step, 1)).slice(0,7);
  render();
}

function exportCsv(){
  // A leading quote stops a spreadsheet from running a note as a formula.
  const cell = v => '"' + String(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""') + '"';
  const rows = [["Date","Amount","Category","Paid by","Note"], ...expenses.slice().sort((a,b) => a.date.localeCompare(b.date))
    .map(e => [e.date, e.amount, categoryName(e.cat), t(e.pay), e.note])];
  const url = URL.createObjectURL(new Blob(["﻿" + rows.map(r => r.map(cell).join(",")).join("\r\n")], {type:"text/csv"}));
  h("a", {href:url, download:"vowtrail-expenses-" + plus(0) + ".csv"}).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

window.expensesScreen = () => {
  const list = inMonth(month), spent = total(list), today = total(expenses.filter(e => e.date === plus(0)));
  const title = new Date(month + "-01T00:00").toLocaleDateString(locale(), {month:"long", year:"numeric"});

  const amount = h("input", {id:"amount", class:"amount", inputmode:"decimal", autocomplete:"off", placeholder:"₹ 0", value:draft.amount,
    oninput:e => draft.amount = e.target.value, onkeydown:e => { if (e.key === "Enter") submitExpense(); }});
  const cats = marked(choose(CATEGORIES.map(c => c[0]), draft.cat, catTile, c => draft.cat = c), CATEGORIES.map(c => c[0]));
  const pays = choose(PAYMENTS, draft.pay, payTile, p => draft.pay = p);
  const note = h("input", {placeholder:t("noteOpt"), "aria-label":t("noteOpt"), value:draft.note, oninput:e => draft.note = e.target.value});
  const date = h("input", {type:"date", "aria-label":t("when"), value:draft.date || plus(0), onchange:e => draft.date = e.target.value});

  let armed = false;
  const remove = draft.id && button(t("del"), () => {
    if (!armed) { armed = true; remove.textContent = t("confirmDel"); return; }
    expenses = expenses.filter(e => e.id !== draft.id); saveExpenses(); draft = blank(); render();
  }, "danger");

  const groups = CATEGORIES.map(([c]) => [c, total(list.filter(e => e.cat === c))]).filter(g => g[1]).sort((a,b) => b[1] - a[1]);
  const bars = groups.map(([c, sum]) => h("div", {class:"barrow"},
    h("div", {class:"barhead"}, h("span", {}, icon(c) + " " + categoryName(c)), h("b", {}, rupees(sum))),
    h("div", {class:"bar"}, h("span", {style:`width:${sum / groups[0][1] * 100}%`}))));

  const days = [...new Set(list.map(e => e.date))].sort().reverse();
  const entries = days.flatMap(day => [h("h2", {}, (day === plus(0) ? t("today") : nice(day)) + " · " + rupees(total(list.filter(e => e.date === day)))),
    ...list.filter(e => e.date === day).sort((a,b) => b.id - a.id).map(e =>
      h("button", {type:"button", class:"item", onclick:() => { draft = {...e, amount:String(e.amount)}; render(); window.scrollTo(0,0); }},
        h("span", {class:"avatar", "aria-hidden":"true"}, icon(e.cat)),
        h("span", {class:"text"}, h("b", {}, e.note || categoryName(e.cat)), h("span", {class:"sub"}, categoryName(e.cat) + " · " + t(e.pay))),
        h("b", {class:"price"}, rupees(e.amount))))]);

  // Daily spending for the last seven days.
  const week = [-6,-5,-4,-3,-2,-1,0].map(n => { const day = plus(n); return [day, total(expenses.filter(e => e.date === day))]; });
  const most = Math.max(...week.map(w => w[1]), 1);
  const daily = h("div", {class:"card"}, h("b", {}, t("daily")),
    h("div", {class:"week"}, ...week.map(([day, sum]) => h("div", {}, h("b", {}, sum ? short(sum) : "–"),
      h("i", {style:`height:${sum / most * 70}px`}), new Date(day + "T00:00").toLocaleDateString(locale(), {weekday:"short"})))),
    h("p", {class:"sub"}, t("perDay") + ": " + rupees(Math.round(total(week.map(w => ({amount:w[1]}))) / 7))));

  // One total for every month that has entries. Tap one to see its details above.
  const months = [...new Set(expenses.map(e => e.date.slice(0,7)))].sort().reverse();
  const byMonth = months.length > 0 && h("div", {class:"card"}, h("b", {}, t("monthly")), ...months.map(m =>
    h("button", {type:"button", class:"monthrow", "aria-pressed":String(m === month), onclick:() => { month = m; buzz(); render(); }},
      h("span", {}, new Date(m + "-01T00:00").toLocaleDateString(locale(), {month:"long", year:"numeric"})),
      h("b", {}, rupees(total(inMonth(m)))))));

  const limit = h("input", {inputmode:"decimal", placeholder:t("budget"), "aria-label":t("budget"), value:budget() || ""});

  return [h("h1", {}, t("expenses")), h("p", {class:"sub", style:"margin:-6px 0 12px"}, t("spendIntro")),
    window.openQuick && button("\u26a1 " + t("quick"), () => openQuick(), "primary quickbtn"),
    h("div", {class:"hero"}, h("small", {}, t("spentMonth")), h("strong", {class:"big"}, rupees(total(inMonth(plus(0).slice(0,7))))),
      h("small", {}, t("spentToday") + ": " + rupees(today)), meter(total(inMonth(plus(0).slice(0,7))))),
    h("div", {class:"card"}, amount,
      h("label", {}, t("category")), h("div", {class:"cats", role:"group", "aria-label":t("category")}, ...cats),
      h("label", {}, t("paidBy")), h("div", {class:"pays", role:"group", "aria-label":t("paidBy")}, ...pays), h("p", {class:"sub", style:"margin:6px 2px 0"}, t("payHow")),
      h("div", {class:"row"}, note), h("div", {class:"row"}, date),
      h("div", {class:"row"}, draft.id && button(t("cancel"), () => { draft = blank(); render(); }),
        button(t(draft.id ? "saveChange" : "addSpend"), submitExpense, "primary")),
      remove && h("div", {class:"row"}, remove)),
    daily,
    h("div", {class:"month"}, button("‹", () => shiftMonth(-1), "", {"aria-label":t("prev")}), h("b", {}, title + " · " + rupees(spent)),
      button("›", () => shiftMonth(1), "", {"aria-label":t("next")})),
    bars.length ? h("div", {class:"card"}, h("b", {}, t("byCategory")), ...bars) : h("p", {class:"empty"}, t("noSpend")),
    ...entries,
    byMonth || null,
    h("h2", {}, t("budget")),
    h("div", {class:"row"}, limit, button(t("setBudget"), () => {
      const n = Number(limit.value.replace(/[,\s₹]/g, "")) || 0;
      try { if (n > 0) localStorage.setItem(BUDGET, String(n)); else localStorage.removeItem(BUDGET); } catch {}
      toast(t("saved")); render();
    })),
    expenses.length ? h("div", {class:"row"}, button(t("csv"), exportCsv)) : null];
};
render();
