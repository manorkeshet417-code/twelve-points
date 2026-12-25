// ===== קידום: הופעות מעריצים ופעולות שמעלות את הסיכויים לנצח =====
const PROMO_BUDGET = 1000000;
const ACTS_PER_WEEK = 2;
const PARTY_HOSTS = ['nl', 'gb', 'es', 'il', 'lv', 'de', 'se', 'gr', 'pl', 'pt', 'it', 'fr'];
const PARTY_NAMES = [_t("מסיבת הפרה-פארטי של"), _t("ערב המעריצים של"), _t("קונצרט האוהדים של"), _t("פסטיבל המעריצים של"), _t("מסיבת הרחוב של")];

const PARTY_VERSIONS = [
  { id: 'orig', icon: '🎵', n: _t("הגרסה המקורית"), d: _t("בטוח ויציב."), risk: 0, t: .7, j: .3 },
  { id: 'acoustic', icon: '🎸', n: _t("גרסה אקוסטית"), d: _t("השופטים אוהבים – אבל צריך קול חזק."), risk: 8, t: .5, j: 1, vocal: true },
  { id: 'medley', icon: '🪩', n: _t("מחרוזת עם להיט ישן"), d: _t("הקהל משתגע – אבל מסוכן."), risk: 16, t: 1.4, j: 0 },
];
const PARTY_MOVES = [
  { id: 'crowd', icon: '🙌', n: _t("לרדת לקהל"), d: _t("הקהל מרגיש חלק מההופעה."), t: .45, j: 0 },
  { id: 'speech', icon: '🗣️', n: _t("כמה מילים בשפה המקומית"), d: _t("המדינות באזור יאהבו אותך יותר."), t: .1, j: 0, region: 2 },
  { id: 'outfit', icon: '👗', n: _t("תלבושת מטורפת"), d: _t("הימור: או שמדברים עליך או שצוחקים עליך."), t: 0, j: 0, wild: true },
  { id: 'duet', icon: '🎤', n: _t("דואט עם נציג/ה אחר/ת"), d: _t("רגע מרגש שהעיתונאים אוהבים."), t: .35, j: .3 },
];

