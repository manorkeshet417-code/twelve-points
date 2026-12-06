// ===== מטה המארחת: הפקה, תקציב, משברים, הזמנת מדינות =====
const HOST_BUDGET = 30e6;
const M = n => n * 1e6;

// החלטות הפקה – כל אחת עם מועד אחרון (שבועות לגמר)
const HOST_DECISIONS = [
  { id: 'color', icon: '🎨', n: _t("צבע התחרות"), d: _t("הצבע הראשי של הלוגו, הגרפיקה והבמה"), deadline: 38, opts: [
    { id: '#ff2e88', n: _t("ורוד ניאון"), fx: { prestige: 2 } }, { id: '#ffcc33', n: _t("זהב"), fx: { prestige: 3 } },
    { id: '#19e3ff', n: _t("טורקיז"), fx: { tourism: 2 } }, { id: '#8b3dff', n: _t("סגול מלכותי"), fx: { prestige: 2 } },
    { id: '#2ee6a0', n: _t("ירוק אמרלד"), fx: { tourism: 2 } }, { id: '#ff5470', n: _t("אדום לוהט"), fx: { fans: 2 } }] },
  { id: 'tickets', icon: '🎟️', n: _t("מחירי כרטיסים"), d: _t("כרטיסים זולים = אוהדים מרוצים. יקרים = יותר כסף"), deadline: 26, opts: [
    { id: 'low', n: _t("זולים לכולם"), d: _t("הכנסה +€4M"), cost: -M(4), fx: { fans: 12, tourism: 4 } },
    { id: 'mid', n: _t("מחיר רגיל"), d: _t("הכנסה +€8M"), cost: -M(8), fx: { fans: 3 } },
    { id: 'high', n: _t("פרימיום"), d: _t("הכנסה +€14M"), cost: -M(14), fx: { fans: -10, prestige: 2 } }] },
  { id: 'presenters', icon: '🎙️', n: _t("המנחים"), d: _t("מי יוביל את שלושת המופעים"), deadline: 20, opts: [] },
  { id: 'stage', icon: '🏗️', n: _t("עיצוב הבמה"), d: _t("הבמה משפיעה על איכות כל ההופעות"), deadline: 17, opts: [
    { id: 'cube', n: _t("קוביית LED ענקית"), d: _t("מסכים מכל הכיוונים"), cost: M(6), fx: { prestige: 12, fans: 4 } },
    { id: 'round', n: _t("במה עגולה בלב הקהל"), d: _t("הקהל מקיף את האמנים"), cost: M(4), fx: { fans: 10, prestige: 4 } },
    { id: 'water', n: _t("מפלי מים ואור"), d: _t("מרהיב ויקר"), cost: M(8), fx: { prestige: 16, tourism: 4 } },
    { id: 'runway', n: _t("מסלול ריצה מעל הקהל"), d: _t("אנרגיה של הופעת רוק"), cost: M(5), fx: { fans: 8, prestige: 6 } },
    { id: 'simple', n: _t("במה צנועה ואינטימית"), d: _t("חוסך כסף, פחות מרשים"), cost: M(1.5), fx: { prestige: -5 } }] },
  { id: 'postcards', icon: '🎬', n: _t("הגלויות"), d: _t("הסרטונים הקצרים לפני כל הופעה"), deadline: 14, opts: [
    { id: 'nature', n: _t("מסע בנופי המדינה"), cost: M(1.5), fx: { tourism: 12 } },
    { id: 'locals', n: _t("האמנים פוגשים מקומיים"), cost: M(1.5), fx: { fans: 6, tourism: 6 } },
    { id: 'art', n: _t("אנימציה אמנותית"), cost: M(1), fx: { prestige: 8 } },
    { id: 'selfie', n: _t("האמנים מצלמים את עצמם"), cost: M(.6), fx: { fans: 8 } }] },
  { id: 'village', icon: '🎪', n: _t("כפר האירוויזיון"), d: _t("מתחם האוהדים בעיר בשבוע התחרות"), deadline: 10, opts: [
    { id: 'park', n: _t("כפר ענק בפארק העירוני"), cost: M(4), fx: { fans: 10, tourism: 14 } },
    { id: 'beach', n: _t("כפר על החוף / בנמל"), cost: M(3), fx: { tourism: 12, fans: 4 } },
    { id: 'small', n: _t("אזור מעריצים קטן"), cost: M(1), fx: { fans: 2 } },
    { id: 'none', n: _t("בלי כפר"), d: _t("חוסך כסף, האוהדים מאוכזבים"), cost: 0, fx: { fans: -8, tourism: -6 } }] },
  { id: 'opening', icon: '🚩', n: _t("מופע הפתיחה"), d: _t("איך נפתח הגמר הגדול"), deadline: 8, opts: [
    { id: 'flags', n: _t("מצעד דגלים קלאסי"), cost: M(.5), fx: { prestige: 2 } },
    { id: 'champ', n: _t("הזוכה של השנה שעברה"), cost: M(1), fx: { fans: 6 } },
    { id: 'film', n: _t("סרט פתיחה על העיר"), cost: M(1.5), fx: { tourism: 10 } },
    { id: 'fire', n: _t("זיקוקים מעל הבמה"), cost: M(2.5), fx: { fans: 6, prestige: 6 } }] },
  { id: 'interval', icon: '🎭', n: _t("מופע הביניים"), d: _t("מה הקהל רואה בזמן ההצבעה"), deadline: 8, opts: [
    { id: 'medley', n: _t("מחרוזת זוכים לשעבר"), cost: M(3), fx: { fans: 12 } },
    { id: 'folk', n: _t("ריקוד עממי ענק"), cost: M(1.5), fx: { tourism: 10, prestige: 4 } },
    { id: 'star', n: _t("כוכב בינלאומי"), cost: M(6), fx: { fans: 15, prestige: 6 } },
    { id: 'orchestra', n: _t("תזמורת סימפונית"), cost: M(2.5), fx: { prestige: 10 } },
    { id: 'flashmob', n: _t("פלאשמוב של 1000 רקדנים"), cost: M(2), fx: { fans: 8, tourism: 5 } }] },
];
const HDMAP = Object.fromEntries(HOST_DECISIONS.map(d => [d.id, d]));

