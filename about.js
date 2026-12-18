// The last tab: "About" (what the app does and its shortcuts) with the settings beside it.
(() => {
  Object.assign(STRINGS, {
    settings:["About","जानकारी"], prefs:["Settings","सेटिंग"],
    abWhat:["Vowtrail helps you remember promises, the ones people made to you and the ones you made, and keep track of daily spending. It is free.",
      "Vowtrail वादे याद रखने में मदद करता है, जो लोगों ने आपसे किए और जो आपने किए, और रोज़ का खर्च भी। यह मुफ़्त है।"],
    abPromises:["Promises","वादे"], abFollow:["Follow up","याद दिलाना"], abMoney:["Money","खर्च"], abKeep:["Your data","आपका डेटा"]
  });

  const LISTS = {
    abPromises:[
      ["Paste a message: copy a WhatsApp or SMS message and Vowtrail fills in the promise, person, date and amount. Or share a message to Vowtrail from WhatsApp (Android).","मैसेज पेस्ट करें: WhatsApp या SMS मैसेज कॉपी करें, Vowtrail वादा, व्यक्ति, तारीख़ और रकम भर देगा। Android पर WhatsApp से Vowtrail में शेयर भी कर सकते हैं।"],
      ["Money promises: add an amount and see how much is owed to you and how much you owe.","पैसे वाले वादे: रकम जोड़ें और देखें कितना मिलना है और कितना देना है।"],
      ["Add a promise by typing or speaking; words like “tomorrow” or “Friday” set the date.","लिखकर या बोलकर वादा जोड़ें; “कल” जैसे शब्दों से तारीख़ अपने आप लग जाती है।"],
      ["“They owe me” and “I owe them”, grouped as Late, Today, Coming up and Done. Search by name or words.","“उनका वादा” और “मेरा वादा”: देर, आज, आने वाले और पूरे। नाम या शब्द से खोजें।"],
      ["Proof and history: add notes and photos to any promise.","सबूत और इतिहास: हर वादे में नोट और फ़ोटो जोड़ें।"],
      ["People: see who finishes on time and how often dates were moved.","लोग: कौन समय पर करता है और तारीख़ कितनी बार बदली।"]],
    abFollow:[
      ["Reminder messages (gentle, again, firm) to send on WhatsApp or copy.","याद दिलाने के संदेश (नरम, दोबारा, सख़्त) WhatsApp पर भेजें या कॉपी करें।"],
      ["Confirm by link: they say yes or suggest a new date, with no app or sign-in.","लिंक से पक्का करें: वे बिना ऐप या साइन इन के हाँ कहें या नई तारीख़ बताएँ।"],
      ["Date-change history: every time a date is pushed later, it is counted.","तारीख़ का इतिहास: हर बार तारीख़ आगे बढ़ने पर गिनी जाती है।"],
      ["Complaint helper: writes a complaint with the history and links the 1915 consumer helpline.","शिकायत सहायक: इतिहास के साथ शिकायत लिखता है और 1915 हेल्पलाइन देता है।"],
      ["UPI: save your UPI ID and the confirm link shows a Pay button that opens their UPI app with the amount filled in.","UPI: अपनी UPI ID रखें, लिंक में Pay बटन आएगा जो उनका UPI ऐप रकम के साथ खोलेगा।"],
      ["Phone reminders: a notification at 9 AM when promises are due or late (turn on in Settings).","फ़ोन रिमाइंडर: वादे आज के हों या देर हो तो सुबह 9 बजे सूचना (सेटिंग में चालू करें)।"],
      ["AI helper: read a messy message or improve a complaint. Needs sign-in, up to 20 a day.","AI सहायक: उलझा मैसेज पढ़े या शिकायत बेहतर करे। साइन इन ज़रूरी, दिन में 20 तक।"],
      ["Calendar reminders, including Google Calendar.","कैलेंडर रिमाइंडर, Google कैलेंडर भी।"],
      ["Speak and Listen: talk to type, or have a message read aloud.","बोलें और सुनें: बोलकर लिखें या संदेश पढ़वाएँ।"]],
    abMoney:[
      ["Add an expense with a category and UPI, cash or card.","श्रेणी और UPI, नकद या कार्ड के साथ खर्च जोड़ें।"],
      ["Quick expense: type the amount, tap the category, done. Repeat frequent ones in one tap.","झटपट खर्च: रकम लिखें, श्रेणी दबाएँ। बार-बार वाले एक टैप में।"],
      ["Today, last 7 days, month by month, where the money went, and a monthly budget.","आज, पिछले 7 दिन, हर महीना, पैसा कहाँ गया, और महीने का बजट।"],
      ["Download your expenses for Excel.","खर्च Excel के लिए डाउनलोड करें।"]],
    abKeep:[
      ["Without signing in, your promises and expenses stay on this phone. A promise you make a link for is saved online for 90 days.","साइन इन के बिना वादे और खर्च इस फ़ोन में रहते हैं। जिस वादे का लिंक बनाते हैं वह 90 दिन ऑनलाइन रहता है।"],
      ["Sign in with an email code to also save them, photos included, to your online account.","ईमेल कोड से साइन इन करें तो ये, फ़ोटो समेत, आपके ऑनलाइन खाते में भी रहते हैं।"],
      ["Backup file and restore, delete account, or delete all data, in Settings.","बैकअप फ़ाइल, खाता हटाना या सारा डेटा हटाना, सेटिंग में।"],
      ["English and Hindi. Works offline once opened; links and sign-in need internet.","अंग्रेज़ी और हिंदी। एक बार खुलने के बाद बिना इंटरनेट भी चलता है; लिंक और साइन इन के लिए इंटरनेट चाहिए।"]]
  };

  let part = "about";
  const settings = window.settingsScreen;
  const shortcuts = window.shortcutsSection;
  window.shortcutsSection = null; // shown under About instead

  window.openPrefs = () => { part = "settings"; go("settings"); };

  function aboutPart(){
    const list = key => [h("h2", {}, t(key)),
      h("div", {class:"card"}, h("ul", {style:"margin:0;padding-left:18px"}, ...LISTS[key].map(words => h("li", {style:"margin:6px 0"}, words[lang === "hi" ? 1 : 0]))))];
    return [h("p", {style:"font-weight:800;color:var(--brand);margin-bottom:4px"}, t("tagline")), h("p", {}, t("abWhat")),
      ...["abPromises","abFollow","abMoney"].flatMap(list),
      ...(shortcuts ? shortcuts() : []),
      h("h2", {}, t("install")), h("p", {class:"sub"}, t("installIphone")), h("p", {class:"sub"}, t("installAndroid")),
      ...list("abKeep"),
      window.statsSection && h("p", {class:"sub"}, t("usageNote"))];
  }

  window.settingsScreen = () => {
    const tabs = segmented([["about", t("settings")], ["settings", t("prefs")]], part, v => { part = v; buzz(); render(); window.scrollTo(0,0); });
    if (part === "about") return [h("h1", {}, t("settings")), tabs, ...aboutPart()];
    const [, ...rest] = settings(); // without its own heading
    return [h("h1", {}, t("prefs")), tabs, ...rest];
  };
  render();
})();
