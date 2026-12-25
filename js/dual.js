// ===== שם משלך לאיגוד השידור + "EBU עם מדינה משלי" (שני התפקידים ביחד, בלי להחליף) =====

// ---------- שם לאיגוד השידור ----------
const ebuName = () => (S && S.ebuName) || 'EBU';
function setEbuName(n) {
  n = (n || '').replace(/[<>"]/g, '').trim().slice(0, 24);
  if (/EBU/.test(n) && n !== 'EBU') return _t("השם לא יכול להכיל את המילה EBU");
  S.ebuName = n && n !== 'EBU' ? n : null; save();
  return `✅ ${_t("איגוד השידור נקרא עכשיו")} ${ebuName()}`;
}
// מחליף "EBU" בשם החדש בכל טקסט שמופיע במסך (גם בחדשות ישנות)
function ebuRenameNode(root) {
  const nm = ebuName(); if (nm === 'EBU' || !root) return;
  const re = /\bEBU\b/g;
  if (root.nodeType === 3) { if (re.test(root.data)) root.data = root.data.replace(/\bEBU\b/g, nm); return; }
  if (root.nodeType !== 1 && root.nodeType !== 9) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.data.indexOf('EBU') >= 0) n.data = n.data.replace(re, nm);
  if (root.querySelectorAll) root.querySelectorAll('[title*="EBU"],[placeholder*="EBU"]').forEach(el => { ['title', 'placeholder'].forEach(a => { const v = el.getAttribute(a); if (v && v.includes('EBU')) el.setAttribute(a, v.replace(re, nm)); }); });
}
new MutationObserver(ms => {
  if (ebuName() === 'EBU') return;
  for (const m of ms) { if (m.type === 'characterData') ebuRenameNode(m.target); else m.addedNodes.forEach(ebuRenameNode); }
}).observe(document.documentElement, { childList: true, subtree: true, characterData: true });

// ---------- EBU + מדינה משלי ----------
const DUAL_PAGES = ['delegation', 'promo', 'home'];
const dualOn = () => !!(S && S.dual && CMAP[S.dual] && S.edition && (S.player === 'eu' || S.player === S.dual));
// מריץ קוד "בתור המדינה": מחליף לרגע את הנתונים האישיים (ROLE_KEYS) ואת S.player
function withRole(id, fn) {
  const E = S.edition, outer = S.player; if (!E || id === outer) return fn();
  S.roles = S.roles || {};
  const cur = {}; ROLE_KEYS.forEach(k => { cur[k] = E[k]; delete E[k]; });
  const r = S.roles[id];
  if (r && r.year === E.year) ROLE_KEYS.forEach(k => { if (r.data[k] !== undefined) E[k] = r.data[k]; });
  S.player = id; const nested = S.__swap; S.__swap = true;
  try {
    if (!(r && r.year === E.year) || !E.my) dualInitCountry(id);
    return fn();
  } finally {
    const d = {}; ROLE_KEYS.forEach(k => { if (E[k] !== undefined) d[k] = E[k]; delete E[k]; });
    S.roles[id] = { year: E.year, data: d, plan: E.plan[id] };
    ROLE_KEYS.forEach(k => { if (cur[k] !== undefined) E[k] = cur[k]; });
    S.player = outer;
    if (!nested) { delete S.__swap; if (S.__dirty) { delete S.__dirty; save(); } }
  }
}
// הפעם הראשונה בשנה הזו: המדינה עוברת מבוט לשחקן
function dualInitCountry(id) {
  const E = S.edition, pl = E.plan[id] || {}, entry = E.entries[id];
  if (!pl.isPlayer) {
    if (entry && (!entry.song || (pl.artistWeek && E.week > pl.artistWeek))) delete E.entries[id];
    const yes = E.host === id || pl.decision === 'yes';
    const kind = S.lastYear.includes(id) ? 'continue' : S.ever.includes(id) ? 'return' : 'debut';
    E.plan[id] = { decision: yes ? 'yes' : 'pending', kind: pl.kind && pl.kind !== 'none' && pl.kind !== 'withdraw' ? pl.kind : kind, announceWeek: yes ? (pl.announceWeek || E.week) : null, announced: yes, isPlayer: true };
  }
  if (!E.my) E.my = { method: E.plan[id].decision === 'yes' && E.entries[id] ? 'internal' : null, nfName: null, nfType: null, nfWeek: null, nfSize: 8, lineup: null, nfResult: null, candidates: Array.from({ length: 6 }, () => genCandidate(id)) };
  if (typeof ensurePromo === 'function') ensurePromo();
}
function setDual(c) {
  const E = S.edition; if (!canSwitchRole()) return '';
  if (!c) {
    if (!S.dual) return '';
    const old = S.dual; withRole(old, () => {}); const pl = E.plan[old];
    if (pl && pl.isPlayer && S.player !== old) { const yes = pl.decision === 'yes'; const bp = makeBotPlan(old, yes, pl.kind || 'none', Math.max(E.week, pl.announceWeek || E.week)); bp.announced = !!pl.announced; if (yes && E.entries[old]) bp.method = 'internal'; E.plan[old] = bp; }
    S.dual = null; save(); return `${cname(old)} ${_t("כבר לא המדינה שלך")}`;
  }
  if (!CMAP[c] || CMAP[c].ebu || c === S.dual) return '';
  if (E.week <= 0 && !E.results.final) return _t("אי אפשר לשנות בשבוע התחרות – רק אחרי הגמר");
  if (S.player !== 'eu') return _t("קודם תחזור/י להיות ה-EBU");
  if (S.dual) setDual(null);
  S.dual = c; S.ebuGame = true;
  withRole(c, () => {});
  save();
  return `🎤 ${cname(c)} ${_t("היא המדינה שלך – ואת/ה עדיין ה-EBU")}`;
}
// כל שבוע: הדברים האישיים של המדינה קורים גם כשאת/ה ה-EBU
function dualWeek(w) {
  if (typeof natWeek === 'function') natWeek(w);
  if (typeof delegEventsWeek === 'function') delegEventsWeek(w);
  if (typeof myInterviewsWeek === 'function') myInterviewsWeek(w);
  if (typeof nationOn === 'function' && nationOn() && playerIn()) { if (typeof sponsWeek === 'function') sponsWeek(w); if (typeof artEvWeek === 'function' && typeof megaCountryOn === 'function' && megaCountryOn()) artEvWeek(w); }
  const E = S.edition, me = S.player;
  if (w <= 1 && playerIn() && !(E.entries[me] && E.entries[me].song)) { E.plan[me].method = 'internal'; delete E.entries[me]; ensureBotEntry(me); E.my.method = 'internal'; }
}
function dualPickHTML() {
  const list = COUNTRIES.filter(x => !x.ebu && x.c !== 'eu').slice().sort((a, b) => cname(a.c).localeCompare(cname(b.c), LOCALE));
  return `<select class="input sm" id="dualSel"><option value="">${_t("— בלי מדינה —")}</option>${list.map(x => `<option value="${x.c}" ${x.c === S.dual ? 'selected' : ''}>${x.custom ? '✨ ' : ''}${esc(cname(x.c))}</option>`).join('')}</select><button class="btn sm" data-act="dualSet">${_t("קבע")}</button>`;
}
function ebuNameHTML() {
  return `<input class="input sm" id="ebuNameIn" maxlength="24" placeholder="EBU" value="${esc(S.ebuName || '')}"><button class="btn sm" data-act="ebuNameSet">${_t("שמור")}</button>`;
}

// ---------- חיבורים ----------
{
  const _render = render, _click = onClick, _input = onInput, _change = onChange, _tasks = getTasks, _pw = processWeek, _nav = navRoutes, _se = startEdition, _stash = stashRole;
  const pageNow = () => (location.hash.replace(/^#/, '').split('/')[0] || 'dash');
  const inDual = () => dualOn() && S.player === 'eu' && DUAL_PAGES.includes(pageNow());
  const GLOBAL_ACTS = ['exportSave', 'resetAsk', 'reset', 'menu', 'cfNew', 'cfSave', 'cfDel', 'lang', 'roleOpen', 'roleTo', 'dualSet', 'ebuNameSet', 'alwaysIn', 'advance', 'advanceNext', 'goto'];
  const fromApp = ev => { if (!ev || !ev.target || !ev.target.closest || !ev.target.closest('#app, #modal')) return false; const b = ev.target.closest('[data-act]'); return !(b && GLOBAL_ACTS.includes(b.dataset.act)); };
  const _save = save;
  save = function () { if (S && S.__swap) { S.__dirty = true; return; } return _save.apply(this, arguments); };
  render = function () { return inDual() ? withRole(S.dual, () => _render.apply(this, arguments)) : _render.apply(this, arguments); };
  onClick = function (ev) { return inDual() && fromApp(ev) ? withRole(S.dual, () => _click.call(this, ev)) : _click.call(this, ev); };
  onInput = function (ev) { return inDual() && fromApp(ev) ? withRole(S.dual, () => _input.call(this, ev)) : _input.call(this, ev); };
  onChange = function (ev) { return inDual() && fromApp(ev) ? withRole(S.dual, () => _change.call(this, ev)) : _change.call(this, ev); };
  getTasks = function () {
    const t = _tasks.apply(this, arguments);
    if (dualOn() && S.player === 'eu') {
      const seen = new Set(t.map(x => x.id + '|' + x.title));
      withRole(S.dual, () => _tasks()).forEach(x => { if (!seen.has(x.id + '|' + x.title)) t.push({ ...x, title: `${CMAP[S.dual].fl && CMAP[S.dual].fl.e ? CMAP[S.dual].fl.e : '🎤'} ${cname(S.dual)}: ${x.title}` }); });
    }
    return t;
  };
  processWeek = function (w) { _pw(w); if (dualOn() && S.player === 'eu' && !S.edition.cancelled) withRole(S.dual, () => dualWeek(w)); };
  navRoutes = function () {
    const r = _nav.apply(this, arguments);
    if (!dualOn() || S.player !== 'eu') return r;
    const add = ROUTES.filter(x => DUAL_PAGES.includes(x[0]));
    return [r[0], ...add, ...r.slice(1)];
  };
  startEdition = function () { _se.apply(this, arguments); if (dualOn() && S.player === 'eu') { withRole(S.dual, () => {}); save(); } };
  stashRole = function () { if (S.dual && S.player === S.dual) { const E = S.edition, id = S.player; S.roles = S.roles || {}; const data = {}; ROLE_KEYS.forEach(k => { if (E[k] !== undefined) data[k] = E[k]; delete E[k]; }); S.roles[id] = { year: E.year, data, plan: E.plan[id] }; return; } return _stash.apply(this, arguments); };
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || !S) return;
  const a = b.dataset.act;
  if (a === 'ebuNameSet') { e.preventDefault(); e.stopPropagation(); const msg = setEbuName($('#ebuNameIn').value); closeModal(); toast(msg, 'big'); rerender(); }
  if (a === 'dualSet') { e.preventDefault(); e.stopPropagation(); const msg = setDual($('#dualSel').value); closeModal(); if (msg) toast(msg, 'big'); rerender(); }
}, true);