// פעולות חד-פעמיות
const HOST_ACTIONS = [
  { id: 'sponsor', icon: '🤝', n: _t("חתימה עם ספונסר"), d: _t("כסף נוסף לתקציב, אבל פחות יוקרה"), cost: -M(5), fx: { prestige: -3 }, max: 2 },
  { id: 'tourism', icon: '✈️', n: _t("קמפיין תיירות עולמי"), d: _t("פרסומות בכל אירופה"), cost: M(2), fx: { tourism: 12 }, max: 1 },
  { id: 'euroclub', icon: '🪩', n: _t("מסיבת השקה לכל המשלחות"), d: _t("האמנים והעיתונאים מתאהבים בעיר"), cost: M(1.5), fx: { fans: 6, prestige: 5 }, max: 1 },
  { id: 'eco', icon: '🌱', n: _t("תחרות ירוקה"), d: _t("אנרגיה מתחדשת ותחבורה ציבורית חינם"), cost: M(2), fx: { prestige: 8, tourism: 3 }, max: 1 },
  { id: 'access', icon: '♿', n: _t("נגישות מלאה ושפת סימנים"), d: _t("תרגום לשפת סימנים לכל ההופעות"), cost: M(1), fx: { prestige: 6, fans: 3 }, max: 1 },
  { id: 'security', icon: '🛡️', n: _t("חיזוק האבטחה"), d: _t("שקט נפשי לכולם"), cost: M(2), fx: { prestige: 4, tourism: 2 }, max: 1 },
];

