// Sign in first: until someone signs in, Vowtrail shows only the sign-in screen.
// Also the Profile page (name, WhatsApp number, stats, backup, log out).
(() => {
  const config = window.VAADA_CONFIG || {};
  const NAME = "vaada-myname";
  Object.assign(STRINGS, {
    loginWhy:["Sign in with your email to keep your promises and expenses safe on any phone.","अपने ईमेल से साइन इन करें ताकि आपके वादे और खर्च हर फ़ोन पर सुरक्षित रहें।"],
    loginB1:["Backed up automatically","अपने आप बैकअप"], loginB2:["Same data on every phone","हर फ़ोन पर वही डेटा"], loginB3:["No password: a code comes to your email","पासवर्ड नहीं: कोड ईमेल पर आता है"],
    loginNote:["We only use your email to sign you in. Your promises stay private.","आपका ईमेल सिर्फ़ साइन इन के लिए है। आपके वादे निजी रहते हैं।"],
    loginOffline:["You are offline. Connect to the internet to sign in.","आप ऑफ़लाइन हैं। साइन इन के लिए इंटरनेट चालू करें।"],
    profile:["Profile","प्रोफ़ाइल"], profileSub:["Name, number and backup","नाम, नंबर और बैकअप"],
    yourName:["Your name","आपका नाम"], yourPhone:["Your WhatsApp number","आपका WhatsApp नंबर"], saveProfile:["Save profile","प्रोफ़ाइल सहेजें"],
    profileSaved:["Profile saved","प्रोफ़ाइल सहेज ली"], memberSince:["Member since","सदस्य कब से"],
    pPromises:["Promises","वादे"], pKept:["Kept on time","समय पर पूरे"], pOwed:["Owed to you","आपको मिलना है"], pOwe:["You owe","आपको देना है"],
    longCode:["My code has more digits","मेरे कोड में ज़्यादा अंक हैं"], lastBackup:["Last backup","आख़िरी बैकअप"], neverYet:["not yet","अभी नहीं"], hello:["Hi","नमस्ते"]
  });

  const signedIn = () => !config.url || !window.isSignedIn || isSignedIn();
  window.profileName = () => (window.accountInfo && accountInfo() || {}).name || "";

  // Six boxes for the email code: type, paste or let the phone fill it; it signs in by itself once complete.
  const LEN = Math.min(10, Math.max(6, Number((window.VAADA_CONFIG || {}).otpLength) || 6));
  function codeBoxes(form){
    const real = form.querySelector("input[autocomplete=one-time-code]"), go2 = [...form.querySelectorAll("button")].find(b => b.textContent === t("verify"));
    if (!real || !go2) return;
    real.hidden = true;
    const boxes = Array.from({length:LEN}, (_, n) => h("input", {class:"otp", inputmode:"numeric", maxlength:String(LEN), "aria-label":t("code") + " " + (n + 1),
      autocomplete:n ? "off" : "one-time-code", pattern:"[0-9]*"}));
    const sync = () => {
      real.value = boxes.map(b => b.value).join("");
      boxes.forEach(b => b.classList.toggle("filled", !!b.value));
      if (real.value.length === LEN && !go2.classList.contains("busy")) go2.click();
    };
    // A longer code (Supabase can send 6 to 10 digits) is used whole, straight away.
    const whole = digits => { real.value = digits; if (!go2.classList.contains("busy")) go2.click(); };
    const spread = (from, digits) => {
      if (digits.length > LEN && digits.length <= 10) return whole(digits); digits.slice(0, LEN - from).split("").forEach((d, k) => boxes[from + k].value = d); boxes[Math.min(LEN - 1, from + digits.length)].focus(); sync(); };
    boxes.forEach((b, n) => {
      b.addEventListener("input", () => {
        const digits = b.value.replace(/\D/g, "");
        if (digits.length > 1) { b.value = ""; return spread(n, digits); } // pasted or filled by the phone
        b.value = digits;
        if (digits && n < LEN - 1) boxes[n + 1].focus();
        sync();
      });
      b.addEventListener("keydown", e => {
        if (e.key === "Backspace" && !b.value && n) { boxes[n - 1].value = ""; boxes[n - 1].focus(); sync(); e.preventDefault(); }
        if (e.key === "ArrowLeft" && n) boxes[n - 1].focus();
        if (e.key === "ArrowRight" && n < LEN - 1) boxes[n + 1].focus();
      });
      b.addEventListener("paste", e => { const text = (e.clipboardData || window.clipboardData).getData("text").replace(/\D/g, ""); if (text) { e.preventDefault(); spread(n, text); } });
      b.addEventListener("focus", () => b.select());
    });
    // Safety: if the email has a longer code, switch back to one plain field.
    const otps = h("div", {class:"otps", role:"group", "aria-label":t("code"), style:"--n:" + LEN}, ...boxes);
    const longer = h("button", {type:"button", class:"linkbtn", onclick:() => { otps.remove(); longer.remove(); real.hidden = false; real.value = ""; real.focus(); }}, t("longCode"));
    real.after(otps, longer);
    setTimeout(() => boxes[0].focus(), 50);
  }

  function loginScreen(){
    const app = document.getElementById("app");
    app.dataset.place = "login";
    const perks = [["check","loginB1"],["phone","loginB2"],["shield","loginB3"]];
    app.replaceChildren(h("div", {class:"login"},
      h("div", {class:"loginhero"}, h("img", {src:"icon-192.png", alt:"", width:"84", height:"84"}),
        h("b", {}, "Vowtrail"), h("span", {}, t("tagline"))),
      h("p", {class:"loginwhy"}, t("loginWhy")),
      h("ul", {class:"perks"}, ...perks.map(([icon, key]) => h("li", {}, window.lineIcon ? lineIcon(icon) : "", t(key)))),
      !navigator.onLine && h("p", {class:"sub late", role:"alert"}, t("loginOffline")),
      h("div", {class:"loginform"}, ...(window.loginParts ? loginParts() : [])),
      h("p", {class:"sub", style:"text-align:center"}, t("loginNote")),
      h("div", {class:"chips langs", style:"justify-content:center"}, ...[["en","English"],["hi","हिन्दी"],["kn","ಕನ್ನಡ"],["ta","தமிழ்"],["te","తెలుగు"],["mr","मराठी"]].map(([v, name]) =>
        button(name, () => { lang = v; try { localStorage.setItem(LANG, v); } catch {} render(); }, "", {"aria-pressed":String(lang === v), lang:v})))));
    codeBoxes(app.querySelector(".loginform"));
    document.getElementById("nav").hidden = true;
    document.querySelectorAll(".sheet, .tour").forEach(e => e.remove());
    document.querySelector("#told")?.remove(); // the usage notice can wait until after sign-in
    document.getElementById("notice")?.remove();
  }

  // Every redraw: show the sign-in screen until someone is signed in.
  const render0 = window.render;
  window.render = function (...a) {
    if (!signedIn()) return loginScreen();
    document.getElementById("nav").hidden = false;
    return render0.apply(this, a);
  };
  addEventListener("online", () => { if (!signedIn()) render(); });
  addEventListener("offline", () => { if (!signedIn()) render(); });

  // Right after signing in: the profile name becomes the name on your links, and new people get the tour.
  window.afterLogin = () => {
    const name = profileName();
    if (name) try { if (!localStorage.getItem(NAME)) localStorage.setItem(NAME, name); } catch {}
    let toured = false; try { toured = !!localStorage.getItem("vaada-welcome"); } catch {}
    if (!toured && window.openTour) setTimeout(openTour, 400);
  };

  // ---------- Profile page (Settings > Profile) ----------
  window.profilePage = () => {
    const me = window.accountInfo && accountInfo();
    if (!me) return window.accountSection ? accountSection().slice(1) : [];
    const initials = (me.name || me.email).trim().split(/\s+/).map(w => [...w][0] || "").join("").slice(0, 2).toUpperCase();
    const name = h("input", {id:"pname", maxlength:"40", autocomplete:"name", value:me.name, placeholder:t("yourName"), "aria-label":t("yourName")});
    const phone = h("input", {id:"pphone", type:"tel", inputmode:"tel", maxlength:"16", autocomplete:"tel", value:me.phone, placeholder:t("yourPhone"), "aria-label":t("yourPhone"), style:"margin-top:8px"});
    const save = button(t("saveProfile"), async () => {
      save.classList.add("busy");
      try {
        await saveProfile({name:name.value.trim().slice(0, 40), phone:phone.value.replace(/[^\d+]/g, "").slice(0, 16)});
        try { localStorage.setItem(NAME, name.value.trim().slice(0, 40)); } catch {}
        toast(t("profileSaved")); render();
      } catch { save.classList.remove("busy"); toast(t("offline")); }
    }, "primary");
    const open = items.filter(i => !i.done), done = items.filter(i => i.done && i.doneOn);
    const kept = done.length ? Math.round(done.filter(i => i.doneOn <= i.date).length / done.length * 100) + "%" : "–";
    const left = i => window.leftToPay ? leftToPay(i) : i.amount || 0;
    const sum = s => open.filter(i => i.side === s).reduce((n, i) => n + left(i), 0);
    const stat = (label, value) => h("div", {class:"rtile"}, h("span", {}, label), h("b", {}, value));
    const since = me.since ? new Date(me.since + "T00:00").toLocaleDateString(locale(), {month:"long", year:"numeric"}) : "";
    return [
      h("div", {class:"pcard"}, h("span", {class:"pavatar", "aria-hidden":"true"}, initials || "V"),
        h("div", {}, h("b", {}, me.name || me.email), h("span", {}, me.email), since && h("small", {}, t("memberSince") + " " + since))),
      h("div", {class:"rgrid", style:"margin-top:12px"}, stat(t("pPromises"), String(items.length)), stat(t("pKept"), kept),
        stat(t("pOwed"), inr(sum("they"))), stat(t("pOwe"), inr(sum("me")))),
      h("h2", {}, t("profile")), name, phone, h("div", {class:"row"}, save),
      h("h2", {}, t("backup")),
      h("p", {class:"sub"}, t("lastBackup") + ": " + (me.lastSync || t("neverYet"))),
      h("div", {class:"row"}, button(t("syncNow"), () => syncNow())),
      h("p", {class:"sub"}, t("logoutNote")),
      h("div", {class:"row"}, twiceButton("logout", logoutNow), twiceButton("delAccount", deleteAccountNow, "danger"))];
  };

  render();
})();
