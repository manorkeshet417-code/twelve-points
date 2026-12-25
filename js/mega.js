// ===== מגה: מצב רוח האמן, ספונסרים, גרסה מיוחדת לשיר, ספונסר ראשי, אורח/ת כבוד, חוקי הצבעה, שיחות טלפון ל-EBU =====

// ---------- מדינה: מצב רוח האמן ----------
function mc() { const E = S.edition; E.mc = E.mc || { mood: 70, ev: [], evN: 0, rest: 99, party: false, sp: null, mv: null }; return E.mc; }
function myEntry() { const E = S.edition; return E.entries && E.entries[S.player]; }
const megaCountryOn = () => nationOn() && playerIn() && myEntry() && myEntry().song;
function moodAdd(v) { const M = mc(); M.mood = clamp(M.mood + v, 0, 100); }
// [טקסט, מצב רוח, שופטים, קהל, עלות]
const ART_EV = [
  { id: 'sick', ic: '🤒', n: _t("האמן/ית חולה"), d: _t("חום גבוה, יומיים לפני חזרה חשובה."), o: [[_t("לבטל את החזרה ולנוח"), 8, -.3, 0, 0], [_t("להמשיך בכל זאת"), -12, 0, .2, 0], [_t("רופא פרטי צמוד"), 4, 0, 0, 6e4]] },
  { id: 'fight', ic: '😤', n: _t("ריב עם הכוריאוגרף/ית"), d: _t("צעקות בחזרה. כל המשלחת שמעה."), o: [[_t("לעשות שיחת פיוס"), 6, .2, 0, 0], [_t("להחליף כוריאוגרף/ית"), -4, .5, 0, 1e5], [_t("לתת להם להסתדר לבד"), -10, 0, 0, 0]] },
  { id: 'change', ic: '🎼', n: _t("האמן/ית רוצה לשנות את סוף השיר"), d: _t("יש רעיון לסיום חדש – עם תו גבוה במיוחד."), o: [[_t("לאשר את השינוי"), 10, .6, -.2, 3e4], [_t("להשאיר כמו שזה"), -8, 0, 0, 0], [_t("לנסות בחזרה ולהחליט אחר כך"), 2, .2, 0, 0]] },
  { id: 'homesick', ic: '🏠', n: _t("געגועים הביתה"), d: _t("האמן/ית מתגעגע/ת למשפחה ולא ישן/ה טוב."), o: [[_t("להטיס את המשפחה לביקור"), 14, 0, .2, 8e4], [_t("שיחת וידאו כל ערב"), 5, 0, 0, 0], [_t("\"זה חלק מהעבודה\""), -9, 0, 0, 0]] },
  { id: 'viral', ic: '📱', n: _t("סרטון מאחורי הקלעים מתפוצץ"), d: _t("סרטון מצחיק מהחזרות צבר מיליוני צפיות."), o: [[_t("לעשות עוד סרטונים כאלה"), 6, -.1, 1, 0], [_t("להוריד את הסרטון"), -6, .2, -.3, 0], [_t("להפוך את זה לקמפיין"), 4, 0, 1.4, 6e4]] },
  { id: 'hater', ic: '💬', n: _t("גל של שנאה ברשתות"), d: _t("אלפי תגובות רעות על התלבושת."), o: [[_t("להגיב בהומור"), 4, 0, .6, 0], [_t("לסגור את התגובות"), -3, 0, -.2, 0], [_t("להחליף תלבושת"), 6, .3, .3, 9e4]] },
  { id: 'idol', ic: '🌟', n: _t("אליל/ת הילדות רוצה להיפגש"), d: _t("זוכה אירוויזיון לשעבר מזמין/ה את האמן/ית לארוחה."), o: [[_t("ללכת – זה חלום!"), 12, .2, .3, 0], [_t("אין זמן, יש חזרות"), -5, .2, 0, 0], [_t("להזמין אותו/ה לחזרה"), 8, .4, .4, 2e4]] },
  { id: 'voice', ic: '🗣️', n: _t("האמן/ית איבד/ה את הקול"), d: _t("דלקת בגרון. הרופא אומר: שקט מוחלט."), o: [[_t("שבוע של שקט מוחלט"), 2, -.2, 0, 0], [_t("טיפול יקר אצל מומחה"), 6, .2, 0, 1.2e5], [_t("לשיר בכל זאת בחזרה"), -14, -.6, 0, 0]] },
  { id: 'press', ic: '📰', n: _t("עיתון צהוב פרסם שמועה"), d: _t("כותרת מביכה על החיים האישיים של האמן/ית."), o: [[_t("להגיש תביעה"), -2, .2, 0, 5e4], [_t("להתעלם"), -5, 0, 0, 0], [_t("ראיון כן ופתוח"), 6, .3, .6, 0]] },
  // שבוע האירוויזיון – אירועים קבועים
  { id: 'carpet', forced: 5, ic: '🩵', n: _t("השטיח הטורקיז"), d: _t("טקס הפתיחה! כל המצלמות של אירופה על המשלחת. מה לובשים?"), o: [[_t("שמלה/חליפה של מעצב/ת על"), 6, .4, .3, 8e4], [_t("תלבושת מטורפת ומצחיקה"), 8, -.1, 1, 2e4], [_t("בגדים מסורתיים מהבית"), 5, .3, .4, 1e4]] },
  { id: 'village', forced: 4, ic: '🎪', n: _t("הופעה בכפר האירוויזיון"), d: _t("אלפי אוהדים בכיכר העיר מחכים להופעה."), o: [[_t("הופעה מלאה עם להקה"), 6, .1, .9, 5e4], [_t("שיר אחד וחתימות"), 4, 0, .5, 0], [_t("לוותר – לשמור כוח"), 3, .2, -.2, 0]] },
  { id: 'euroclub', forced: 3, ic: '🪩', n: _t("מסיבת היורוקלאב"), d: _t("כל המשלחות במסיבה אחת גדולה עד הבוקר."), o: [[_t("לרקוד עד הבוקר"), 10, -.3, .6, 0], [_t("לבוא לשעה ולחזור לישון"), 4, .2, .2, 0], [_t("לדלג – מחר יש חזרה"), -4, .4, 0, 0]] },
];
function natPay(cost) { const N = nat(); if (cost && N.budget < cost) return false; N.budget -= cost || 0; return true; }
function artEvWeek(w) {
  const M = mc();
  M.ev.filter(x => !x.done && w < x.deadline).forEach(x => { x.done = true; x.choice = -1; moodAdd(-8); });
  if (w % 4 === 0) moodAdd(M.mood > 60 ? -2 : 0);
  M.rest++;
  const fk = ART_EV.find(z => z.forced === w);
  if (fk && !M.ev.some(x => x.id === fk.id)) M.ev.push({ id: fk.id, week: w, deadline: Math.max(1, w - 1), done: false });
  if (w > 40 || w < 4 || M.evN >= 4 || M.ev.some(x => !x.done) || !chance(.11)) return;
  const used = M.ev.map(x => x.id), k = pick(ART_EV.filter(z => !z.forced && !used.includes(z.id)));
  if (!k) return;
  M.ev.push({ id: k.id, week: w, deadline: Math.max(1, w - 2), done: false }); M.evN++;
}
function artEvAnswer(i, j) {
  const M = mc(), x = M.ev[i]; if (!x || x.done) return '';
  const k = ART_EV.find(z => z.id === x.id), o = k.o[j];
  if (!natPay(o[4])) return _t("💸 אין מספיק תקציב בבית");
  x.done = true; x.choice = j; moodAdd(o[1]); natBoost(o[2], o[3]);
  const e = myEntry();
  addNews('interview', S.player, `${k.ic} ${e.artist}: ${k.n.replace(_t("האמן/ית"), '').trim() || k.n}`, `${_t("ההחלטה של המשלחת:")} ${o[0]}.`,
    [`${k.d.replace(_t("האמן/ית"), e.artist)}`, `${_t("ראש המשלחת של")} ${cname(S.player)} ${_t("החליט/ה:")} ${o[0]}.`, o[1] >= 0 ? _t("במשלחת אומרים שהאווירה השתפרה.") : _t("מקורבים אומרים שהאמן/ית לא מרוצה."), social(o[1] >= 0 ? 'hype' : 'mix', 3, { c: S.player, a: e.artist })], { mine: true, tags: [_t("המשלחת שלך"), _t("מצב רוח")] });
  save(); return `${k.ic} ${o[0]} · 😊 ${o[1] >= 0 ? '+' : ''}${o[1]}`;
}
function moodAct(kind) {
  const M = mc();
  if (kind === 'rest') { if (M.rest < 6) return `${_t("⏳ אפשר יום חופש שוב בעוד")} ${6 - M.rest} ${_t("שבועות")}`; M.rest = 0; moodAdd(12); save(); return _t("🌴 יום חופש! 😊 +12"); }
  if (kind === 'party') { if (M.party) return _t("כבר עשיתם מסיבת צוות השנה"); if (!natPay(1e5)) return _t("💸 אין מספיק תקציב"); M.party = true; moodAdd(15); natBoost(.2, .2); save(); return _t("🎉 מסיבת צוות! 😊 +15"); }
  return '';
}
function moodBonus() { return (mc().mood - 60) / 15; }