// משברים
const HOST_CRISES = [
  { id: 'budget', icon: '💸', n: _t("חריגה בתקציב ההפקה"), d: _t("ההפקה חרגה בכמה מיליונים. מי משלם?"), opts: [
    { n: _t("לשלם מהתקציב"), cost: M(4), fx: {} }, { n: _t("לבקש מימון מהממשלה"), cost: 0, fx: { prestige: -5 } }, { n: _t("לקצץ בהפקה"), cost: 0, fx: { prestige: -8, fans: -3 } }] },
  { id: 'venue', icon: '🏚️', n: _t("תקלה באולם"), d: _t("בדיקת בטיחות מצאה בעיה בגג האולם."), opts: [
    { n: _t("תיקון דחוף"), cost: M(3), fx: { prestige: 2 } }, { n: _t("לעבור לאולם חלופי"), cost: M(1), fx: { prestige: -6, fans: -4 }, venue: true }, { n: _t("לתקן לאט ולקוות לטוב"), cost: M(.5), fx: { prestige: -10 }, risk: true }] },
  { id: 'boycott', icon: '📢', n: _t("קריאות לחרם"), d: _t("קבוצות ברשתות קוראות לחרים את התחרות בעיר שלך."), opts: [
    { n: _t("הצהרה רשמית שהתחרות לכולם"), cost: 0, fx: { prestige: 4, fans: -2 } }, { n: _t("להזמין משלחות לסיור בעיר"), cost: M(1.5), fx: { prestige: 7, tourism: 3 } }, { n: _t("להתעלם"), cost: 0, fx: { prestige: -6 } }] },
  { id: 'strike', icon: '✊', n: _t("שביתת עובדי הבמה"), d: _t("אנשי הצוות הטכני מאיימים לשבות בשבוע התחרות."), opts: [
    { n: _t("להיענות לדרישות"), cost: M(2), fx: { prestige: 3 } }, { n: _t("להביא עובדים מחו\"ל"), cost: M(1), fx: { fans: -4, prestige: -3 } }, { n: _t("לחכות שזה ייגמר"), cost: 0, fx: { prestige: -8 }, risk: true }] },
  { id: 'hotels', icon: '🏨', n: _t("מחסור בחדרי מלון"), d: _t("כל המלונות בעיר מלאים והמחירים מזנקים."), opts: [
    { n: _t("ספינות מלון בנמל"), cost: M(2.5), fx: { tourism: 8 } }, { n: _t("מתחם קמפינג לאוהדים"), cost: M(.6), fx: { fans: 4, tourism: -4 } }, { n: _t("להגביל מחירים בחוק"), cost: 0, fx: { tourism: 2, prestige: -3 } }] },
  { id: 'leak', icon: '🕵️', n: _t("הדלפה מהחזרות"), d: _t("סרטונים מהחזרות הסגורות דלפו לרשת."), opts: [
    { n: _t("לפתוח את החזרות לעיתונאים"), cost: 0, fx: { fans: 6, prestige: -2 } }, { n: _t("חקירה ואבטחה חמורה"), cost: M(1), fx: { prestige: 3, fans: -3 } }] },
  { id: 'weather', icon: '⛈️', n: _t("סערה צפויה בשבוע התחרות"), d: _t("החזאים מזהירים מסערה בדיוק בשבוע של כפר האירוויזיון."), opts: [
    { n: _t("אוהלי ענק מחוממים"), cost: M(1.5), fx: { fans: 4 } }, { n: _t("להעביר את הכפר לאולם סגור"), cost: M(1), fx: { tourism: -3 } }, { n: _t("לקוות לטוב"), cost: 0, fx: {}, risk: true }] },
  { id: 'star', icon: '⭐', n: _t("כוכב-על מציע להופיע בחינם"), d: _t("אגדת פופ מקומית רוצה להצטרף לגמר."), opts: [
    { n: _t("בשמחה!"), cost: 0, fx: { fans: 8, prestige: 3 } }, { n: _t("לסרב בנימוס – אין מקום בתוכנית"), cost: 0, fx: { prestige: -1 } }] },
];
const HCMAP = Object.fromEntries(HOST_CRISES.map(c => [c.id, c]));

function isHostMe() { const E = S.edition; return E && E.host === S.player && E.hostCity; }

function ensureHost() {
  const E = S && S.edition; if (!E) return null;
  if (E.hostOps && E.hostOps.host === E.host) return E.hostOps;
  const me = E.host === S.player;
  const H = E.hostOps = { host: E.host, budget: HOST_BUDGET, fans: 50, prestige: 50, tourism: 50, choices: {}, used: {}, invited: {}, crises: [], log: [] };
  // מועמדים להנחיה
  const roles = [_t("זמרת-על מקומית"), _t("קומיקאי פופולרי"), _t("מגישת טלוויזיה ותיקה"), _t("זוכה תחרות לשעבר"), _t("שחקן הוליוודי"), _t("יוטיוברית עם מיליוני עוקבים"), _t("כוכב פופ צעיר"), _t("עיתונאי מוזיקה")];
  const fxs = [{ fans: 8 }, { fans: 10, prestige: -2 }, { prestige: 8 }, { fans: 6, prestige: 6 }, { prestige: 10, tourism: 4 }, { fans: 12, prestige: -4 }, { fans: 9 }, { prestige: 5 }];
  H.presOpts = shuffle(roles.map((r, i) => i)).slice(0, 4).map((i, k) => {
    const names = [personName(E.host), personName(E.host)];
    return { id: 'p' + k, n: names.join(_t(" ו-")), names, d: `${roles[i]} + ${pick(roles.filter(x => x !== roles[i]))}`, cost: Math.round(rnd(5, 25)) * 1e5, fx: fxs[i] };
  });
  // משברים: 2 לשחקן, באקראי
  if (me) H.crises = shuffle(HOST_CRISES).slice(0, 3).map((c, i) => ({ id: c.id, week: [ri(34, 28), ri(24, 16), ri(12, 4)][i], done: false }));
  // מארחת בוט – החלטות אקראיות
  if (!me) for (const d of HOST_DECISIONS) {
    const opts = d.id === 'presenters' ? H.presOpts : d.opts;
    H.choices[d.id] = pick(opts).id;
  }
  return H;
}
function decOpts(d) { const H = ensureHost(); return d.id === 'presenters' ? H.presOpts : d.opts; }
function hostChoice(id) {
  const H = ensureHost(), d = HDMAP[id]; if (!H || !d) return null;
  const v = H.choices[id]; return v ? decOpts(d).find(o => o.id === v) : null;
}
function hostScore() { const H = ensureHost(); return H ? Math.round((H.fans + H.prestige + H.tourism) / 3) : 0; }
function applyFx(fx) {
  const H = ensureHost();
  for (const k of ['fans', 'prestige', 'tourism']) if (fx[k]) H[k] = clamp(H[k] + fx[k], 0, 100);
}
const fxText = (fx, cost) => [cost > 0 ? `<span class="neg">-${money(cost)}</span>` : cost < 0 ? `<span class="pos">+${money(-cost)}</span>` : '',
  ...[['fans', _t("❤️ אוהדים")], ['prestige', _t("👑 יוקרה")], ['tourism', _t("🧳 תיירות")]].filter(([k]) => fx[k]).map(([k, n]) => `<span class="${fx[k] > 0 ? 'pos' : 'neg'}">${n} ${fx[k] > 0 ? '+' : ''}${fx[k]}</span>`)].filter(Boolean).join(' ');

