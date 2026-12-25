// ===== EBU: מלחמות בין מדינות, מצב "אתה ה-EBU", בחירת מארחת אחרי ביטול =====
const isEbu = () => !!(S && S.player === 'eu');
CMAP.eu = { c: 'eu', n: _t("ה-EBU"), r: 'W', cap: _t("ז'נבה"), cities: [_t("ז'נבה")], ebu: true, custom: true, fl: { p: 'h2', c: ['#003399', '#003399', '#003399'], e: '⭐' } };

// ---------- עזרים ----------
// כסף ללא הגבלה ל-EBU (כרגע). כדי להחזיר תקציב רגיל – לשנות ל-false
const EBU_UNLIMITED = true;
const EBU_INF = 1e12;
function ebuState() { S.ebuSt = S.ebuSt || { trust: 60, view: 60, budget: 20e6, years: [] }; if (EBU_UNLIMITED) S.ebuSt.budget = EBU_INF; return S.ebuSt; }
function ebuMoney(v) { return EBU_UNLIMITED ? _t("♾️ ללא הגבלה") : money(v); }
function ebuEd() { const E = S.edition; E.ebu = E.ebu || { cases: [], log: [], dec: {}, used: {}, nextCase: 46 }; return E.ebu; }
function ebuFx(fx) {
  if (!isEbu() || !fx) return;
  const st = ebuState();
  if (fx.trust) st.trust = clamp(st.trust + fx.trust, 0, 100);
  if (fx.view) st.view = clamp(st.view + fx.view, 0, 100);
  if (fx.budget) st.budget = Math.round(st.budget + fx.budget);
}
function ebuFxText(fx) {
  return [['trust', _t("🤝 אמון")], ['view', _t("📺 צפייה")]].filter(([k]) => fx[k]).map(([k, n]) => `<span class="${fx[k] > 0 ? 'pos' : 'neg'}">${n} ${fx[k] > 0 ? '+' : ''}${fx[k]}</span>`)
    .concat(fx.budget && !EBU_UNLIMITED ? [`<span class="${fx.budget > 0 ? 'pos' : 'neg'}">${fx.budget > 0 ? '+' : '-'}${money(Math.abs(fx.budget))}</span>`] : []).join(' ');
}
function ebuLog(icon, n, text) { const L = ebuEd().log; L.unshift({ icon, n, text, week: S.edition.week }); }
function canExclude() { const E = S.edition; return E.week > 22 && !E.semis; }
function excludeCountry(c, why) {
  const E = S.edition, pl = E.plan[c]; if (!pl || c === ALWAYS_IN || E.autoQ.includes(c) || !canExclude()) return false;
  pl.decision = 'no'; pl.kind = 'withdraw'; pl.announced = true; pl.excluded = why; delete E.entries[c];
  if (E.rival === c) E.rival = null;
  return true;
}
function joinCountry(c) {
  const E = S.edition, kind = S.lastYear.includes(c) ? 'continue' : S.ever.includes(c) ? 'return' : 'debut';
  E.plan[c] = makeBotPlan(c, true, kind, E.week - 1);
  E.plan[c].ebuOk = true;
}
function entryPool(noAuto) { const E = S.edition; return participants(true).filter(c => c !== S.player && E.entries[c] && E.entries[c].song && (!noAuto || !E.autoQ.includes(c))); }
function outPool() { const E = S.edition; return COUNTRIES.map(x => x.c).filter(c => c !== S.player && E.plan[c] && E.plan[c].decision !== 'yes' && !E.plan[c].excluded); }
function tweakEntry(c, v) { const e = S.edition.entries[c]; if (e) { e.songQ = clamp(e.songQ + v * 4, 1, 100); e.star = clamp(e.star + v * 3, 1, 100); } }

