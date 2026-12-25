// ===== מדינה אחת שלעולם לא תשתתף: לא בתחרות הגדולה ולא בתחרויות הנוספות =====
// S.neverIn = המדינה, S.neverFrom = השנה שממנה זה תקף בתחרות הגדולה (אם כבר מאוחר השנה – מהשנה הבאה)
Object.defineProperty(globalThis, 'NEVER_IN', { get: () => (S && S.neverIn && CMAP[S.neverIn] ? S.neverIn : null) });
const isNever = c => !!c && c === NEVER_IN && (!S.edition || S.edition.year >= (S.neverFrom || 0));
let neverSetup = ''; // הבחירה במסך הפתיחה

function neverWhy(c) { // למה אי אפשר לבחור אותה
  if (!CMAP[c] || CMAP[c].ebu || c === 'eu') return _t("אי אפשר לבחור את זה");
  if (c === S.player || c === S.dual) return _t("זו המדינה שלך – אי אפשר לחסום אותה");
  if (c === ALWAYS_IN) return _t("זו המדינה שתמיד משתתפת. קודם בוחרים שם מדינה אחרת");
  return '';
}
function setNever(c) {
  const E = S.edition, old = NEVER_IN; c = c || null;
  if (c === old) return '';
  if (c) { const w = neverWhy(c); if (w) return '⚠️ ' + w; }
  S.neverIn = null; S.neverFrom = 0;
  if (old) { const p = E.plan[old]; if (p && p.never) { delete p.excluded; delete p.never; } }
  if (!c) {
    addNews('ebu', old, nf(_t("🔓 החסימה הוסרה: {c} יכולה לחזור"), { c: cname(old) }), nf(_t("ה-EBU ביטל את האיסור. {c} תוכל להשתתף שוב, החל מהעונה הבאה."), { c: cname(old) }), [_t("השדרן שלה יוכל להגיש בקשה כמו כל מדינה אחרת."), social('mix', 3, { c: old })], { tags: ['EBU', _t("חסימה")] });
    save(); return nf(_t("🔓 {c} יכולה להשתתף שוב, החל מהעונה הבאה"), { c: cname(old) });
  }
  const pl = E.plan[c], isIn = pl && pl.decision === 'yes', late = E.host === c || E.week <= 0 || (isIn && !!E.semis);
  S.neverIn = c; S.neverFrom = late ? E.year + 1 : E.year;
  if (!late) neverOut(c);
  neverSpin(c);
  addNews('ebu', c, nf(_t("🚫 {c} לא תשתתף יותר לעולם"), { c: cname(c) }), late ? nf(_t("ההחלטה תקפה מ-{y}. את העונה הנוכחית {c} עוד מסיימת."), { y: E.year + 1, c: cname(c) }) : nf(_t("ההחלטה תקפה מיד: {c} מחוץ לתחרות הגדולה ומחוץ לכל התחרויות הנוספות."), { c: cname(c) }),
    [nf(_t("זו החלטה נדירה: {b} לא תוכל לשלוח שיר, לארח או להצטרף לתחרות אחרת."), { b: broadcaster(c) }), Q(director(c), _t("המוזיקה שלנו תמשיך גם בלי הבמה הזאת.")), S.counts[c] ? nf(_t("עד היום היא השתתפה {k} פעמים."), { k: S.counts[c] }) : _t("היא לא השתתפה אף פעם, ועכשיו זה גם לא יקרה."), social('neg', 3, { c })], { big: true, tags: ['EBU', _t("חסימה")] });
  save();
  return late ? nf(_t("🚫 {c} לא תשתתף יותר, החל מהעונה הבאה"), { c: cname(c) }) : nf(_t("🚫 {c} לא תשתתף יותר לעולם"), { c: cname(c) });
}
function neverOut(c) { // להוציא מהעונה הנוכחית
  const E = S.edition, pl = E.plan[c]; if (!pl) return;
  const was = pl.decision === 'yes' && pl.announced;
  E.plan[c] = { decision: 'no', kind: was ? 'withdraw' : 'none', announced: was, announceWeek: null, never: true, excluded: _t("חסומה לתמיד") };
  delete E.entries[c]; if (E.rival === c) E.rival = null;
  E.big5 = E.big5.filter(x => x !== c); E.autoQ = E.autoQ.filter(x => x !== c);
  E.odds = (E.odds || []).filter(x => x.c !== c);
  const B = E.ebu; if (B && B.apps) B.apps = B.apps.filter(a => a.c !== c);
  if (E.mbReq) E.mbReq = E.mbReq.filter(r => r.c !== c);
}
function neverSpin(c) { // להוציא מהתחרויות הנוספות שעוד לא עלו לשידור
  const P = spinEd();
  for (const k of Object.keys(P)) {
    const X = P[k]; if (!X || !['bids', 'set'].includes(X.status)) continue;
    const mem = spinMembers(k).filter(x => x !== c);
    if (X.bids) { X.bids = X.bids.filter(b => b.c !== c); if (!X.bids.length && mem.length) X.bids = [{ c: pick(mem), q: .6 }]; }
    if (X.host === c) X.host = X.bids && X.bids.length ? X.bids[0].c : mem[0];
    if (X.subs) { X.subs = X.subs.filter(s => s.c !== c); if (X.host && !X.subs.some(s => s.c === X.host)) X.subs.push({ c: X.host, ...SPIN[k].entry(X.host), q: spinBotQ() + 3, note: null, st: null }); }
  }
}