function hostDecide(id, optId) {
  const E = S.edition, H = ensureHost(), d = HDMAP[id], o = decOpts(d).find(x => x.id === optId);
  if (!o || H.choices[id]) return _t("כבר הוחלט");
  if ((o.cost || 0) > H.budget) return _t("אין מספיק תקציב");
  H.budget -= o.cost || 0; applyFx(o.fx || {}); H.choices[id] = o.id;
  if (id === 'presenters') E.presenters = o.names.slice();
  H.log.unshift({ week: E.week, icon: d.icon, n: d.n, text: o.n });
  newsHostDecision(d, o); save(); return null;
}
function hostAction(id) {
  const E = S.edition, H = ensureHost(), a = HOST_ACTIONS.find(x => x.id === id);
  if ((H.used[id] || 0) >= a.max) return _t("כבר נעשה");
  if (a.cost > H.budget) return _t("אין מספיק תקציב");
  H.budget -= a.cost; applyFx(a.fx); H.used[id] = (H.used[id] || 0) + 1;
  H.log.unshift({ week: E.week, icon: a.icon, n: a.n, text: a.d });
  newsHostAction(a); save(); return null;
}
function hostCrisis(idx, optIdx) {
  const E = S.edition, H = ensureHost(), cr = H.crises[idx], def = HCMAP[cr.id], o = def.opts[optIdx];
  if (cr.done) return _t("כבר טופל");
  if (o.cost > H.budget) return _t("אין מספיק תקציב");
  H.budget -= o.cost; applyFx(o.fx); cr.done = true; cr.choice = optIdx;
  let bad = false;
  if (o.risk && chance(.45)) { bad = true; applyFx({ prestige: -8, fans: -6 }); }
  if (o.venue) E.venue = `${pick(VENUE_SUFFIX)} ${E.hostCity} ${_t("(אולם חלופי)")}`;
  cr.bad = bad;
  H.log.unshift({ week: E.week, icon: def.icon, n: def.n, text: o.n + (bad ? _t(" – וזה לא נגמר טוב") : '') });
  newsHostCrisis(def, o, bad); save(); return bad ? 'bad' : null;
}
function invitable() {
  const E = S.edition;
  return COUNTRIES.filter(x => x.c !== S.player && E.plan[x.c] && E.plan[x.c].decision !== 'yes' && !ensureHost().invited[x.c]).sort((a, b) => a.n.localeCompare(b.n, LOCALE));
}
function hostInvite(c) {
  const E = S.edition, H = ensureHost(), cost = M(.5);
  if (Object.keys(H.invited).length >= 3) return _t("אפשר להזמין עד 3 מדינות");
  if (H.budget < cost) return _t("אין מספיק תקציב");
  H.budget -= cost;
  const p = (CORE.has(c) ? .5 : .22) + (H.prestige - 50) / 200;
  const yes = chance(p);
  H.invited[c] = yes ? 'yes' : 'no';
  if (yes) {
    const was = S.lastYear.includes(c), ever = S.ever.includes(c);
    E.plan[c] = makeBotPlan(c, true, was ? 'continue' : ever ? 'return' : 'debut', E.week);
    E.plan[c].announced = true;
    applyFx({ prestige: 4 });
  }
  newsHostInvite(c, yes); save(); return yes;
}

// משימות למארחת
function hostTasks(t) {
  const E = S.edition; if (!isHostMe() || E.week <= 0) return;
  const H = ensureHost();
  for (const d of HOST_DECISIONS) if (!H.choices[d.id] && E.week <= d.deadline + 6) t.push({ id: 'hd_' + d.id, title: `${d.icon} ${_t("מארחת:")} ${d.n}`, deadline: d.deadline, page: 'hosting' });
  H.crises.forEach(cr => { if (!cr.done && E.week <= cr.week) t.push({ id: 'hc_' + cr.id, title: `${_t("🚨 משבר:")} ${HCMAP[cr.id].n}`, deadline: cr.week, from: cr.week, page: 'hosting' }); });
}
function hostWeek(w) {
  const E = S.edition; if (!E.hostCity) return;
  const H = ensureHost();
  if (E.host === S.player) H.crises.forEach(cr => { if (cr.week === w && !cr.done) newsCrisisStart(HCMAP[cr.id]); });
  if (E.host !== S.player && w === 9) newsBotHostShow();
}

