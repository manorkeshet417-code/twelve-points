// ===== המארחת נאבקת: לא רוצים את התחרות אצלנו (להעביר או לבטל) =====
const HF_ACT = [
  { id: 'talk', ic: '🤫', n: _t("פגישה סגורה עם ה-EBU"), d: _t("בשקט, בלי כותרות"), g: [4, 9] },
  { id: 'report', ic: '📑', n: _t("דו\"ח מומחים"), d: _t("מראים במספרים למה זה לא יעבוד"), g: [8, 14], cost: 1e5 },
  { id: 'allies', ic: '🤝', n: _t("לגייס מדינות שיתמכו"), d: _t("מכתב משותף ל-EBU"), g: [6, 13], cost: 5e4 },
  { id: 'rally', ic: '✊', n: _t("הפגנה בבירה"), d: _t("הקהל יוצא לרחובות נגד האירוח"), g: [7, 15], sup: -2 },
  { id: 'media', ic: '📺', n: _t("איום בשידור חי"), d: _t("לחץ גדול, אבל זה יכול להתהפך עליכם"), g: [12, 20], risk: .35 },
  { id: 'court', ic: '⚖️', n: _t("ללכת לבית משפט"), d: _t("יקר, אבל ה-EBU מפחד מזה"), g: [15, 23], cost: 2.5e5 },
  { id: 'stop', ic: '🚧', n: _t("לעצור את ההכנות"), d: _t("האולם ננעל. הצעד הכי קשה"), g: [14, 22], sup: -5, pres: -8 },
];
const hfOpen = () => { const E = S && S.edition; return !!(E && E.host === S.player && !isEbu() && !E.cancelled && E.week > 0); };
const hfOldTalks = () => { const h = S.edition.hostCancel; return !!(h && ['talks', 'deciding'].includes(h.status)); };
function hfState() { const E = S.edition; if (!E.hf || E.hf.c !== S.player) E.hf = { c: S.player, p: 0, used: {}, no: 0 }; return E.hf; }
const hfCanMove = () => S.edition.week > 4;
const hfChance = goal => clamp(hfState().p / 100 - (goal === 'cancel' ? .1 : 0), .02, .95);
const hfTags = () => [_t("מארחת"), _t("מאבק")];
function hfAct(id) {
  if (!hfOpen()) return '';
  const E = S.edition, F = hfState(), A = HF_ACT.find(x => x.id === id), me = S.player, C = cname(me), N = nat(); if (!A) return '';
  if (F.used[id] === E.week) return _t("את זה כבר עשיתם השבוע");
  if ((A.cost || 0) > N.budget) return _t("אין מספיק תקציב לזה");
  N.budget -= A.cost || 0; F.used[id] = E.week; if (A.sup) natSupport(A.sup);
  if (A.pres && E.hostCity && typeof applyFx === 'function') applyFx({ prestige: A.pres });
  const bad = A.risk && chance(A.risk), v = bad ? -ri(4, 9) : ri(A.g[0], A.g[1]), first = !F.on; F.on = true; F.p = clamp(F.p + v, 0, 100);
  if (first) addNews('host', me, nf(_t("{c} לא רוצה את התחרות אצלה"), { c: C }), _t("המארחת פותחת במאבק מול ה-EBU."), [nf(_t("{b} הודיעה שהיא תעשה הכול כדי שהתחרות לא תתקיים אצלה השנה."), { b: broadcaster(me) }), Q(director(me), _t("לא ביקשנו את זה, ואנחנו לא מתכוונים לוותר.")), social('mix', 4, { c: me })], { mine: true, big: true, breaking: true, tags: hfTags() });
  else if (id !== 'talk') addNews('host', me, nf(bad ? _t("זה התהפך על {c}: {a}") : _t("המאבק של {c} נמשך: {a}"), { c: C, a: A.n }), bad ? _t("ה-EBU לא נבהל, והקהל צוחק.") : _t("הלחץ על ה-EBU גדל."), [A.d + '.', social(bad ? 'neg' : 'mix', 3, { c: me })], { mine: true, tags: hfTags() });
  save(); return `${A.ic} ${_t("לחץ על ה-EBU")}: ${v > 0 ? '+' : ''}${v}`;
}
function hfHeir() { // מי תארח במקום
  const me = S.player, last = S.history[S.history.length - 1], P = participants(true).filter(c => c !== me && CMAP[c] && !CMAP[c].ebu);
  return (last ? last.top.map(t => t.c) : []).find(c => P.includes(c)) || pick(P) || null;
}
function hfAsk(goal) {
  if (!hfOpen() || (goal === 'move' && !hfCanMove())) return '';
  const E = S.edition, F = hfState(), me = S.player, C = cname(me);
  if (F.ask === E.week) return _t("ה-EBU כבר ענה השבוע. נסו שוב בשבוע הבא");
  F.ask = E.week;
  const to = hfHeir();
  if (!to || !chance(hfChance(goal))) {
    F.no++; F.p = Math.round(F.p * .7);
    addNews('host', me, nf(_t("ה-EBU אומר \"לא\" ל{c}"), { c: C }), goal === 'move' ? _t("הבקשה להעביר את התחרות נדחתה.") : _t("הבקשה לבטל את התחרות נדחתה."), [nf(_t("זו הפעם ה-{n} שה-EBU מסרב. {b} כבר הודיעה שהיא תמשיך להיאבק."), { n: F.no, b: broadcaster(me) }), social('mix', 3, { c: me })], { mine: true, big: true, tags: hfTags() });
    save(); return _t("❌ ה-EBU סירב. אפשר להמשיך להיאבק");
  }
  E.fixedHost = false; E.cancelWeek = null; F.won = goal; if (E.incident && E.incident.status === 'pending') E.incident.status = 'done';
  if (goal === 'move') {
    playerTransferHost(to);
    addNews('host', me, nf(_t("{c} ניצחה במאבק: התחרות עוברת ל{t}"), { c: C, t: cname(to) }), _t("ה-EBU נכנע ללחץ."), [Q(director(me), _t("נלחמנו, והקשיבו לנו. עכשיו אפשר לנשום.")), social('mix', 4, { c: me })], { mine: true, big: true, breaking: true, tags: hfTags() });
    save(); return nf(_t("🎉 ניצחתם! התחרות עוברת ל{t}"), { t: cname(to) });
  }
  E.cancelInfo = { r: nf(_t("ביטול אחרי מאבק של {c}"), { c: C }), d: nf(_t("{c} סירבה לארח, וה-EBU החליט בסוף לבטל את התחרות."), { c: C }) };
  E.nextHost = to; doCancel(); save(); return _t("🚫 ניצחתם. התחרות בוטלה");
}
function hfHTML() {
  if (!hfOpen() || hfOldTalks()) return '';
  const E = S.edition, F = hfState(), asked = F.ask === E.week, pc = g => Math.round(hfChance(g) * 100);
  return `<section class="card hf-card"><h3>✊ ${_t("לא רוצים את התחרות אצלכם?")}</h3>
    <p class="muted">${_t("רק המארחת יכולה להיאבק. בכל שבוע אפשר לעשות כל צעד פעם אחת, ולבקש תשובה פעם אחת. אין הגבלה על מספר השבועות.")}</p>
    <p><b>${_t("לחץ על ה-EBU")}: ${Math.round(F.p)}/100</b> · 💶 ${undoMoney(nat().budget)}</p><div class="hf-bar"><i style="width:${F.p}%"></i></div>
    <div class="opt-grid">${HF_ACT.map(A => `<button class="opt" data-hf="act" data-v="${A.id}" ${F.used[A.id] === E.week || (A.cost || 0) > nat().budget ? 'disabled' : ''}><b>${A.ic} ${A.n}</b><small>${A.d}</small><small class="ufx">${undoFx({ cost: A.cost || 0, sup: A.sup || 0 })}</small></button>`).join('')}</div>
    <h4>${_t("לדרוש תשובה מה-EBU")}</h4>
    <div class="opt-grid"><button class="opt" data-hf="ask" data-v="move" ${asked || !hfCanMove() ? 'disabled' : ''}><b>🔁 ${_t("שמדינה אחרת תארח")}</b><small>${hfCanMove() ? `${_t("סיכוי")}: ${pc('move')}%` : _t("כבר מאוחר מדי להעביר. אפשר רק לבטל")}</small></button>
    <button class="opt" data-hf="ask" data-v="cancel" ${asked ? 'disabled' : ''}><b>🚫 ${_t("לבטל את התחרות השנה")}</b><small>${_t("סיכוי")}: ${pc('cancel')}%</small></button></div>
    ${asked ? `<p class="muted">${_t("ה-EBU כבר ענה השבוע. נסו שוב בשבוע הבא")}.</p>` : ''}</section>`;
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-hf]'); if (!b || !S || b.disabled) return; const v = b.dataset.v;
  if (b.dataset.hf === 'ask' && v === 'cancel') { modal(`<h2>🚫 ${_t("לבטל את התחרות השנה")}?</h2><p>${_t("אם ה-EBU יסכים, השנה הזו נגמרת מיד לכולם.")}</p><div class="modal-actions"><button class="btn danger" data-hf="sure" data-v="cancel">${_t("כן, אני בטוח/ה")}</button><button class="btn ghost" data-act="close">${_t("להשאיר כמו שזה")}</button></div>`); return; }
  const m = mbRun(() => b.dataset.hf === 'act' ? hfAct(v) : hfAsk(v)); closeModal(); if (m) toast(esc(m), 'big'); rerender();
});
{
  const _rh = renderHosting, _hc = hostCancelHTML, _pw = playerWithdraw, _ww = worldWeek, _pt = playerTransferHost, _bt = botTransferHost;
  renderHosting = function () { const h = _rh.apply(this, arguments); return h + mbRun(hfHTML); };
  hostCancelHTML = function () { return hfOldTalks() ? _hc.apply(this, arguments) : ''; };
  worldWeek = function (w) { _ww.apply(this, arguments); const F = S.edition.hf; if (F && F.p) F.p = Math.max(0, F.p - 2); };
  playerWithdraw = function () {
    const r = _pw.apply(this, arguments), E = S.edition, me = S.player;
    if (E.host === me && !E.cancelled) {
      const F = hfState(); if (!F.wd) { F.wd = 1; F.p = clamp(F.p + 15, 0, 100); }
      addNews('host', me, nf(_t("מוזר: {c} מארחת, אבל לא משתתפת"), { c: cname(me) }), _t("הבמה תהיה שם. השיר של המארחת לא."), [_t("ההכנות לאירוח נמשכות בינתיים, וה-EBU לא מרוצה."), social('mix', 4, { c: me })], { mine: true, big: true, breaking: true, tags: hfTags() }); save();
    }
    return r;
  };
  // אירוח שעובר: עיר חדשה, ואם כבר הייתה הגרלה – מסדרים את חצאי הגמר
  const moved = (from, had) => {
    const E = S.edition, to = E.host; if (to === from) return;
    if (had) { E.hostCity = null; E.venue = null; E.slogan = null; E.hostOps = null; }
    const M = E.semis; if (!M) return; const inn = participants(true);
    [1, 2].forEach(i => { const k = M[i].indexOf(to); if (k >= 0) { M[i].splice(k, 1); M.voteIn[to] = i; } }); if (!M.voteIn[to]) M.voteIn[to] = 1;
    if (inn.includes(from) && !E.autoQ.includes(from) && !M[1].includes(from) && !M[2].includes(from)) { M[M[1].length <= M[2].length ? 1 : 2].push(from); delete M.voteIn[from]; }
  };
  playerTransferHost = function () { const f = S.edition.host, h = !!S.edition.hostCity, r = _pt.apply(this, arguments); moved(f, h); save(); return r; };
  botTransferHost = function () { const f = S.edition.host, h = !!S.edition.hostCity, r = _bt.apply(this, arguments); moved(f, h); save(); return r; };
}
