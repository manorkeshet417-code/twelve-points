// ===== EBU בפעולה: פעולות שבועיות, חדר בקרה, בלש הצבעות, עיצוב כרזה, בניית המטה, קשרים, משימות, תקלות בשידור חי, סדר הופעות =====

function ef() { const s = S.ef = S.ef || {}; s.inf = s.inf || 0; s.rel = s.rel || {}; s.up = s.up || {}; s.solved = s.solved || 0; s.best = s.best || 0; return s; }
function efEd() {
  const E = S.edition; if (!E.ef) { E.ef = { w: null, en: 0, log: [], visited: [], dir: {}, live: {}, fav: {}, ms: null, solved: 0 }; const R = ef().rel; for (const c in R) R[c] = Math.round(R[c] - (R[c] - 40) * .4); } // קשר שלא מטפלים בו מתקרר משנה לשנה
  const X = E.ef; if (!X.ms) X.ms = efPickMissions(); if (X.w !== E.week) { X.w = E.week; X.en = efMaxEn(); X.did = []; } return X;
}
const efUp = id => ef().up[id] || 0;
const efMaxEn = () => 3 + efUp('office');
const efOther = c => c !== S.player && c !== S.dual && CMAP[c];
const efParts = () => participants(true).filter(efOther).sort((a, b) => cname(a).localeCompare(cname(b), LOCALE));
const efOut = () => outPool().filter(efOther).sort((a, b) => cname(a).localeCompare(cname(b), LOCALE));
const efRel = c => { const r = ef().rel[c]; return r != null ? r : 30 + hashStr('rel' + c) % 26; };
function efAddRel(c, v) { if (v > 0) v = Math.round(v * (1 + efUp('embassy') * .25)); ef().rel[c] = clamp(efRel(c) + v, 0, 100); return v; }
function efInf(n) { ef().inf = Math.max(0, ef().inf + n); }
function efLog(ic, t) { const L = efEd().log; L.unshift({ ic, t, w: S.edition.week }); L.length = Math.min(L.length, 12); }
const efGain = n => `<span class="pos">💎 +${n}</span>`;

// ---------- המטה: משדרגים חדרים, ונשאר לתמיד ----------
const EF_UP = [
  { id: 'office', ic: '☕', n: _t("המשרד שלך"), d: _t("עוד פעולה אחת בכל שבוע"), max: 2 },
  { id: 'embassy', ic: '🤝', n: _t("אגף הקשרים"), d: _t("קשרים עם מדינות גדלים מהר יותר"), max: 3 },
  { id: 'lab', ic: '🔬', n: _t("מעבדת הצבעות"), d: _t("רמז חינם בכל חקירה"), max: 2 },
  { id: 'truck', ic: '🎛️', n: _t("ניידת שידור"), d: _t("יותר זמן לכל חיתוך בחדר הבקרה"), max: 3 },
  { id: 'crew', ic: '🧰', n: _t("צוות חירום"), d: _t("יותר סיכוי להציל תקלות בשידור חי"), max: 3 },
  { id: 'power', ic: '⚡', n: _t("המחלקה המשפטית"), d: _t("עוד סמכות בכל שבוע"), max: 3 },
  { id: 'museum', ic: '🏛️', n: _t("מוזיאון התחרות"), d: _t("עוד צפייה בתחילת כל שנה"), max: 3 },
  { id: 'school', ic: '🎓', n: _t("בית ספר לאמנים"), d: _t("כל שנה כמה שירים משתפרים"), max: 3 },
];
const efCost = u => [22, 55, 110][efUp(u.id)];
function efBuild(id) {
  const u = EF_UP.find(x => x.id === id), l = efUp(id); if (l >= u.max || ef().inf < efCost(u)) return null;
  efInf(-efCost(u)); ef().up[id] = l + 1; if (id === 'office') efEd().en++;
  efLog(u.ic, `${u.n} – ${_t("רמה")} ${l + 1}`); ebuLog(u.ic, u.n, `${_t("רמה")} ${l + 1}`); save(); return u;
}

// ---------- משימות השנה ----------
const EF_MS = {
  parts: { ic: '🌍', n: m => `${_t("מספר המשתתפות השנה:")} ${m.goal}`, mk: () => ({ goal: Math.max(S.lastYear.length + 2, 40) }), v: () => participants(true).length },
  trust: { ic: '🤝', n: m => `${_t("להגיע לאמון של")} ${m.goal}`, mk: () => ({ goal: clamp(ebuState().trust + 10, 65, 92) }), v: () => ebuState().trust },
  view: { ic: '📺', n: m => `${_t("להגיע לצפייה של")} ${m.goal}`, mk: () => ({ goal: clamp(ebuState().view + 12, 65, 94) }), v: () => ebuState().view },
  cases: { ic: '🔎', n: () => _t("לפתור 2 חקירות"), mk: () => ({ goal: 2 }), v: () => S.edition.ef ? S.edition.ef.solved : 0 },
  direct: { ic: '🎛️', n: () => _t("לקבל 80% בחדר הבקרה, בשידור אמיתי או בחזרה גנרלית"), mk: () => ({ goal: 80 }), v: () => S.edition.ef ? Math.max(0, ...Object.values(S.edition.ef.dir)) : 0 },
  meet: { ic: '☕', n: () => _t("להיפגש עם 8 מדינות שונות"), mk: () => ({ goal: 8 }), v: () => S.edition.ef ? S.edition.ef.visited.length : 0 },
  friends: { ic: '💛', n: m => `${_t("מספר המדינות עם קשר של 70 ומעלה:")} ${m.goal}`, mk: () => ({ goal: Object.values(ef().rel).filter(x => x >= 70).length + 3 }), v: () => Object.values(ef().rel).filter(x => x >= 70).length },
};
function efPickMissions() { const st = ebuState(), ids = shuffle(['parts', ...(st.trust <= 82 ? ['trust'] : []), ...(st.view <= 82 ? ['view'] : [])]).slice(0, 1).concat(shuffle(['cases', 'direct', 'meet', 'friends']).slice(0, 2)); return ids.map(id => ({ id, ...EF_MS[id].mk(), done: false })); }
function efCheckMissions() {
  if (!isEbu() || S.edition.cancelled) return;
  efEd().ms.forEach(m => { if (m.done || EF_MS[m.id].v() < m.goal) return; m.done = true; efInf(8); if (typeof addXP === 'function') addXP(40, _t("משימת EBU")); efLog('🎯', EF_MS[m.id].n(m)); toast(`🎯 ${_t("משימה הושלמה!")} 💎 +8`, 'big'); sfx.play('fanfare'); });
  save();
}