// ---------- חדשות ----------
function newsHostDecision(d, o) {
  const E = S.edition, h = E.host, hp = hostPlace();
  const titles = {
    color: `${hp}${_t(": הצבע של התחרות יהיה")} ${o.n}`, tickets: `${_t("הוכרזו מחירי הכרטיסים: \"")}${o.n}"`, presenters: `${_t("אלה המנחים של")} ${edName()}: ${o.n}`,
    stage: `${_t("נחשפה הבמה:")} ${o.n}`, postcards: `${_t("הקונספט של הגלויות:")} ${o.n}`, village: `${_t("כפר האירוויזיון:")} ${o.n}`,
    opening: `${_t("ככה ייפתח הגמר:")} ${o.n}`, interval: `${_t("מופע הביניים של הגמר:")} ${o.n}`,
  };
  const mood = (o.fx.fans || 0) + (o.fx.prestige || 0) + (o.fx.tourism || 0) >= 6 ? 'hype' : (o.fx.fans || 0) < 0 ? 'neg' : 'mixed';
  addNews('host', h, titles[d.id] || `${d.n}: ${o.n}`, `${broadcaster(h)} ${_t("חשפה החלטה חדשה לקראת")} ${edName()} ${_t("ב")}${hp}.`,
    [`${_t("ההפקה של")} ${edName()} ${_t("הודיעה היום:")} ${d.n} – ${o.n}.${o.d ? ` ${o.d}.` : ''}`,
      Q(`${_t("המפיק הראשי של")} ${edName()}`, pick([_t("אנחנו רוצים שכל אירופה תדבר על זה"), _t("זו תהיה התחרות הכי זכורה בעשור"), _t("חשבנו על כל פרט, גם הכי קטן"), _t("הקהל במרכז של כל החלטה")])),
      H(_t("תגובות האוהדים")), social(mood, 4)], { mine: true, tags: [_t("הפקה"), _t("מארחת")] });
}
function newsHostAction(a) {
  const E = S.edition, h = E.host;
  addNews('host', h, `${hostPlace()}: ${a.n}`, a.d + '.', [`${_t("ההפקה של")} ${edName()} ${_t("הודיעה על צעד חדש:")} ${a.n}. ${a.d}.`, social('mixed', 3)], { mine: true, tags: [_t("מארחת")] });
}
function newsCrisisStart(def) {
  const E = S.edition;
  addNews('host', E.host, `${def.icon} ${_t("משבר בהפקה:")} ${def.n}`, def.d, [def.d, `${_t("ההפקה צריכה להחליט מה לעשות – והשעון מתקתק.")}`, H(_t("ברשתות")), social('neg', 4)], { mine: true, breaking: true, tags: [_t("משבר"), _t("מארחת")] });
}
function newsHostCrisis(def, o, bad) {
  const E = S.edition;
  addNews('host', E.host, bad ? `${def.n}${_t(": ההימור לא הצליח")}` : `${def.n}${_t(": ההפקה החליטה –")} ${o.n}`, bad ? _t("הבעיה החריפה והביקורת גוברת.") : _t("המשבר מאחורינו?"),
    [`${_t("אחרי ימים של לחץ, ההפקה בחרה:")} ${o.n}.`, bad ? _t("אבל זה לא עבד – והביקורת בתקשורת האירופית קשה.") : _t("רוב הפרשנים מעריכים שזה צעד נכון."), social(bad ? 'neg' : 'mixed', 3)], { mine: true, tags: [_t("משבר"), _t("מארחת")] });
}
function newsHostInvite(c, yes) {
  const E = S.edition;
  addNews('part', c, yes ? `${_t("אחרי הזמנה אישית:")} ${cname(c)} ${_t("מצטרפת ל")}${edName()}!` : `${cname(c)} ${_t("דחתה את ההזמנה של")} ${cname(E.host)}`,
    yes ? `${cname(E.host)} ${_t("הזמינה – ו")}${cname(c)} ${_t("אמרה כן.")}` : _t("למרות המאמצים הדיפלומטיים, התשובה שלילית."),
    [yes ? `${broadcaster(c)} ${_t("הודיעה שתשתתף בתחרות אחרי מכתב הזמנה אישי מההפקה ב")}${hostPlace()}.` : `${broadcaster(c)} ${_t("הודתה על ההזמנה אך הודיעה שלא תשתתף השנה.")}`, social(yes ? 'hype' : 'mixed', 3)], { mine: true, big: yes, tags: [_t("הזמנה"), _t("מארחת")] });
}
function newsBotHostShow() {
  const E = S.edition, st = hostChoice('stage'), it = hostChoice('interval');
  if (!st || !it) return;
  addNews('host', E.host, `${hostPlace()}: ${st.n} ${_t("ו")}${it.n}`, _t("ההפקה חשפה את הפרטים האחרונים של המופעים."), [`${_t("על הבמה –")} ${st.n}${_t(". בזמן ההצבעה בגמר –")} ${it.n}.`, social('hype', 3)], { tags: [_t("הפקה")] });
}
function newsHostReview() {
  const E = S.edition, H = ensureHost(), sc = hostScore();
  const grade = sc >= 80 ? _t("אחת התחרויות הטובות אי פעם") : sc >= 65 ? _t("הפקה מצוינת") : sc >= 50 ? _t("הפקה סבירה") : _t("ביקורת קשה על ההפקה");
  addNews('analysis', E.host, `${_t("ציון ההפקה של")} ${edName()}: ${sc}/100 – ${grade}`, `${_t("העיתונאים מסכמים את שבוע התחרות ב")}${hostPlace()}.`,
    [`${_t("אחרי שבוע אינטנסיבי, הגיע הזמן לסכם את האירוח של")} ${cname(E.host)}.`,
      STATS([[_t("❤️ אוהדים"), H.fans], [_t("👑 יוקרה"), H.prestige], [_t("🧳 תיירות"), H.tourism], [_t("💰 תקציב שנשאר"), money(Math.max(0, H.budget))]]),
      H.choices.stage ? `${_t("הבמה (")}${hostChoice('stage').n}) ${H.prestige >= 60 ? _t("זכתה לשבחים") : _t("עוררה ויכוח")}${_t(", ומופע הביניים (")}${hostChoice('interval') ? hostChoice('interval').n : '—'}) ${H.fans >= 60 ? _t("הקפיץ את האולם") : _t("עבר בשקט")}.` : '',
      social(sc >= 60 ? 'hype' : 'mixed', 4)].filter(Boolean), { mine: true, big: true, tags: [_t("מארחת"), _t("סיכום")] });
}

