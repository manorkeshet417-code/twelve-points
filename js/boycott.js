// ===== חרם על התחרות + החלפת תפקיד (EBU ⇄ משלחת) =====

// ---------- חרם ----------
const BOY_WHY = {
  host: { ic: '🏟️', n: _t("מחאה נגד המדינה המארחת"), d: _t("לא מוכנות להופיע אצל המארחת השנה") },
  rival: { ic: '😤', n: _t("מחאה נגד מדינה משתתפת"), d: _t("דורשות שה-EBU יוציא מדינה אחרת מהתחרות") },
  rules: { ic: '⚖️', n: _t("מחאה נגד חוקי ההצבעה"), d: _t("טוענות שהשיטה לא הוגנת למדינות קטנות") },
  money: { ic: '💶', n: _t("דמי השתתפות גבוהים מדי"), d: _t("השדרנים טוענים שאין להם כסף לשלם") },
};
const boyOK = c => { const E = S.edition, pl = E.plan[c]; return pl && pl.decision === 'yes' && !pl.isPlayer && c !== E.host && c !== ALWAYS_IN && c !== S.player && CMAP[c] && !CMAP[c].ebu; };
function boyMembers() { const B = S.edition.boy; return B ? [B.c, ...B.allies] : []; }
function boyStart(starter, why, byMe) {
  const E = S.edition;
  const parts = participants(true);
  let target = null;
  if (why === 'host') target = E.host;
  if (why === 'rival') target = pick(parts.filter(c => c !== starter && c !== E.host && c !== S.player && CMAP[c])) || null;
  const near = parts.filter(c => c !== starter && c !== target && boyOK(c) && (friendsOf(starter).includes(c) || CMAP[c].r === CMAP[starter].r));
  const allies = shuffle(near).slice(0, ri(byMe ? 1 : 0, 3));
  const invite = !byMe && !isEbu() && S.player !== target && playerIn() && (friendsOf(starter).includes(S.player) || CMAP[S.player].r === CMAP[starter].r);
  E.boy = { c: starter, why, target, allies, week: E.week, deadline: Math.max(23, E.week - 3), status: 'threat', invite, byMe: !!byMe };
  const W = BOY_WHY[why], names = [starter, ...allies].map(cname).join(', ');
  addNews('part', starter, `📢 ${cname(starter)} ${[_t("מאיימת בחרם על התחרות"), allies.length ? `${_t("– ועוד")} ${allies.length} ${_t("מדינות מצטרפות")}` : ''].filter(Boolean).join(' ')}`,
    `${W.ic} ${W.n}${target ? `: ${cname(target)}` : ''}.`,
    [`${broadcaster(starter)} ${_t("הודיעה שהיא לא תשלח נציג השנה אם הדרישות שלה לא ייענו.")}`,
      FACTS(_t("החרם במספרים"), [[_t("מדינות בחרם"), String(allies.length + 1)], [_t("הסיבה"), W.n], [_t("שבועות להחלטה"), String(E.week - E.boy.deadline)]]),
      H(_t("מי בחרם")), LIST([starter, ...allies].map(c => `${cname(c)}`)),
      Q(director(starter), pick([_t("אנחנו אוהבים את התחרות, אבל יש דברים שאי אפשר לשתוק עליהם."), _t("לא נופיע עד שה-EBU יקשיב לנו."), _t("זו החלטה קשה, אבל הקהל שלנו מבין אותה.")])),
      isEbu() ? _t("עכשיו הכדור אצלך: ה-EBU צריך להחליט מה עושים.") : _t("ה-EBU עוד לא הגיב."), social('neg', 4, { c: starter })],
    { big: true, breaking: true, mine: isEbu() || byMe, tags: [_t("חרם"), _t("משתתפות")] });
  if (allies.length) addNews('part', allies[0], `${names}: ${_t("ביחד נגד ה-EBU")}`, W.d + '.', [`${_t("המדינות שהצטרפו לחרם:")} ${allies.map(cname).join(', ')}.`, social('mix', 2)], { tags: [_t("חרם")] });
}
// מה קורה בסוף: המדינות יוצאות או נשארות
function boyEnd(out, how) {
  const E = S.edition, B = E.boy; if (!B || B.status !== 'threat') return;
  const all = boyMembers();
  if (!out) {
    B.status = 'calmed';
    addNews('part', B.c, `🕊️ ${_t("החרם בוטל!")} ${cname(B.c)} ${_t("חוזרת לתחרות")}`, how, [`${_t("אחרי לחץ ושיחות,")} ${all.map(cname).join(', ')} ${_t("הודיעו שישתתפו כרגיל.")}`, social('hype', 3, { c: B.c })], { mine: isEbu(), tags: [_t("חרם")] });
    return;
  }
  B.status = 'out';
  const left = [B.c, ...B.allies.filter(c => c === S.player || chance(.7))];
  B.left = left;
  if (!E.semis) left.forEach(c => { const pl = E.plan[c]; if (!pl || pl.isPlayer) return; pl.decision = 'no'; pl.announced = true; pl.kind = 'withdraw'; pl.boycott = E.year; delete E.entries[c]; });
  const stayed = B.allies.filter(c => !left.includes(c));
  addNews('part', B.c, `🚫 ${left.length === 1 ? `${cname(B.c)} ${_t("מחרימה את התחרות")}` : `${left.length} ${_t("מדינות מחרימות את התחרות")}`}`, how,
    [`${_t("המדינות שלא ישתתפו השנה:")} ${left.map(cname).join(', ')}.`, ...(stayed.length ? [`${_t("ברגע האחרון נשארו בכל זאת:")} ${stayed.map(cname).join(', ')}.`] : []),
      `${_t("עכשיו משתתפות")} ${participants(true).length} ${_t("מדינות.")}`, social('neg', 4)], { big: true, mine: isEbu(), tags: [_t("חרם"), _t("משתתפות")] });
}
const BOY_EBU = [
  ['talk', _t("🤝 לשבת לשיחות"), _t("פגישות עם כל השדרנים · ")],
  ['pay', _t("💶 להוריד להן את דמי ההשתתפות"), _t("יקר, אבל כמעט תמיד עובד · ")],
  ['warn', _t("⚖️ לאיים בהשעיה לשנה הבאה"), _t("אולי הן יפחדו – ואולי לא")],
  ['ignore', _t("🙈 להתעלם"), _t("שיעשו מה שהן רוצות")],
];
function boyEbuChoose(v) {
  const B = S.edition.boy; if (!B || B.status !== 'threat') return '';
  const st = ebuState(); B.ebu = v;
  let ok = false, how = '';
  if (v === 'talk') { ebuFx({ budget: -1.5e6 }); ok = chance(.5 + st.trust / 250); how = ok ? _t("ה-EBU ישב לשיחות ארוכות – ושכנע אותן.") : _t("השיחות של ה-EBU נכשלו."); ebuFx(ok ? { trust: 4, view: 3 } : { trust: -2 }); }
  if (v === 'pay') { ebuFx({ budget: -3e6 }); ok = chance(.85); how = ok ? _t("ה-EBU הוריד את דמי ההשתתפות – והחרם נגמר.") : _t("גם ההנחה לא עזרה."); ebuFx(ok ? { trust: 2, view: 2 } : { trust: -1 }); }
  if (v === 'warn') { ok = chance(.4); how = ok ? _t("האיום של ה-EBU עבד – אף אחת לא רוצה להיות מושעית.") : _t("האיום רק הרגיז אותן עוד יותר."); ebuFx(ok ? { trust: 1, view: 1 } : { trust: -4, view: -4 }); if (!ok) B.banNext = true; }
  if (v === 'ignore') { how = _t("ה-EBU בחר להתעלם מהאיום."); ebuFx({ view: -6, trust: -2 }); }
  boyEnd(!ok, how); save();
  return ok ? _t("🕊️ החרם בוטל!") : _t("🚫 המדינות מחרימות את התחרות");
}
function boyInviteAnswer(v) {
  const B = S.edition.boy; if (!B || !B.invite || B.me) return '';
  B.me = v;
  if (v === 'join') {
    if (canWithdraw()) { playerWithdraw(_t("הצטרפות לחרם")); B.allies.push(S.player); if (typeof addRel === 'function') addRel(B.c, 4); return _t("📢 הצטרפת לחרם – המשלחת שלך לא תשתתף השנה"); }
    B.me = null; return _t("כבר מאוחר מדי לפרוש");
  }
  if (typeof addRel === 'function') addRel(B.c, -3);
  if (typeof natSupport === 'function') natSupport(3);
  addNews('part', S.player, `${cname(S.player)} ${_t("לא מצטרפת לחרם של")} ${cname(B.c)}`, _t("\"אנחנו באים לשיר, לא לריב\"."), [`${_t("ראש המשלחת של")} ${cname(S.player)} ${_t("הודיע/ה שהמשלחת ממשיכה כרגיל.")}`, social('hype', 2, { c: S.player })], { mine: true, tags: [_t("חרם")] });
  save(); return _t("✅ נשארת בתחרות");
}
function boyMine(why) {
  const E = S.edition; if (E.boy || !canWithdraw()) return '';
  boyStart(S.player, why, true);
  playerWithdraw(_t("חרם"));
  boyEnd(true, `${_t("המשלחת של")} ${cname(S.player)} ${_t("הובילה את החרם.")}`);
  save();
  return _t("📢 הכרזת על חרם");
}
function boycottWeek(w) {
  const E = S.edition; if (E.cancelled) return;
  if (E.boyWeek == null) E.boyWeek = chance(.5) ? ri(26, 40) : 0;
  if (!E.boy && w === E.boyWeek && !E.semis) {
    const cands = participants(true).filter(boyOK);
    if (cands.length >= 8) {
      const starter = pick(cands);
      const why = pick(['host', 'rival', 'rules', 'money']);
      boyStart(starter, why, false);
    }
  }
  const B = E.boy;
  if (B && B.status === 'threat' && w <= B.deadline) {
    if (isEbu()) { boyEbuChoose('ignore'); return; }
    const ok = chance(.5);
    boyEnd(!ok, ok ? _t("ה-EBU מצא פשרה ברגע האחרון.") : _t("ה-EBU לא הצליח לשכנע אותן."));
  }
}
function boycottTasks(t) {
  const B = S.edition.boy; if (!B || B.status !== 'threat') return;
  if (isEbu()) t.push({ id: 'boyEbu', title: `${_t("📢 חרם:")} ${cname(B.c)}${B.allies.length ? ` +${B.allies.length}` : ''} ${_t("– מה ה-EBU עושה?")}`, deadline: B.deadline, page: 'dash' });
  else if (B.invite && !B.me) t.push({ id: 'boyInv', title: `${_t("📢")} ${cname(B.c)} ${_t("מבקשת שתצטרף/י לחרם")}`, deadline: B.deadline, page: 'dash' });
}
function boycottCardHTML() {
  const E = S.edition; if (!E || E.week <= 0) return '';
  const B = E.boy;
  if (!B) {
    if (isEbu() || !E.plan[S.player] || !canWithdraw() || E.semis) return '';
    return `<details class="card boy-card boy-mine"><summary><b>${_t("📢 להכריז על חרם")}</b> <small class="muted">${_t("המשלחת שלך פורשת במחאה – ואולי עוד מדינות יצטרפו")}</small></summary>
      <div class="opt-grid">${Object.entries(BOY_WHY).filter(([k]) => k !== 'host' || E.host !== S.player).map(([k, W]) => `<button class="opt" data-act="boyMine" data-v="${k}"><b>${W.ic} ${W.n}</b><small>${W.d}</small></button>`).join('')}</div></details>`;
  }
  const W = BOY_WHY[B.why], who = boyMembers().map(c => `<span class="cchip">${flag(c)} ${esc(cname(c))}</span>`).join(' ');
  const head = `<div class="eyebrow">📢 ${_t("חרם")} · ${W.ic} ${esc(W.n)}${B.target ? ` · ${esc(cname(B.target))}` : ''}</div>`;
  if (B.status !== 'threat') {
    if (E.week < B.deadline - 6) return '';
    return `<section class="card boy-card">${head}<p>${B.status === 'calmed' ? _t("🕊️ החרם בוטל – כולן משתתפות.") : `🚫 ${_t("לא משתתפות השנה:")} ${(B.left || []).map(c => `${flag(c)} ${esc(cname(c))}`).join(', ')}`}</p></section>`;
  }
  let act = '';
  if (isEbu()) act = `<p class="muted">${_t("ה-EBU צריך להחליט עד שבוע")} ${B.deadline} · 💰 ${ebuMoney(ebuState().budget)}</p><div class="opt-grid">${BOY_EBU.map(([k, n, d]) => `<button class="opt" data-act="boyEbu" data-v="${k}"><b>${n}</b><small>${d}${k === 'talk' ? '€1.5M' : k === 'pay' ? '€3M' : ''}</small></button>`).join('')}</div>`;
  else if (B.invite && !B.me) act = `<p>${cname(B.c)} ${_t("מבקשת שגם המשלחת שלך תחרים. מה עושים?")}</p><div class="opt-grid"><button class="opt" data-act="boyInv" data-v="join"><b>${_t("📢 להצטרף לחרם")}</b><small>${_t("המשלחת שלך פורשת השנה")}</small></button><button class="opt" data-act="boyInv" data-v="no"><b>${_t("🎤 להישאר בתחרות")}</b><small>${_t("הקהל בבית יאהב את זה")}</small></button></div>`;
  else act = `<p class="muted">${_t("ה-EBU צריך להחליט עד שבוע")} ${B.deadline}.</p>`;
  return `<section class="card boy-card">${head}<h3>${esc(cname(B.c))} ${_t("מאיימת בחרם")}</h3><p>${who}</p>${act}</section>`;
}

