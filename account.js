// Email-code login and online backup (Supabase). Uses the globals defined in index.html.
(() => {
  const config = window.VAADA_CONFIG || {};
  const base = (config.url || "").replace(/\/+$/, "");
  const SESSION = "vaada-session", OWNER = "vaada-owner";

  Object.assign(STRINGS, {
    account:["Account","खाता"], email:["Email","ईमेल"], sendCode:["Send code","कोड भेजें"], code:["Code from the email","ईमेल में आया कोड"],
    verify:["Sign in","साइन इन"], changeEmail:["Change email","ईमेल बदलें"], sent:["Code sent. Check your email and spam.","कोड भेज दिया। ईमेल और स्पैम देखें।"],
    signedIn:["Signed in","साइन इन है"], syncNow:["Back up now","अभी बैकअप करें"], synced:["Backed up","बैकअप हो गया"],
    logout:["Log out","लॉग आउट"], logoutNote:["Logging out removes the promises from this phone. They stay in your account.","लॉग आउट करने पर वादे इस फ़ोन से हट जाते हैं। वे आपके खाते में रहते हैं।"],
    delAccount:["Delete account","खाता हटाएँ"], accountGone:["Account deleted. Promises remain on this phone.","खाता हट गया। वादे इस फ़ोन में हैं।"],
    privacy:["If you sign in, your promises, names, notes and photos are also stored online (Supabase) under your email, so you can get them back. Signing in is optional.",
      "साइन इन करने पर आपके वादे, नाम, नोट और फ़ोटो आपके ईमेल के नाम से ऑनलाइन (Supabase) भी रखे जाते हैं, ताकि आप उन्हें वापस पा सकें। साइन इन ज़रूरी नहीं है।"],
    notReady:["Login is not set up yet.","लॉगिन अभी चालू नहीं है।"],
    badCode:["That code is wrong or too old.","कोड गलत या पुराना है।"], badEmail:["Enter a valid email.","सही ईमेल लिखें।"],
    wait:["Too many tries. Wait a minute.","बहुत बार कोशिश हुई। एक मिनट रुकें।"],
    offline:["Could not reach the server. Check your internet.","सर्वर से जुड़ नहीं पाए। इंटरनेट देखें।"],
    otherAccount:["This phone holds another account's promises. Sign in with that email, or delete all data first.","इस फ़ोन में दूसरे खाते के वादे हैं। उसी ईमेल से साइन इन करें, या पहले सारा डेटा हटाएँ।"]
  });

  const stored = () => { try { return JSON.parse(localStorage.getItem(SESSION)); } catch { return null; } };
  let session = stored(), email = "", codeSent = false, busy = false, lastSync = "";

  function keep(data){
    session = {access:data.access_token, refresh:data.refresh_token, expires:Date.now() + data.expires_in * 1000,
      id:data.user.id, email:data.user.email};
    localStorage.setItem(SESSION, JSON.stringify(session));
  }
  function drop(){ session = null; codeSent = false; localStorage.removeItem(SESSION); }

  async function api(path, {method = "POST", body, token, prefer} = {}){
    const headers = {apikey: config.key, "Content-Type": "application/json"};
    if (token) headers.Authorization = "Bearer " + token;
    if (prefer) headers.Prefer = prefer;
    const reply = await fetch(base + path, {method, headers, body: body && JSON.stringify(body)});
    const text = await reply.text();
    if (!reply.ok) throw Object.assign(new Error(text), {status: reply.status});
    return text ? JSON.parse(text) : null;
  }
  async function token(){
    if (session.expires - 60000 > Date.now()) return session.access;
    try { keep(await api("/auth/v1/token?grant_type=refresh_token", {body:{refresh_token: session.refresh}})); }
    catch (e) { if (e.status === 400 || e.status === 401) drop(); throw e; }
    return session.access;
  }

  // Newest change wins, for every promise and every deletion.
  async function syncOnce(){
    if (!session) return false;
    const auth = await token();
    const rows = await api("/rest/v1/promises?select=id,data,updated_at,deleted", {method:"GET", token:auth});
    if (!session) return false;
    const remote = new Map(rows.map(r => [Number(r.id), r]));
    let changed = false;
    for (const row of rows) {
      const id = Number(row.id), at = Number(row.updated_at), mine = items.find(i => i.id === id);
      if (at <= Math.max(mine ? mine.updated || 0 : 0, deleted[id] || 0)) continue;
      if (row.deleted) {
        if (mine) items.splice(items.indexOf(mine), 1);
        deleted[id] = at; changed = true;
      } else {
        let incoming;
        try { [incoming] = clean([row.data]); } catch { continue; }
        incoming.id = id; incoming.updated = at;
        if (mine) Object.assign(mine, incoming); else items.push(incoming);
        delete deleted[id]; changed = true;
      }
    }
    if (changed) {
      localStorage.setItem(KEY, JSON.stringify(items)); localStorage.setItem(DEL, JSON.stringify(deleted));
      remember();
    }
    const newer = (id, at) => !remote.has(id) || at > Number(remote.get(id).updated_at);
    const upload = items.filter(i => newer(i.id, i.updated || 0))
      .map(i => ({id:i.id, data:i, updated_at:i.updated || 0, deleted:false}))
      .concat(Object.entries(deleted).filter(([id, at]) => remote.has(Number(id)) && newer(Number(id), at))
        .map(([id, at]) => ({id:Number(id), data:{}, updated_at:at, deleted:true})));
    if (upload.length) await api("/rest/v1/promises?on_conflict=user_id,id",
      {body:upload, token:auth, prefer:"resolution=merge-duplicates,return=minimal"});
    lastSync = stamp();
    // Do not redraw a screen the person may be typing in.
    if (changed && (view.name === "home" || view.name === "people")) render();
    return true;
  }
  // One sync at a time.
  let queue = Promise.resolve();
  const sync = () => { const run = queue.then(syncOnce); queue = run.catch(() => {}); return run; };
  const quietSync = () => { if (session && base) sync().catch(() => {}); };

  let timer;
  window.afterSave = () => { clearTimeout(timer); timer = setTimeout(quietSync, 1500); };

  const problem = e => toast(t(!e.status ? "offline" : e.status === 429 ? "wait" : codeSent && !session ? "badCode" : "offline"));
  async function run(task){
    if (busy) return;
    busy = true;
    try { await task(); } catch (e) { problem(e); }
    busy = false;
    if (view.name === "settings") render();
  }

  const sendCode = () => run(async () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast(t("badEmail"));
    await api("/auth/v1/otp", {body:{email, create_user:true}});
    codeSent = true; toast(t("sent"));
  });
  const verify = code => run(async () => {
    const data = await api("/auth/v1/verify", {body:{type:"email", email, token:code.replace(/\s/g, "")}});
    const owner = localStorage.getItem(OWNER);
    if (owner && owner !== data.user.id && items.length) { codeSent = false; return toast(t("otherAccount")); }
    if (owner !== data.user.id) { deleted = {}; localStorage.removeItem(DEL); }
    keep(data);
    localStorage.setItem(OWNER, data.user.id);
    codeSent = false;
    await sync();
    toast(t("synced"));
  });
  function forget(){
    items = []; deleted = {};
    localStorage.removeItem(KEY); localStorage.removeItem(DEL); localStorage.removeItem(OWNER);
    remember();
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

  window.accountSection = () => {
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

  document.addEventListener("visibilitychange", () => { if (!document.hidden) quietSync(); });
  if (view.name === "settings") render();
  quietSync();
})();