// ---------- תצוגה ----------
function gauge(n, v, ic) { return `<div class="gauge"><div class="g-ring" style="--v:${v}"><b>${v}</b></div><small>${ic} ${n}</small></div>`; }
function hostHQ() {
  const E = S.edition, H = ensureHost(), sc = hostScore();
  const openCr = H.crises.map((c, i) => ({ ...c, i })).filter(c => !c.done && E.week <= c.week);
  const doneCr = H.crises.filter(c => c.done);
  const decided = HOST_DECISIONS.filter(d => H.choices[d.id]).length;
  return `
  <section class="card hq-head">
    <div class="hq-title"><div class="eyebrow">${_t("מטה ההפקה")}</div><h2>🎬 ${esc(E.hostCity)} ${E.year}</h2><p class="muted">${_t("אתה המפיק הראשי. כל החלטה משפיעה על ציון האירוח, על החדשות – ועל המופעים עצמם.")}</p></div>
    <div class="hq-gauges">
      ${gauge(_t("ציון אירוח"), sc, '⭐')}${gauge(_t("אוהדים"), H.fans, '❤️')}${gauge(_t("יוקרה"), H.prestige, '👑')}${gauge(_t("תיירות"), H.tourism, '🧳')}
      <div class="hq-budget"><small>${_t("תקציב ההפקה")}</small><b>${money(Math.max(0, H.budget))}</b><i class="pb"><span style="width:${clamp(Math.round(100 * H.budget / HOST_BUDGET), 0, 100)}%"></span></i><small>${decided} ${_t("מתוך")} ${HOST_DECISIONS.length} ${_t("החלטות")}</small></div>
    </div>
  </section>
  ${openCr.length ? openCr.map(c => { const d = HCMAP[c.id]; return `<section class="card crisis ${E.week === c.week ? 'now' : ''}">
    <div class="crisis-h"><span class="ci">${d.icon}</span><div><div class="eyebrow">${E.week > c.week ? `${_t("משבר צפוי בשבוע")} ${c.week}` : _t("🚨 משבר עכשיו!")}</div><h3>${esc(d.n)}</h3><p>${esc(d.d)}</p></div></div>
    ${E.week <= c.week ? `<div class="opt-grid">${d.opts.map((o, j) => `<button class="opt" data-act="hostCrisis" data-v="${c.i}" data-o="${j}" ${o.cost > H.budget ? 'disabled' : ''}><b>${esc(o.n)}</b><small>${fxText(o.fx, o.cost) || _t("בלי עלות")}${o.risk ? ` · <span class="neg">${_t("מסוכן")}</span>` : ''}</small></button>`).join('')}</div>` : ''}
  </section>`; }).join('') : ''}
  ${typeof hostRequestsHTML === 'function' ? hostRequestsHTML() : ''}
  <section class="card">
    <div class="card-head"><h3>${_t("🎛️ החלטות הפקה")}</h3><span class="muted">${_t("כל החלטה עד מועד אחרון")}</span></div>
    <div class="hdec-grid">${HOST_DECISIONS.map(d => { const ch = hostChoice(d.id), late = E.week < d.deadline && !ch;
      return `<div class="hdec ${ch ? 'done' : ''} ${late ? 'late' : ''}" ${ch ? '' : `data-act="hostDec" data-v="${d.id}"`}>
        <span class="hd-ic">${d.icon}</span><div><b>${esc(d.n)}</b><small>${ch ? `✓ ${esc(ch.n)}` : `${esc(d.d)} ${_t("· עד שבוע")} ${d.deadline}`}</small></div>
        ${ch ? (d.id === 'color' ? `<i class="swatch" style="background:${ch.id}"></i>` : '') : `<span class="btn sm">${_t("לבחור")}</span>`}</div>`; }).join('')}</div>
  </section>
  <div class="grid g2">
    <section class="card">
      <h3>${_t("⚡ פעולות מיוחדות")}</h3>
      <div class="hact-list">${HOST_ACTIONS.map(a => { const used = H.used[a.id] || 0, off = used >= a.max || a.cost > H.budget;
        return `<div class="hact"><span>${a.icon}</span><div><b>${esc(a.n)}</b><small>${esc(a.d)} · ${fxText(a.fx, a.cost)}</small></div><button class="btn sm" data-act="hostAct" data-v="${a.id}" ${off ? 'disabled' : ''}>${used >= a.max ? _t("✓ בוצע") : _t("לבצע")}</button></div>`; }).join('')}</div>
    </section>
    <section class="card">
      <h3>${_t("✉️ הזמנת מדינות")}</h3>
      <p class="muted">${_t("שלח הזמנה אישית למדינה שלא משתתפת. ככל שהיוקרה גבוהה יותר – הסיכוי שתסכים גבוה יותר. עד 3 הזמנות, €500K כל אחת.")}</p>
      ${E.week > 22 ? `<div class="form-grid"><div class="field"><select id="inviteC" class="input">${invitable().map(x => `<option value="${x.c}">${esc(x.n)}${E.plan[x.c].announced ? '' : _t(" (טרם החליטה)")}</option>`).join('')}</select></div></div>
      <button class="btn primary" data-act="hostInvite" ${Object.keys(H.invited).length >= 3 || H.budget < M(.5) ? 'disabled' : ''}>${_t("שלח הזמנה ✉️")}</button>` : `<p class="muted">${_t("ההרשמה נסגרה (שבוע 22).")}</p>`}
      ${Object.keys(H.invited).length ? `<div class="inv-list">${Object.entries(H.invited).map(([c, r]) => `<span class="cchip" data-cty="${c}">${flag(c)}${esc(cname(c))} ${r === 'yes' ? '✅' : '❌'}</span>`).join('')}</div>` : ''}
    </section>
  </div>
  ${typeof hostCancelHTML === 'function' ? hostCancelHTML() : ''}
  ${H.log.length || doneCr.length ? `<section class="card"><h3>${_t("📋 יומן ההפקה")}</h3><div class="plog">${H.log.slice(0, 14).map(l => `<div><span>${l.icon}</span><b>${esc(l.n)}</b><small>${esc(l.text)}</small><em>${_t("שבוע")} ${l.week}</em></div>`).join('')}</div></section>` : ''}`;
}
function hostDecModal(id) {
  const d = HDMAP[id], H = ensureHost();
  modal(`<h2>${d.icon} ${esc(d.n)}</h2><p class="muted">${esc(d.d)}${_t(". תקציב:")} <b>${money(H.budget)}</b></p>
    <div class="opt-grid">${decOpts(d).map(o => `<button class="opt" data-act="hostDecPick" data-v="${d.id}" data-o="${o.id}" ${(o.cost || 0) > H.budget ? 'disabled' : ''}>
      ${d.id === 'color' ? `<i class="swatch big" style="background:${o.id}"></i>` : ''}<b>${esc(o.n)}</b>${o.d ? `<small>${esc(o.d)}</small>` : ''}<small>${fxText(o.fx || {}, o.cost || 0) || _t("בלי עלות")}</small></button>`).join('')}</div>
    <div class="modal-actions"><button class="btn ghost" data-act="close">${_t("ביטול")}</button></div>`);
}