const PROMOS = [
  { id: 'video', icon: '🎬', n: _t("קליפ רשמי בהפקה גדולה"), d: _t("מעלה את הפופולריות אצל הקהל."), cost: 250000, max: 1, needSong: true,
    run: () => ({ tele: rnd(2, 4), text: `${_t("הקליפ צבר")} ${ri(1, 6)} ${_t("מיליון צפיות בשבוע הראשון")}`, news: true }) },
  { id: 'tiktok', icon: '📱', n: _t("קמפיין ברשתות + אתגר טיקטוק"), d: _t("זול, ויש סיכוי שיהפוך ויראלי."), cost: 80000, max: 3, needSong: true,
    run: () => chance(.22) ? { tele: 3.5, text: _t("🔥 האתגר הפך ויראלי! מיליוני סרטונים ברחבי העולם"), news: true, viral: true } : { tele: rnd(.4, 1.3), text: `${_t("האתגר צבר")} ${ri(20, 400)} ${_t("אלף סרטונים")}` } },
  { id: 'radio', icon: '📻', n: _t("סבב ראיונות ברדיו ובטלוויזיה"), d: _t("קצת יותר מוכרות אצל הקהל והשופטים."), cost: 40000, max: 4,
    run: () => ({ tele: rnd(.3, .8), jury: rnd(.2, .5), text: `${ri(4, 15)} ${_t("ראיונות ב-")}${ri(3, 8)} ${_t("מדינות")}` }) },
  { id: 'coach', icon: '🎼', n: _t("מאמן ווקאלי בינלאומי"), d: _t("משפר את הקול – השופטים שמים לב."), cost: 120000, max: 3,
    run: e => { const v = rnd(3, 6); e.vocal = clamp(e.vocal + v, 0, 99); return { text: `${_t("הקול השתפר (+")}${v.toFixed(1)} ${_t("לציון הקול)")}` }; } },
  { id: 'choreo', icon: '💃', n: _t("כוריאוגרף ובמאי במה"), d: _t("הופעה מלוטשת יותר על הבמה."), cost: 150000, max: 1,
    run: e => { const v = rnd(5, 10); e.exec += v; return { text: `${_t("ההופעה מלוטשת יותר (+")}${v.toFixed(1)} ${_t("לביצוע)")}` }; } },
  { id: 'tour', icon: '✈️', n: _t("סיבוב קידום באזור"), d: _t("המדינות באזור שתבחר יצביעו לך יותר."), cost: 200000, max: 3, region: true,
    run: (e, r) => ({ region: [r, rnd(5, 8)], text: `${_t("סיבוב הופעות ב")}${REGION_NAMES[r]}`, news: true }) },
  { id: 'remix', icon: '🎛️', n: _t("רענון לשיר (Revamp)"), d: _t("מסוכן: יכול לשפר מאוד – או לקלקל. רק עד שבוע 7."), cost: 180000, max: 1, until: 7, needSong: true,
    run: e => { const v = rnd(-5, 10); e.songQ = clamp(e.songQ + v, 0, 99); return { text: v >= 0 ? `${_t("הגרסה החדשה טובה יותר (+")}${v.toFixed(1)} ${_t("לאיכות השיר)")}` : `${_t("הגרסה החדשה פחות טובה (")}${v.toFixed(1)} ${_t("לאיכות השיר) 😬")}`, news: true, good: v >= 0 }; } },
  { id: 'meet', icon: '🤝', n: _t("מפגש מעריצים בעיר המארחת"), d: _t("רק בשבועיים האחרונים לפני התחרות."), cost: 60000, max: 2, from: 2,
    run: () => ({ tele: rnd(.8, 1.6), text: `${ri(1, 5)} ${_t("אלף מעריצים הגיעו לפגוש אותך")}` }) },
  { id: 'focus', icon: '🧪', n: _t("קבוצת מיקוד לבמה"), d: _t("משפרת את ההופעה ומראה איפה אתה עומד."), cost: 70000, max: 1, from: 6,
    run: e => { e.exec += rnd(2, 4); const r = expectedRank(); return { text: `${_t("קבוצת המיקוד מדרגת אותך במקום")} ${r.rank} ${_t("מתוך")} ${r.n}` }; } },
];
const PMAP = Object.fromEntries(PROMOS.map(p => [p.id, p]));

// ---------- מצב ----------
function ensurePromo() {
  const E = S && S.edition; if (!E || !E.my) return;
  if (!E.my.promo) E.my.promo = { log: [], uses: {}, weekActs: {} };
  if (E.my.budget == null) E.my.budget = PROMO_BUDGET;
  if (!E.my.boost) E.my.boost = { tele: 0, jury: 0, regions: {} };
  if (!E.botBoost) E.botBoost = {};
  if (!E.parties) E.parties = genParties();
}
function genParties() {
  const E = S.edition;
  const hosts = shuffle(PARTY_HOSTS.filter(c => c !== E.host));
  return [10, 8, 6, 5, 4, 3].filter(w => w < E.week || E.week === 48).map((w, i) => {
    const c = hosts[i], city = c === 'il' ? _t("תל אביב") : CMAP[c].cities[0];
    return { id: i + 1, c, city, week: w, name: `${PARTY_NAMES[i % PARTY_NAMES.length]} ${city}`, cost: ri(3, 9) * 10000, crowd: ri(15, 60) * 100, signed: false, done: false, result: null, lineup: null };
  });
}
// קידום עוזר, אבל כל פעולה נוספת עוזרת קצת פחות
function boostEff(x, cap) { return x > 0 ? cap * (1 - Math.exp(-x / cap)) : x; }
function promoBoost(e) {
  const E = S.edition; if (!E) return { j: 0, t: 0 };
  const bot = E.botBoost ? E.botBoost[e.c] || 0 : 0;
  if (e.c !== S.player || !E.my || !E.my.boost) return { j: (e.camp || 0) * .5, t: bot + (e.camp || 0) };
  return { j: boostEff(E.my.boost.jury || 0, 3), t: boostEff(E.my.boost.tele || 0, 5) + bot };
}
function expectedRank() {
  const E = S.edition, me = S.player;
  const list = participants(true).map(c => E.entries[c]).filter(e => e && e.song && e.genre);
  const sc = e => (juryAppeal(e) + teleAppeal(e)) / 2 + (e.c === me ? Object.values(E.my.boost.regions).reduce((a, b) => a + b, 0) * .25 : 0);
  const sorted = list.slice().sort((a, b) => sc(b) - sc(a));
  return { rank: sorted.findIndex(e => e.c === me) + 1, n: sorted.length };
}
function money(n) { return n >= 1e6 ? `€${(n / 1e6).toFixed(2)}M` : `€${Math.round(n / 1000)}K`; }
function actsLeft() { const E = S.edition; return ACTS_PER_WEEK - (E.my.promo.weekActs[E.week] || 0); }
function buzz() { const b = S.edition.my.boost; return b.tele + b.jury + Object.values(b.regions).reduce((a, x) => a + x, 0) * .3; }