// ---------- פעולות שבועיות ----------
const EF_ACTS = [
  { id: 'coffee', ic: '☕', n: _t("קפה עם שדרן"), d: _t("משפר את הקשר עם מדינה שמשתתפת"), en: 1, pool: efParts, go: c => { const r = efAddRel(c, ri(9, 15)); efMeet(c); efInf(1); return [`${cname(c)}: ${_t("קשר")} +${r}`, 1]; } },
  { id: 'visit', ic: '✈️', n: _t("ביקור רשמי"), d: _t("קפיצה גדולה בקשר, ולפעמים הפתעה"), en: 2, pool: efParts, go: c => { const r = efAddRel(c, ri(20, 30)); efMeet(c); efInf(3); let x = ''; if (chance(.35)) { ebuFx({ trust: 1 }); x = ` · ${_t("קבלת פנים חמה בשדה התעופה, והאמון עלה")}`; } return [`${cname(c)}: ${_t("קשר")} +${r}${x}`, 1]; } },
  { id: 'scout', ic: '🔭', n: _t("לשכנע מדינה חדשה"), d: _t("בקשר של 60 היא מצטרפת. עד שבוע 26"), en: 1, when: () => S.edition.week > 26, pool: efOut, go: c => { const r = efAddRel(c, ri(12, 20)); efInf(1); if (efRel(c) >= 60 && S.edition.plan[c]) { efJoin(c); return [`🎉 ${cname(c)} ${_t("מצטרפת לתחרות!")}`, 2]; } return [`${cname(c)}: ${_t("קשר")} +${r} (${efRel(c)}/60)`, 1]; } },
  { id: 'raid', ic: '🔦', n: _t("ביקורת פתע"), d: _t("אולי יתגלה משהו, ואולי רק תעליבו אותם"), en: 1, pool: efParts, go: c => { if (chance(.4)) { efInf(4); ebuFx({ trust: 2 }); efAddRel(c, -4); return [`${cname(c)}: ${pick([_t("נמצאו רמקולים מוחבאים מתחת לבמה"), _t("נמצא זמר שישי ברשימה של חמישה"), _t("נמצאה טיוטה של נקודות לפני השידור")])}`, 1]; } efAddRel(c, -8); return [`${cname(c)}: ${_t("הכול תקין, והם נעלבו")}`, 0]; } },
  { id: 'coach', ic: '🎤', n: _t("סדנה לאמן/ית"), d: _t("השיר משתפר. אחרים עלולים לקנא"), en: 1, pool: () => efParts().filter(c => S.edition.entries[c] && S.edition.entries[c].revealedSong), go: c => { tweakEntry(c, .7); efAddRel(c, 8); efInf(1); if (chance(.3)) { ebuFx({ trust: -2 }); return [`${S.edition.entries[c].artist} ${_t("השתפר/ה, אבל מדינות אחרות התלוננו על העדפה")}`, 0]; } return [`${S.edition.entries[c].artist} ${_t("יצא/ה מהסדנה עם ביטחון חדש")}`, 1]; } },
  { id: 'viral', ic: '📸', n: _t("סרטון לרשתות"), d: _t("הימור: להיט עולמי או מבוכה"), en: 1, go: () => { const r = Math.random(); if (r < .4) { ebuFx({ view: 2 }); efInf(3); return [_t("הסרטון התפוצץ! מיליוני צפיות תוך יום"), 2]; } if (r < .75) { efInf(1); return [_t("סרטון חמוד. האוהדים הגיבו יפה"), 1]; } ebuFx({ trust: -2 }); return [_t("הבדיחה לא הצחיקה אף אחד. הסרטון נמחק"), 0]; } },
  { id: 'fans', ic: '🎉', n: _t("להפתיע מועדון מעריצים"), d: _t("בטוח וכיפי: צפייה והשפעה"), en: 1, go: () => { efInf(2); if (chance(.3)) ebuFx({ view: 1 }); return [pick([_t("הופעת במסיבת קריוקי ושרת איתם עד חצות"), _t("הבאת להם את הגביע לסלפי"), _t("ענית על שאלות במשך שלוש שעות")]), 1]; } },
  { id: 'quiz', ic: '📼', n: _t("לילה בארכיון"), d: _t("חידון של 5 שאלות. כל תשובה נכונה = השפעה"), en: 1, go: () => { efQuizStart(); return null; } },
];
function efMeet(c) { const V = efEd().visited; if (!V.includes(c)) V.push(c); }
function efJoin(c) {
  joinCountry(c); efInf(3); ebuFx({ view: 2 });
  addNews('ebu', c, `🎉 ${cname(c)} ${_t("מצטרפת לתחרות!")}`, _t("שיחות אישיות עם ה-EBU עשו את ההבדל."), [`${broadcaster(c)} ${_t("אישר: אחרי כמה פגישות עם ה-EBU, הם בפנים.")}`, social('hype', 3, { c })], { mine: true, big: true, tags: ['EBU'] });
}
function efAct(id) {
  const X = efEd(), A = EF_ACTS.find(a => a.id === id); if (S.edition.week <= 0 || S.edition.cancelled || X.en < A.en || X.did.includes(id) || (A.when && !A.when())) return;
  let c = null; if (A.pool) { const P = A.pool(); if (!P.length) return; c = efSel(id, P); }
  X.en -= A.en; X.did.push(id); const i0 = ef().inf, r = A.go(c); if (!r) { save(); return; }
  efLog(A.ic, r[0]); sfx.play(r[1] === 2 ? 'fanfare' : r[1] ? 'good' : 'bad'); toast(`${A.ic} ${esc(r[0])}${ef().inf > i0 ? ` · 💎 +${ef().inf - i0}` : ''}`, r[1] ? 'big' : 'err'); save(); efCheckMissions();
}
const efPick = {};
// ברירת המחדל מתחלפת כל שבוע, כדי שלא תמיד תופיע אותה מדינה
const efSel = (id, P) => P.includes(efPick[id]) ? efPick[id] : P[hashStr(id + S.edition.year + S.edition.week) % P.length];

// ---------- טובות: כשהקשר חזק ----------
const EF_FAV = [
  ['auth', '⚡', _t("תמיכה פומבית בך"), _t("סמכות +15"), () => { const st = ebuState(); st.auth = clamp(authority() + 15, 0, 100); }],
  ['trust', '🤝', _t("לדבר טוב עליך עם האחרות"), _t("אמון +3"), () => ebuFx({ trust: 3 })],
  ['view', '📺', _t("ספיישל בשעת צפיית שיא"), _t("צפייה +3"), () => ebuFx({ view: 3 })],
];
function efFavour(c, k) {
  const X = efEd(); if (X.fav[c] || efRel(c) < 70 || S.edition.cancelled) return; const F = EF_FAV.find(f => f[0] === k); X.fav[c] = k; ef().rel[c] = efRel(c) - 20; F[4]();
  efLog(F[1], `${cname(c)}: ${F[2]}`); toast(`${F[1]} ${esc(cname(c))}: ${F[2]}`, 'big'); sfx.play('good'); save();
}

// ---------- חידון הארכיון ----------
let efQuiz = null;
function efQuizStart() {
  const qs = [], used = new Set(), H = S.history, L = COUNTRIES.filter(x => x.cap && !x.custom && !x.ebu);
  shuffle(H.slice(-12)).slice(0, 2).forEach(h => { const o = shuffle([...new Set(h.top.map(t => t.c))].filter(c => c !== h.winner)).slice(0, 3); if (o.length === 3) qs.push([`${_t("מי ניצחה בשנת")} ${h.year}?`, shuffle([h.winner, ...o]).map(cname), cname(h.winner)]); });
  while (qs.length < 5) { const x = pick(L); if (used.has(x.c) || x.cap === x.n) continue; used.add(x.c); qs.push([`${_t("מה עיר הבירה של")} ${x.n}?`, shuffle([x.cap, ...shuffle(L.filter(y => y.c !== x.c && y.r === x.r && y.cap !== x.cap)).concat(shuffle(L)).filter((y, i, a) => y.cap !== x.cap && a.findIndex(z => z.cap === y.cap) === i).slice(0, 3).map(y => y.cap)]), x.cap]); }
  efQuiz = { qs: shuffle(qs), i: 0, ok: 0, last: null };
}
function efQuizAnswer(v) {
  const Q = efQuiz, q = Q.qs[Q.i]; if (!q) return; const ok = q[1][v] === q[2]; if (ok) Q.ok++; Q.last = [ok, q[2]]; Q.i++; sfx.play(ok ? 'good' : 'bad');
  if (Q.i >= 5) { const g = Q.ok + (Q.ok === 5 ? 2 : 0); efInf(g); efLog('📼', `${_t("חידון הארכיון:")} ${Q.ok}/5`); toast(`📼 ${Q.ok}/5 · 💎 +${g}`, 'big'); efQuiz = null; save(); }
}