function botHostCard() {
  const E = S.edition, known = E.week <= 17;
  const rows = HOST_DECISIONS.filter(d => d.id !== 'color' && E.week <= d.deadline).map(d => { const c = hostChoice(d.id); return c ? `<div class="hact"><span>${d.icon}</span><div><b>${esc(d.n)}</b><small>${esc(c.n)}</small></div></div>` : ''; }).join('');
  return `<section class="card"><h3>${_t("🎬 ההפקה של")} ${esc(cname(E.host))}</h3>${rows ? `<div class="hact-list">${rows}</div>` : `<p class="muted">${_t("פרטי ההפקה ייחשפו בהמשך העונה.")}</p>`}</section>`;
}

// מופעי פתיחה וביניים בתוכנית
function hostShowCard(k, ph) {
  const E = S.edition; if (!E.hostCity) return '';
  const op = hostChoice('opening'), it = hostChoice('interval'), st = hostChoice('stage');
  if (k === 'final' && ph === 'final_draw' && op) return `<section class="card host-show"><span class="hs-ic">🚩</span><div><div class="eyebrow">${_t("מופע הפתיחה")}</div><h3>${esc(op.n)}</h3><p class="muted">${esc(E.presenters ? E.presenters.join(_t(" ו-")) : '')} ${_t("עולים לבמה")}${st ? ` – ${esc(st.n)}` : ''}${_t(". האולם רועד!")}</p></div></section>`;
  if (ph.endsWith('_vote') && it) return `<section class="card host-show"><span class="hs-ic">🎭</span><div><div class="eyebrow">${_t("בזמן ההצבעה – מופע הביניים")}</div><h3>${esc(k === 'final' ? it.n : pick([_t("מחרוזת להיטי אירוויזיון"), _t("מופע מחול מקומי"), _t("סרטון מאחורי הקלעים"), _t("המנחים שרים")]))}</h3><p class="muted">${_t("באולם")} ${esc(E.venue || '')}</p></div></section>`;
  return '';
}
function applyHostTheme(p) {
  const E = S && S.edition, c = E && E.hostCity && hostChoice('color');
  if (p === 'contest' && c) document.body.style.setProperty('--pink', c.id); else document.body.style.removeProperty('--pink');
}
// יתרון ביתי למארחת (לפי האוהדים)
function hostHomeBoost(e) {
  const E = S.edition; if (!E || e.c !== E.host || !E.hostOps || E.hostOps.host !== E.host) return 0;
  return (E.hostOps.fans - 50) / 25;
}