// ---------- פעולות ----------
function promoBlock(p) {
  const E = S.edition, e = E.entries[S.player], my = E.my;
  if (!playerIn()) return _t("לא משתתפים השנה");
  if (!e || !e.artist) return _t("צריך קודם אמן");
  if (p.needSong && !e.song) return _t("צריך קודם שיר");
  if ((my.promo.uses[p.id] || 0) >= p.max) return _t("נוצל");
  if (my.budget < p.cost) return _t("אין מספיק תקציב");
  if (actsLeft() <= 0) return _t("נגמרו הפעולות לשבוע");
  if (p.until && E.week < p.until) return `${_t("רק עד שבוע")} ${p.until}`;
  if (p.from && E.week > p.from) return `${_t("זמין משבוע")} ${p.from}`;
  if (E.week <= 0) return _t("התחרות כבר התחילה");
  return null;
}
function doPromo(id, opt) {
  const E = S.edition, my = E.my, p = PMAP[id], e = E.entries[S.player];
  const why = promoBlock(p); if (why) return { err: why };
  if (p.region && (!opt || (my.boost.regions[opt] && my.promo.toured && my.promo.toured.includes(opt)))) return { err: _t("בחר אזור שעוד לא ביקרת בו") };
  my.budget -= p.cost;
  my.promo.uses[id] = (my.promo.uses[id] || 0) + 1;
  my.promo.weekActs[E.week] = (my.promo.weekActs[E.week] || 0) + 1;
  const r = p.run(e, opt);
  if (r.tele) my.boost.tele += r.tele;
  if (r.jury) my.boost.jury += r.jury;
  if (r.region) { my.boost.regions[r.region[0]] = (my.boost.regions[r.region[0]] || 0) + r.region[1]; my.promo.toured = [...(my.promo.toured || []), r.region[0]]; }
  my.promo.log.unshift({ week: E.week, icon: p.icon, n: p.n, text: r.text, cost: p.cost });
  if (r.viral) my.promo.viral = true;
  if (r.news) newsPromo(p, r, opt);
  save();
  return r;
}
function signParty(id) {
  const E = S.edition, p = E.parties.find(x => x.id === id), e = E.entries[S.player];
  if (!playerIn() || !e || !e.song) return { err: _t("צריך שיר כדי להופיע") };
  if (p.signed || p.done || E.week < p.week) return { err: _t("אי אפשר להירשם") };
  if (E.my.budget < p.cost) return { err: _t("אין מספיק תקציב לטיסה ולהפקה") };
  E.my.budget -= p.cost; p.signed = true;
  E.my.promo.log.unshift({ week: E.week, icon: '🎟️', n: `${_t("נרשמת ל")}${p.name}`, text: `${_t("ההופעה בשבוע")} ${p.week}`, cost: p.cost });
  save(); return { ok: true };
}
function partyLineup(p) {
  const E = S.edition;
  if (!p.lineup) {
    p.lineup = shuffle(participants(true).filter(c => c !== S.player && E.entries[c] && E.entries[c].revealedSong)).slice(0, ri(8, 14));
    p.lineup.forEach(c => E.botBoost[c] = (E.botBoost[c] || 0) + rnd(.2, 1));
  }
  return p.lineup;
}
function performParty(id, verId, moveId) {
  const E = S.edition, my = E.my, p = E.parties.find(x => x.id === id), e = E.entries[S.player];
  const v = PARTY_VERSIONS.find(x => x.id === verId), m = PARTY_MOVES.find(x => x.id === moveId);
  partyLineup(p);
  let score = e.vocal * .55 + rnd(0, 55) - v.risk + (v.vocal ? (e.vocal - 70) * .4 : 0);
  const rating = score >= 70 ? 'perfect' : score >= 46 ? 'good' : 'weak';
  const mult = rating === 'perfect' ? 1.5 : rating === 'good' ? 1 : .25;
  let mt = m.t, mj = m.j;
  if (m.wild) mt = chance(.55) ? 1.1 : -.4;
  const tele = (v.t + mt) * mult, jury = (v.j + mj) * mult;
  my.boost.tele += tele; my.boost.jury += jury;
  let regionGain = 0;
  if (m.region) { regionGain = m.region * mult; const r = CMAP[p.c].r; my.boost.regions[r] = (my.boost.regions[r] || 0) + regionGain; }
  const crowd = clamp(Math.round(score + rnd(5, 20)), 20, 100);
  p.done = true;
  p.result = { rating, tele, jury, regionGain, ver: verId, move: moveId, crowd, wildHit: m.wild ? mt > 0 : null };
  my.promo.log.unshift({ week: E.week, icon: '🎤', n: `${_t("הופעה ב")}${p.name}`, text: `${ratingText(rating)} · ${v.n} · ${m.n}`, cost: 0 });
  newsParty(p);
  save();
  return p.result;
}
function ratingText(r) { return r === 'perfect' ? _t("⭐⭐⭐ מושלם") : r === 'good' ? _t("⭐⭐ טוב") : _t("⭐ חלש"); }