// ---------- מדינה: ספונסרים של המשלחת ----------
// [id, אייקון, שם, כסף, תמיכה בבית, קהל]
const SPONS_C = [
  ['energy', '⚡', _t("משקה אנרגיה"), 4e5, -4, .6], ['bank', '🏦', _t("הבנק הלאומי"), 2.5e5, 2, 0], ['fashion', '👗', _t("מותג אופנה מקומי"), 1.5e5, 1, 1],
  ['burger', '🍔', _t("רשת המבורגרים"), 3e5, -2, .3], ['phone', '📱', _t("חברת סלולר"), 3.5e5, 0, .5], ['air', '✈️', _t("חברת התעופה הלאומית"), 2e5, 3, 0],
  ['bet', '🎰', _t("אתר הימורים"), 7e5, -9, 0], ['milk', '🥛', _t("מחלבה ותיקה"), 1.2e5, 4, .2],
];
function sponsWeek(w) {
  const M = mc();
  if (w === 42 && !M.sp) M.sp = { offers: shuffle(SPONS_C).slice(0, 3).map(s => s[0]), pick: null, deadline: 39 };
  if (M.sp && !M.sp.pick && w < M.sp.deadline) M.sp.pick = 'none';
}
function sponsPick(id) {
  const M = mc(); if (!M.sp || M.sp.pick) return '';
  M.sp.pick = id; if (id === 'none') { natSupport(1); save(); return _t("🙅 בלי ספונסר השנה"); }
  const s = SPONS_C.find(x => x[0] === id); nat().budget += s[3]; natSupport(s[4]); natBoost(0, s[5]);
  addNews('general', S.player, `${s[1]} ${s[2]} ${_t("הוא/היא הספונסר/ית של המשלחת של")} ${cname(S.player)}`, `${_t("העסקה שווה")} ${money(s[3])}.`,
    [`${_t("המשלחת של")} ${cname(S.player)} ${_t("חתמה על חסות עם")} ${s[2]}.`, s[4] < 0 ? _t("לא כולם בבית אוהבים את הבחירה.") : _t("בבית מברכים על העסקה."), social(s[4] < 0 ? 'mix' : 'hype', 3, { c: S.player })], { mine: true, tags: [_t("המשלחת שלך"), _t("ספונסר")] });
  save(); return `${s[1]} ${_t("נחתם! +")}${money(s[3])}`;
}