function onHostAction(a, b) {
  const E = S.edition;
  switch (a) {
    case 'hostDec': hostDecModal(b.dataset.v); return true;
    case 'hostDecPick': { const err = hostDecide(b.dataset.v, b.dataset.o); closeModal(); if (err) toast(err, 'err'); else { sfx.play('coin'); toast(`${HDMAP[b.dataset.v].icon} ${_t("ההחלטה פורסמה!")}`); } rerender(); return true; }
    case 'hostAct': { const err = hostAction(b.dataset.v); if (err) toast(err, 'err'); else { sfx.play('good'); toast(_t("בוצע! ✨")); } rerender(); return true; }
    case 'hostCrisis': { const r = hostCrisis(+b.dataset.v, +b.dataset.o); if (r === 'bad') { sfx.play('bad'); toast(_t("😬 ההימור לא הצליח – היוקרה נפגעה"), 'err'); } else if (r) toast(r, 'err'); else { sfx.play('good'); toast(_t("המשבר טופל ✅")); } rerender(); return true; }
    case 'hostInvite': { const c = $('#inviteC') && $('#inviteC').value; if (!c) return true; const r = hostInvite(c); if (typeof r === 'string') toast(r, 'err'); else { sfx.play(r ? 'fanfare' : 'bad'); toast(r ? `🎉 ${esc(cname(c))} ${_t("הסכימה להשתתף!")}` : `${esc(cname(c))} ${_t("דחתה את ההזמנה")}`, r ? 'big' : ''); } rerender(); return true; }
  }
  return false;
}

// קיצורי מקלדת
document.addEventListener('keydown', ev => {
  if (!S || ev.ctrlKey || ev.metaKey || ev.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if (!$('#modal').classList.contains('hidden')) { if (ev.key === 'Escape' && !$('#modal .locked')) closeModal(); return; }
  const btn = sel => { const b = $(sel); if (b && !b.disabled) { ev.preventDefault(); b.click(); return true; } return false; };
  if (route().p === 'contest') {
    if (ev.key === ' ' || ev.key === 'Enter') btn('[data-act=nextPerf], [data-act=drawOne], [data-act=revStep], [data-act=revealQ], [data-act=startPerf], [data-act=toVote], [data-act=semiNext]');
    return;
  }
  if (ev.key === 'n' || ev.key === 'N' || ev.key === _t("מ")) { if (S.edition.week > 0) { ev.preventDefault(); doAdvance(false); } }
  const num = +ev.key; const RT = typeof navRoutes === 'function' ? navRoutes() : ROUTES; if (num >= 1 && num <= RT.length) go(RT[num - 1][0]);
});