// ---------- החלפת תפקיד: EBU ⇄ משלחת ----------
const ROLE_KEYS = ['my', 'nat', 'mc', 'myInt', 'rel', 'reh', 'press'];
const canSwitchRole = () => !!(S && S.edition); // בכל משחק, גם אם התחיל בתור מדינה
function stashRole() {
  const E = S.edition, id = S.player; S.roles = S.roles || {};
  const data = {}; ROLE_KEYS.forEach(k => { if (E[k] !== undefined) data[k] = E[k]; delete E[k]; });
  S.roles[id] = { year: E.year, data, plan: E.plan[id] };
  if (id === 'eu') { delete E.plan.eu; return; }
  // המדינה חוזרת להיות בוט
  const pl = E.plan[id];
  const yes = pl.decision === 'yes' || (pl.decision === 'pending' && chance(.75));
  const bp = makeBotPlan(id, yes, yes ? (pl.kind === 'withdraw' || pl.kind === 'none' ? 'return' : pl.kind) : (pl.kind || 'none'), Math.max(E.week, pl.announceWeek || E.week));
  bp.announced = !!pl.announced; if (!yes) bp.announced = pl.announced;
  if (yes && E.entries[id]) { bp.method = 'internal'; }
  E.plan[id] = bp;
}
function takeRole(id) {
  const E = S.edition, r = (S.roles || {})[id];
  S.player = id;
  if (r && r.year === E.year) {
    ROLE_KEYS.forEach(k => { if (r.data[k] !== undefined) E[k] = r.data[k]; });
    if (id === 'eu' || (E.plan[id] && E.plan[id].decision === r.plan.decision)) E.plan[id] = r.plan;
    else E.plan[id] = { ...r.plan, decision: E.plan[id] ? E.plan[id].decision : 'no', announced: true };
  } else if (id === 'eu') {
    E.plan.eu = { decision: 'no', kind: 'none', announceWeek: null, announced: true, isPlayer: true };
    E.my = { method: null, nfName: null, nfType: null, nfWeek: null, nfSize: 8, lineup: null, nfResult: null, candidates: [] };
  } else {
    const pl = E.plan[id] || {}, entry = E.entries[id];
    if (entry && (!entry.song || (pl.artistWeek && E.week > pl.artistWeek))) delete E.entries[id]; // עוד לא נחשף – השחקן בוחר בעצמו
    const yes = E.host === id || pl.decision === 'yes';
    const kind = S.lastYear.includes(id) ? 'continue' : S.ever.includes(id) ? 'return' : 'debut';
    E.plan[id] = { decision: yes ? 'yes' : 'pending', kind: pl.kind && pl.kind !== 'none' ? pl.kind : kind, announceWeek: yes ? (pl.announceWeek || E.week) : null, announced: yes, isPlayer: true };
    E.my = { method: yes && E.entries[id] ? 'internal' : null, nfName: null, nfType: null, nfWeek: null, nfSize: 8, lineup: null, nfResult: null, candidates: Array.from({ length: 6 }, () => genCandidate(id)) };
  }
  if (E.plan[id]) E.plan[id].isPlayer = true;
  if (typeof ensurePromo === 'function' && id !== 'eu') ensurePromo();
  E.ilFr = null;
}
function switchRole(id) {
  const E = S.edition;
  if (!canSwitchRole() || !id || id === S.player || (id !== 'eu' && (!CMAP[id] || CMAP[id].ebu))) return '';
  if (E.week <= 0 && !E.results.final) return _t("אי אפשר להתחלף בשבוע התחרות – רק אחרי הגמר");
  S.ebuGame = true;
  stashRole(); takeRole(id); save();
  return id === 'eu' ? _t("⭐ עכשיו את/ה ה-EBU – הכל נשמר") : `🎤 ${_t("עכשיו את/ה ראש המשלחת של")} ${cname(id)}`;
}
function roleBtnHTML() { return canSwitchRole() ? `<button class="icon-btn role-btn" data-act="roleOpen" title="${_t("החלפת תפקיד")}">🔄</button>` : ''; }
function roleModalHTML() {
  const E = S.edition, me = S.player, saved = Object.entries(S.roles || {}).filter(([c]) => c !== 'eu' && c !== me && CMAP[c]).map(([c]) => c);
  const list = COUNTRIES.filter(x => !x.ebu && x.c !== 'eu').slice().sort((a, b) => cname(a.c).localeCompare(cname(b.c), LOCALE));
  return `<h2>${_t("🔄 החלפת תפקיד")}</h2><p class="muted">${_t("אפשר להפוך למשלחת של מדינה, ואחר כך לחזור להיות ה-EBU. כל מה שעשית בכל תפקיד נשמר.")}</p>
    <p>${_t("עכשיו את/ה:")} <b>${me === 'eu' ? _t("⭐ ה-EBU") : `${flag(me)} ${esc(cname(me))}`}</b></p>
    <div class="menu-list">
      ${me !== 'eu' ? `<button class="opt" data-act="roleTo" data-v="eu"><b>${(S.roles || {}).eu ? _t("⭐ לחזור להיות ה-EBU") : _t("⭐ להפוך ל-EBU")}</b><small>${_t("המשלחת ממשיכה לבד, וכל ההחלטות שלך נשמרות")}</small></button>` : ''}
      ${saved.map(c => `<button class="opt" data-act="roleTo" data-v="${c}"><b>${flag(c)} ${_t("לחזור ל")}${esc(cname(c))}</b>${S.roles[c].year === E.year ? `<small>${_t("ממשיכים מאיפה שעצרת")}</small>` : ''}</button>`).join('')}
      <div class="opt"><b>${_t("🎤 להפוך למשלחת של מדינה")}</b><div class="seg"><select class="input sm" id="roleSel">${list.map(x => `<option value="${x.c}">${esc(cname(x.c))}</option>`).join('')}</select><button class="btn sm primary" data-act="roleTo" data-v="">${_t("החלף")}</button></div></div>
    </div>
    <div class="modal-actions"><button class="btn ghost" data-act="close">${_t("סגור")}</button></div>`;
}