// ---------- בחירה ----------
function neverPickHTML(setup) {
  const cur = setup ? neverSetup : NEVER_IN || '', list = COUNTRIES.filter(x => !x.ebu && x.c !== 'eu' && (setup ? x.c !== setupState.pick && x.c !== 'il' && x.c !== FIXED_HOST.c : !neverWhy(x.c))).sort((a, b) => cname(a.c).localeCompare(cname(b.c), LOCALE));
  return `<select class="input ${setup ? '' : 'sm'} nv-sel" ${setup ? 'id="nvSetup"' : ''}><option value="">${_t("— אף אחת —")}</option>${list.map(x => `<option value="${x.c}" ${x.c === cur ? 'selected' : ''}>${esc(cname(x.c))}</option>`).join('')}</select>${setup ? '' : `<button class="btn sm" data-nv="set">${_t("קבע")}</button>`}`;
}
const neverRow = () => `<span class="nv-row">🚫 ${_t("המדינה שלעולם לא תשתתף:")} ${neverPickHTML()}</span>`;
document.addEventListener('change', ev => { if (ev.target.id === 'nvSetup') neverSetup = ev.target.value; });
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-nv]'); if (!b || !S) return;
  const sel = b.parentElement.querySelector('.nv-sel'), v = sel ? sel.value : '', go2 = () => { const m = setNever(v); closeModal(); toast(esc(m || _t("לא השתנה")), 'big'); rerender(); };
  if (b.dataset.nv === 'yes') { const m = setNever(b.dataset.v); closeModal(); toast(esc(m || _t("לא השתנה")), 'big'); rerender(); return; }
  if (!v || v === NEVER_IN || neverWhy(v)) return go2();
  modal(`<h2>🚫 ${nf(_t("לחסום את {c} לתמיד?"), { c: esc(cname(v)) })}</h2><p>${_t("היא לא תשתתף בתחרות הגדולה, לא תארח ולא תופיע באף תחרות נוספת. אפשר לבטל את זה בכל רגע מאותו מקום.")}</p><div class="modal-actions"><button class="btn danger" data-nv="yes" data-v="${v}">${_t("כן, לחסום")}</button><button class="btn ghost" data-act="close">${_t("לבטל")}</button></div>`);
});

