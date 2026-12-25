// ===== ביטולים: כל החלטה של המשלחת שאפשר לחזור ממנה, עם המחיר שלה =====
const undoN = () => { const E = S.edition; E.un = E.un || {}; return E.un; };
const undoMoney = v => `€${Math.round(v / 1e3)}K`;
function undoNews(cat, title, lead, body, k) { // כתבה + סימון לנובה שיש על מה לכתוב
  const E = S.edition; addNews(cat, S.player, title, lead, body, { mine: true, big: true, tags: [_t("שינוי החלטה"), _t("המשלחת שלך")] }); E.nvC = { k, w: E.week };
}
// כל שורה: id, אייקון, מה מבטלים, מה יקרה, מחיר (כסף מהתקציב בבית, תמיכה), ומה עושים
function undoList() {
  const E = S.edition, me = S.player, my = E.my, L = [], C = cname(me); if (!my || E.cancelled || E.week <= 0 || isEbu() || me === 'eu') return L;
  const pl = E.plan[me], e = E.entries[me], w = E.week, N = nat(), used = undoN(), swaps = used.swap || 0, B = E.boy;
  const add = (id, ic, n, d, o) => L.push({ id, ic, n, d, cost: 0, sup: 0, ...o });
  if (pl.decision === 'no' && !pl.never && !pl.excluded && w > 22 && !E.semis && !(used.back >= 1))
    add('back', '🔙', _t("לבטל את הפרישה"), _t("המדינה חוזרת לתחרות של השנה."), { cost: 5e4, go() {
      if (B && B.allies) B.allies = B.allies.filter(c => c !== me);
      used.back = (used.back || 0) + 1; delete pl.boycott; pl.kind = S.lastYear.includes(me) ? 'continue' : S.ever.includes(me) ? 'return' : 'debut'; pl.stage = null;
      if (needSign(me)) { pl.decision = 'pending'; pl.announced = false; } else playerConfirm();
      undoNews('part', nf(_t("תפנית: {c} חוזרת בה מהפרישה"), { c: C }), _t("המשלחת הודיעה שהיא בכל זאת רוצה להשתתף."), [nf(_t("{b} ביטלה את ההודעה הקודמת שלה."), { b: broadcaster(me) }), Q(director(me), _t("טעינו כשוויתרנו מהר מדי. אנחנו כאן.")), social('hype', 3, { c: me })], 'back');
    } });
  if (pl.decision === 'pending' && pl.stage) add('stage', '📣', _t("לבטל את ההצהרה לעיתונות"), _t("ההצהרה על ההשתתפות נמחקת, ואפשר לפרסם אחרת."), { go() { pl.stage = null; } });
  if (pl.decision === 'yes') {
    if (w > 30 && !e && !my.nfResult) add('part', '✅', _t("לבטל את אישור ההשתתפות"), _t("חוזרים למצב \"עוד לא החלטנו\". גם שיטת הבחירה מתבטלת."), { sup: -3, go() {
      if (pl.stage === 'near_withdraw' && my.boost) my.boost.tele -= 1.5;
      pl.decision = 'pending'; pl.announced = false; pl.announceWeek = null; pl.stage = null; my.method = null; my.lineup = null;
      undoNews('part', nf(_t("{c} מקפיאה את ההשתתפות"), { c: C }), _t("האישור שכבר ניתן בוטל, וההחלטה חוזרת לשולחן."), [nf(_t("{b} ביקשה עוד זמן לחשוב."), { b: broadcaster(me) }), _t("ההחלטה הסופית צריכה להתקבל עד שבוע 30."), social('neg', 3, { c: me })], 'part');
    } });
    if (my.method && !e && !my.nfResult && w > 10) add('method', my.method === 'internal' ? '🔒' : '📺', my.method === 'internal' ? _t("לבטל את הבחירה הפנימית") : _t("לבטל את הגמר הארצי"), _t("בוחרים מחדש איך לבחור את הנציג."), { cost: my.method === 'internal' ? 0 : 1e5, sup: my.method === 'internal' ? 0 : -4, go() {
      const nm = my.method !== 'internal' && my.nfName; my.method = null; my.lineup = null; my.nfResult = null;
      if (nm) undoNews('select', nf(_t("{n} בוטל"), { n: nm }), nf(_t("{c} תבחר את הנציג שלה בדרך אחרת."), { c: C }), [_t("המתמודדים קיבלו את ההודעה בטלפון."), Q(hod(me), _t("זו החלטה לא נעימה, אבל היא נכונה.")), social('neg', 3, { c: me })], 'nf');
    } });
    if (my.nfResult && e && w > 10 && swaps < 2) add('nfres', '🗳️', _t("לבטל את תוצאות הגמר הארצי"), _t("הזוכה כבר לא מייצג/ת אתכם, ובוחרים שיטה מחדש. הקהל בבית יכעס."), { cost: 2e5, sup: -12, go() {
      const a = e.artist; used.swap = swaps + 1; delete E.entries[me]; my.method = null; my.lineup = null; my.nfResult = null; my.redo = null; undoGone();
      undoNews('select', nf(_t("סערה: {c} מבטלת את תוצאות הגמר הארצי"), { c: C }), nf(_t("{a} כבר לא מייצג/ת את המדינה."), { a }), [_t("הקהל הצביע, אבל המשלחת החליטה אחרת."), Q(a, _t("אנשים בחרו בי. אני עדיין מנסה להבין מה קרה.")), social('neg', 4, { c: me })], 'nfres');
    } });
    if (my.method === 'internal' && e && w > 6 && swaps < 2) add('artist', '🎤', nf(_t("לבטל את הנציג/ה: {a}"), { a: e.artist }), _t("בוחרים אמן ושיר מחדש. הקידום שכבר עשיתם נחלש בחצי."), { cost: 1.5e5, sup: -8, go() {
      const a = e.artist; used.swap = swaps + 1; delete E.entries[me]; my.redo = null; undoGone();
      undoNews('select', nf(_t("{c} נפרדת מ{a}"), { c: C, a }), _t("המשלחת מחפשת נציג/ה אחר/ת."), [_t("ההודעה הגיעה בלי אזהרה מוקדמת."), Q(a, _t("אני מאחל/ת להם הצלחה. באמת.")), social('neg', 4, { c: me })], 'artist');
    } });
    if (e && e.song && w > 6 && swaps < 2) add('song', '🎵', nf(_t("להחליף את השיר \"{s}\""), { s: e.song }), _t("הנציג/ה נשאר/ת, אבל צריך לבחור שיר חדש עד שבוע 6. המנגינה מהאולפן נמחקת."), { cost: 1e5, sup: -5, go() {
      const s = e.song; used.swap = swaps + 1; my.redo = 1; Object.assign(e, { song: null, genre: null, songQ: null, revealedSong: false }); ['hook', 'hookQ', 'hookB', 'theme', 'tempo', 'writer', 'gimmicks'].forEach(k => delete e[k]); if (E.fun) E.fun.prac = null; if (my.boost) { my.boost.tele *= .7; my.boost.jury *= .7; } undoParties();
      E.odds = (E.odds || []).filter(o => o.c !== me);
      undoNews('songs', nf(_t("{c} מושכת את השיר \"{s}\""), { c: C, s }), nf(_t("{a} יופיע/תופיע עם שיר אחר."), { a: e.artist }), [_t("השיר החדש צריך להגיע עד שבוע 6 לפני הגמר."), Q(e.artist, _t("השיר הזה לא הרגיש לי נכון. עכשיו אני אומר/ת את זה בקול.")), social('mix', 3, { c: me })], 'song');
    } });
    (E.parties || []).filter(p => p.signed && !p.done && p.week < w).forEach(p => add('party' + p.id, '🎟️', nf(_t("לבטל את ההופעה ב{p}"), { p: p.name }), nf(_t("מקבלים בחזרה {m} לתקציב הקידום."), { m: undoMoney(p.cost / 2) }), { go() { p.signed = false; my.budget += p.cost / 2; } }));
    const P = my.promo && my.promo.last; if (P && P.w === w) add('promo', P.ic, nf(_t("לבטל את הקידום של השבוע: {n}"), { n: P.n }), nf(_t("ההשפעה נמחקת, ומקבלים בחזרה {m} לתקציב הקידום."), { m: undoMoney(P.cost / 2) }), { go() {
      const b = my.boost; b.tele -= P.tele; b.jury -= P.jury; if (P.region) { b.regions[P.region[0]] -= P.region[1]; my.promo.toured = (my.promo.toured || []).filter(x => x !== P.region[0]); } my.budget += P.cost / 2; my.promo.last = null; const l = my.promo.log.find(x => x.week === w && x.n === P.n0); if (l) l.text = _t("בוטל");
    } });
    NAT_TEAM.filter(T => N.team[T.id]).forEach(T => { const back = N.team[T.id] === w ? T.cost / 2 : 0; add('team' + T.id, T.ic, nf(_t("להיפרד מ: {n}"), { n: T.n }), back ? nf(_t("העזרה להופעה מתבטלת. מקבלים בחזרה {m}."), { m: undoMoney(back) }) : _t("העזרה להופעה מתבטלת, והכסף לא חוזר."), { sup: -2, go() { delete N.team[T.id]; N.budget += back; natBoost(-T.j, -T.t); } }); });
    if (N.spoke && w > 3) { const s = SPOKES.find(x => x[0] === N.spoke); add('spoke', '🎙️', nf(_t("להחליף את מי שמקריא/ה את הנקודות: {n}"), { n: s[1] }), _t("בוחרים מישהו אחר בעמוד \"בבית\"."), { go() { N.spoke = null; natSupport(-s[3] - 1); } }); }
    if (E.fun && E.fun.goal && w > 22) add('goal', '🎯', nf(_t("לבטל את ההבטחה: {g}"), { g: goalText(E.fun.goal) }), _t("אפשר להבטיח משהו אחר בעמוד הבית."), { sup: -3, go() { E.fun.goal = null; } });
  }
  if (E.host === me && E.hostCity && w > 44 && !hostFixed() && !(E.hostOps && Object.keys(E.hostOps.choices).length)) add('city', '🏟️', nf(_t("לבטל את העיר המארחת: {h}"), { h: E.hostCity }), _t("בוחרים עיר אחרת עד שבוע 44."), { sup: -3, go() {
    const h = E.hostCity; E.hostCity = null; E.venue = null; E.slogan = null; undoNews('host', nf(_t("{h} כבר לא מארחת"), { h }), nf(_t("{c} מחפשת עיר אחרת."), { c: C }), [_t("בעיר כבר התחילו לתלות שלטים."), social('mix', 3, { c: me })], 'city'); } });
  const P = spinEd(); SPIN_KEYS.forEach(k => {
    const X = P[k], D = SPIN[k]; if (!X || !X.me || !['bids', 'set'].includes(X.status) || !spinIsOpen(k)) return;
    if (X.me.st === 'in' && X.host !== me) add('spin' + k, D.ic, nf(_t("לפרוש מ: {n}"), { n: D.n }), _t("השיר שלכם יורד מהתחרות הנוספת."), { go() { X.me.st = 'ask'; spinMeDecide(k, -1); if (X.subs) X.subs = X.subs.filter(s => s.c !== me); } });
    if (X.me.st === 'out' && w >= X.me.deadline && myCan(k)) add('spin' + k, D.ic, nf(_t("בכל זאת להשתתף ב: {n}"), { n: D.n }), _t("הסירוב מתבטל, ואפשר לבחור אמן בעמוד \"תחרויות נוספות\"."), { go() { X.me.st = 'ask'; } });
  });
  return L;
}
function undoParties() { const E = S.edition; (E.parties || []).forEach(p => { if (p.signed && !p.done) { p.signed = false; E.my.budget += p.cost / 2; } }); if (E.my.promo) E.my.promo.last = null; }
function undoGone() { // הנציג/ה הלך/ה: הקידום נחלש, ההרשמות מתבטלות
  const E = S.edition, b = E.my.boost; if (b) { b.tele *= .5; b.jury *= .5; for (const r in b.regions) b.regions[r] *= .5; } undoParties(); E.odds = (E.odds || []).filter(o => o.c !== S.player); if (E.fun) E.fun.prac = null; pickedCand = null;
}
function undoDo(id) {
  const x = undoList().find(y => y.id === id); if (!x) return _t("כבר אי אפשר לבטל את זה");
  const N = nat(); if (x.cost > N.budget) return _t("אין מספיק תקציב כדי לבטל את זה");
  N.budget -= x.cost; if (x.sup) natSupport(x.sup); x.go(); save(); return '↩️ ' + _t("בוטל");
}
const undoFx = x => `${x.cost ? `<span class="neg">💶 <bdi dir="ltr">-${undoMoney(x.cost)}</bdi></span>` : ''}${x.sup ? `<span class="neg">🏠 ${_t("תמיכה בבית")} <bdi dir="ltr">${x.sup}</bdi></span>` : ''}${!x.cost && !x.sup ? `<span class="pos">${_t("בלי מחיר")}</span>` : ''}`;
function undoHTML() {
  const L = undoList(); if (!L.length) return '';
  return `<section class="card undo-card"><h3>↩️ ${_t("התחרטתם? אפשר לבטל")}</h3><p class="muted">${_t("כל מה שעוד אפשר לשנות במשלחת, ומה זה יעלה.")}</p><div class="undo-list">${L.map(x => `<div class="undo-row"><span class="ui">${x.ic}</span><div><b>${esc(x.n)}</b><small>${esc(x.d)}</small><small class="ufx">${undoFx(x)}</small></div><button class="btn sm ghost" data-un="ask" data-v="${x.id}">${_t("לבטל")}</button></div>`).join('')}</div></section>`;
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-un]'); if (!b || !S) return; const v = b.dataset.v;
  if (b.dataset.un === 'ask') mbRun(() => { const x = undoList().find(y => y.id === v); if (!x) return; modal(`<h2>${x.ic} ${esc(x.n)}?</h2><p>${esc(x.d)}</p><p class="ufx">${undoFx(x)}</p><div class="modal-actions"><button class="btn danger" data-un="yes" data-v="${v}">${_t("כן, אני בטוח/ה")}</button><button class="btn ghost" data-act="close">${_t("להשאיר כמו שזה")}</button></div>`); });
  if (b.dataset.un === 'yes') { const m = mbRun(() => undoDo(v)); closeModal(); toast(esc(m), 'big'); rerender(); }
});
{
  const _rd = renderDelegation, _dp = doPromo, _gt = getTasks, _ss = playerSetSong;
  renderDelegation = function () { return _rd.apply(this, arguments) + undoHTML(); };
  doPromo = function (id) { const my = S.edition.my, r = _dp.apply(this, arguments), p = PMAP[id]; if (r && !r.err && my.promo) my.promo.last = { w: S.edition.week, n: p.n, n0: p.n, ic: p.icon, cost: p.cost, tele: r.tele || 0, jury: r.jury || 0, region: r.region || null }; return r; };
  getTasks = function () {
    const t = _gt.apply(this, arguments), f = () => { const E = S.edition, e = E.my && E.entries[S.player]; if (E.my && E.my.redo && e && !e.song && E.week > 0 && !E.cancelled && playerIn() && !t.some(x => x.id === 'song')) t.push({ id: 'song', title: _t("לבחור שיר חדש לנציג/ה"), deadline: 6, page: 'delegation' }); };
    if (S.edition && S.edition.my) mbRun(f); return t;
  };
  playerSetSong = function () { const r = _ss.apply(this, arguments); S.edition.my.redo = null; return r; };
}