// ---------- מדינה: גרסה מיוחדת לשיר ----------
// [id, אייקון, שם, תיאור, עלות, שופטים, קהל, סיכון]
const MV = [
  ['acoustic', '🎸', _t("גרסה אקוסטית"), _t("רק גיטרה וקול – מרגש"), 3e4, .7, .4, 0],
  ['remix', '🎧', _t("רמיקס למועדונים"), _t("DJ מפורסם הופך את השיר ללהיט ריקודים"), 9e4, 0, 1.6, .25],
  ['native', '🗣️', _t("גרסה בשפת המדינה"), _t("הקהל בבית מתאהב מחדש"), 4e4, .3, .5, 0],
  ['orch', '🎻', _t("גרסה עם תזמורת"), _t("גרנדיוזי ומלכותי"), 1.8e5, 1.3, .5, 0],
  ['duet', '🎤', _t("דואט עם כוכב/ת מקומי/ת"), _t("שני קולות, פי שניים מעריצים"), 1.2e5, .4, 1.2, .15],
];
function mvMake(id) {
  const M = mc(); if (M.mv) return '';
  const v = MV.find(x => x[0] === id); if (!natPay(v[4])) return _t("💸 אין מספיק תקציב בבית");
  const flop = chance(v[7]), j = flop ? v[5] * .3 : v[5], t = flop ? v[6] * .2 : v[6];
  const views = Math.round((t * 2.2 + j + .4) * (flop ? .4 : 1) * ri(70, 130) / 100 * 1e6);
  M.mv = { id, views, flop }; natBoost(j, t); if (id === 'native') natSupport(5);
  const e = myEntry();
  addNews('songs', S.player, flop ? `😬 ${v[2]} ${_t("של \"")}${e.song}${_t("\" לא תפסה")}` : `${v[1]} ${v[2]} ${_t("של \"")}${e.song}" – ${(views / 1e6).toFixed(1)} ${_t("מיליון השמעות")}`, `${v[3]}.`,
    [`${e.artist} ${_t("שחרר/ה")} ${v[2]} ${_t("לשיר \"")}${e.song}".`, FACTS(_t("הגרסה החדשה במספרים"), [[_t("סוג"), v[2]], [_t("השמעות בשבוע הראשון"), views.toLocaleString(LOCALE)], [_t("עלות"), money(v[4])]]), social(flop ? 'neg' : 'hype', 4, { c: S.player, a: e.artist, s: e.song })], { mine: true, big: !flop && views > 3e6, tags: [_t("המשלחת שלך"), _t("גרסה")] });
  save(); return flop ? _t("😬 הגרסה לא תפסה כמו שקיווינו") : `${v[1]} ${(views / 1e6).toFixed(1)}${_t("M השמעות!")}`;
}