// ---------- בלש הצבעות ----------
const EF_PLOTS = [
  ['🗳️', _t("מישהו קנה נקודות"), _t("שופט קיבל מתנה יקרה בלי שם. אחת מהמשלחות שלחה אותה.")],
  ['🏆', _t("הגביע נעלם"), _t("גביע הזכוכית לא בארון. בבוקר הוא עוד היה שם.")],
  ['📄', _t("סדר ההופעות דלף"), _t("הרשימה הסודית הופיעה ברשת שעה אחרי הישיבה.")],
  ['🎧', _t("מישהו האזין לחזרות סגורות"), _t("נמצא מקליט קטן מתחת לכיסא באולם.")],
  ['✨', _t("מישהו החליף את הנצנצים בקמח"), _t("החזרה הגנרלית נראתה כמו מאפייה.")],
];
const EF_ATTR = {
  way: [_t("איך הגיעו"), [['🚆', _t("ברכבת")], ['🚗', _t("ברכב")], ['✈️', _t("בטיסה")]]],
  time: [_t("מתי היו בבניין"), [['🌅', _t("בבוקר")], ['☀️', _t("בצהריים")], ['🌙', _t("בלילה")]]],
  item: [_t("מה היה ביד"), [['📱', _t("טלפון")], ['✉️', _t("מעטפה")], ['🎒', _t("תיק גב")]]],
};
function efCaseOpen(w) {
  const X = efEd(), P = shuffle(efParts()).slice(0, 8); if (P.length < 8) return;
  const combos = shuffle(Array.from({ length: 27 }, (_, i) => [i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9)]));
  X.case = { p: ri(0, EF_PLOTS.length - 1), sus: P.map((c, i) => ({ c, way: combos[i][0], time: combos[i][1], item: combos[i][2] })), g: ri(0, 7), order: [...shuffle(['way', 'time', 'item']), 'wit'], clues: 0, x: [], w, done: null };
  X.case.wit = shuffle([X.case.g, (X.case.g + ri(1, 7)) % 8]); X.case.clues = X.case.free = efUp('lab');
  const p = EF_PLOTS[X.case.p]; addNews('ebu', null, `${p[0]} ${_t("חקירה נפתחה:")} ${p[1]}`, p[2], [p[2], _t("שמונה משלחות היו בבניין. רק אחת אשמה."), social('mix', 3)], { mine: true, tags: ['EBU', _t("חקירה")] });
}
function efClue() { const X = efEd(), K = X.case; if (!K || K.done || K.clues >= 4 || X.en < 1) return; X.en--; K.clues++; sfx.play('pop'); save(); }
function efAccuse(i) {
  const X = efEd(), K = X.case; if (!K || K.done) return; const c = K.sus[i].c, ok = i === K.g, p = EF_PLOTS[K.p];
  K.done = ok ? 'ok' : 'bad'; K.pick = i;
  if (ok) { const g = 5 + (4 - K.clues) * 2; K.gain = g; X.solved++; ef().solved++; efInf(g); ebuFx({ trust: 3, view: 1 }); sfx.play('fanfare'); if (typeof addXP === 'function') addXP(20, _t("חקירה נפתרה")); }
  else { ebuFx({ trust: -4 }); efAddRel(c, -25); sfx.play('bad'); }
  const g = K.sus[K.g].c; efLog('🔎', ok ? `${_t("התיק נפתר:")} ${cname(g)}` : `${_t("האשמת שווא:")} ${cname(c)}`);
  addNews('ebu', ok ? g : c, ok ? `🔎 ${_t("התיק נפתר:")} ${cname(g)} ${_t("הודתה")}` : `😳 ${_t("ה-EBU האשים את")} ${cname(c)} ${_t("בטעות")}`, p[1] + '.', [p[2], ok ? _t("הראיות היו חד-משמעיות, והמשלחת התנצלה.") : `${_t("מאוחר יותר התברר שהאשמה היא")} ${cname(g)}.`, social(ok ? 'hype' : 'neg', 3)], { mine: true, tags: ['EBU', _t("חקירה")] });
  save(); efCheckMissions();
}

// ---------- חדר הבקרה: משחק שידור חי ----------
const CR_CAMS = [['🎤', _t("קלוז-אפ לזמר/ת")], ['🏟️', _t("כל הבמה")], ['👏', _t("הקהל")], ['💃', _t("הרקדנים")], ['🎙️', _t("המנחים")], ['🛋️', _t("החדר הירוק")]];
let cr = null, crSlow = false;
function crSlot() {
  const E = S.edition; if (E.cancelled) return null;
  if (E.week === 0) { const ph = E.show && E.show.phase; return ph && ph.endsWith('_perf') ? keyOf(ph) : null; }
  return E.week <= 2 ? 'r2' : E.week <= 6 ? 'r6' : E.week <= 10 ? 'r10' : null;
}
const crSlotName = s => ({ r10: _t("חזרה ראשונה"), r6: _t("חזרה שנייה"), r2: _t("חזרה גנרלית") })[s] || showName(s);
function crStart(ranked) {
  const s = ranked ? crSlot() : null; if (ranked && (!s || efEd().dir[s] != null)) return;
  if (cr) clearTimeout(cr.t); cr = { slot: s, i: -1, n: 16, ok: 0, combo: 0, best: 0, sc: 0, max: 0, order: [0, 1, 2, 3, 4, 5], cue: null, over: false, slow: crSlow }; rerender(); crNext();
}
function crNext() {
  if (!cr || !document.getElementById('crBox')) { if (cr && !cr.over) crDrop(); return; }
  cr.i++; if (cr.i >= cr.n) return crEnd();
  if (cr.i === 8) { cr.order = shuffle(cr.order); sfx.play('pop'); }
  let c; do c = ri(0, 5); while (c === cr.cue); cr.cue = c; cr.hit = null;
  cr.ms = Math.round((Math.max(1150, 2500 - cr.i * 85) + efUp('truck') * 200) * (cr.slow ? 1.7 : 1)); cr.at = performance.now(); crPaint(); cr.t = setTimeout(() => crHit(-1), cr.ms);
}
function crHit(cam) {
  if (!cr || cr.over || cr.hit != null || cr.i < 0) return; clearTimeout(cr.t); cr.hit = cam;
  if (cam === cr.cue) { cr.ok++; cr.combo++; cr.best = Math.max(cr.best, cr.combo); cr.sc += 70 + 30 * (1 - Math.min(1, (performance.now() - cr.at) / cr.ms)); sfx.play('good'); } else { cr.combo = 0; sfx.play('bad'); }
  crPaint(); cr.t = setTimeout(crNext, 330);
}
// יציאה באמצע שידור אמיתי: מה שצולם עד עכשיו נחשב
function crDrop() { clearTimeout(cr.t); if (cr.slot) crScore(); cr = null; }
function crScore() {
  const p = Math.min(100, Math.round(cr.sc / (cr.n * 88) * 100)); cr.p = p; if (!cr.slot) return;
  const X = efEd(), live = !cr.slot.startsWith('r'); X.dir[cr.slot] = p; ef().best = Math.max(ef().best, p);
  const g = p >= 90 ? 6 : p >= 75 ? 4 : p >= 50 ? 2 : 0, v = p >= 90 ? 3 : p >= 75 ? 2 : p >= 50 ? 1 : -1; cr.gain = g; cr.v = live ? v : Math.max(0, v - 1);
  efInf(g); ebuFx({ view: cr.v }); efLog('🎛️', `${crSlotName(cr.slot)}: ${p}%`); save();
}
function crEnd() { cr.over = true; crScore(); sfx.play(cr.p >= 75 ? 'fanfare' : 'pop'); rerender(); efCheckMissions(); }
function crPaint() {
  const b = document.getElementById('crBox'); if (!b || !cr) return; const q = CR_CAMS[cr.cue], done = cr.hit != null;
  b.innerHTML = `<div class="cr-top"><span>🔴 ${cr.i + 1}/${cr.n}</span><span>${_t("רצף")} ×${cr.combo}</span></div>
    <div class="cr-cue ${done ? (cr.hit === cr.cue ? 'ok' : 'bad') : ''}"><small>${_t("הבמאי אומר: תחתכו אל")}</small><b>${q[1]}</b><i ${done ? '' : `style="animation-duration:${cr.ms}ms"`}></i></div>
    <div class="cr-cams">${cr.order.map((c, k) => `<button data-ef="cam" data-v="${c}" class="${done && c === cr.cue ? 'ok' : done && c === cr.hit ? 'bad' : ''}"><em>${k + 1}</em><span>${CR_CAMS[c][0]}</span><small>${CR_CAMS[c][1]}</small></button>`).join('')}</div>`;
}

