// Email-code login and online backup (Supabase). Uses the globals defined in index.html.
(() => {
  const config = window.VAADA_CONFIG || {};
  const base = (config.url || "").replace(/\/+$/, "");
  const SESSION = "vaada-session", OWNER = "vaada-owner", ASKED = "vaada-asked";

  Object.assign(STRINGS, {
    account:["Account","खाता"], email:["Email","ईमेल"], sendCode:["Send code","कोड भेजें"], code:["Code from the email","ईमेल में आया कोड"],
    verify:["Sign in","साइन इन"], changeEmail:["Change email","ईमेल बदलें"], sent:["Code sent. Check your email and spam.","कोड भेज दिया। ईमेल और स्पैम देखें।"],
    signedIn:["Signed in","साइन इन है"], syncNow:["Back up now","अभी बैकअप करें"], synced:["Backed up","बैकअप हो गया"],
    logout:["Log out","लॉग आउट"], logoutNote:["Logging out removes the promises from this phone. They stay in your account.","लॉग आउट करने पर वादे इस फ़ोन से हट जाते हैं। वे आपके खाते में रहते हैं।"],
    delAccount:["Delete account","खाता हटाएँ"], accountGone:["Account deleted. Promises remain on this phone.","खाता हट गया। वादे इस फ़ोन में हैं।"],
    privacy:["If you sign in, your promises, names, notes, photos and expenses are also stored online (Supabase) under your email, so you can get them back.",
      "साइन इन करने पर आपके वादे, नाम, नोट, फ़ोटो और खर्च आपके ईमेल के नाम से ऑनलाइन (Supabase) भी रखे जाते हैं, ताकि आप उन्हें वापस पा सकें।"],
    notReady:["Login is not set up yet.","लॉगिन अभी चालू नहीं है।"],
    badCode:["That code is wrong or too old.","कोड गलत या पुराना है।"], badEmail:["Enter a valid email.","सही ईमेल लिखें।"],
    wait:["Too many tries. Wait a minute.","बहुत बार कोशिश हुई। एक मिनट रुकें।"],
    offline:["Could not reach the server. Check your internet.","सर्वर से जुड़ नहीं पाए। इंटरनेट देखें।"],
    mailFail:["The server could not send the email. Check the email (SMTP) settings in Supabase.","सर्वर ईमेल नहीं भेज पाया। Supabase में ईमेल (SMTP) सेटिंग देखें।"],
    serverError:["The server returned an error.","सर्वर से गलती का जवाब आया।"],
    otherAccount:["This phone holds another account's promises. Sign in with that email, or delete all data first.","इस फ़ोन में दूसरे खाते के वादे हैं। उसी ईमेल से साइन इन करें, या पहले सारा डेटा हटाएँ।"]
  });
  Object.assign(STRINGS, {
    linkBad:["That sign-in link did not work. Ask for a new code.","लिंक से साइन इन नहीं हुआ। नया कोड मंगाएँ।"],
    useCode:["To sign in, open Vowtrail, go to Settings and use the code from the email.","साइन इन के लिए Vowtrail खोलें, सेटिंग में ईमेल वाला कोड लिखें।"]
  });

  const stored = () => { try { return JSON.parse(localStorage.getItem(SESSION)); } catch { return null; } };
  let session = stored(), email = "", codeSent = false, busy = false, lastSync = "";

  function keep(data){
    const meta = data.user.user_metadata || {};
    session = {access:data.access_token, refresh:data.refresh_token, expires:Date.now() + data.expires_in * 1000,
      id:data.user.id, email:data.user.email, name:String(meta.name || "").slice(0, 40), phone:String(meta.phone || "").slice(0, 16),
      since:String(data.user.created_at || "").slice(0, 10)};
    localStorage.setItem(SESSION, JSON.stringify(session));
  }
  function drop(){ session = null; codeSent = false; localStorage.removeItem(SESSION); }

  async function api(path, {method = "POST", body, token, prefer} = {}){
    const headers = {apikey: config.key, "Content-Type": "application/json"};
    if (token) headers.Authorization = "Bearer " + token;
    if (prefer) headers.Prefer = prefer;
    const reply = await fetch(base + path, {method, headers, body: body && JSON.stringify(body)});
    const text = await reply.text();
    if (!reply.ok) throw Object.assign(new Error(text), {status: reply.status, path});
    return text ? JSON.parse(text) : null;
  }
  async function token(){
    if (session.expires - 60000 > Date.now()) return session.access;
    try { const old = session; keep(await api("/auth/v1/token?grant_type=refresh_token", {body:{refresh_token: session.refresh}}));
      session.name = session.name || old.name; session.phone = session.phone || old.phone; session.since = session.since || old.since; localStorage.setItem(SESSION, JSON.stringify(session)); }
    catch (e) { if (e.status === 400 || e.status === 401) drop(); throw e; }
    return session.access;
  }
  // For other parts of the app: a fresh sign-in token, or null when signed out.
  window.signedInToken = async () => session ? token().catch(() => null) : null;
  // For the sign-in screen and the Profile page.
  window.isSignedIn = () => !!session;
  window.accountInfo = () => session && {email:session.email, name:session.name || "", phone:session.phone || "", since:session.since || "", lastSync};
  // Name and WhatsApp number are kept with the account (Supabase user details), so they follow you to a new phone.
  window.saveProfile = async ({name, phone}) => {
    const user = await api("/auth/v1/user", {method:"PUT", body:{data:{name, phone}}, token:await token()});
    const meta = (user && user.user_metadata) || {};
    session.name = String(meta.name ?? name); session.phone = String(meta.phone ?? phone);
    localStorage.setItem(SESSION, JSON.stringify(session));
  };

  // Newest change wins, for every promise and every deletion.
  async function syncOnce(){
    if (!session) return false;
    const auth = await token();
    const rows = await api("/rest/v1/promises?select=id,data,updated_at,deleted", {method:"GET", token:auth});
    if (!session) return false;
    const remote = new Map(rows.map(r => [Number(r.id), r]));
    let changed = false;
    for (const row of rows) {
      const id = Number(row.id), at = Number(row.updated_at);
      // Expenses share the table with promises and are marked with kind.
      const spend = row.deleted ? expenses.some(e => e.id === id) : !!row.data && row.data.kind === "expense";
      const list = spend ? expenses : items, mine = list.find(i => i.id === id);
      // Older promises have change time 0, so only skip what this phone already has or has deleted since.
      if (mine ? at <= (mine.updated || 0) : id in deleted && at <= deleted[id]) continue;
      if (row.deleted) {
        if (mine) list.splice(list.indexOf(mine), 1);
        deleted[id] = at; changed = true;
      } else {
        let incoming;
        try { [incoming] = (spend ? cleanExpenses : clean)([row.data]); } catch { continue; }
        incoming.id = id; incoming.updated = at;
        if (mine) Object.assign(mine, incoming); else list.push(incoming);
        delete deleted[id]; changed = true;
      }
    }
    if (changed) {
      localStorage.setItem(KEY, JSON.stringify(items)); localStorage.setItem(DEL, JSON.stringify(deleted));
      localStorage.setItem(SPEND, JSON.stringify(expenses));
      remember(); rememberExpenses();
    }
    const newer = (id, at) => !remote.has(id) || at > Number(remote.get(id).updated_at);
    const upload = items.filter(i => newer(i.id, i.updated || 0))
      .map(i => ({id:i.id, data:i, updated_at:i.updated || 0, deleted:false}))
      .concat(expenses.filter(e => newer(e.id, e.updated || 0))
        .map(e => ({id:e.id, data:{...e, kind:"expense"}, updated_at:e.updated || 0, deleted:false})))
      .concat(Object.entries(deleted).filter(([id, at]) => remote.has(Number(id)) && newer(Number(id), at))
        .map(([id, at]) => ({id:Number(id), data:{}, updated_at:at, deleted:true})));
    if (upload.length) await api("/rest/v1/promises?on_conflict=user_id,id",
      {body:upload, token:auth, prefer:"resolution=merge-duplicates,return=minimal"});
    lastSync = stamp();
    // Do not redraw a screen the person may be typing in.
    if (changed && (view.name === "home" || view.name === "people" || (view.name === "money" && !draft.amount && !draft.note))) render();
    return true;
  }
  // One sync at a time.
  let queue = Promise.resolve();
  const sync = () => { const run = queue.then(syncOnce); queue = run.catch(() => {}); return run; };
  const quietSync = () => { if (session && base) sync().catch(() => {}); };

  let timer;
  window.afterSave = () => { clearTimeout(timer); timer = setTimeout(quietSync, 1500); };

  // The last failure stays on screen, with the server's own words, so it can be fixed.
  let failure = "";
  function problem(e){
    const key = !e.status ? "offline" : e.status === 429 ? "wait"
      : e.path === "/auth/v1/verify" && e.status < 500 ? "badCode"
      : e.path.startsWith("/auth/v1/otp") && e.status >= 500 ? "mailFail" : "serverError";
    let said = "";
    try { const body = JSON.parse(e.message); said = body.msg || body.message || body.error_description || ""; } catch {}
    failure = t(key) + (e.status ? " (" + e.status + (said ? ": " + said : "") + ")" : "");
    toast(t(key));
  }
  async function run(task){
    if (busy) return;
    busy = true; failure = "";
    const pressed = lastPressed; lastPressed = null;
    if (pressed) { pressed.classList.add("busy"); pressed.setAttribute("aria-busy", "true"); }
    try { await task(); } catch (e) { problem(e); }
    busy = false;
    if (pressed) { pressed.classList.remove("busy"); pressed.removeAttribute("aria-busy"); }
    render();
  }

  const sendCode = () => run(async () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast(t("badEmail"));
    // A link in the email, if any, comes back to this page.
    await api("/auth/v1/otp?redirect_to=" + encodeURIComponent(location.origin + location.pathname), {body:{email, create_user:true}});
    localStorage.setItem(ASKED, email);
    codeSent = true; toast(t("sent"));
  });
  const verify = code => run(async () => {
    const data = await api("/auth/v1/verify", {body:{type:"email", email, token:code.replace(/\s/g, "")}});
    await finish(data);
  });
  async function finish(data){
    const owner = localStorage.getItem(OWNER);
    if (owner && owner !== data.user.id && (items.length || expenses.length)) { codeSent = false; return toast(t("otherAccount")); }
    if (owner !== data.user.id) { deleted = {}; localStorage.removeItem(DEL); }
    keep(data);
    localStorage.setItem(OWNER, data.user.id);
    codeSent = false;
    localStorage.removeItem(ASKED);
    await sync();
    toast(t("synced"));
    go("home");
    if (window.afterLogin) afterLogin();
  }

  // Sign in from an email link. Only for the address asked for on this device, so that
  // a link made by someone else cannot sign this phone into their account.
  async function fromLink(){
    const hash = new URLSearchParams(location.hash.slice(1));
    const access = hash.get("access_token"), error = hash.get("error_description");
    if (!access && !error) return;
    history.replaceState(null, "", location.pathname + location.search);
    go("settings");
    if (error) { failure = t("linkBad") + " (" + error + ")"; return render(); }
    await run(async () => {
      const asked = localStorage.getItem(ASKED);
      const user = asked && await api("/auth/v1/user", {method:"GET", token:access});
      if (!user || user.email.toLowerCase() !== asked.toLowerCase()) { failure = t("useCode"); return; }
      await finish({access_token:access, refresh_token:hash.get("refresh_token"), expires_in:Number(hash.get("expires_in")) || 3600, user});
    });
  }
  function forget(){
    items = []; expenses = []; deleted = {}; draft = blank();
    localStorage.removeItem(KEY); localStorage.removeItem(SPEND); localStorage.removeItem(BUDGET);
    localStorage.removeItem(DEL); localStorage.removeItem(OWNER);
    remember(); rememberExpenses();
  }
  const logout = () => run(async () => {
    await sync(); // if this fails, stay signed in so nothing is lost
    await api("/auth/v1/logout", {token:await token()}).catch(() => {});
    drop(); forget();
  });
  const deleteAccount = () => run(async () => {
    await api("/rest/v1/rpc/delete_me", {body:{}, token:await token()});
    drop(); deleted = {};
    localStorage.removeItem(OWNER); localStorage.removeItem(DEL);
    toast(t("accountGone"));
  });

  function twice(label, action, cls){
    let armed = false;
    const b = button(t(label), () => { if (!armed) { armed = true; b.textContent = t("confirmDel").replace(t("del").toLowerCase(), t(label).toLowerCase()); return; } action(); }, cls);
    return b;
  }

  window.syncNow = () => run(async () => { await sync(); toast(t("synced")); });
  window.logoutNow = logout; window.deleteAccountNow = deleteAccount; window.twiceButton = twice;
  // The sign-in steps without the Settings heading, for the first screen.
  window.loginParts = () => {
    const parts = accountParts().slice(1).filter(e => !(e.tagName === "P" && e.textContent === t("privacy")));
    if (failure) parts.push(h("p", {class:"sub late", role:"alert"}, failure));
    return parts;
  };
  window.accountSection = () => {
    const parts = accountParts();
    if (failure) parts.push(h("p", {class:"sub late", role:"alert"}, failure));
    return parts;
  };
  const accountParts = () => {
    const title = h("h2", {}, t("account"));
    if (!base || !config.key) return [title, h("p", {class:"sub"}, t("notReady"))];
    if (session) return [title,
      h("p", {class:"sub"}, t("signedIn") + ": " + session.email + (lastSync ? " · " + t("synced") + " " + lastSync : "")),
      h("div", {class:"row"}, button(t("syncNow"), () => run(async () => { await sync(); toast(t("synced")); }), "primary")),
      h("p", {class:"sub"}, t("logoutNote")),
      h("div", {class:"row"}, twice("logout", logout), twice("delAccount", deleteAccount, "danger"))];
    const mail = h("input", {type:"email", autocomplete:"email", placeholder:t("email"), "aria-label":t("email"),
      value:email, oninput:e => email = e.target.value.trim()});
    if (!codeSent) return [title, h("p", {class:"sub"}, t("privacy")), mail,
      h("div", {class:"row"}, button(t("sendCode"), sendCode, "primary"))];
    const code = h("input", {inputmode:"numeric", autocomplete:"one-time-code", maxlength:"10", placeholder:t("code"), "aria-label":t("code")});
    return [title, h("p", {class:"sub"}, t("sent") + " " + email), code,
      h("div", {class:"row"}, button(t("changeEmail"), () => { codeSent = false; render(); }), button(t("verify"), () => verify(code.value), "primary"))];
  };

  // Also when leaving, so an expense added in a hurry is backed up.
  document.addEventListener("visibilitychange", quietSync);
  if (view.name === "settings") render();
  window.addEventListener("hashchange", fromLink);
  if (location.hash) fromLink(); else quietSync();
})();