// ---------- EBU: ספונסר ראשי, אורח/ת כבוד, חוקי הצבעה, שיחות טלפון ----------
function ebx() { const E = S.edition; E.ebx = E.ebx || { calls: [], callN: 0 }; return E.ebx; }
const EBU_SPONS = [
  ['beauty', '💄', _t("ענקית קוסמטיקה"), _t("מותג מוכר ובטוח"), { budget: 3e6, view: 1 }],
  ['bet', '🎰', _t("חברת הימורים"), _t("הרבה כסף – הרבה ביקורת"), { budget: 6e6, trust: -8 }],
  ['car', '🚗', _t("יצרנית רכב חשמלי"), _t("ירוק ומודרני"), { budget: 4e6, trust: 2 }],
  ['hotel', '🏨', _t("רשת מלונות"), _t("מחירים טובים לאוהדים"), { budget: 2.5e6, view: 2, trust: 1 }],
  ['stream', '📺', _t("פלטפורמת סטרימינג"), _t("צופים צעירים, אבל השדרנים כועסים"), { budget: 5e6, view: 5, trust: -4 }],
  ['bank', '🏦', _t("בנק אירופי"), _t("שקט ויציב"), { budget: 3.5e6 }],
  ['soda', '🥤', _t("משקה מוגז"), _t("פרסומות בכל הפסקה"), { budget: 4.5e6, view: -2 }],
];
const GUESTS = [
  ['legend', '👑', _t("זוכה עבר אגדי/ת"), _t("נוסטלגיה לכולם"), { budget: -5e5, view: 4 }],
  ['star', '🌟', _t("כוכב/ת פופ עולמי/ת"), _t("כל העולם יצפה"), { budget: -2e6, view: 9, trust: -1 }],
  ['all', '🤝', _t("ריקוד של כל המדינות"), _t("אחדות על הבמה"), { budget: -3e5, view: 2, trust: 3 }],
  ['orch', '🎻', _t("תזמורת סימפונית"), _t("קלאסי ומרגש"), { budget: -8e5, view: 3, trust: 2 }],
  ['kids', '🧒', _t("מקהלת ילדים מכל אירופה"), _t("מחמם לב"), { budget: -2e5, view: 2, trust: 2 }],
  ['drone', '🛸', _t("מופע רחפנים ענק"), _t("אף אחד עוד לא ראה דבר כזה"), { budget: -1.2e6, view: 6 }],
];
const VOTE_RULES = [
  ['keep', '⚖️', _t("להשאיר 50% שופטים, 50% קהל"), _t("בלי שינויים"), { trust: 1 }],
  ['tele', '📱', _t("יותר קהל: 60% / 40%"), _t("הקהל ישמח, המקצוענים פחות"), { view: 4, trust: -2 }],
  ['jury', '🎓', _t("יותר שופטים: 40% / 60%"), _t("רציני יותר, פחות מרגש"), { trust: 2, view: -3 }],
  ['young', '🧑‍🎤', _t("להוסיף שופטים צעירים"), _t("רענון לחבר השופטים"), { view: 2, trust: 1 }],
  ['world', '🌐', _t("הצבעה גם מכל העולם"), _t("יותר צופים – אבל יותר סיכונים"), { view: 5, trust: -1, budget: -3e5 }],
];
const CALLS = [
  ['reh', '🎭', _t("מבקשים עוד זמן חזרות על הבמה"), { trust: 2, budget: -1e5 }, { trust: -1 }],
  ['flag', '🚩', _t("רוצים להעלות לבמה דגל אזורי"), { trust: -3, view: 1 }, { trust: 1 }],
  ['order', '🔢', _t("מבקשים להופיע במקום אחר בסדר ההופעות"), { trust: -4 }, { trust: 1 }],
  ['fee', '💶', _t("מבקשים הנחה בדמי ההשתתפות"), { trust: 2, budget: -3e5 }, { trust: -2 }],
  ['drone', '🛸', _t("רוצים להשתמש ברחפנים על הבמה"), { view: 3, budget: -2e5 }, {}],
  ['tape', '🎙️', _t("מבקשים לשיר עם קולות מוקלטים ברקע"), { view: 2, trust: -3 }, { trust: 2 }],
  ['tix', '🎟️', _t("מבקשים עוד כרטיסים למשלחת"), { trust: 1, budget: -5e4 }, { trust: -1 }],
  ['six', '👯', _t("רוצים 7 אנשים על הבמה במקום 6"), { view: 1, trust: -3 }, { trust: 1 }],
  ['lang', '🗣️', _t("רוצים לשנות את שפת השיר ברגע האחרון"), { trust: -1, view: 1 }, { trust: 0 }],
];
function megaEbuWeek(w) {
  const X = ebx();
  if (w === 44 && !X.sp) X.sp = { offers: shuffle(EBU_SPONS).slice(0, 3).map(s => s[0]), pick: null, deadline: 41 };
  if (X.sp && !X.sp.pick && w < X.sp.deadline) ebxPick('sp', X.sp.offers[0], true);
  if (w === 22 && !X.guest) X.guest = { offers: shuffle(GUESTS).slice(0, 3).map(s => s[0]), pick: null, deadline: 19 };
  if (X.guest && !X.guest.pick && w < X.guest.deadline) ebxPick('guest', X.guest.offers[0], true);
  if (X.vote && !X.vote.pick && w < X.vote.deadline) ebxPick('vote', 'keep', true);
  if (w === 12 && !X.sec) X.sec = { offers: SECURITY.map(s => s[0]), pick: null, deadline: 10 };
  if (X.sec && !X.sec.pick && w < X.sec.deadline) ebxPick('sec', 'mid', true);
  if (w === 8 && !X.open) X.open = { offers: shuffle(OPENING).slice(0, 3).map(s => s[0]), pick: null, deadline: 6 };
  if (X.open && !X.open.pick && w < X.open.deadline) ebxPick('open', X.open.offers[0], true);
  if (w === 1 && X.sec && X.sec.pick === 'low' && !X.secHit && chance(.35)) { X.secHit = true; ebuFx({ trust: -6, view: -2 }); ebuLog('🚨', _t("תקלת אבטחה"), _t("אוהדים פרצו לאזור המשלחות"));
    addNews('ebu', null, _t("🚨 תקלת אבטחה בשבוע האירוויזיון"), _t("אוהדים פרצו לאזור המשלחות."), [_t("בגלל אבטחה קלה מדי, עשרות אוהדים נכנסו לאזור שסגור לקהל."), _t("המשלחות דורשות תשובות מה-EBU."), social('neg', 3)], { mine: true, big: true, tags: ['EBU', _t("אבטחה")] }); }
  X.calls.filter(k => !k.done && w < k.deadline).forEach(k => callAnswer(X.calls.indexOf(k), false, true));
  if (w <= 40 && w >= 4 && X.callN < 6 && !X.calls.some(k => !k.done) && chance(.14)) {
    const c = pick(participants(true).filter(x => x !== S.player && CMAP[x])), k = pick(CALLS);
    if (c) { X.calls.push({ id: k[0], c, week: w, deadline: Math.max(1, w - 1), done: false }); X.callN++; }
  }
}
const OPENING = [
  ['carpet', '🩵', _t("שטיח טורקיז ענק במרכז העיר"), _t("כל המשלחות צועדות מול האוהדים"), { budget: -6e5, view: 4 }],
  ['boat', '🚤', _t("מצעד סירות על הנהר"), _t("מקורי ומרהיב – אבל מסובך"), { budget: -9e5, view: 6, trust: -1 }],
  ['hall', '🏛️', _t("טקס צנוע באולם"), _t("זול ורגוע"), { budget: -2e5, trust: 1 }],
  ['concert', '🎶', _t("קונצרט פתוח לכל הקהל"), _t("חינם לכולם"), { budget: -7e5, view: 3, trust: 2 }],
];
const SECURITY = [
  ['high', '🛡️', _t("אבטחה מקסימלית"), _t("בטוח – אבל יקר"), { budget: -1.5e6, trust: 3, view: -1 }],
  ['mid', '👮', _t("אבטחה רגילה"), _t("האיזון הקלאסי"), { budget: -7e5, trust: 1 }],
  ['low', '🎈', _t("אבטחה קלה"), _t("חוסך כסף – אבל יש סיכון"), { budget: -2e5, trust: -2 }],
];
const EBX_SETS = { sp: EBU_SPONS, guest: GUESTS, vote: VOTE_RULES, open: OPENING, sec: SECURITY };
const EBX_KINDS = ['sp', 'guest', 'vote', 'sec', 'open'];
function ebxPick(kind, id, auto) {
  const X = ebx(), D = X[kind]; if (!D || D.pick) return '';
  const s = EBX_SETS[kind].find(x => x[0] === id); let tally = '';
  if (kind === 'vote' && id !== 'keep') { // שינוי בחוקי ההצבעה צריך רוב של המדינות
    const res = bodyVote(s[4]); tally = ` (${res.yes}–${res.no})`;
    if (!res.pass) { D.pick = 'keep'; bodyVoteFail(s[1], _t("⚖️ חוקי ההצבעה"), s[2], VOTE_RULES[0][2], res); save(); return `${_t("❌ נפל")} ${res.yes}–${res.no}`; }
  }
  D.pick = id;
  ebuFx(s[4]); if (auto) ebuFx({ trust: -2 });
  const T = { sp: [_t("💼 הספונסר הראשי של התחרות"), `${s[2]} ${_t("הוא/היא הספונסר/ית הראשי/ת של")} ${edName()}`], guest: [_t("🎤 אורח/ת הכבוד בגמר"), `${s[2]} ${_t("– ההפתעה של הגמר")}`], vote: [_t("⚖️ חוקי ההצבעה"), `${_t("ה-EBU החליט:")} ${s[2]}`], open: [_t("🩵 טקס הפתיחה"), `${_t("טקס הפתיחה:")} ${s[2]}`], sec: [_t("🛡️ האבטחה בשבוע האירוויזיון"), `${_t("ה-EBU בחר:")} ${s[2]}`] }[kind];
  ebuLog(s[1], T[0], s[2] + (auto ? _t(" (אוטומטי – לא החלטת בזמן)") : ''));
  addNews('ebu', null, `${s[1]} ${T[1]}`, s[3] + '.', [`${_t("ה-EBU הודיע היום:")} ${s[2]}.`, auto ? _t("ההחלטה התקבלה ברגע האחרון, בלי דיון אמיתי – והמדינות לא מרוצות.") : _t("ההחלטה התקבלה אחרי דיון ארוך בהנהלה."), social(s[4].trust < 0 ? 'mix' : 'hype', 3)], { mine: true, tags: ['EBU'] });
  save(); return `${s[1]} ${s[2]}${tally}`;
}
function callAnswer(i, yes, auto) {
  const X = ebx(), k = X.calls[i]; if (!k || k.done) return '';
  const C = CALLS.find(z => z[0] === k.id); k.done = true; k.yes = yes;
  ebuFx(yes ? C[3] : C[4]); if (auto) ebuFx({ trust: -1 });
  ebuLog('📞', `${_t("שיחה מ")}${cname(k.c)}`, `${C[2]} – ${yes ? _t("אושר") : _t("נדחה")}${auto ? _t(" (לא ענית)") : ''}`);
  if (yes || chance(.5)) addNews('ebu', k.c, `📞 ${cname(k.c)} ${_t("ביקשה – וה-EBU")} ${yes ? _t("אישר") : _t("סירב")}`, C[2] + '.', [`${director(k.c)} ${_t("פנה ל-EBU בבקשה מיוחדת:")} ${C[2]}.`, yes ? _t("ה-EBU אישר, ומדינות אחרות כבר שואלות אם גם הן יכולות.") : _t("ה-EBU סירב. במשלחת מאוכזבים."), social(yes ? 'mix' : 'neg', 2, { c: k.c })], { mine: true, tags: ['EBU', _t("בקשות")] });
  save(); return `📞 ${yes ? _t("אושר") : _t("נדחה")}`;
}