// ---------- חיבור למנוע ----------
function promoTasks(t) {
  const E = S.edition; ensurePromo();
  if (!playerIn() || E.week <= 0) return;
  for (const p of E.parties) if (p.signed && !p.done && p.week === E.week) t.push({ id: 'party', title: `${_t("להופיע ב")}${p.name}`, deadline: p.week, page: 'promo' });
}
function promoWeek(w) {
  const E = S.edition; ensurePromo();
  for (const p of E.parties) {
    if (p.week !== w || p.done) continue;
    partyLineup(p);
    if (!p.signed) { p.done = true; newsParty(p); }
  }
}

// ---------- חדשות ----------
function newsPromo(p, r, opt) {
  const E = S.edition, me = S.player, e = E.entries[me];
  let title, lead, body;
  if (p.id === 'video') { title = `${e.artist} ${_t("משחרר/ת קליפ ענק ל")}${q(e.song)}`; lead = r.text; body = [`${broadcaster(me)} ${_t("השקיעה")} ${money(p.cost)} ${_t("בהפקת הקליפ.")}`, `${_t("הקליפ צולם")} ${pick([_t("בשלושה מקומות שונים"), _t("עם מאות ניצבים"), _t("בטכניקת וואן-שוט"), _t("עם אפקטים קולנועיים")])}.`, STATS([[_t("צפיות"), `${ri(1, 6)}M`], [_t("לייקים"), `${ri(80, 600)}K`], [_t("שיתופים"), `${ri(10, 90)}K`]]), social('hype', 3, { c: me, a: e.artist, s: e.song })]; }
  else if (p.id === 'tiktok') { title = `${_t("ויראלי! האתגר של")} ${cname(me)} ${_t("כובש את הרשת")}`; lead = _t("מיליוני סרטונים עם הריקוד של השיר."); body = [`${_t("האתגר של")} ${q(e.song)} ${_t("התפוצץ ברשתות: כוכבים, ספורטאים ואפילו פוליטיקאים מצטרפים.")}`, STATS([[_t("סרטונים"), `${ri(1, 9)}M`], [_t("צפיות"), `${ri(100, 900)}M`]]), social('hype', 4, { c: me, a: e.artist, s: e.song })]; }
  else if (p.id === 'tour') { title = `${e.artist} ${_t("יוצא/ת לסיבוב קידום ב")}${REGION_NAMES[opt]}`; lead = _t("הופעות, ראיונות ומפגשים עם מעריצים."); body = [`${e.artist} ${_t("יבקר/תבקר ב-")}${ri(3, 6)} ${_t("ערים ב")}${REGION_NAMES[opt]} ${_t("כדי לקדם את")} ${q(e.song)}.`, Q(hod(me), _t("אנחנו רוצים שכל מדינה תכיר אותנו לפני ההצבעה.")), social('mix', 3, { c: me, a: e.artist })]; }
  else if (p.id === 'remix') { title = `${cname(me)} ${_t("מציגה גרסה חדשה ל")}${q(e.song)}`; lead = r.good ? _t("האוהדים: \"הרבה יותר טוב!\"") : _t("האוהדים: \"למה נגעתם בזה?!\""); body = [`${_t("המשלחת חשפה גרסה מעודכנת לשיר, עם")} ${pick([_t("פזמון חדש"), _t("שינוי סולם בסוף"), _t("הפקה מודרנית יותר"), _t("פתיחה דרמטית")])}.`, social(r.good ? 'hype' : 'neg', 4, { c: me, s: e.song })]; }
  else return;
  addNews('promo', me, title, lead, body, { mine: true, big: !!r.viral, tags: [_t("קידום"), _t("המשלחת שלך")] });
}
function newsParty(p) {
  const E = S.edition, me = S.player, R = p.result;
  const lu = p.lineup || [];
  const hl = shuffle(lu).slice(0, 3);
  const body = [
    `${p.name} ${_t("התקיים מול")} ${p.crowd.toLocaleString(LOCALE)} ${_t("מעריצים,")} ${E.week} ${_t("שבועות לפני התחרות ב")}${hostPlace()}.`,
    STATS([[_t("נציגים על הבמה"), lu.length + (R ? 1 : 0)], [_t("קהל"), p.crowd.toLocaleString(LOCALE)], [_t("שעות הופעה"), ri(3, 5)]]),
  ];
  if (R) {
    const e = E.entries[me], v = PARTY_VERSIONS.find(x => x.id === R.ver), m = PARTY_MOVES.find(x => x.id === R.move);
    body.push(H(`${cname(me)}: ${ratingText(R.rating)}`), `${e.artist} ${_t("ביצע/ה את")} ${q(e.song)} ${_t("ב")}${v.n}${m ? ` ${_t("ו")}${m.id === 'crowd' ? _t("ירד/ה לקהל באמצע השיר") : m.id === 'speech' ? _t("דיבר/ה עם הקהל בשפה המקומית") : m.id === 'outfit' ? (R.wildHit ? _t("עלה/תה בתלבושת שכולם מדברים עליה") : _t("עלה/תה בתלבושת שקצת הצחיקה את הקהל")) : _t("הזמין/ה נציג/ה אחר/ת לדואט מרגש")}` : ''}.`,
      R.rating === 'perfect' ? _t("זה היה רגע השיא של הערב – הקהל שר כל מילה.") : R.rating === 'good' ? _t("הופעה טובה ויציבה שקיבלה תשואות חמות.") : _t("היו כמה זיופים והקהל היה מאופק."));
  }
  body.push(H(_t("עוד רגעים מהערב")), ...hl.map(c => `${cname(c)} – ${E.entries[c].artist}: ${pick([_t("הופעה אנרגטית שהקפיצה את כולם"), _t("בלדה שהשתיקה את האולם"), _t("קצת חלש בהשוואה לגרסת האולפן"), _t("הפתעה של הערב"), _t("הקהל ביקש הדרן")])}.`),
    lu.length ? H(_t("הליין-אפ המלא")) : '', lu.length ? LIST(lu.map(c => `${cname(c)} – ${E.entries[c].artist}`)) : '', social(R && R.rating === 'weak' ? 'mix' : 'hype', 3, R ? { c: me, a: E.entries[me].artist } : {}));
  const title = R ? (R.rating === 'perfect' ? `${E.entries[me].artist} ${_t("גנב/ה את ההצגה ב")}${p.name}` : R.rating === 'good' ? `${p.name}${_t(": ערב מלא כוכבים, ו")}${cname(me)} ${_t("בתוכם")}` : `${_t("ערב קשה ל")}${cname(me)} ${_t("ב")}${p.name}`) : `${p.name}: ${lu.length} ${_t("נציגים על במה אחת")}`;
  addNews('fans', R ? me : p.c, title, `${lu.length + (R ? 1 : 0)} ${_t("נציגים הופיעו מול אלפי מעריצים ב")}${p.city}.`, body.filter(Boolean), { mine: !!R, list: R ? [me, ...lu] : lu, tags: [_t("הופעת מעריצים")] });
}