// ---------- חיבורים ----------
{
  const _mp = makeBotPlan, _pt = participants, _jc = joinCountry, _at = assignTalks, _se = startEdition, _ai = setAlwaysIn, _sr = switchRole, _sd = setDual, _th = playerTransferHost, _inv = invitable, _sa = spinAll, _menu = menuHTML, _rp = renderParticipants, _rc = renderCountry, _setup = setupRoleHTML, _pw = processWeek;
  makeBotPlan = function (c) { return isNever(c) ? { decision: 'no', kind: 'none', announceWeek: null, announced: false, never: true, excluded: _t("חסומה לתמיד") } : _mp.apply(this, arguments); };
  participants = function () { const r = _pt.apply(this, arguments); return isNever(NEVER_IN) ? r.filter(c => c !== NEVER_IN) : r; };
  joinCountry = function (c) { if (c === NEVER_IN) return; return _jc.apply(this, arguments); };
  assignTalks = function () { const r = _at.apply(this, arguments), pl = isNever(NEVER_IN) && S.edition.plan[NEVER_IN]; if (pl) pl.stage = pl.talkStage = pl.talkWeek = pl.failWeek = null; return r; };
  startEdition = function (year, num, host, big5) {
    if (neverSetup && S.history.length === 1 && S.history[0].fake) { if (!neverWhy(neverSetup) && neverSetup !== host) { S.neverIn = neverSetup; S.neverFrom = year; } neverSetup = ''; }
    const N = NEVER_IN;
    if (N && year >= (S.neverFrom || 0)) { // המנצחת חסומה? הבאה בתור מארחת
      const last = S.history[S.history.length - 1], top = (last && last.top ? last.top.map(t => t.c) : []).filter(c => c !== N);
      if (host === N) host = top[0] || S.lastYear.find(c => c !== N) || S.player;
      if (big5.includes(N)) { const n = big5.length; big5 = big5.filter(c => c !== N); top.forEach(c => { if (big5.length < n && !big5.includes(c)) big5.push(c); }); }
    }
    return _se.call(this, year, num, host, big5);
  };
  processWeek = function () { if (isNever(NEVER_IN)) { const pl = S.edition.plan[NEVER_IN]; if (pl && pl.decision === 'yes' && !S.edition.semis) neverOut(NEVER_IN); } return _pw.apply(this, arguments); };
  setAlwaysIn = function (c) { return c && c === NEVER_IN ? _t("⚠️ המדינה הזאת חסומה לתמיד. קודם מסירים את החסימה") : _ai.apply(this, arguments); };
  switchRole = function (c) { return c && c === NEVER_IN ? _t("⚠️ המדינה הזאת חסומה לתמיד. קודם מסירים את החסימה") : _sr.apply(this, arguments); };
  setDual = function (c) { return c && c === NEVER_IN ? _t("⚠️ המדינה הזאת חסומה לתמיד. קודם מסירים את החסימה") : _sd.apply(this, arguments); };
  playerTransferHost = function (c) { if (c === NEVER_IN) { toast(_t("⚠️ המדינה הזאת חסומה לתמיד. קודם מסירים את החסימה")); return; } return _th.apply(this, arguments); };
  invitable = function () { return _inv.apply(this, arguments).filter(x => x.c !== NEVER_IN); };
  // כל מאגר מדינות של תחרות נוספת עובר דרך כאן
  spinAll = function () {
    const r = _sa.apply(this, arguments);
    for (const k of Object.keys(SPIN)) { const D = SPIN[k]; if (D && D.pool && !D.pool.nv) { const p = D.pool; D.pool = function () { return p.apply(this, arguments).filter(c => c !== NEVER_IN); }; D.pool.nv = true; } }
    return r;
  };
  menuHTML = function () { const h = _menu.apply(this, arguments); return S ? h.replace('<button class="opt" data-act="exportSave">', m => `<div class="opt lang-opt"><b>🚫 ${_t("המדינה שלעולם לא תשתתף")}</b><small>${_t("לא בתחרות הגדולה ולא באף תחרות נוספת")}</small><div class="seg">${neverPickHTML()}</div></div>${m}`) : h; };
  renderParticipants = function () { return _rp.apply(this, arguments) + `<section class="card nv-card"><h3>🚫 ${_t("חסומה לתמיד")}</h3><p class="muted">${_t("אפשר לבחור מדינה אחת שלעולם לא תשתתף, באף תחרות.")}</p>${NEVER_IN ? `<div class="chips">${cchip(NEVER_IN)}</div>` : ''}${neverRow()}</section>`; };
  renderCountry = function (c) { return (c && c === NEVER_IN ? `<div class="nv-ban">🚫 ${isNever(c) ? _t("המדינה הזאת חסומה לתמיד, ולא משתתפת באף תחרות.") : _t("המדינה הזאת חסומה לתמיד, החל מהעונה הבאה.")}</div>` : '') + _rc.apply(this, arguments); };
  { const _il = ilSpinHTML; ilSpinHTML = function () { return _il.apply(this, arguments) + `<div class="il-spin">${neverRow()}</div>`; }; }
  setupRoleHTML = function () { return _setup.apply(this, arguments) + `<div class="field nv-setup"><label>🚫 ${_t("מדינה שלעולם לא תשתתף (לא חובה)")}</label>${neverPickHTML(true)}</div>`; };
}