// ---------- חיבורים ----------
function megaWeek(w) {
  if (typeof careerWeek === 'function') careerWeek(w);
  if (typeof rulesWeek === 'function') rulesWeek(w);
  if (typeof spinWeek === 'function') spinWeek(w);
  if (isEbu()) { megaEbuWeek(w); return; }
  if (!nationOn() || !playerIn()) return;
  sponsWeek(w);
  if (megaCountryOn()) artEvWeek(w);
  const M = mc();
  if (w === 1 && !M.applied && myEntry()) {
    M.applied = true; const b = moodBonus(); natBoost(b * .5, b * .5);
    const e = myEntry();
    addNews('interview', S.player, M.mood >= 60 ? `😊 ${e.artist} ${_t("מגיע/ה לגמר במצב רוח מעולה")}` : `😟 ${e.artist} ${_t("לחוץ/ה לפני הגמר")}`, `${_t("מצב הרוח במשלחת:")} ${M.mood}%.`,
      [M.mood >= 60 ? _t("במשלחת מספרים על אווירה טובה, צחוקים ואנרגיה גבוהה.") : _t("מקורבים מספרים על לילות בלי שינה ועל מתח גדול."), social(M.mood >= 60 ? 'hype' : 'mix', 3, { c: S.player, a: e.artist })], { mine: true, tags: [_t("המשלחת שלך"), _t("מצב רוח")] });
  }
}
function megaTasks(t) {
  const E = S.edition; if (E.week <= 0) return;
  if (typeof rulesTasks === 'function') rulesTasks(t);
  if (typeof spinTasks === 'function') spinTasks(t);
  if (isEbu()) {
    const X = ebx();
    if (X.sp && !X.sp.pick) t.push({ id: 'ebxSp', title: _t("💼 לבחור ספונסר ראשי לתחרות"), deadline: X.sp.deadline, page: 'ebu' });
    if (X.guest && !X.guest.pick) t.push({ id: 'ebxGuest', title: _t("🎤 לבחור אורח/ת כבוד לגמר"), deadline: X.guest.deadline, page: 'ebu' });
    if (X.vote && !X.vote.pick) t.push({ id: 'ebxVote', title: _t("⚖️ להחליט על חוקי ההצבעה"), deadline: X.vote.deadline, page: 'ebu' });
    if (X.sec && !X.sec.pick) t.push({ id: 'ebxSec', title: _t("🛡️ להחליט על האבטחה"), deadline: X.sec.deadline, page: 'ebu' });
    if (X.open && !X.open.pick) t.push({ id: 'ebxOpen', title: _t("🩵 לתכנן את טקס הפתיחה"), deadline: X.open.deadline, page: 'ebu' });
    X.calls.forEach((k, i) => { if (!k.done) t.push({ id: 'call' + i, title: `${_t("📞 שיחה מ")}${cname(k.c)}`, deadline: k.deadline, page: 'ebu' }); });
    return;
  }
  if (!nationOn() || !playerIn()) return;
  const M = mc();
  if (M.sp && !M.sp.pick) t.push({ id: 'spC', title: _t("🤝 לבחור ספונסר למשלחת"), deadline: M.sp.deadline, page: 'home' });
  M.ev.forEach(x => { if (!x.done) { const k = ART_EV.find(z => z.id === x.id); t.push({ id: 'art_' + x.id, title: `${k.ic} ${k.n}`, deadline: x.deadline, page: 'home' }); } });
}