// ---------- הכרזה של השנה ----------
const AR_PAL = [['#ff2e88', '#8b3dff', '#ffcc33'], ['#0b7a75', '#19e3ff', '#fff2c2'], ['#d7263d', '#f46036', '#ffe8c2'], ['#1b3a8f', '#5f8dff', '#ffffff'], ['#163b20', '#3ddc84', '#f7ff8a'], ['#2b1055', '#ff7ac6', '#8affef'], ['#111111', '#e0b84c', '#ffffff'], ['#7a1f5c', '#ff9e5e', '#ffe45e']];
const AR_SH = [['rays', '☀️'], ['rings', '🎯'], ['waves', '🌊'], ['tiles', '🔷'], ['notes', '🎵'], ['ribbon', '🎗️']];
const AR_SLOGANS = () => [_t("כולנו באותו צליל"), _t("לילה אחד, אלף קולות"), _t("תדליקו את הלב"), _t("הגשר בין השירים"), _t("רוקדים בלי גבולות"), _t("השמיים מקשיבים")];
let arD = null;
function arDraft() { const E = S.edition; if (!arD || arD.y !== E.year) { const a = efEd().art; arD = a ? { ...a, y: E.year } : { y: E.year, p: ri(0, 7), s: AR_SH[ri(0, 5)][0], t: E.slogan || AR_SLOGANS()[0] }; } return arD; }
function arSVG(a) {
  const E = S.edition, [c1, c2, c3] = AR_PAL[a.p], R = seeded(hashStr(a.s + a.p)); let g = '';
  if (a.s === 'rays') g = Array.from({ length: 18 }, (_, i) => `<path d="M150 170 L${150 + 420 * Math.cos(i * .349)} ${170 + 420 * Math.sin(i * .349)} L${150 + 420 * Math.cos(i * .349 + .17)} ${170 + 420 * Math.sin(i * .349 + .17)}Z" fill="${c2}" opacity="${i % 3 ? .55 : .95}"/>`).join('') + `<circle cx="150" cy="170" r="52" fill="${c3}"/>`;
  if (a.s === 'rings') g = [150, 122, 94, 66, 38].map((r, i) => `<circle cx="150" cy="170" r="${r}" fill="${i % 2 ? c1 : i === 4 ? c3 : c2}"/>`).join('');
  if (a.s === 'waves') g = [90, 135, 180, 225, 270].map((y, i) => `<path d="M-20 ${y} q45 -50 90 0 t90 0 t90 0 t90 0 V420 H-20Z" fill="${i % 2 ? c1 : i === 2 ? c3 : c2}" opacity="${.55 + i * .1}"/>`).join('');
  if (a.s === 'tiles') g = Array.from({ length: 42 }, (_, i) => { const x = i % 6 * 50, y = Math.floor(i / 6) * 50; return `<path d="${R() < .5 ? `M${x} ${y}h50v50z` : `M${x} ${y}v50h50z`}" fill="${[c2, c3, c1, c2][Math.floor(R() * 4)]}" opacity="${(.5 + R() * .5).toFixed(2)}"/>`; }).join('');
  if (a.s === 'notes') g = Array.from({ length: 9 }, (_, i) => { const x = 25 + i % 3 * 95 + R() * 25, y = 100 + Math.floor(i / 3) * 90 + R() * 25, z = .7 + R() * .8; return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${z.toFixed(2)})" fill="${i % 3 ? c2 : c3}"><ellipse rx="15" ry="11" transform="rotate(-20)"/><path d="M10 -4 V-58 q22 8 20 30 q-6 -14 -14 -14 V-2z"/></g>`; }).join('');
  if (a.s === 'ribbon') g = [0, 1, 2].map(i => `<path d="M-20 ${120 + i * 36} C90 ${10 + i * 36} 190 ${330 + i * 36} 330 ${130 + i * 36}" stroke="${[c2, c3, c2][i]}" stroke-width="26" fill="none" opacity="${[1, .95, .55][i]}"/>`).join('');
  const city = esc(E.hostCity || cname(E.host)), fit = (t, z) => `font-size="${Math.min(z, Math.floor(480 / Math.max(6, t.length)))}"`;
  return `<svg class="ef-poster" viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${city} ${E.year}"><rect width="300" height="420" fill="${c1}"/>${g}<rect y="318" width="300" height="102" fill="${c1}"/><g text-anchor="middle" font-family="Rubik, Arial, sans-serif" fill="#fff"><text x="150" y="354" font-weight="900" ${fit(city + ' 2027', 32)}>${city} ${E.year}</text><text x="150" y="388" ${fit(a.t || ' ', 17)} fill="${c3}">${esc(a.t || '')}</text></g></svg>`;
}
function arPublish() {
  const X = efEd(), E = S.edition, a = arDraft(); if (X.art || !E.hostCity || E.cancelled) return; X.art = { p: a.p, s: a.s, t: a.t };
  if (E.host !== S.dual) E.slogan = a.t || E.slogan; const v = ri(1, 3); X.art.v = v; efInf(3); ebuFx({ view: v });
  addNews('ebu', E.host, `🎨 ${_t("נחשפה הכרזה של")} ${E.hostCity} ${E.year}: "${a.t}"`, v === 3 ? _t("האוהדים כבר תולים אותה על הקיר.") : v === 2 ? _t("רוב האוהדים אוהבים אותה.") : _t("האוהדים חלוקים, אבל כולם מדברים עליה."), [_t("ה-EBU הציג את הצבעים, הצורה והסלוגן שילוו את כל השידורים השנה."), social(v > 1 ? 'hype' : 'mix', 4)], { mine: true, big: true, tags: ['EBU', _t("עיצוב")] });
  efLog('🎨', `"${a.t}"`); save(); sfx.play('fanfare'); toast(`🎨 ${_t("הכרזה נחשפה!")} 💎 +3`, 'big'); efCheckMissions();
}

// ---------- תקלות בשידור חי ----------
// [טקסט, סיכוי, אם הצליח, אם נכשל, שינוי להופעה אם הצליח, אם נכשל]
const EF_LIVE = [
  ['mic', '🎤', _t("המיקרופון מת באמצע הפזמון!"), [[_t("לתת להופיע שוב בסוף"), .8, { trust: 3 }, { view: -2 }, 2, -1], [_t("להעביר מיקרופון חדש לבמה"), .6, { view: 3 }, { trust: -2 }, 1, -4], [_t("להמשיך כאילו כלום"), .3, { view: 1 }, { trust: -4 }, 0, -6]]],
  ['cat', '🐈', _t("חתול עלה על הבמה והתיישב מול המצלמה"), [[_t("קלוז-אפ לחתול!"), .7, { view: 4 }, { trust: -2 }, 1, -2], [_t("לשלוח מישהו עם חטיף"), .6, { trust: 2 }, { view: -1 }, 0, -2]]],
  ['fog', '🌫️', _t("מכונת העשן לא נעצרת ולא רואים כלום"), [[_t("לעבור למצלמה מלמעלה"), .7, { view: 2 }, { view: -2 }, 1, -2], [_t("לפתוח את הגג"), .5, { view: 4 }, { trust: -3 }, 2, -3]]],
  ['host', '🎙️', _t("המנחה שכח/ה את הטקסט, ושקט באולם"), [[_t("ללחוש באוזנייה"), .75, { trust: 1 }, { view: -2 }, 0, 0], [_t("לבקש מהקהל לשיר"), .6, { view: 4 }, { view: -2 }, 0, 0]]],
  ['fan', '🏃', _t("אוהד קפץ על הבמה עם דגל"), [[_t("מאבטחים, עכשיו"), .85, { trust: 2 }, { trust: -3 }, 0, -2], [_t("לתת לו לרקוד 5 שניות"), .45, { view: 5 }, { trust: -5 }, 2, -4]]],
  ['app', '📱', _t("אפליקציית ההצבעה איטית מאוד"), [[_t("להאריך את זמן ההצבעה"), .8, { trust: 3 }, { view: -2 }, 0, 0], [_t("להפעיל שרת גיבוי"), .6, { trust: 4 }, { trust: -4 }, 0, 0]]],
  ['fire', '🎆', _t("הזיקוקים נדלקו מוקדם מדי"), [[_t("להדליק את כולם ביחד"), .6, { view: 4 }, { trust: -3 }, 3, -3], [_t("לעצור את כל האפקטים"), .85, { trust: 2 }, { view: -1 }, -1, -2]]],
  ['dress', '👗', _t("השמלה נתקעה בבמה המסתובבת"), [[_t("לעצור את הבמה"), .8, { trust: 2 }, { view: -1 }, 0, -3], [_t("להפוך את זה לכוריאוגרפיה"), .5, { view: 5 }, { trust: -2 }, 4, -3]]],
];
let efLiveT = null;
const efChance = o => Math.min(.95, o[1] + efUp('crew') * .07);
function efLiveNow() {
  const E = S.edition; if (!isEbu() || E.week !== 0 || !E.show || E.cancelled || !E.show.phase.endsWith('_perf')) return null;
  const k = keyOf(E.show.phase), d = E.show[k], X = efEd(), n = d.order.length;
  if (!X.live[k]) { const used = Object.values(X.live).flat().map(q => q.id), ids = shuffle(EF_LIVE.map(l => l[0]).filter(i => !used.includes(i))), a = ri(1, Math.max(1, Math.floor(n / 2) - 1)); X.live[k] = [{ at: a, id: ids[0] }, { at: ri(Math.floor(n / 2), Math.max(Math.floor(n / 2), n - 2)), id: ids[1] }].filter(q => q.id && q.at < n - 1); }
  const q = X.live[k].find(q => q.at === d.perf); return q ? { q, k, d } : null;
}
function efLiveAnswer(i) {
  const L = efLiveNow(); if (!L || L.q.res) return; clearTimeout(efLiveT); const D = EF_LIVE.find(l => l[0] === L.q.id), c = L.d.order[L.q.at];
  if (i < 0) { ebuFx({ trust: -2, view: -1 }); L.q.res = [false, _t("לא הספקת להגיב. הצוות אלתר בלעדיך"), { trust: -2, view: -1 }]; }
  else { const o = D[3][i], ok = chance(efChance(o)), fx = ok ? o[2] : o[3]; ebuFx(fx); if (ok) efInf(2); if (L.d.live) L.d.live[c] += ok ? o[4] : o[5]; L.q.res = [ok, o[0], fx]; }
  sfx.play(L.q.res[0] ? 'cheer' : 'bad'); efLog(D[1], `${D[2]} ${L.q.res[0] ? _t("ניצלנו!") : _t("זה לא עבד")}`); save(); keepAuto(rerender);
}
function efLiveHTML() {
  const L = efLiveNow(); if (!L) return ''; const D = EF_LIVE.find(l => l[0] === L.q.id), r = L.q.res;
  if (r) return `<section class="card ef-live ${r[0] ? 'ok' : 'bad'}"><span class="ci">${D[1]}</span><div><h3>${r[0] ? _t("ניצלנו!") : _t("זה לא עבד")}</h3><p>${esc(r[1])} · ${ebuFxText(r[2])}</p></div></section>`;
  if (!L.q.until) { L.q.until = Date.now() + 20000; save(); }
  const left = Math.max(0, L.q.until - Date.now()); clearTimeout(efLiveT); efLiveT = setTimeout(() => { if (route().p === 'contest') efLiveAnswer(-1); }, left + 50);
  return `<section class="card ef-live now"><span class="ci">${D[1]}</span><div><div class="eyebrow">🔴 ${_t("תקלה בשידור חי, מהר!")}</div><h3>${D[2]}</h3><div class="ef-fuse"><i style="animation-duration:20s;animation-delay:-${20000 - left}ms"></i></div>
    <div class="opt-grid">${D[3].map((o, i) => `<button class="opt" data-ef="live" data-v="${i}"><b>${o[0]}</b><small>${_t("סיכוי")} ${Math.round(efChance(o) * 100)}% · ✔ ${ebuFxText(o[2])} ✖ ${ebuFxText(o[3])}</small></button>`).join('')}</div></div></section>`;
}

// ---------- סדר ההופעות ----------
function efOrderHTML() {
  const E = S.edition, ph = E.show && E.show.phase; if (!isEbu() || E.week !== 0 || !ph || !ph.endsWith('_draw')) return '';
  const k = keyOf(ph), d = ensureDraw(k); if (d.order.length || d.pot.length < 4) return '';
  const P = d.pot.slice().sort((a, b) => cname(a).localeCompare(cname(b), LOCALE)), sel = (id, v) => `<select class="input" id="${id}">${P.map(c => `<option value="${c}" ${c === v ? 'selected' : ''}>${esc(cname(c))} · ${esc(GMAP[E.entries[c].genre].n)}</option>`).join('')}</select>`;
  return `<section class="card ef-order"><h3>${_t("🎬 או: לקבוע לבד מי פותחת ומי סוגרת")}</h3><p class="muted">${_t("מי שפותחת מקבלת דחיפה קטנה, ומי שסוגרת דחיפה גדולה. פתיחה וסיום סוחפים מביאים צופים, אבל אם פייבוריטית סוגרת יגידו שזה לא הוגן.")}</p>
    <div class="ef-two"><label>${_t("פותחת")} ${sel('efO1', P[0])}</label><label>${_t("סוגרת")} ${sel('efO2', P[1])}</label><button class="btn" data-ef="order">${_t("לקבוע את הסדר")}</button></div></section>`;
}
function efSetOrder(a, b) {
  const E = S.edition, k = keyOf(E.show.phase), d = E.show[k]; if (d.order.length || a === b || !d.pot.includes(a) || !d.pot.includes(b)) return _t("צריך לבחור שתי מדינות שונות");
  d.order = [a, ...shuffle(d.pot.filter(c => c !== a && c !== b)), b]; d.pot = []; d.efo = 1;
  const v = clamp(Math.round(((teleAppeal(E.entries[a]) + teleAppeal(E.entries[b])) / 2 - 52) / 7), -1, 3), fav = E.odds.slice(0, 3).some(o => o.c === b), fx = { view: v, trust: fav ? -3 : 1 }; ebuFx(fx);
  [a, b].forEach(c => efAddRel(c, 6)); efLog('🎬', `${cname(a)} ⇢ ${cname(b)}`); save(); return `🎬 ${ebuFxText(fx)}`;
}
{ const _lf = liveFactors; liveFactors = function (o) { const r = _lf.apply(this, arguments), sh = S && S.edition && S.edition.show, d = sh && sh.phase && sh[keyOf(sh.phase)]; if (d && d.efo && d.order === o) { r[o[0]] += 1.5; r[o[o.length - 1]] += 3; } return r; }; }

// ---------- כל שבוע ----------
function efWeek(w) {
  const X = efEd();
  // שנה חדשה: הציפיות עולות, ומה שמעל 60 יורד קצת
  if (w === 47 && !X.mus) { X.mus = true; const st = ebuState(), dn = v => v > 60 ? -Math.round((v - 60) * .3) : 0, fx = S.history.some(h => !h.fake) ? { trust: dn(st.trust), view: dn(st.view) } : {}; if (fx.trust || fx.view) { ebuFx(fx); efLog('📅', `${_t("שנה חדשה והציפיות עולות:")} ${[fx.trust ? `🤝 ${fx.trust}` : '', fx.view ? `📺 ${fx.view}` : ''].filter(Boolean).join(' · ')}`); } if (efUp('museum')) ebuFx({ view: efUp('museum') * 2 }); }
  if (efUp('power')) { const st = ebuState(); st.auth = clamp(authority() + efUp('power'), 0, 100); }
  if (w === 9 && efUp('school')) { const L = shuffle(efParts().filter(c => S.edition.entries[c])).slice(0, efUp('school') * 3); L.forEach(c => tweakEntry(c, .8)); if (L.length) efLog('🎓', `${_t("בוגרי בית הספר השתפרו:")} ${L.slice(0, 4).map(cname).join(', ')}`); }
  if (X.case && !X.case.done && w < X.case.w - 5) { X.case.done = 'cold'; ebuFx({ trust: -1 }); efLog('🧊', _t("החקירה התקררה בלי אשמים")); }
  if ([40, 30, 20, 11].includes(w) && !(X.case && !X.case.done)) efCaseOpen(w);
  efCheckMissions();
}
{ const _pw = processWeek; processWeek = function (w) { _pw.apply(this, arguments); if (isEbu() && !S.edition.cancelled) efWeek(w); }; }

// ---------- מסכים ----------
const EF_TABS = [['', _t("🎯 השבוע שלי")], ['control', _t("🎛️ חדר הבקרה")], ['case', _t("🔎 חקירות")], ['poster', _t("🎨 הכרזה")], ['hq', _t("🏗️ לבנות את המטה")], ['friends', _t("💛 קשרים")]];
const efRelBar = c => `<span class="ef-rel"><i class="${efRel(c) >= 70 ? 'hi' : ''}" style="width:${efRel(c)}%"></i></span><b>${efRel(c)}</b>`;
const EF_VIEW = {
  '': () => {
    const E = S.edition, X = efEd(), off = E.week <= 0 || E.cancelled, slot = crSlot();
    if (efQuiz) { const q = efQuiz.qs[efQuiz.i]; return `<section class="card ef-quiz"><div class="eyebrow">📼 ${_t("לילה בארכיון")} · ${efQuiz.i + 1}/5</div><h2>${esc(q[0])}</h2>${efQuiz.last ? `<p class="${efQuiz.last[0] ? 'pos' : 'neg'}">${efQuiz.last[0] ? _t("נכון!") : `${_t("לא. התשובה:")} ${esc(efQuiz.last[1])}`}</p>` : ''}<div class="opt-grid">${q[1].map((o, i) => `<button class="opt" data-ef="quiz" data-v="${i}"><b>${esc(o)}</b></button>`).join('')}</div></section>`; }
    const hot = [slot && X.dir[slot] == null ? ['control', '🎛️', `${_t("חדר הבקרה מחכה לך:")} ${crSlotName(slot)}`] : 0, X.case && !X.case.done && !off ? ['case', '🔎', `${_t("חקירה פתוחה:")} ${EF_PLOTS[X.case.p][1]}`] : 0, !X.art && E.hostCity && !E.cancelled ? ['poster', '🎨', _t("עוד אין כרזה לשנה הזו")] : 0, EF_UP.some(u => efUp(u.id) < u.max && ef().inf >= efCost(u)) ? ['hq', '🏗️', _t("יש מספיק השפעה לשדרוג במטה")] : 0].filter(Boolean);
    return `${hot.length ? `<div class="ef-hot">${hot.map(h => `<a href="#action/${h[0]}"><span>${h[1]}</span>${esc(h[2])} <b>${IS_EN ? '▸' : '◂'}</b></a>`).join('')}</div>` : ''}
    <div class="ef-cols"><section class="card"><h3>${off ? _t("הפעולות חוזרות בשנה הבאה") : _t("מה עושים השבוע?")}</h3>${off ? '' : `<p class="muted">${_t("כל פעולה אפשר לעשות פעם אחת בשבוע.")}</p>`}<div class="ef-acts">${EF_ACTS.map(a => { const P = a.pool ? a.pool() : null, sel = P && P.length ? efSel(a.id, P) : null, did = X.did.includes(a.id), ok = !off && !did && X.en >= a.en && (!a.when || a.when()) && (!P || P.length);
      return `<div class="ef-act"><span class="ci">${a.ic}</span><div><b>${a.n}</b><small>${a.d}</small></div>${P ? `<select class="input" data-efsel="${a.id}" aria-label="${_t("מדינה")}" ${ok ? '' : 'disabled'}>${P.map(c => `<option value="${c}" ${sel === c ? 'selected' : ''}>${esc(cname(c))} · ${efRel(c)}</option>`).join('')}</select>` : ''}<button class="btn sm ${ok ? 'primary' : ''}" data-ef="act" data-v="${a.id}" ${ok ? '' : 'disabled'}>${did ? _t("✔ בוצע") : `${_t("קדימה")} <small>${'🔋'.repeat(a.en)}</small>`}</button></div>`; }).join('')}</div></section>
    <div><section class="card"><h3>${_t("🎯 המשימות של השנה")}</h3>${X.ms.map(m => { const v = EF_MS[m.id].v(), p = m.done ? 100 : Math.min(100, Math.round(v / m.goal * 100)); return `<div class="ef-ms ${m.done ? 'done' : ''}"><span>${m.done ? '✅' : EF_MS[m.id].ic}</span><div><b>${esc(EF_MS[m.id].n(m))}</b><div class="bar"><i style="width:${p}%"></i></div><small>${m.done ? _t("הושלמה") : `${v}/${m.goal}`} · 💎 8</small></div></div>`; }).join('')}</section>
    <section class="card"><h3>${_t("📋 מה קרה לאחרונה")}</h3>${X.log.length ? `<ul class="ef-log">${X.log.slice(0, 8).map(l => `<li><span>${l.ic}</span><div>${esc(l.t)}<small>${l.w > 0 ? `${_t("שבוע")} ${l.w}` : _t("שבוע התחרות")}</small></div></li>`).join('')}</ul>` : `<p class="muted">${_t("עוד לא עשית כלום השנה. קפה עם שדרן זו התחלה טובה.")}</p>`}</section></div></div>`;
  },
  control: () => {
    const X = efEd(), s = crSlot(), free = s && X.dir[s] == null;
    if (cr && !cr.over) return `<section class="card cr" id="crBox"></section>`;
    const res = cr && cr.over ? `<div class="cr-res"><b>${cr.p}%</b><div><h3>${cr.p >= 90 ? _t("שידור מושלם!") : cr.p >= 75 ? _t("עבודה מצוינת") : cr.p >= 50 ? _t("שידור סביר") : _t("הצופים קצת הסתחררו")}</h3><p>${cr.ok}/${cr.n} ${_t("חיתוכים נכונים")} · ${_t("הרצף הארוך:")} ${cr.best}${cr.slot ? ` · 💎 +${cr.gain} ${ebuFxText({ view: cr.v })}` : ` · ${_t("אימון")}`}</p></div></div>` : '';
    return `<section class="card">${res}<h3>${_t("🎛️ השידור בידיים שלך")}</h3><p>${_t("הבמאי צועק לאן לחתוך, ובוחרים את המצלמה הנכונה לפני שהזמן נגמר. באמצע המסכים מתחלפים. אפשר גם עם המקשים 1 עד 6.")}</p>
      <label class="ef-slow"><input type="checkbox" data-efslow ${crSlow ? 'checked' : ''}> ${_t("קצב רגוע")}</label>
      <div class="stage-actions">${free ? `<button class="btn primary big" data-ef="crGo">${_t("לשידור:")} ${crSlotName(s)}</button>` : ''}<button class="btn ${free ? 'ghost' : 'primary'}" data-ef="crTry">${_t("אימון")}</button>${S.edition.week === 0 ? `<a class="btn ghost" href="#contest">${_t("חזרה לתחרות")}</a>` : ''}</div>
      <p class="muted">${free ? _t("יש ניסיון אחד לכל שידור, והוא משפיע על הצפייה.") : _t("חזרות אמיתיות: בשבועות 10, 6 ו-2 לפני הגמר, ואז בזמן ההופעות של כל מופע. אימון פתוח תמיד.")}</p>
      ${Object.keys(X.dir).length ? `<div class="inv-list">${Object.entries(X.dir).map(([k, p]) => `<span class="cchip">${crSlotName(k)}: <b>${p}%</b></span>`).join('')}</div>` : ''}</section>`;
  },
  case: () => {
    const X = efEd(), K = X.case; if (!K) return `<section class="card"><h3>${_t("🔎 אין חקירה פתוחה")}</h3><p class="muted">${_t("בערך כל עשרה שבועות קורה משהו חשוד. נעדכן אותך.")}</p></section>`;
    const p = EF_PLOTS[K.p], known = K.order.slice(0, K.clues), over = !!K.done, w = (k, v) => EF_ATTR[k][1][v];
    return `<section class="card"><div class="eyebrow">${_t("תיק של שבוע")} ${K.w} · ${_t("תיקים שנפתרו:")} ${ef().solved}</div><h2>${p[0]} ${p[1]}</h2><p>${p[2]} ${_t("שמונה משלחות היו בבניין. רק אחת אשמה.")}</p>
      ${over ? `<div class="ef-verdict ${K.done === 'ok' ? 'ok' : 'bad'}">${K.done === 'ok' ? `<b>${_t("פתרת את התיק!")}</b> 💎 +${K.gain}` : K.done === 'bad' ? `<b>${_t("האשמת שווא.")}</b> ${_t("האשמה האמיתית:")} ${flag(K.sus[K.g].c)} ${esc(cname(K.sus[K.g].c))}` : `<b>${_t("התיק התקרר.")}</b> ${_t("האשמה האמיתית:")} ${flag(K.sus[K.g].c)} ${esc(cname(K.sus[K.g].c))}`}</div>` : ''}
      <div class="ef-clues">${known.map(k => k === 'wit' ? `<span>👁️ ${_t("עד/ה ראה/תה אחת מהשתיים:")} <b>${K.wit.map(i => esc(cname(K.sus[i].c))).join(' / ')}</b></span>` : `<span>${w(k, K.sus[K.g][k])[0]} ${EF_ATTR[k][0]}: <b>${w(k, K.sus[K.g][k])[1]}</b></span>`).join('')}
      ${over || K.clues >= 4 ? '' : `<button class="btn sm" data-ef="clue" ${X.en > 0 && S.edition.week > 0 ? '' : 'disabled'}>${_t("לחפש רמז")} 🔋</button>`}</div>
      <div class="ef-sus">${K.sus.map((s, i) => `<div class="${K.x.includes(i) ? 'out' : ''} ${over && i === K.g ? 'guilty' : ''}"><button class="ef-card" data-ef="cross" data-v="${i}" ${over ? 'disabled' : ''} aria-pressed="${K.x.includes(i)}">${flag(s.c, 'lg')}<b>${esc(cname(s.c))}</b>${['way', 'time', 'item'].map(k => `<small>${w(k, s[k])[0]} ${w(k, s[k])[1]}</small>`).join('')}</button>${over ? '' : `<button class="btn sm danger" data-ef="accuse" data-v="${i}">${_t("להאשים")}</button>`}</div>`).join('')}</div>
      ${over ? '' : `<p class="muted">${_t("לחיצה על כרטיס מסמנת שהמשלחת ירדה מהרשימה. ככל שפותרים עם פחות רמזים, מקבלים יותר השפעה. האשמה שגויה פוגעת באמון ובקשר.")}</p>`}</section>`;
  },
  poster: () => {
    const E = S.edition, X = efEd(), a = arDraft(), pub = X.art;
    return `<section class="card ef-art"><div>${arSVG(pub || a)}</div><div>${pub ? `<h2>${_t("זו הכרזה של")} ${E.year}</h2><p>${_t("היא מופיעה בעמוד התחרות. בשנה הבאה מעצבים חדשה.")}</p>` : `<h3>${_t("צבעים")}</h3><div class="ef-pal">${AR_PAL.map((p, i) => `<button class="${a.p === i ? 'on' : ''}" data-ef="pal" data-v="${i}" aria-label="${_t("צבעים")} ${i + 1}" style="background:linear-gradient(120deg, ${p[0]} 40%, ${p[1]} 40% 75%, ${p[2]} 75%)"></button>`).join('')}</div>
      <h3>${_t("צורה")}</h3><div class="ef-pal">${AR_SH.map(s => `<button class="${a.s === s[0] ? 'on' : ''}" data-ef="shape" data-v="${s[0]}">${s[1]}</button>`).join('')}</div>
      <h3>${_t("סלוגן")}</h3><input class="input" id="arT" maxlength="40" value="${esc(a.t)}" aria-label="${_t("סלוגן")}"><div class="ef-slg">${AR_SLOGANS().map(t => `<button class="cchip clickable" data-ef="slg" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <button class="btn primary big" data-ef="pub" ${E.hostCity && !E.cancelled ? '' : 'disabled'}>${_t("לחשוף לעולם")}</button>${E.hostCity ? '' : `<p class="muted">${_t("אפשר לחשוף אחרי שנבחרת העיר המארחת.")}</p>`}`}
      <button class="btn ghost" data-ef="dl">${_t("⬇️ להוריד את הכרזה")}</button></div></section>`;
  },
  hq: () => `<section class="card"><h3>${_t("🏗️ המטה שלך")}</h3><p class="muted">${_t("כל חדר שמשדרגים עוזר לך, ונשאר גם בשנים הבאות.")}</p><div class="ef-hq"><div class="ef-roof">⭐ ${_t("המטה של ה-EBU")}</div><div class="ef-rooms">${EF_UP.map(u => { const l = efUp(u.id), full = l >= u.max; return `<div class="ef-room ${l ? 'lit' : ''}"><span class="ci">${u.ic}</span><b>${u.n}</b><small>${u.d}</small><em aria-label="${_t("רמה")} ${l}/${u.max}">${'●'.repeat(l)}${'○'.repeat(u.max - l)}</em>${full ? `<span class="tag">${_t("הושלם")}</span>` : `<button class="btn sm" data-ef="build" data-v="${u.id}" ${ef().inf >= efCost(u) ? '' : 'disabled'}>${l ? _t("לשדרג") : _t("לבנות")} · 💎 ${efCost(u)}</button>`}</div>`; }).join('')}</div></div></section>`,
  friends: () => {
    const X = efEd(), L = [...new Set([...efParts(), ...Object.keys(ef().rel).filter(efOther)])].sort((a, b) => efRel(b) - efRel(a)), top = L.filter(c => efRel(c) >= 70);
    return `<section class="card"><h3>${_t("💛 חברות קרובות")}</h3><p class="muted">${_t("מדינה עם קשר של 70 ומעלה תעשה לך טובה אחת בשנה. זה מוריד 20 מהקשר.")}</p>${top.length ? top.map(c => `<div class="ef-fr">${flag(c)}<b>${esc(cname(c))}</b>${efRelBar(c)}<div>${X.fav[c] ? `<span class="tag">${_t("כבר עזרה השנה")}</span>` : EF_FAV.map(f => `<button class="btn sm" data-ef="fav" data-v="${f[0]}" data-c="${c}" ${S.edition.cancelled ? 'disabled' : ''}>${f[1]} ${f[2]} <small>${f[3]}</small></button>`).join('')}</div></div>`).join('') : `<p>${_t("עוד אין. קפה או ביקור רשמי יעזרו.")}</p>`}</section>
    <section class="card"><h3>${_t("כל המדינות")}</h3><p class="muted">${_t("בכל שנה חדשה הקשרים מתקררים קצת, אז כדאי לשמור עליהם.")}</p><div class="ef-all">${L.filter(c => !top.includes(c)).map(c => `<div>${flag(c)}<span>${esc(cname(c))}</span>${efRelBar(c)}</div>`).join('')}</div></section>`;
  },
};
function renderAction(tab) {
  if (!isEbu()) return `<div class="page-title"><h1>${_t("🚀 EBU בפעולה")}</h1></div><p class="muted">${_t("העמוד הזה פעיל רק כשאתה משחק בתור ה-EBU.")}</p>`;
  const t = EF_VIEW[tab] ? tab : '', X = efEd(), off = S.edition.week <= 0 || S.edition.cancelled;
  return `<div class="page-title"><h1>${_t("🚀 EBU בפעולה")}</h1><div class="ef-res"><span title="${_t("השפעה: מרוויחים בפעולות, ומשדרגים איתה את המטה")}">💎 <b>${ef().inf}</b> ${_t("השפעה")}</span>${off ? '' : `<span>🔋 <b>${X.en}/${efMaxEn()}</b> ${_t("פעולות השבוע")}</span>`}</div></div>
    <div class="tabs">${EF_TABS.map(([v, n]) => `<button class="${v === t ? 'on' : ''}" data-ef="tab" data-v="${v}">${n}</button>`).join('')}</div>${EF_VIEW[t]()}`;
}

// ---------- לחיצות ----------
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-ef]'); if (!b || !S || b.disabled) return; ev.preventDefault(); ev.stopPropagation(); if (!isEbu()) return;
  const a = b.dataset.ef, v = b.dataset.v, K = efEd().case;
  if (a === 'cam') { crHit(+v); return; }
  if (a === 'crGo' || a === 'crTry') { crStart(a === 'crGo'); return; }
  if (a === 'live') { efLiveAnswer(+v); return; }
  if (a === 'tab') { cr = cr && cr.over ? null : cr; go('action' + (v ? '/' + v : '')); return; }
  if (a === 'accuse') { const c = K && K.sus[+v]; if (c && !K.done) modal(`<h2>${flag(c.c)} ${_t("להאשים את")} ${esc(cname(c.c))}?</h2><p>${_t("יש רק הזדמנות אחת.")}</p><div class="modal-actions"><button class="btn danger" data-ef="accuseGo" data-v="${v}">${_t("כן, להאשים")}</button><button class="btn ghost" data-act="close">${_t("עוד לא")}</button></div>`); return; }
  if (a === 'dl') { const u = URL.createObjectURL(new Blob([arSVG(efEd().art || arDraft())], { type: 'image/svg+xml' })), l = document.createElement('a'); l.href = u; l.download = `poster-${S.edition.year}.svg`; l.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); return; }
  if (a === 'accuseGo') { closeModal(); efAccuse(+v); }
  else if (a === 'act') efAct(v);
  else if (a === 'quiz') efQuizAnswer(+v);
  else if (a === 'clue') efClue();
  else if (a === 'cross' && K) { const i = +v; K.x = K.x.includes(i) ? K.x.filter(x => x !== i) : [...K.x, i]; save(); }
  else if (a === 'pal') arDraft().p = +v; else if (a === 'shape') arDraft().s = v; else if (a === 'slg') arDraft().t = v;
  else if (a === 'pub') arPublish();
  else if (a === 'build') { const u = efBuild(v); if (u) { sfx.play('fanfare'); toast(`${u.ic} ${u.n}: ${u.d}`, 'big'); } }
  else if (a === 'fav') efFavour(b.dataset.c, v);
  else if (a === 'order') toast(efSetOrder($('#efO1').value, $('#efO2').value), 'big');
  rerender();
}, true);
document.addEventListener('change', ev => { const d = ev.target.dataset; if (!d) return; if (d.efsel) efPick[d.efsel] = ev.target.value; if ('efslow' in d) crSlow = ev.target.checked; });
document.addEventListener('input', ev => { if (ev.target.id === 'arT') { arDraft().t = ev.target.value; const p = document.querySelector('.ef-art .ef-poster'); if (p) p.outerHTML = arSVG(arDraft()); } });
document.addEventListener('keydown', ev => { if (cr && !cr.over && document.getElementById('crBox') && ev.key >= '1' && ev.key <= '6' && !ev.repeat) { ev.preventDefault(); ev.stopPropagation(); crHit(cr.order[+ev.key - 1]); } }, true);

// ---------- חיבורים ----------
{
  const _nav = navRoutes; navRoutes = function () { const r = _nav.apply(this, arguments); if (!isEbu()) return r; const i = r.findIndex(x => x[0] === 'ebu'); return [...r.slice(0, i + 1), ['action', _t("EBU בפעולה"), '🚀'], ...r.slice(i + 1)]; };
  const _rc = renderContest; renderContest = function () {
    let h = _rc.apply(this, arguments); if (!isEbu() || S.edition.cancelled) return h; const X = efEd(), s = crSlot();
    const top = efLiveHTML() + (S.edition.week === 0 && s && X.dir[s] == null ? `<a class="ef-hotlink" href="#action/control">🎛️ ${_t("לביים את השידור הזה בחדר הבקרה")}</a>` : '') + efOrderHTML();
    const i = h.indexOf('<section class="card stagecard'); if (top) h = i < 0 ? top + h : h.slice(0, i) + top + h.slice(i);
    if (X.art) h = h.replace('<div class="page-title">', `<div class="page-title ef-titled"><div class="ef-mini">${arSVG(X.art)}</div>`); return h;
  };
  const _ed = ebuDashHTML; ebuDashHTML = function () { const h = _ed.apply(this, arguments); if (!isEbu() || S.edition.cancelled) return h; const X = efEd(), w = S.edition.week; return `<section class="card ef-dash"><div class="card-head"><h3>${_t("🚀 EBU בפעולה")}</h3><a class="btn sm primary" href="#action">${_t("קדימה")}</a></div><p>${w > 0 ? `🔋 <b>${X.en}/${efMaxEn()}</b> ${_t("פעולות השבוע")} · ` : ''}💎 <b>${ef().inf}</b> ${_t("השפעה")} · 🎯 <b>${X.ms.filter(m => m.done).length}/${X.ms.length}</b> ${_t("משימות")}${X.case && !X.case.done && w > 0 ? ` · 🔎 ${_t("יש חקירה פתוחה")}` : ''}</p></section>` + h; };
  const _r = render; render = function () { clearTimeout(efLiveT); const x = _r.apply(this, arguments); if (cr && !cr.over) { if (document.getElementById('crBox')) { if (cr.i >= 0) crPaint(); } else crDrop(); } return x; };
}