// ---------- עמוד ----------
function renderPromo() {
  ensurePromo();
  const E = S.edition, me = S.player, my = E.my, e = E.entries[me];
  const er = e && e.song && e.genre ? expectedRank() : null;
  const regions = [...new Set(participants(true).map(c => CMAP[c].r))];
  const head = `<div class="page-title"><h1>${_t("🚀 קידום")}</h1><p class="muted">${_t("הופעות מעריצים ופעולות שמעלות את הסיכויים שלך לנצח. כל דבר עולה כסף, ומותר עד")} ${ACTS_PER_WEEK} ${_t("פעולות קידום בשבוע.")}</p></div>`;
  if (!playerIn()) return head + `<section class="card"><p class="muted">${esc(cname(me))} ${_t("לא משתתפת השנה")}${E.plan[me].decision === 'pending' ? _t(" (עוד לא אישרת השתתפות)") : ''}${_t(". אין מה לקדם.")}</p></section>`;
  const stats = `<section class="card promo-head">
    <div class="ph"><small>${_t("תקציב")}</small><b>${money(my.budget)}</b><i class="pb"><span style="width:${Math.round(100 * my.budget / PROMO_BUDGET)}%"></span></i></div>
    <div class="ph"><small>${_t("פעולות השבוע")}</small><b>${E.week > 0 ? Math.max(0, actsLeft()) : 0} ${_t("מתוך")} ${ACTS_PER_WEEK}</b></div>
    <div class="ph"><small>${_t("באזז 🔥")}</small><b>+${buzz().toFixed(1)}</b></div>
    <div class="ph"><small>${_t("מקום משוער")}</small><b>${er ? `${er.rank} ${_t("מתוך")} ${er.n}` : '—'}</b></div>
  </section>`;
  if (!e || !e.artist) return head + stats + `<section class="card"><p class="muted">${_t("כדי לקדם צריך קודם אמן. בחר אותו בעמוד \"המשלחת שלי\".")}</p></section>`;
  const parties = `<section class="card"><h2>${_t("🎤 הופעות מעריצים")}</h2><p class="muted">${_t("הירשם, טוס, ובחר איך להופיע. הופעה טובה מעלה את התמיכה של הקהל – הופעה חלשה כמעט לא עוזרת.")}</p>
    <div class="party-grid">${E.parties.map(p => {
      const st = p.done ? (p.result ? `<span class="tag green">${ratingText(p.result.rating)}</span>` : `<span class="tag dim">${_t("התקיימה בלעדיך")}</span>`) : p.signed ? (E.week === p.week ? `<button class="btn primary sm" data-act="partyGo" data-v="${p.id}">${_t("עלה לבמה! 🎤")}</button>` : `<span class="tag cyan">${_t("רשום/ה ✓")}</span>`) : E.week >= p.week && E.week > 0 ? `<button class="btn sm" data-act="partySign" data-v="${p.id}" ${!e.song || my.budget < p.cost ? 'disabled' : ''}>${_t("הירשם ·")} ${money(p.cost)}</button>` : `<span class="tag dim">${_t("עבר")}</span>`;
      return `<div class="party ${p.signed && !p.done ? 'signed' : ''} ${p.done ? 'done' : ''}">${flag(p.c, 'lg')}<div class="pinfo"><b>${esc(p.name)}</b><small>${_t("שבוע")} ${p.week} · ${fmtDate(weekDate(p.week))} · ${p.crowd.toLocaleString(LOCALE)} ${_t("מקומות")}</small></div>${st}</div>`;
    }).join('')}</div>${!e.song ? `<p class="hint">${_t("צריך שיר כדי להירשם להופעות.")}</p>` : ''}</section>`;
  const acts = `<section class="card"><h2>${_t("📣 פעולות קידום")}</h2>
    <div class="promo-grid">${PROMOS.map(p => {
      const why = promoBlock(p), used = my.promo.uses[p.id] || 0;
      return `<div class="pcard2 ${why ? 'off' : ''}"><div class="pc-top"><span class="pc-ic">${p.icon}</span><span class="pc-cost">${money(p.cost)}</span></div>
        <b>${p.n}</b><small>${p.d}</small><small class="muted">${_t("שימושים:")} ${used}/${p.max}</small>
        ${p.region ? `<select class="input sm" id="tourRegion">${regions.filter(r => !(my.promo.toured || []).includes(r)).map(r => `<option value="${r}">${REGION_NAMES[r]}</option>`).join('')}</select>` : ''}
        <button class="btn ${why ? 'ghost' : 'primary'} sm" data-act="promoDo" data-v="${p.id}" ${why ? 'disabled' : ''}>${why || _t("בצע")}</button></div>`;
    }).join('')}</div></section>`;
  const tours = Object.entries(my.boost.regions);
  const log = `<section class="card"><h3>${_t("📒 יומן הקידום")}</h3>
    ${tours.length ? `<div class="chips" style="margin-bottom:10px">${tours.map(([r, v]) => `<span class="tag cyan">${REGION_NAMES[r]} +${v.toFixed(1)}</span>`).join('')}</div>` : ''}
    ${my.promo.log.length ? `<div class="plog">${my.promo.log.map(l => `<div><span>${l.icon}</span><div><b>${esc(l.n)}</b><small>${esc(l.text)} ${_t("· שבוע")} ${l.week}${l.cost ? ` · ${money(l.cost)}` : ''}</small></div></div>`).join('')}</div>` : `<p class="muted">${_t("עוד לא עשית כלום. כל פעולה תופיע כאן.")}</p>`}</section>`;
  return head + stats + parties + acts + log;
}