// ---------- תצוגה ----------
function megaHomeHTML() {
  if (!nationOn() || !playerIn()) return '';
  const M = mc(), N = nat(), e = myEntry();
  const moodTxt = M.mood >= 80 ? _t("בעננים! 🤩") : M.mood >= 60 ? _t("שמח/ה ומוכן/ה") : M.mood >= 40 ? _t("קצת לחוץ/ה") : _t("במשבר 😰");
  const evs = M.ev.map((x, i) => { if (x.done) return ''; const k = ART_EV.find(z => z.id === x.id);
    return `<section class="card crisis now"><div class="crisis-h"><span class="ci">${k.ic}</span><div><div class="eyebrow">${_t("המשלחת · עד שבוע")} ${x.deadline}</div><h3>${esc(k.n.replace(_t("האמן/ית"), e ? e.artist : _t("האמן/ית")))}</h3><p>${esc(k.d.replace(_t("האמן/ית"), e ? e.artist : _t("האמן/ית")))}</p></div></div>
      <div class="opt-grid">${k.o.map((o, j) => `<button class="opt" data-act="artEv" data-v="${i}" data-i="${j}" ${o[4] && N.budget < o[4] ? 'disabled' : ''}><b>${esc(o[0])}</b><small><span class="${o[1] >= 0 ? 'pos' : 'neg'}">😊 ${o[1] >= 0 ? '+' : ''}${o[1]}</span>${o[2] ? ` ${_t("· שופטים")} ${o[2] > 0 ? '+' : ''}${o[2]}` : ''}${o[3] ? ` ${_t("· קהל")} ${o[3] > 0 ? '+' : ''}${o[3]}` : ''}${o[4] ? ` · ${money(o[4])}` : ''}</small></button>`).join('')}</div></section>`; }).join('');
  const mood = e && e.song ? `<section class="card"><h3>${_t("😊 מצב הרוח של")} ${esc(e.artist)}</h3>
    <div class="hmeter"><span>${_t("מצב רוח")}</span><div class="bar mood"><i style="width:${M.mood}%"></i></div><b>${M.mood}%</b></div>
    <p class="muted">${moodTxt} ${_t("· אמן/ית שמח/ה מופיע/ה טוב יותר בגמר (")}${moodBonus() >= 0 ? '+' : ''}${moodBonus().toFixed(1)} ${_t("נק׳ כוח).")}</p>
    <div class="row-btns"><button class="btn ghost sm" data-act="mood" data-v="rest" ${M.rest < 6 ? 'disabled' : ''}>${_t("🌴 יום חופש")}${M.rest < 6 ? ` ${_t("(בעוד")} ${6 - M.rest} ${_t("שב׳)")}` : ''}</button>
      <button class="btn ghost sm" data-act="mood" data-v="party" ${M.party || N.budget < 1e5 ? 'disabled' : ''}>${_t("🎉 מסיבת צוות ·")} ${money(1e5)}</button></div></section>` : '';
  const sp = M.sp ? (M.sp.pick ? (M.sp.pick === 'none' ? '' : (() => { const s = SPONS_C.find(x => x[0] === M.sp.pick); return `<section class="card"><h3>${_t("🤝 הספונסר שלכם")}</h3><p>${s[1]} <b>${esc(s[2])}</b> · ${money(s[3])}</p></section>`; })())
    : `<section class="card crisis now"><div class="crisis-h"><span class="ci">🤝</span><div><div class="eyebrow">${_t("ספונסרים · עד שבוע")} ${M.sp.deadline}</div><h3>${_t("3 חברות רוצות לממן את המשלחת")}</h3><p>${_t("כסף נכנס לתקציב הבית – אבל לא כל ספונסר אהוב על הקהל.")}</p></div></div>
      <div class="opt-grid">${M.sp.offers.map(id => { const s = SPONS_C.find(x => x[0] === id); return `<button class="opt" data-act="spC" data-v="${id}"><span>${s[1]}</span><b>${esc(s[2])}</b><small><span class="pos">+${money(s[3])}</span> · <span class="${s[4] >= 0 ? 'pos' : 'neg'}">❤️ ${s[4] >= 0 ? '+' : ''}${s[4]}</span>${s[5] ? ` ${_t("· קהל +")}${s[5]}` : ''}</small></button>`; }).join('')}
      <button class="opt" data-act="spC" data-v="none"><span>🙅</span><b>${_t("בלי ספונסר")}</b><small>❤️ +1</small></button></div></section>`) : '';
  const mv = e && e.song ? (M.mv ? (() => { const v = MV.find(x => x[0] === M.mv.id); return `<section class="card"><h3>${_t("🎵 הגרסה המיוחדת")}</h3><p>${v[1]} ${esc(v[2])} · <b>${M.mv.views.toLocaleString(LOCALE)}</b> ${_t("השמעות")}${M.mv.flop ? _t(" · 😬 לא תפסה") : ''}</p></section>`; })()
    : `<section class="card"><h3>${_t("🎵 גרסה מיוחדת ל\"")}${esc(e.song)}"</h3><p class="muted">${_t("אפשר לשחרר גרסה אחת נוספת לשיר. הכסף יוצא מתקציב הבית (")}${money(N.budget)}).</p>
      <div class="opt-grid">${MV.map(v => `<button class="opt" data-act="mv" data-v="${v[0]}" ${N.budget < v[4] ? 'disabled' : ''}><span>${v[1]}</span><b>${esc(v[2])}</b><small>${esc(v[3])} · ${money(v[4])}${v[7] ? _t(" · ⚠️ סיכון") : ''}</small></button>`).join('')}</div></section>`) : '';
  return evs + `<div class="grid g2">${mood}${mv}</div>` + sp;
}
function megaEbuHTML() {
  const X = ebx();
  const box = (kind, title, desc) => { const D = X[kind]; if (!D) return '';
    if (D.pick) { const s = EBX_SETS[kind].find(x => x[0] === D.pick); return `<span class="cchip">${s[1]} ${esc(title)}: <b>${esc(s[2])}</b></span>`; }
    return `<section class="card crisis now"><div class="crisis-h"><span class="ci">${title.split(' ')[0]}</span><div><div class="eyebrow">${_t("ה-EBU · עד שבוע")} ${D.deadline}</div><h3>${esc(title.replace(/^\S+\s/, ''))}</h3><p>${esc(desc)}</p></div></div>
      <div class="opt-grid">${D.offers.map(id => { const s = EBX_SETS[kind].find(x => x[0] === id); return `<button class="opt" data-act="ebxPick" data-k="${kind}" data-v="${id}"><span>${s[1]}</span><b>${esc(s[2])}</b><small>${esc(s[3])} · ${ebuFxText(s[4])}${kind === 'vote' && id !== 'keep' ? ` · 🗳️ ${_t("סיכוי לעבור:")} ${voteOdds(optPop(s[4]))}%` : ''}</small></button>`; }).join('')}</div></section>`; };
  const calls = X.calls.map((k, i) => { if (k.done) return ''; const C = CALLS.find(z => z[0] === k.id);
    return `<section class="card crisis now"><div class="crisis-h"><span class="ci">📞</span><div><div class="eyebrow">${_t("שיחת טלפון · עד שבוע")} ${k.deadline}</div><h3>${flag(k.c)} ${esc(cname(k.c))}: ${esc(C[2])}</h3><p>${esc(director(k.c))} ${_t("על הקו.")}</p></div></div>
      <div class="opt-grid"><button class="opt" data-act="call" data-v="${i}" data-y="1"><b>${_t("✅ לאשר")}</b><small>${ebuFxText(C[3]) || _t("בלי השפעה")}</small></button><button class="opt" data-act="call" data-v="${i}" data-y="0"><b>${_t("❌ לסרב")}</b><small>${ebuFxText(C[4]) || _t("בלי השפעה")}</small></button></div></section>`; }).join('');
  const open = EBX_KINDS.filter(k => X[k] && !X[k].pick);
  const done = EBX_KINDS.filter(k => X[k] && X[k].pick);
  const T = { sp: [_t("💼 ספונסר ראשי לתחרות"), _t("חברות מציעות כסף כדי שהשם שלהן יופיע בכל מקום.")], guest: [_t("🎤 מי יופיע כאורח/ת כבוד בגמר?"), _t("מופע הביניים שכולם ידברו עליו.")], vote: [_t("⚖️ חוקי ההצבעה השנה"), _t("כמה משקל לשופטים וכמה לקהל?")], sec: [_t("🛡️ כמה אבטחה בשבוע האירוויזיון?"), _t("אלפי אוהדים מגיעים לעיר. אבטחה קלה חוסכת כסף – אבל יכולה להיגמר בתקלה.")], open: [_t("🩵 איך ייראה טקס הפתיחה?"), _t("האירוע הראשון של שבוע האירוויזיון – כל המשלחות במקום אחד.")] };
  const answered = X.calls.filter(k => k.done).length;
  return calls + open.map(k => box(k, T[k][0], T[k][1])).join('') + (done.length || answered ? `<section class="card"><h3>${_t("📋 החלטות השנה")}</h3><div class="inv-list">${done.map(k => box(k, T[k][0].replace(/^\S+\s/, ''), '')).join('')}${answered ? `<span class="cchip">${_t("📞 שיחות:")} <b>${answered}</b> (${X.calls.filter(k => k.yes).length} ${_t("אושרו)")}</span>` : ''}</div></section>` : '');
}
function onMegaAction(a, b) {
  if (typeof onCareerAction === 'function' && onCareerAction(a, b)) return true;
  if (typeof onRulesAction === 'function' && onRulesAction(a, b)) return true;
  if (typeof onSpinAction === 'function' && onSpinAction(a, b)) return true;
  switch (a) {
    case 'artEv': toast(artEvAnswer(+b.dataset.v, +b.dataset.i)); rerender(); return true;
    case 'mood': toast(moodAct(b.dataset.v)); rerender(); return true;
    case 'spC': toast(sponsPick(b.dataset.v)); rerender(); return true;
    case 'mv': toast(mvMake(b.dataset.v), 'big'); rerender(); return true;
    case 'ebxPick': toast(ebxPick(b.dataset.k, b.dataset.v)); rerender(); return true;
    case 'call': toast(callAnswer(+b.dataset.v, b.dataset.y === '1')); rerender(); return true;
  }
  return false;
}