// ---------- חיבורים למשחק ----------
{
  const _ww = worldWeek, _wt = worldTasks, _dash = ebuDashHTML, _ng = newGame;
  worldWeek = function (w) { _ww(w); boycottWeek(w); };
  worldTasks = function (t) { _wt(t); boycottTasks(t); };
  ebuDashHTML = function () { return boycottCardHTML() + _dash(); };
  newGame = function (player, mode) { _ng(player, mode); if (player === 'eu') { S.ebuGame = true; save(); } };
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || !S) return;
  const a = b.dataset.act, v = b.dataset.v;
  const done = msg => { e.preventDefault(); e.stopPropagation(); if (msg) toast(msg, 'big'); rerender(); };
  if (a === 'boyEbu') return done(boyEbuChoose(v));
  if (a === 'boyInv') return done(boyInviteAnswer(v));
  if (a === 'boyMine') return done(boyMine(v));
  if (a === 'roleOpen') { e.preventDefault(); e.stopPropagation(); modal(roleModalHTML()); return; }
  if (a === 'roleTo') { e.preventDefault(); e.stopPropagation(); const id = v || ($('#roleSel') && $('#roleSel').value); const msg = switchRole(id); closeModal(); if (msg) toast(msg, 'big'); location.hash = 'dash'; render(); }
}, true);