// הופעה בהופעת מעריצים – בחירות ותוצאה
let partySel = { ver: 'orig', move: 'crowd' };
function partyModal(id) {
  const E = S.edition, p = E.parties.find(x => x.id === id), e = E.entries[S.player];
  const lu = partyLineup(p);
  modal(`<div class="locked"></div><h2>🎤 ${esc(p.name)}</h2>
    <p class="muted">${p.crowd.toLocaleString(LOCALE)} ${_t("מעריצים מחכים. מופיעים הערב גם:")} ${lu.slice(0, 6).map(cname).join(', ')}${lu.length > 6 ? ` ${_t("ועוד")} ${lu.length - 6}` : ''}.</p>
    <p>${esc(e.artist)} – "${esc(e.song)}${_t("\" · קול")} ${Math.round(e.vocal)}</p>
    <h3>${_t("איזו גרסה לשיר?")}</h3>
    <div class="opt-grid">${PARTY_VERSIONS.map(v => `<button class="opt ${partySel.ver === v.id ? 'on' : ''}" data-act="partyVer" data-v="${v.id}"><span>${v.icon}</span><b>${v.n}</b><small>${v.d}</small></button>`).join('')}</div>
    <h3>${_t("מה עוד?")}</h3>
    <div class="opt-grid">${PARTY_MOVES.map(m => `<button class="opt ${partySel.move === m.id ? 'on' : ''}" data-act="partyMove" data-v="${m.id}"><span>${m.icon}</span><b>${m.n}</b><small>${m.d}</small></button>`).join('')}</div>
    <div class="modal-actions"><button class="btn primary big" data-act="partyPerform" data-v="${id}">${_t("עולים לבמה! 🎶")}</button><button class="btn ghost" data-act="close">${_t("אחר כך")}</button></div>`);
}
function partyResultModal(p) {
  const R = p.result, e = S.edition.entries[S.player];
  modal(`<div class="party-res ${R.rating}">
    <div class="stars">${R.rating === 'perfect' ? '⭐⭐⭐' : R.rating === 'good' ? '⭐⭐' : '⭐'}</div>
    <h2>${R.rating === 'perfect' ? _t("הופעה מושלמת!") : R.rating === 'good' ? _t("הופעה טובה!") : _t("הופעה חלשה...")}</h2>
    <p>${esc(e.artist)} ${_t("ב")}${esc(p.name)}</p>
    <div class="crowd"><span>${_t("תגובת הקהל")}</span><div class="cbar"><i style="--v:${R.crowd}%"></i></div></div>
    <div class="art-stats"><div><b>${R.tele >= 0 ? '+' : ''}${R.tele.toFixed(1)}</b><small>${_t("תמיכת קהל")}</small></div><div><b>+${R.jury.toFixed(1)}</b><small>${_t("שופטים")}</small></div>${R.regionGain ? `<div><b>+${R.regionGain.toFixed(1)}</b><small>${REGION_NAMES[CMAP[p.c].r]}</small></div>` : ''}</div>
    ${R.wildHit === false ? `<p class="muted">${_t("התלבושת לא עבדה הפעם 😅")}</p>` : R.wildHit ? `<p>${_t("התלבושת הפכה לשיחת היום! 🔥")}</p>` : ''}
    <div class="modal-actions center"><button class="btn primary" data-act="close">${_t("מעולה")}</button></div></div>`);
}

function onPromoAction(a, b) {
  const v = b.dataset.v;
  switch (a) {
    case 'promoDo': {
      const r = doPromo(v, PMAP[v].region ? ($('#tourRegion') || {}).value : null);
      if (r.err) toast(r.err, 'err'); else toast(`${PMAP[v].icon} ${esc(r.text)}`, r.viral ? 'big' : '');
      rerender(); return true;
    }
    case 'partySign': { const r = signParty(+v); toast(r.err || _t("🎟️ נרשמת! בשבוע ההופעה תעלה לבמה"), r.err ? 'err' : ''); rerender(); return true; }
    case 'partyGo': partySel = { ver: 'orig', move: 'crowd' }; partyModal(+v); return true;
    case 'partyVer': partySel.ver = v; $$('[data-act="partyVer"]').forEach(x => x.classList.toggle('on', x === b)); return true;
    case 'partyMove': partySel.move = v; $$('[data-act="partyMove"]').forEach(x => x.classList.toggle('on', x === b)); return true;
    case 'partyPerform': { performParty(+v, partySel.ver, partySel.move); const p = S.edition.parties.find(x => x.id === +v); partyResultModal(p); rerender(); return true; }
  }
  return false;
}