// ---------- מלחמה בין שתי מדינות ----------
const WAR_OUT = {
  both: { n: _t("שתיהן נשארות – עם אזהרה חמורה"), ic: '⚠️', fx: { trust: 1, view: 3 } },
  novote: { n: _t("שתיהן נשארות, אבל לא יוכלו להצביע זו לזו"), ic: '🚫', fx: { trust: 4 } },
  exA: { n: _t("השעיה של {a}"), ic: '⛔', fx: { trust: 2, view: -3 } },
  exB: { n: _t("השעיה של {b}"), ic: '⛔', fx: { trust: 2, view: -3 } },
  exBoth: { n: _t("השעיה של שתי המדינות"), ic: '⛔', fx: { trust: 3, view: -7 } },
  peace: { n: _t("ניסיון להסכם שלום על הבמה"), ic: '🕊️', fx: {} },
};
const WAR_STANCE = [
  ['peace', _t("🕊️ לקרוא לשקט"), _t("מתחייבים להופעה בלי פוליטיקה ומבקשים מה-EBU להשאיר את שתי המדינות.")],
  ['exclude', _t("📢 לדרוש להשעות את היריבה"), _t("פונים רשמית ל-EBU. אם זה עובד – היריבה בחוץ. אם לא – ה-EBU יכעס.")],
  ['threat', _t("🚪 לאיים בפרישה"), _t("אם היריבה משתתפת – גם אנחנו לא. הימור גדול.")],
];
function warName(k, w) { return WAR_OUT[k].n.replace('{a}', cname(w.a)).replace('{b}', cname(w.b)); }
function warStart(w) {
  const E = S.edition, me = S.player;
  const pool = participants(true).filter(c => !E.autoQ.includes(c));
  if (pool.length < 4) return;
  let a, b;
  if (pool.includes(me) && chance(.4)) a = me;
  else a = pick(pool.filter(c => c !== me));
  const near = pool.filter(c => c !== a && CMAP[c].r === CMAP[a].r);
  b = near.length ? pick(near) : pick(pool.filter(c => c !== a));
  E.war = { a, b, start: w, meet: w - 2, status: 'war', stance: null, out: null };
  const mine = a === me || b === me;
  addNews('ebu', a, `${_t("⚔️ מלחמה בין")} ${cname(a)} ${IS_EN ? 'and ' : 'ל'}${cname(b)}!`, `${_t("שתי המדינות בסכסוך – ושתיהן אמורות לעלות על אותה במה. ה-EBU מכנס פגישת חירום.")}`,
    [`${_t("המתיחות בין")} ${cname(a)} ${IS_EN ? 'and ' : 'ל'}${cname(b)} ${_t("הפכה הלילה לסכסוך פתוח.")}`, `${_t("שתי המשלחות כבר הודיעו שהן \"לא יעמדו על אותה במה\" עם הצד השני.")}`,
      H(_t("מה ה-EBU יעשה?")), `${_t("ה-EBU הודיע שיזמן את ראשי שתי המשלחות לפגישה בז'נבה בעוד שבועיים, ושם יוחלט מה קורה.")}`,
      LIST([_t("אפשר שהשתיים יישארו – עם אזהרה"), _t("אפשר שלא יוכלו להצביע זו לזו"), _t("אפשר שאחת מהן – או שתיהן – יושעו מהתחרות")]),
      social('neg', 5)], { big: true, breaking: true, mine, tags: [_t("מלחמה"), 'EBU'] });
}
function warAutoDecide() {
  const E = S.edition, w = E.war, me = S.player;
  const p = { both: .3, novote: .3, exA: .09, exB: .09, exBoth: .05, peace: .17 };
  if (w.stance) {
    const self = w.a === me ? 'exA' : 'exB', other = w.a === me ? 'exB' : 'exA';
    if (w.stance === 'peace') { p.peace += .2; p.both += .1; p[self] = .02; }
    if (w.stance === 'exclude') { p[other] += .22; p[self] += .06; }
    if (w.stance === 'threat') { p[other] += .3; p[self] += .18; p.exBoth += .05; }
  }
  let r = Math.random() * Object.values(p).reduce((s, x) => s + x, 0);
  for (const [k, v] of Object.entries(p)) { r -= v; if (r <= 0) return k; }
  return 'both';
}
function warResolve(k) {
  const E = S.edition, w = E.war, me = S.player;
  let out = k, extra = '';
  if (k === 'peace') {
    const ok = chance(isEbu() ? .45 : .6);
    if (ok) { w.status = 'peace'; extra = `${_t("בסוף הפגישה")} ${cname(w.a)} ${_t("ו")}${cname(w.b)} ${_t("חתמו על הסכם הפסקת אש – ויופיעו יחד בפתיחת הגמר כמחווה של שלום!")}`; ebuFx({ trust: 6, view: 10 }); }
    else { out = 'novote'; extra = _t("ניסיון השלום נכשל. ה-EBU החליט במקום זה ששתי המדינות לא יוכלו להצביע זו לזו."); ebuFx({ view: -4 }); }
  }
  if (out === 'exA' || out === 'exBoth') excludeCountry(w.a, _t("הושעתה בגלל המלחמה"));
  if (out === 'exB' || out === 'exBoth') excludeCountry(w.b, _t("הושעתה בגלל המלחמה"));
  if (w.status !== 'peace') w.status = 'decided';
  w.out = out;
  ebuFx(WAR_OUT[out].fx);
  if (isEbu()) ebuLog('⚔️', `${_t("מלחמה:")} ${cname(w.a)} ${_t("מול")} ${cname(w.b)}`, warName(out, w));
  const mine = w.a === me || w.b === me;
  const mineOut = (out === 'exBoth') || (out === 'exA' && w.a === me) || (out === 'exB' && w.b === me);
  addNews('ebu', w.a, `${w.status === 'peace' ? '🕊️' : WAR_OUT[out].ic} ${_t("ה-EBU החליט:")} ${w.status === 'peace' ? _t("הסכם שלום על הבמה!") : warName(out, w)}`,
    `${_t("אחרי פגישת חירום בז'נבה עם ראשי המשלחות של")} ${cname(w.a)} ${_t("ו")}${cname(w.b)}.`,
    [`${_t("הפגישה נמשכה")} ${ri(4, 11)} ${_t("שעות. נציגי שתי המדינות ישבו בחדרים נפרדים, וה-EBU עבר ביניהם.")}`, extra || `${_t("ההחלטה:")} ${warName(out, w)}.`,
      Q(isEbu() ? _t("הודעת ה-EBU") : _t("מנהל התחרות ב-EBU"), pick([_t("התחרות היא מעל לכל סכסוך. זו המטרה שלנו."), _t("לא היה קל, אבל ההחלטה נועדה לשמור על התחרות."), _t("הבמה שלנו היא במה של מוזיקה – לא של מלחמות.")])),
      mineOut ? H(`${cname(me)} ${_t("בחוץ")}`) : '', mineOut ? `${_t("המשלחת של")} ${cname(me)} ${_t("לא תופיע השנה. השיר, החזרות והקידום – הכל נעצר.")}` : '',
      social(w.status === 'peace' ? 'hype' : 'mix', 4)].filter(Boolean), { big: true, breaking: true, mine, tags: [_t("מלחמה"), 'EBU'] });
  save();
}
function warBias(v, e) {
  const w = S.edition && S.edition.war; if (!w || w.status === 'peace') return 0;
  if ((v === w.a && e === w.b) || (v === w.b && e === w.a)) return w.out === 'novote' ? -300 : -18;
  return 0;
}
function warWeek(w) {
  const E = S.edition, war = E.war;
  if (E.warWeek === w && !war) warStart(w);
  if (E.war && E.war.status === 'war' && w === E.war.meet) {
    if (isEbu()) { E.war.status = 'meeting'; return; }
    warResolve(warAutoDecide());
  }
}
function warTasks(t) {
  const E = S.edition, w = E.war, me = S.player; if (!w) return;
  if (w.status === 'war' && (w.a === me || w.b === me) && !w.stance) t.push({ id: 'warStance', title: `${_t("⚔️ המלחמה עם")} ${cname(w.a === me ? w.b : w.a)}${_t(": מה העמדה שלך לפגישה ב-EBU?")}`, deadline: w.meet, page: 'dash' });
  if (w.status === 'meeting' && isEbu()) t.push({ id: 'warMeet', title: `${_t("⚔️ פגישת חירום: להחליט על")} ${cname(w.a)} ${_t("ו")}${cname(w.b)}`, deadline: w.meet, from: w.meet, page: 'ebu' });
}
function warCardHTML() {
  const E = S.edition, w = E.war, me = S.player; if (!w) return '';
  const head = `<div class="war-vs">${flag(w.a, 'lg')}<b>${esc(cname(w.a))}</b><span>⚔️</span><b>${esc(cname(w.b))}</b>${flag(w.b, 'lg')}</div>`;
  if (w.status === 'war' && (w.a === me || w.b === me)) {
    return `<section class="card crisis now war-card">${head}<p>${_t("פגישת ה-EBU בשבוע")} ${w.meet}. ${w.stance ? `${_t("העמדה שלך:")} <b>${esc(WAR_STANCE.find(s => s[0] === w.stance)[1])}</b>` : _t("איך אתה מגיע לפגישה?")}</p>
      ${w.stance ? '' : `<div class="opt-grid">${WAR_STANCE.map(([k, n, d]) => `<button class="opt" data-act="warStance" data-v="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>`}</section>`;
  }
  if (w.status === 'meeting' && isEbu()) {
    const opts = Object.keys(WAR_OUT).filter(k => !k.startsWith('ex') || canExclude());
    return `<section class="card crisis now war-card"><div class="eyebrow">${_t("⭐ פגישת חירום בז'נבה – אתה מחליט")}</div>${head}
      <p>${_t("ראשי שתי המשלחות יושבים מולך.")} ${esc(cname(w.a))}: "${pick([_t("הם התחילו!"), _t("אנחנו לא נעלה איתם על במה."), _t("אנחנו רוצים רק לשיר.")])}" · ${esc(cname(w.b))}: "${pick([_t("זה שקר!"), _t("תשעו אותם, לא אותנו."), _t("אנחנו מוכנים לדבר.")])}"</p>
      <div class="opt-grid">${opts.map(k => `<button class="opt" data-act="warDecide" data-v="${k}"><span>${WAR_OUT[k].ic}</span><b>${esc(warName(k, w))}</b><small>${k === 'peace' ? _t("הימור: אם יצליח – רגע היסטורי") : ebuFxText(WAR_OUT[k].fx)}</small></button>`).join('')}</div></section>`;
  }
  if (w.status === 'war') return `<section class="card war-card">${head}<p class="muted">${_t("ה-EBU ייפגש עם שתי המדינות בשבוע")} ${w.meet}.</p></section>`;
  return `<section class="card war-card">${head}<p><b>${w.status === 'peace' ? _t("🕊️ הסכם שלום – שתיהן יופיעו") : esc(warName(w.out, w))}</b></p></section>`;
}

// ---------- מצב EBU: תיקים, החלטות ופעולות ----------
const EBU_DEC = [
  { id: 'stage', n: _t("חוקי הבמה"), ic: '🎭', vote: true, deadline: 28, opts: [['six', _t("עד 6 אנשים על הבמה (רגיל)"), { trust: 2 }], ['ten', _t("עד 10 אנשים – מופעים גדולים"), { view: 6, budget: -1e6 }], ['live', _t("חובה לשיר הכל בלייב, בלי קולות מוקלטים"), { trust: 5, view: -2 }]] },
  { id: 'fee', n: _t("דמי השתתפות"), ic: '💶', deadline: 20, opts: [['same', _t("בלי שינוי"), {}], ['up', _t("להעלות – יותר כסף לתחרות"), { budget: 4e6, trust: -4 }], ['down', _t("להוריד – לעזור למדינות קטנות"), { budget: -3e6, trust: 5 }]] },
];
const EBU_ACT = [
  { id: 'recruit', ic: '🤝', n: _t("לגייס מדינה שלא משתתפת"), d: _t("שליחים לשדרן – סיכוי של 55% שהיא מצטרפת"), cost: 1e6, need: () => S.edition.week > 24 && outPool().length },
  { id: 'audit', ic: '🔍', n: _t("ביקורת על מערכת ההצבעה"), d: _t("חברת ביקורת חיצונית בודקת הכל"), cost: 1e6, fx: { trust: 6 } },
  { id: 'promo', ic: '📣', n: _t("קמפיין פרסום עולמי"), d: _t("פרסומות בכל אירופה ומחוצה לה"), cost: 2.5e6, fx: { view: 8 } },
  { id: 'gala', ic: '🥂', n: _t("ערב גאלה לשדרנים"), d: _t("יחסים טובים עם כל המשלחות"), cost: 1e6, fx: { trust: 3, view: 2 } },
  { id: 'inspect', ic: '🏟️', n: _t("ביקור במדינה המארחת"), d: _t("בדיקה שההכנות מתקדמות"), cost: 5e5, fx: { trust: 3 }, need: () => !!S.edition.hostCity },
  { id: 'youth', ic: '🧒', n: _t("תוכנית לאמנים צעירים"), d: _t("סדנאות בכל המדינות"), cost: 1.5e6, fx: { view: 3, trust: 4 } },
];
const EBU_CASES = [
  { id: 'politic', ic: '📜', n: _t("שיר עם מסר פוליטי"), who: () => pick(entryPool(true)), d: c => `${_t("בשיר של")} ${cname(c)} ${_t("יש שורה שנשמעת כמו מסר פוליטי. הכללים אוסרים את זה.")}`,
    o: [[_t("לאשר את השיר"), { trust: -6, view: 4 }], [_t("לדרוש לשנות את המילים"), { trust: 4 }, c => tweakEntry(c, -1)], [_t("לפסול את המדינה"), { trust: 3, view: -5 }, c => excludeCountry(c, _t("נפסלה בגלל מסר פוליטי")), canExclude]] },
  { id: 'leak', ic: '🕵️', n: _t("השיר פורסם לפני הזמן"), who: () => pick(entryPool(true)), d: c => `${_t("השיר של")} ${cname(c)} ${_t("הופיע ברשת לפני התאריך שמותר לפי הכללים.")}`,
    o: [[_t("לסלוח"), { trust: -4 }], [_t("קנס כספי"), { trust: 2, budget: 3e5 }], [_t("לפסול את השיר"), { trust: 4, view: -4 }, c => excludeCountry(c, _t("נפסלה – השיר פורסם מוקדם")), canExclude]] },
  { id: 'late', ic: '⏰', n: _t("מדינה רוצה להצטרף באיחור"), who: () => pick(outPool()), when: () => S.edition.week > 26, d: c => `${cname(c)} ${_t("מבקשת להשתתף – אחרי שהמועד האחרון עבר.")}`,
    o: [[_t("לאשר"), { view: 4, trust: -2 }, c => joinCountry(c)], [_t("לסרב – כללים הם כללים"), { trust: 3 }]] },
  { id: 'debt', ic: '💸', n: _t("שדרן לא שילם"), who: () => pick(participants(true).filter(c => c !== S.player && !S.edition.autoQ.includes(c))), d: c => `${broadcaster(c)} ${_t("מ")}${cname(c)} ${_t("לא שילם את דמי ההשתתפות.")}`,
    o: [[_t("למחול על החוב"), { budget: -1.5e6, trust: 1 }], [_t("הסדר תשלומים"), { budget: -4e5 }], [_t("להוציא מהתחרות"), { trust: -2, view: -3, budget: 0 }, c => excludeCountry(c, _t("הוצאה בגלל חוב")), canExclude]] },
  { id: 'boycott', ic: '📢', n: _t("קריאות להחרים מדינה"), who: () => pick(participants(true).filter(c => c !== S.player)), d: c => `${_t("אלפי אוהדים ואמנים חתמו על עצומה שקוראת להוציא את")} ${cname(c)} ${_t("מהתחרות.")}`,
    o: [[_t("להתעלם"), { trust: -3, view: 1 }], [_t("הודעה: \"התחרות לא פוליטית\""), { trust: 3, view: -1 }], [_t("להוציא את המדינה"), { trust: -4, view: -2 }, c => excludeCountry(c, _t("הוצאה אחרי קריאות להחרמה")), canExclude]] },
  { id: 'sponsor', ic: '🥤', n: _t("הצעת חסות ענקית"), who: () => null, d: () => _t("חברת משקאות מציעה חסות ענקית – אבל רוצה את הלוגו שלה על הבמה."),
    o: [[_t("לקבל הכל"), { budget: 5e6, trust: -4 }], [_t("לקבל בלי לוגו על הבמה"), { budget: 2.5e6 }], [_t("לסרב"), { trust: 2 }]] },
  { id: 'stream', ic: '📱', n: _t("זכויות שידור לסטרימינג"), who: () => null, d: () => _t("ענקית סטרימינג רוצה זכויות בלעדיות לשידור התחרות ברשת."),
    o: [[_t("למכור בבלעדיות"), { budget: 6e6, view: -4 }], [_t("למכור בלי בלעדיות"), { budget: 2e6, view: 4 }], [_t("לשדר בחינם ביוטיוב"), { view: 8 }]] },
  { id: 'dancers', ic: '💃', n: _t("יותר מדי אנשים על הבמה"), who: () => pick(entryPool()), d: c => `${cname(c)} ${_t("רוצה להביא 12 רקדנים לבמה – הרבה יותר ממה שמותר.")}`,
    o: [[_t("לאשר כחריג"), { view: 4, trust: -3 }, c => tweakEntry(c, 1)], [_t("לסרב"), { trust: 3 }, c => tweakEntry(c, -.5)]] },
  { id: 'app', ic: '📲', n: _t("אפליקציית ההצבעה קרסה בבדיקה"), who: () => null, when: () => S.edition.week <= 14, d: () => _t("בבדיקת עומסים, אפליקציית ההצבעה נפלה אחרי 4 דקות."),
    o: [[_t("לבנות מערכת חדשה"), { budget: -2e6, trust: 4 }], [_t("תיקון זול ומהיר"), { budget: -4e5 }, () => { if (chance(.4)) { ebuFx({ trust: -8 }); toast(_t("😬 התיקון הזול נכשל שוב בבדיקה – האמון ירד"), 'err'); } }]] },
  { id: 'jury', ic: '⚖️', n: _t("שופט הדליף הצבעה"), who: () => pick(participants(true).filter(c => c !== S.player)), when: () => S.edition.week <= 6, d: c => `${_t("שופט מ")}${cname(c)} ${_t("פרסם ברשת למי הוא מתכוון לתת 12 נקודות.")}`,
    o: [[_t("להחליף את כל צוות השופטים"), { trust: 5, budget: -3e5 }], [_t("להחליף רק אותו"), { trust: 2 }], [_t("להתעלם"), { trust: -7 }]] },
  { id: 'member', ic: '🌍', n: _t("מדינה חדשה מבקשת להצטרף ל-EBU"), who: () => pick(COUNTRIES.map(x => x.c).filter(c => !S.ever.includes(c) && c !== S.player && c !== NEVER_IN && S.edition.plan[c] && S.edition.plan[c].decision !== 'yes')),
    d: c => `${cname(c)} ${_t("מעולם לא השתתפה – ועכשיו היא מבקשת להיות חברה ב-EBU.")}`,
    o: [[_t("לקבל – ולתת לה להשתתף כבר השנה"), { view: 5, trust: -1 }, c => { S.ever.push(c); joinCountry(c); }, () => S.edition.week > 26], [_t("לקבל – החל מהשנה הבאה"), { view: 2 }, c => S.ever.push(c)], [_t("לסרב"), { trust: 1, view: -2 }]] },
  { id: 'hostLate', ic: '🏗️', n: _t("המארחת מפגרת בהכנות"), who: () => S.edition.host, when: () => !!S.edition.hostCity, d: c => `${_t("באולם ב")}${S.edition.hostCity} (${cname(c)}${_t(") העבודות מתעכבות בשבועות.")}`,
    o: [[_t("לשלוח צוות מומחים"), { budget: -8e5, trust: 2 }], [_t("לאיים להעביר את התחרות"), { trust: 1, view: -2 }], [_t("לסמוך עליהם"), {}, () => { if (chance(.35)) { ebuFx({ view: -6, trust: -3 }); toast(_t("😬 ההכנות לא הספיקו – יש תקלות באולם"), 'err'); } }]] },
  { id: 'hostCancel', ic: '🚫', n: _t("המארחת מבקשת לבטל!"), once: true, who: () => S.edition.host, when: () => S.edition.week > 14 && !S.edition.cancelled && !hostFixed(), d: c => `${cname(c)} ${_t("מודיעה שהיא לא יכולה לארח השנה ומבקשת לבטל את התחרות.")}`,
    o: [[_t("לסרב – הם חייבים לארח"), { trust: 3, view: -2 }], [_t("להעביר את התחרות למדינה אחרת"), { trust: 2, budget: -2e6 }, () => botTransferHost(ebuPickNewHost(), _t("ה-EBU העביר את האירוח"))],
      [_t("לבטל את המהדורה"), { trust: -6, view: -12 }, c => { const E = S.edition; E.cancelInfo = { r: `${_t("ה-EBU ביטל את התחרות")}`, d: `${cname(c)} ${_t("לא יכלה לארח, וה-EBU החליט לבטל את המהדורה.")}` }; doCancel(); }]] },
];
function ebuPickNewHost() {
  const E = S.edition, last = S.history[S.history.length - 1];
  const cands = (last ? last.top.map(t => t.c) : []).filter(c => c !== E.host && c !== S.player && E.plan[c] && E.plan[c].decision === 'yes');
  return cands[0] || pick(participants(true).filter(c => c !== E.host && c !== S.player));
}
function ebuSpawnCase(w) {
  const B = ebuEd(), seen = new Set(B.cases.map(x => x.id));
  const cnt = id => B.cases.filter(x => x.id === id).length;
  const pool = EBU_CASES.filter(k => (!k.when || k.when()) && cnt(k.id) < (k.id === 'politic' ? 2 : 1));
  for (const k of shuffle(pool)) {
    const c = k.who();
    if (c === undefined) continue;
    B.cases.push({ id: k.id, c, week: w, deadline: Math.max(1, w - 2), done: false });
    addNews('ebu', c || S.edition.host, `⭐ ${k.ic} ${_t("על השולחן של ה-EBU:")} ${k.n}`, k.d(c), [k.d(c), _t("ה-EBU צריך להחליט בתוך שבועיים."), social('mix', 3)], { mine: true, tags: ['EBU'] });
    return;
  }
}
function ebuWeek(w) {
  if (!isEbu()) return;
  const B = ebuEd(), E = S.edition;
  const open = B.cases.filter(x => !x.done).length;
  if (w >= 2 && open < 2 && (w <= B.nextCase)) { ebuSpawnCase(w); B.nextCase = w - ri(2, 4); }
  // תיק שלא טופל בזמן – ה-EBU מאבד אמון
  B.cases.filter(x => !x.done && w < x.deadline).forEach(x => { x.done = true; x.choice = -1; ebuFx({ trust: -5 }); ebuLog('⌛', EBU_CASES.find(k => k.id === x.id).n, _t("לא טופל בזמן")); });
  if (w === 0 && !B.scored) {
    B.scored = true;
    const st = ebuState(), score = Math.round((st.trust + st.view) / 2 + clamp(st.budget / 1e6, -20, 20) / 2);
    st.years.push({ year: E.year, score, trust: st.trust, view: st.view, budget: st.budget });
    addNews('ebu', E.host, `${_t("⭐ התעודה של ה-EBU לשנת")} ${E.year}: ${score}/100`, score >= 70 ? _t("שנה מצוינת לתחרות!") : score >= 50 ? _t("שנה סבירה – עם כמה מעידות.") : _t("שנה קשה. הרבה ביקורת על ה-EBU."),
      [FACTS(_t("הציון של ה-EBU"), [[_t("🤝 אמון"), st.trust], [_t("📺 צפייה"), st.view], [_t("💶 קופה"), ebuMoney(st.budget)]]), social(score >= 60 ? 'hype' : 'neg', 3)], { mine: true, big: true, tags: ['EBU'] });
  }
}
function ebuTasks(t) {
  if (!isEbu()) return;
  const E = S.edition, B = ebuEd();
  if (E.week <= 0) return;
  B.cases.filter(x => !x.done && E.week <= x.deadline + 2).forEach(x => { const k = EBU_CASES.find(z => z.id === x.id); t.push({ id: 'case_' + x.id + x.week, title: `${k.ic} ${_t("תיק:")} ${k.n}${x.c ? ' – ' + cname(x.c) : ''}`, deadline: x.deadline, page: 'ebu' }); });
  EBU_DEC.forEach(d => { if (!B.dec[d.id] && E.week <= d.deadline + 6) t.push({ id: 'ebudec_' + d.id, title: `${d.ic} ${_t("החלטה:")} ${d.n}`, deadline: d.deadline, page: 'ebu' }); });
}
function ebuCase(idx, i) {
  const B = ebuEd(), x = B.cases[idx], k = EBU_CASES.find(z => z.id === x.id), [n, fx, run] = k.o[i];
  x.done = true; x.choice = i;
  ebuFx(fx); if (run) run(x.c);
  ebuLog(k.ic, k.n + (x.c ? ` (${cname(x.c)})` : ''), n);
  if (!S.edition.cancelled) addNews('ebu', x.c || S.edition.host, `${_t("ה-EBU מחליט:")} ${n}`, `${k.n}${x.c ? ` – ${cname(x.c)}` : ''}.`, [k.d(x.c), `${_t("ההחלטה:")} ${n}.`, social('mix', 3)], { mine: true, tags: ['EBU'] });
  save(); return n;
}
function ebuDecide(id, oi) {
  const B = ebuEd(), d = EBU_DEC.find(z => z.id === id), o = d.opts.find(z => z[0] === oi);
  if (d.vote && oi !== d.opts[0][0]) { // חוק במה חדש צריך רוב של המדינות
    const res = bodyVote(o[2]);
    if (!res.pass) { B.dec[id] = d.opts[0][0]; bodyVoteFail(d.ic, d.n, o[1], d.opts[0][1], res); save(); return `${_t("❌ נפל")} ${res.yes}–${res.no}`; }
    B.dec[id] = oi; ebuFx(o[2]); ebuLog(d.ic, d.n, `${o[1]} (${res.yes}–${res.no})`);
    addNews('ebu', S.edition.host, `⭐ ${d.n}: ${o[1]}`, `${res.yes} ${_t("בעד,")} ${res.no} ${_t("נגד.")}`, [`${_t("ההחלטה:")} ${o[1]}.`, social('mix', 3)], { mine: true, tags: ['EBU', _t("חוקים")] });
    save(); return `${_t("✅ עבר")} ${res.yes}–${res.no}`;
  }
  B.dec[id] = oi; ebuFx(o[2]); ebuLog(d.ic, d.n, o[1]);
  addNews('ebu', S.edition.host, `⭐ ${d.n}: ${o[1]}`, `${_t("ה-EBU פרסם החלטה חדשה לקראת")} ${edName()}.`, [`${_t("ההחלטה:")} ${o[1]}.`, social('mix', 3)], { mine: true, tags: ['EBU', _t("חוקים")] });
  save();
}
function ebuAct(id, arg) {
  const st = ebuState(), B = ebuEd(), a = EBU_ACT.find(z => z.id === id);
  if (B.used[id] || st.budget < a.cost) return _t("אי אפשר");
  st.budget -= a.cost; B.used[id] = true;
  let res = _t("בוצע");
  if (id === 'recruit') {
    const c = arg || pick(outPool());
    if (chance(.55)) { joinCountry(c); res = `${cname(c)} ${_t("הסכימה להשתתף! 🎉")}`; ebuFx({ view: 4 }); }
    else res = `${cname(c)} ${_t("סירבה הפעם")}`;
  } else ebuFx(a.fx);
  ebuLog(a.ic, a.n, res);
  save(); return res;
}
function renderEbu() {
  if (!isEbu()) return `<div class="page-title"><h1>${_t("⭐ ה-EBU")}</h1></div><p class="muted">${_t("העמוד הזה פעיל רק כשאתה משחק בתור ה-EBU.")}</p>`;
  const E = S.edition, st = ebuState(), B = ebuEd();
  const open = B.cases.map((x, i) => [x, i]).filter(([x]) => !x.done);
  const meter = (n, v) => `<div class="hmeter"><span>${n}</span><div class="bar"><i style="width:${v}%"></i></div><b>${v}</b></div>`;
  return `<div class="page-title"><h1>${_t("⭐ מטה ה-EBU")}</h1><p class="muted">${_t("אתה מנהל את התחרות. כל החלטה משפיעה על האמון של המדינות, על הצפייה ועל הקופה.")}</p></div>
  <section class="card ebu-stats">${meter(_t("🤝 אמון"), st.trust)}${meter(_t("📺 צפייה"), st.view)}${typeof authority === 'function' ? meter(_t("⚡ סמכות"), authority()) : ''}<div class="hmeter"><span>${_t("💶 קופה")}</span><b class="${st.budget < 0 ? 'neg' : ''}">${ebuMoney(st.budget)}</b></div></section>
  ${typeof ebuTopHTML === 'function' ? ebuTopHTML() : ''}
  ${typeof ebuCalendarHTML === 'function' && !E.cancelled ? ebuCalendarHTML() : ''}
  ${typeof incidentCardHTML === 'function' ? incidentCardHTML() : ''}${typeof ebu3HTML === 'function' ? ebu3HTML() : ''}${typeof megaEbuHTML === 'function' ? megaEbuHTML() : ''}${typeof spinSummaryHTML === 'function' && !E.cancelled ? spinSummaryHTML() : ''}${warCardHTML()}${ebuSwapHTML()}${typeof pressHTML === 'function' ? pressHTML() + assemblyHTML() : ''}${ebuAppsHTML()}${ebuCityHTML()}${ebuSongsHTML()}
  ${E.cancelled ? '' : open.map(([x, i]) => { const k = EBU_CASES.find(z => z.id === x.id);
    return `<section class="card crisis now"><div class="crisis-h"><span class="ci">${k.ic}</span><div><div class="eyebrow">${_t("📂 תיק פתוח · להחליט עד שבוע")} ${x.deadline}</div><h3>${esc(k.n)}${x.c ? ` – ${flag(x.c)} ${esc(cname(x.c))}` : ''}</h3><p>${esc(k.d(x.c))}</p></div></div>
    <div class="opt-grid">${k.o.map((o, j) => (o[3] && (!o[3]() || x.c === ALWAYS_IN)) ? '' : `<button class="opt" data-act="ebuCase" data-v="${i}" data-i="${j}"><b>${esc(o[0])}</b><small>${ebuFxText(o[1])}</small></button>`).join('')}</div></section>`; }).join('')}
  ${typeof rulesBookHTML === 'function' && !E.cancelled ? rulesBookHTML() : ''}
  <div class="grid g2">
    <section class="card"><h3>${_t("📜 החלטות השנה")}</h3>${EBU_DEC.map(d => `<div class="ebu-dec"><div><b>${d.ic} ${d.n}</b> <small class="muted">${_t("עד שבוע")} ${d.deadline}</small></div>
      ${B.dec[d.id] ? `<span class="tag">${esc(d.opts.find(o => o[0] === B.dec[d.id])[1])}</span>` : `<div class="opt-grid">${d.opts.map(o => `<button class="opt" data-act="ebuDec" data-v="${d.id}" data-i="${o[0]}"><b>${esc(o[1])}</b><small>${ebuFxText(o[2])}${d.vote && o !== d.opts[0] ? ` · 🗳️ ${_t("סיכוי לעבור:")} ${voteOdds(optPop(o[2]))}%` : ''}</small></button>`).join('')}</div>`}</div>`).join('')}</section>
    <section class="card"><h3>${_t("⚡ פעולות (פעם אחת בשנה)")}</h3><div class="opt-grid">${EBU_ACT.map(a => { const ok = !B.used[a.id] && st.budget >= a.cost && (!a.need || a.need());
      return `<button class="opt" data-act="ebuAct" data-v="${a.id}" ${ok ? '' : 'disabled'}><span>${a.ic}</span><b>${esc(a.n)}</b><small>${esc(a.d)} · ${money(a.cost)}${B.used[a.id] ? _t(" · ✔ בוצע") : ''}</small></button>`; }).join('')}</div>
      ${!B.used.recruit && E.week > 24 && outPool().length ? `<div class="field"><label>${_t("מדינה לגיוס")}</label><select id="ebuRecruit" class="input">${outPool().sort((a, b) => cname(a).localeCompare(cname(b), LOCALE)).map(c => `<option value="${c}">${esc(cname(c))}</option>`).join('')}</select></div>` : ''}</section>
  </div>
  ${typeof powersHTML === 'function' ? powersHTML() : ''}
  ${typeof staffHTML === 'function' ? staffHTML() : ''}
  ${B.log.length ? `<section class="card"><h3>${_t("📋 יומן ההחלטות")}</h3><div class="plog">${B.log.slice(0, 16).map(l => `<div><span>${l.icon}</span><b>${esc(l.n)}</b><small>${esc(l.text)}</small><em>${_t("שבוע")} ${l.week}</em></div>`).join('')}</div></section>` : ''}
  ${st.years.length ? `<section class="card"><h3>${_t("🏅 התעודות שלך")}</h3><div class="inv-list">${st.years.map(y => `<span class="cchip">${y.year}: <b>${y.score}</b>/100</span>`).join('')}</div></section>` : ''}`;
}
function navRoutes() {
  if (!isEbu()) return ROUTES;
  return ROUTES.filter(r => r[0] !== 'delegation' && r[0] !== 'promo' && r[0] !== 'home').slice(0, 1).concat([['ebu', _t("מטה ה-EBU"), '⭐']], ROUTES.filter(r => r[0] !== 'delegation' && r[0] !== 'promo' && r[0] !== 'home' && r[0] !== 'dash'));
}
function ebuDashHTML() {
  if (!isEbu()) return warCardHTML();
  const st = ebuState(), B = ebuEd(), open = B.cases.filter(x => !x.done).length;
  return `<section class="card ebu-dash"><div class="card-head"><h3>${_t("⭐ אתה ה-EBU")}</h3><a class="btn sm" href="#ebu">${_t("למטה ה-EBU ◂")}</a></div>
    <p>${_t("🤝 אמון")} <b>${st.trust}</b> ${_t("· 📺 צפייה")} <b>${st.view}</b>${typeof authority === 'function' ? ` ${_t("· ⚡ סמכות")} <b>${authority()}</b>` : ''} ${_t("· 💶 קופה")} <b>${ebuMoney(st.budget)}</b>${open ? ` · <span class="neg">📂 ${open} ${_t("תיקים פתוחים")}</span>` : ''}</p></section>${warCardHTML()}`;
}

// ---------- העברת אירוח של מדינה (בוט) ----------
function botTransferHost(to, why) {
  if (hostFixed()) return;
  const E = S.edition, from = E.host; if (!to || to === from) return;
  E.transferredFrom = from; E.host = to; E.hostCity = null; E.venue = null; E.slogan = null;
  E.hostCityWeek = Math.max(1, E.week - 2); E.hostBidWeek = null; E.bidCities = null;
  E.autoQ = autoQFor(E.big5, to);
  const pl = E.plan[to];
  if (!pl || pl.decision !== 'yes') { joinCountry(to); E.plan[to].announced = true; }
  addNews('host', to, `${_t("🔄 הפתעה:")} ${cname(from)} ${_t("מוותרת על האירוח –")} ${cname(to)} ${_t("תארח!")}`, why || `${cname(from)} ${_t("הודיעה שלא תוכל לארח, והאירוח עובר ל")}${cname(to)}.`,
    [`${broadcaster(from)} ${_t("הודיע שלא יוכל לארח את")} ${edName()}.`, `${cname(to)} ${_t("קיבלה את האירוח ותודיע בקרוב על העיר המארחת.")}`, Q(director(to), _t("זה כבוד ענק. נעשה תחרות בלתי נשכחת.")), social('mix', 4)], { big: true, breaking: true, tags: [_t("אירוח")] });
  save();
}

// ---------- אחרי ביטול: מי יארח? ----------
function cancelChoiceHTML() {
  const E = S.edition, nh = E.nextHost || E.host;
  return `<div class="cc-choice"><p>🏟️ <b>${esc(cname(nh))}</b> ${E.nextHost ? _t("תארח בשנה הבאה – לפי החלטת ה-EBU") : _t("תארח בשנה הבאה – כמו שהיה אמור להיות השנה")}${_t(". יש סיכוי קטן שהיא תוותר בהמשך ותעביר את האירוח למדינה אחרת.")}</p>
    <button class="btn primary big" data-act="cancelHost">${_t("למהדורה הבאה (")}${E.year + 1}) ▸</button></div>`;
}
function chooseHostAfterCancel() {
  nextAfterCancel();
  const N = S.edition;
  if (N.host !== S.player && chance(.1)) N.hostSwitchWeek = ri(38, 45);
}
function hostSwitchWeek(w) {
  const E = S.edition;
  if (E.hostSwitchWeek !== w || E.host === S.player) return;
  const to = pick(participants(true).filter(c => c !== E.host && c !== S.player && CORE.has(c))) || pick(participants(true).filter(c => c !== E.host && c !== S.player));
  if (!to) return;
  if (isEbu()) { ebuEd().swap = { from: E.host, to, status: 'pending', deadline: Math.max(1, w - 2) }; addNews('host', E.host, `🔄 ${cname(E.host)} ${_t("מבקשת לוותר על האירוח")}`, `${_t("היא רוצה להעביר אותו ל")}${cname(to)}${_t(". ה-EBU צריך להחליט.")}`, [`${_t("אחרי הביטול של השנה שעברה,")} ${cname(E.host)} ${_t("מודה שהיא מתקשה להתארגן.")}`, social('mix', 3)], { mine: true, breaking: true, tags: ['EBU', _t("אירוח")] }); return; }
  botTransferHost(to, `${_t("עוד הפתעה אחרי הביטול:")} ${cname(E.host)} ${_t("לא מצליחה להתארגן – והאירוח עובר ל")}${cname(to)}.`);
}

// ---------- חיבורים ----------
function ebuStart() {
  const E = S.edition;
  E.warWeek = chance(isEbu() ? .55 : .3) ? ri(28, 40) : null;
  if (isEbu()) {
    E.plan[S.player] = { decision: 'no', kind: 'none', announceWeek: null, announced: true, isPlayer: true };
    const st = ebuState(); st.budget += 4e6; if (typeof staffYearly === 'function') staffYearly(); if (typeof applyBans === 'function') applyBans();
    addNews('ebu', E.host, `${_t("⭐ ה-EBU פותח את עונת")} ${E.year}`, `${_t("קופה:")} ${ebuMoney(st.budget)} ${_t("· אמון:")} ${st.trust} ${_t("· צפייה:")} ${st.view}`, [_t("כמנהל התחרות, אתה תצטרך להחליט על חוקים, לפתור משברים ולשמור על השקט בין המדינות."), social('hype', 3)], { mine: true, tags: ['EBU'] });
  }
}
function ebuWeekAll(w) { hostSwitchWeek(w); warWeek(w); ebuWeek(w); ebuWeek2(w); if (typeof ebuPlusWeek === 'function') ebuPlusWeek(w); if (typeof powerWeek === 'function') { powerWeek(w); botEbuWeek(w); } if (typeof incidentWeek === 'function' && !S.edition.cancelled) incidentWeek(w); if (typeof ebu3Week === 'function') { ebu3Week(w); natWeek(w); } if (typeof megaWeek === 'function') megaWeek(w); }
function ebuTasksAll(t) { warTasks(t); ebuTasks(t); ebuTasks2(t); if (typeof ebuPlusTasks === 'function') ebuPlusTasks(t); if (typeof incidentTasks === 'function') incidentTasks(t); if (typeof ebu3Tasks === 'function') { ebu3Tasks(t); natTasks(t); } if (typeof megaTasks === 'function') megaTasks(t); }
function onEbuAction(a, b) {
  if (onEbuAction2(a, b)) return true;
  if (typeof onEbuPlusAction === 'function' && onEbuPlusAction(a, b)) return true;
  if (typeof onPowerAction === 'function' && onPowerAction(a, b)) return true;
  if (typeof onIncidentAction === 'function' && onIncidentAction(a, b)) return true;
  if (typeof onEbu3Action === 'function' && (onEbu3Action(a, b) || onNationAction(a, b) || (typeof onMegaAction === 'function' && onMegaAction(a, b)))) return true;
  switch (a) {
    case 'warStance': S.edition.war.stance = b.dataset.v; save(); toast(_t("✍️ העמדה שלך נשלחה ל-EBU")); rerender(); return true;
    case 'warDecide': warResolve(b.dataset.v); sfx.play('fanfare'); toast(_t("⚖️ ההחלטה פורסמה")); rerender(); return true;
    case 'ebuCase': { const n = ebuCase(+b.dataset.v, +b.dataset.i); toast(`⚖️ ${esc(n)}`); if (S.edition.cancelled) go('dash'); rerender(); return true; }
    case 'ebuDec': const DR = ebuDecide(b.dataset.v, b.dataset.i); toast(DR || _t("📜 ההחלטה פורסמה")); rerender(); return true;
    case 'ebuAct': { const r = ebuAct(b.dataset.v, b.dataset.v === 'recruit' && $('#ebuRecruit') ? $('#ebuRecruit').value : null); toast(r); rerender(); return true; }
    case 'cancelHost': chooseHostAfterCancel(); go('dash'); render(); toast(_t("🎉 מהדורה חדשה מתחילה!"), 'big'); return true;
    case 'setupRole': setupState.role = b.dataset.v; $('#app').innerHTML = renderSetup(); return true;
  }
  return false;
}
function setupRoleHTML() {
  const r = setupState.role || 'country';
  return `<div class="field"><label>${_t("התפקיד שלך")}</label><div class="seg">
    <button class="${r === 'country' ? 'on' : ''}" data-act="setupRole" data-v="country">${_t("🎤 משלחת של מדינה")}</button>
    <button class="${r === 'ebu' ? 'on' : ''}" data-act="setupRole" data-v="ebu">${_t("⭐ אני ה-EBU")}</button></div>
    ${r === 'ebu' ? `<p class="muted">${_t("אתה מנהל את כל התחרות: חוקים, משברים, מלחמות בין מדינות, תקציב וקמפיינים. אין לך משלחת משלך.")}</p>` : ''}</div>`;
}

// ---------- ה-EBU מאשר השתתפות ----------
const APP_NOTES = {
  debt: { n: _t("השדרן חייב כסף ל-EBU מהשנה שעברה"), ok: { trust: -1 }, no: { trust: 2, view: -1 } },
  new: { n: _t("השדרן עוד לא חבר מלא ב-EBU"), ok: { view: 2, trust: -1 }, no: { trust: 1, view: -2 } },
  gov: { n: _t("הממשלה מתערבת בשדרן הציבורי"), ok: { trust: -3, view: 1 }, no: { trust: 4, view: -2 } },
  small: { n: _t("שדרן קטן – מבקש עזרה כספית כדי להשתתף"), ok: { budget: -5e5, trust: 3 }, no: { view: -2, trust: -1 } },
  late: { n: _t("הבקשה הוגשה באיחור של כמה ימים"), ok: { trust: -1 }, no: { trust: 2, view: -1 } },
};
const APP_CLEAN = { ok: { trust: 1 }, no: { trust: -5, view: -2 } };
function ebuApply(c, pl) {
  const E = S.edition;
  if (!isEbu() || pl.decision !== 'yes' || pl.ebuOk || E.autoQ.includes(c) || E.week <= 22) return false;
  const B = ebuEd(); B.apps = B.apps || [];
  B.apps.push({ c, week: E.week, deadline: Math.max(23, E.week - 3), note: c === ALWAYS_IN || chance(.6) ? null : pick(Object.keys(APP_NOTES)), status: 'pending', kind: pl.kind });
  pl.announceWeek = null;
  return true;
}
function ebuAppDecide(c, ok, auto) {
  const E = S.edition, B = ebuEd(), a = (B.apps || []).find(x => x.c === c && x.status === 'pending'); if (!a) return;
  const pl = E.plan[c], N = a.note ? APP_NOTES[a.note] : APP_CLEAN;
  if (c === ALWAYS_IN) ok = true;
  a.status = ok ? 'ok' : 'no';
  ebuFx(ok ? N.ok : N.no); if (auto) ebuFx({ trust: -2 });
  if (ok) { pl.ebuOk = true; pl.announced = true; newsParticipation(c); if (typeof rumorCheck === 'function') rumorCheck(c); }
  else {
    pl.decision = 'no'; pl.kind = 'withdraw'; pl.announced = true; pl.excluded = _t("הבקשה נדחתה ע\"י ה-EBU"); delete E.entries[c];
    addNews('ebu', c, `${_t("❌ ה-EBU דחה את הבקשה של")} ${cname(c)} ${_t("להשתתף")}`, a.note ? APP_NOTES[a.note].n + '.' : _t("בלי הסבר רשמי."),
      [`${broadcaster(c)} ${_t("ביקש להשתתף ב")}${edName()} ${_t("– וה-EBU אמר לא.")}`, a.note ? `${_t("הסיבה:")} ${APP_NOTES[a.note].n}.` : _t("האוהדים ב") + cname(c) + _t(" לא מבינים למה."), social('neg', 3, { c })], { mine: true, tags: ['EBU', _t("השתתפות")] });
  }
  ebuLog(ok ? '✅' : '❌', `${_t("בקשת השתתפות:")} ${cname(c)}`, (ok ? _t("אושרה") : _t("נדחתה")) + (auto ? _t(" (אוטומטית – לא הספקת)") : ''));
  save();
}
function ebuAppsHTML() {
  const B = ebuEd(), E = S.edition, apps = (B.apps || []).filter(a => a.status === 'pending');
  if (!apps.length) return '';
  const KIND = { continue: _t("ממשיכה"), return: _t("חוזרת"), debut: _t("בכורה") };
  return `<section class="card ebu-apps"><div class="card-head"><h3>${_t("📨 בקשות השתתפות (")}${apps.length})</h3>${apps.some(a => !a.note) ? `<button class="btn sm primary" data-act="ebuAppAll">${_t("✅ אשר את כל הבקשות התקינות")}</button>` : ''}</div>
    <p class="muted">${_t("כל מדינה שרוצה להשתתף צריכה אישור שלך. בקשה שלא תטפל בה תאושר אוטומטית – ותוריד קצת אמון.")}</p>
    ${apps.map(a => `<div class="app-row">${flag(a.c)}<div><b>${esc(cname(a.c))}</b> <span class="tag dim">${KIND[a.kind] || ''}</span><small class="${a.note ? 'neg' : 'pos'}">${a.note ? '⚠️ ' + esc(APP_NOTES[a.note].n) : _t("✔ בקשה תקינה")}</small><small class="muted">${_t("עד שבוע")} ${a.deadline}</small></div>
      <div class="app-btns"><button class="btn sm" data-act="ebuApp" data-v="${a.c}" data-i="1">${_t("✅ לאשר")}</button>${a.c === ALWAYS_IN ? `<span class="tag">📌 ${_t("תמיד משתתפת")}</span>` : `<button class="btn sm danger" data-act="ebuApp" data-v="${a.c}" data-i="0">${_t("❌ לדחות")}</button>`}</div></div>`).join('')}</section>`;
}

// ---------- ה-EBU מאשר את העיר המארחת ----------
function ebuCityHTML() {
  const B = ebuEd(), E = S.edition; if (!B.city || B.city.status !== 'pending') return '';
  const others = hostFixed() ? [] : CMAP[E.host].cities.filter(x => x !== E.hostCity);
  return `<section class="card crisis now"><div class="crisis-h"><span class="ci">🏟️</span><div><div class="eyebrow">${_t("אישור העיר המארחת · עד שבוע")} ${B.city.deadline}</div>
    <h3>${flag(E.host)} ${esc(E.hostCity)} – ${esc(E.venue)}</h3><p>${esc(cname(E.host))} ${_t("בחרה עיר ואולם. ה-EBU צריך לאשר.")}</p></div></div>
    <div class="opt-grid"><button class="opt" data-act="ebuCity" data-v="ok"><b>${_t("✅ לאשר")}</b><small>${ebuFxText({ trust: 2 })}</small></button>
    <button class="opt" data-act="ebuCity" data-v="big"><b>${_t("🏟️ לדרוש אולם גדול יותר")}</b><small>${ebuFxText({ budget: -1e6, view: 5 })}</small></button>
    ${others.length ? `<button class="opt" data-act="ebuCity" data-v="move"><b>${_t("🔁 לדרוש עיר אחרת (")}${esc(others[0])})</b><small>${ebuFxText({ trust: -2, view: 2 })}</small></button>` : ''}</div></section>`;
}
function ebuCity(v) {
  const B = ebuEd(), E = S.edition; B.city.status = v;
  if (v === 'ok') ebuFx({ trust: 2 });
  if (v === 'big') { ebuFx({ budget: -1e6, view: 5 }); E.venue = `${pick([_t("ארנה"), _t("אצטדיון"), _t("היכל")])} ${E.hostCity} ${_t("הגדול")}`; }
  if (v === 'move') { const to = CMAP[E.host].cities.find(x => x !== E.hostCity); ebuFx({ trust: -2, view: 2 }); E.hostCity = to; E.venue = `${pick(VENUE_SUFFIX)} ${to}`; }
  const t = { ok: `${_t("ה-EBU אישר: התחרות תתקיים ב")}${E.hostCity}`, big: `${_t("ה-EBU דורש אולם גדול יותר –")} ${E.venue}`, move: `${_t("ה-EBU דורש להעביר את התחרות ל")}${E.hostCity}!` }[v];
  addNews('host', E.host, `🏟️ ${t}`, `${E.venue}, ${cname(E.host)}.`, [t + '.', social(v === 'move' ? 'mix' : 'hype', 3)], { mine: true, tags: ['EBU', _t("אירוח")] });
  ebuLog('🏟️', _t("העיר המארחת"), t); save();
}

// ---------- ה-EBU בודק את השירים ----------
const SONG_ISSUES = [_t("יש שורה שנשמעת פוליטית"), _t("השיר ארוך מ-3 דקות"), _t("השיר פורסם לפני התאריך המותר"), _t("יש מילה גסה בפזמון"), _t("הקטע דומה מאוד לשיר אחר")];
function ebuSongsStart() {
  const B = ebuEd(), pool = shuffle(entryPool());
  B.songs = { status: 'pending', deadline: 3, flags: pool.slice(0, ri(2, 3)).map(c => ({ c, issue: pick(SONG_ISSUES), d: null })), total: pool.length };
  addNews('ebu', S.edition.host, `${_t("🎼 ה-EBU בודק את כל")} ${pool.length} ${_t("השירים")}`, `${_t("נמצאו")} ${B.songs.flags.length} ${_t("שירים עם בעיות אפשריות.")}`, [`${_t("צוות ה-EBU האזין לכל השירים ובדק את המילים.")}`, LIST(B.songs.flags.map(f => `${cname(f.c)}: ${f.issue}`))], { mine: true, tags: ['EBU', _t("שירים")] });
}
function ebuSong(i, v) {
  const B = ebuEd(), f = B.songs.flags[i]; f.d = v;
  if (v === 'ok') ebuFx({ trust: -2, view: 1 }); else { ebuFx({ trust: 3 }); tweakEntry(f.c, -.8); }
  ebuLog('🎼', `${_t("השיר של")} ${cname(f.c)}`, v === 'ok' ? _t("אושר כמו שהוא") : _t("נדרשו שינויים"));
  if (B.songs.flags.every(x => x.d)) { B.songs.status = 'done'; addNews('ebu', S.edition.host, _t("🎼 ה-EBU אישר את כל השירים"), _t("כל השירים מוכנים לבמה."), [_t("הבדיקה הסתיימה."), social('hype', 2)], { mine: true, tags: ['EBU', _t("שירים")] }); }
  save();
}
function ebuSongsHTML() {
  const B = ebuEd(); if (!B.songs || B.songs.status !== 'pending') return '';
  return `<section class="card"><h3>${_t("🎼 בדיקת השירים · עד שבוע")} ${B.songs.deadline}</h3><p class="muted">${B.songs.total} ${_t("שירים נבדקו. אלה צריכים החלטה:")}</p>
    ${B.songs.flags.map((f, i) => `<div class="app-row">${flag(f.c)}<div><b>${esc(cname(f.c))}</b><small>"${esc(S.edition.entries[f.c] ? S.edition.entries[f.c].song : '')}" · <span class="neg">${esc(f.issue)}</span></small></div>
      <div class="app-btns">${f.d ? `<span class="tag">${f.d === 'ok' ? _t("אושר") : _t("נדרש תיקון")}</span>` : `<button class="btn sm" data-act="ebuSong" data-v="${i}" data-i="ok">${_t("✅ לאשר")}</button><button class="btn sm" data-act="ebuSong" data-v="${i}" data-i="fix">${_t("✏️ לדרוש תיקון")}</button>`}</div></div>`).join('')}</section>`;
}

// ---------- בדיקות שבועיות ותורים ----------
function ebuWeek2(w) {
  if (!isEbu()) return;
  const B = ebuEd(), E = S.edition;
  (B.apps || []).filter(a => a.status === 'pending' && (w < a.deadline || w <= 22)).forEach(a => ebuAppDecide(a.c, true, true));
  if (E.hostCity && !B.city) B.city = { status: 'pending', week: w, deadline: Math.max(1, w - 2) };
  if (B.city && B.city.status === 'pending' && w < B.city.deadline) { B.city.status = 'ok'; ebuFx({ trust: -2 }); ebuLog('⌛', _t("העיר המארחת"), _t("אושרה אוטומטית")); }
  if (w === 5 && !B.songs && entryPool().length) ebuSongsStart();
  if (B.songs && B.songs.status === 'pending' && w < B.songs.deadline) { B.songs.flags.filter(f => !f.d).forEach(f => { f.d = 'ok'; ebuFx({ trust: -3 }); }); B.songs.status = 'done'; }
  if (B.swap && B.swap.status === 'pending' && w < B.swap.deadline) ebuSwap(false);
}
function ebuTasks2(t) {
  if (!isEbu()) return;
  const B = ebuEd(), E = S.edition; if (E.week <= 0) return;
  const apps = (B.apps || []).filter(a => a.status === 'pending');
  if (apps.length) t.push({ id: 'ebuApps', title: `📨 ${apps.length} ${_t("בקשות השתתפות מחכות לאישור")}`, deadline: Math.max(...apps.map(a => a.deadline)), page: 'ebu' });
  if (B.city && B.city.status === 'pending') t.push({ id: 'ebuCity', title: `${_t("🏟️ לאשר את העיר המארחת (")}${E.hostCity})`, deadline: B.city.deadline, page: 'ebu' });
  if (B.songs && B.songs.status === 'pending') t.push({ id: 'ebuSongs', title: _t("🎼 בדיקת השירים"), deadline: B.songs.deadline, page: 'ebu' });
  if (B.swap && B.swap.status === 'pending') t.push({ id: 'ebuSwap', title: `🔄 ${cname(B.swap.from)} ${_t("רוצה לוותר על האירוח")}`, deadline: B.swap.deadline, page: 'ebu' });
}

// ---------- מארחת אחרי ביטול: אוטומטית, ו-10% שהיא מחליפה ----------
function ebuSwap(ok) {
  const B = ebuEd(), sw = B.swap; sw.status = ok ? 'ok' : 'no';
  if (ok) { ebuFx({ trust: 1, view: -2 }); botTransferHost(sw.to, `${_t("ה-EBU אישר:")} ${cname(sw.from)} ${_t("מוותרת, והאירוח עובר ל")}${cname(sw.to)}.`); }
  else { ebuFx({ trust: 3, view: 1 }); addNews('host', sw.from, `${_t("ה-EBU:")} ${cname(sw.from)} ${_t("תארח – אין שינויים!")}`, _t("הבקשה לוותר על האירוח נדחתה."), [`${cname(sw.from)} ${_t("ביקשה להעביר את האירוח ל")}${cname(sw.to)}${_t(", אבל ה-EBU אמר לא.")}`, social('mix', 3)], { mine: true, tags: ['EBU', _t("אירוח")] }); }
  ebuLog('🔄', _t("החלפת מארחת"), ok ? `${_t("עברה ל")}${cname(sw.to)}` : `${_t("נשארה ב")}${cname(sw.from)}`); save();
}
function ebuSwapHTML() {
  const B = ebuEd(), sw = B.swap; if (!sw || sw.status !== 'pending') return '';
  return `<section class="card crisis now"><div class="crisis-h"><span class="ci">🔄</span><div><div class="eyebrow">${_t("עד שבוע")} ${sw.deadline}</div><h3>${flag(sw.from)} ${esc(cname(sw.from))} ${_t("רוצה לוותר על האירוח")}</h3>
    <p>${_t("אחרי הביטול של השנה שעברה,")} ${esc(cname(sw.from))} ${_t("מבקשת להעביר את האירוח ל")}${esc(cname(sw.to))}.</p></div></div>
    <div class="opt-grid"><button class="opt" data-act="ebuSwap" data-v="1"><b>${_t("✅ לאשר –")} ${esc(cname(sw.to))} ${_t("תארח")}</b></button><button class="opt" data-act="ebuSwap" data-v="0"><b>${_t("❌ לסרב –")} ${esc(cname(sw.from))} ${_t("חייבת לארח")}</b></button></div></section>`;
}
function onEbuAction2(a, b) {
  switch (a) {
    case 'ebuApp': ebuAppDecide(b.dataset.v, b.dataset.i === '1'); toast(b.dataset.i === '1' ? `✅ ${esc(cname(b.dataset.v))} ${_t("אושרה")}` : `❌ ${esc(cname(b.dataset.v))} ${_t("נדחתה")}`); rerender(); return true;
    case 'ebuAppAll': { const l = (ebuEd().apps || []).filter(x => x.status === 'pending' && !x.note); l.forEach(x => ebuAppDecide(x.c, true)); toast(`${_t("✅ אושרו")} ${l.length} ${_t("מדינות")}`); rerender(); return true; }
    case 'ebuCity': ebuCity(b.dataset.v); toast(_t("🏟️ ההחלטה נשלחה למארחת")); rerender(); return true;
    case 'ebuSong': ebuSong(+b.dataset.v, b.dataset.i); rerender(); return true;
    case 'ebuSwap': ebuSwap(b.dataset.v === '1'); rerender(); return true;
  }
  return false;
}
