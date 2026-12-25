// ===== הסכם חברות ב-EBU: בלי חתימה אין השתתפות =====
// S.members[c] = { y, w, own, pack, sig } – מי חתם ומתי. own = השחקן חתם בעצמו.
// המדינה של השחקן תמיד חותמת פעם אחת: בשנה הראשונה, וגם בשמירות ישנות שכבר היו בהן מהדורות.
const nf = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));

const MB_PACKS = [
  { id: 'basic', ic: '🌱', n: _t("חבילה בסיסית"), d: _t("בלי דמי חבר בשנה הראשונה. משתתפים ומצביעים כמו כולם."), cost: 0 },
  { id: 'full', ic: '⭐', n: _t("חברות מלאה"), d: _t("צוות מומחים של ה-EBU עוזר למשלחת לפני הגמר."), cost: 2.5e5, j: .4, t: .3, sup: 2 },
  { id: 'gold', ic: '🏆', n: _t("שותפות זהב"), d: _t("סדנאות, פרסום בכל המדינות ומקום בשולחן ההחלטות."), cost: 4.5e5, j: .6, t: .8, sup: 4 },
];
const MB_CLAUSES = [
  ['📺', _t("השידור"), _t("משדרים את כל המופעים בשידור חי, בלי לחתוך ובלי פרסומות באמצע שיר.")],
  ['🗳️', _t("ההצבעה"), _t("סופרים את הקולות ביושר ולא מבקשים נקודות תמורת נקודות.")],
  ['🎵', _t("השיר"), _t("שולחים שיר מקורי, עד שלוש דקות, בלי מסרים פוליטיים.")],
  ['🕊️', _t("הכבוד"), _t("מכבדים את כל המשלחות, גם כשהן מקבלות 12 נקודות ואתם לא.")],
];

function members() {
  if (!S.members) {
    S.members = {};
    // מדינות של המחשב שכבר השתתפו פעם הן חברות. המדינה של השחקן עוד צריכה לחתום.
    for (const c of S.ever || []) if (c !== S.player && c !== S.dual) S.members[c] = { y: 0 };
  }
  return S.members;
}
const isMember = c => !!members()[c];
const needSign = c => !!(S && c && CMAP[c] && !CMAP[c].ebu && c !== 'eu' && !(members()[c] && members()[c].own));
const mbMe = () => (typeof dualOn === 'function' && dualOn() && S.player === 'eu' ? S.dual : S.player);
const mbRun = fn => (mbMe() !== S.player ? withRole(mbMe(), fn) : fn());
const mbDate = m => `${fmtDate(weekDate(m.w, m.y))}`;

// ---------- השחקן חותם ----------
let mbc = null; // החלון הפתוח: { c, pack, pts, then, auto }
function signMine(c, o = {}) {
  const E = S.edition, P = MB_PACKS.find(p => p.id === o.pack) || MB_PACKS[0], first = !S.ever.includes(c);
  let pack = P;
  if (P.cost && !(typeof natPay === 'function' && natPay(P.cost))) pack = MB_PACKS[0];
  members()[c] = { y: E.year, w: E.week, own: true, pack: pack.id, sig: o.sig || null };
  if (pack.cost) { natBoost(pack.j, pack.t); natSupport(pack.sup); }
  const n = cname(c), who = director(c);
  addNews('ebu', c, first ? nf(_t("✍️ {c} חתמה: היא חברה ב-EBU לראשונה!"), { c: n }) : nf(_t("✍️ {c} חתמה על הסכם החברות החדש"), { c: n }),
    first ? nf(_t("הדלת לתחרות נפתחה. {b} היא עכשיו חברה רשמית באיגוד השידור."), { b: broadcaster(c) }) : nf(_t("גם מי שכבר השתתף בעבר חייב לחתום. {c} עשתה את זה, והיא יכולה להשתתף."), { c: n }),
    [nf(_t("הטקס בז'נבה היה קצר: עט אחד, ארבעה סעיפים והרבה מצלמות. בסוף נחתם הסכם מסוג \"{p}\"."), { p: pack.n }),
      Q(who, pick([_t("חתימה אחת, והמוזיקה שלנו מגיעה לכל העולם."), _t("קראנו כל סעיף. פעמיים. ואז חתמנו בשמחה."), _t("עכשיו זה רשמי. נשאר רק למצוא שיר מנצח.")])),
      H(_t("על מה חתמו?")), LIST(MB_CLAUSES.map(x => `${x[0]} ${x[1]}: ${x[2]}`)),
      H(_t("מה קורה עכשיו")), first ? nf(_t("בלי ההסכם {c} לא הייתה יכולה להופיע. עכשיו היא יכולה לאשר השתתפות ולבחור נציג."), { c: n }) : _t("ההסכם נחתם פעם אחת ונשאר בתוקף גם בשנים הבאות."),
      social(first ? 'hype' : 'mixed', 3, { c })],
    { mine: true, big: first, breaking: first, tags: ['EBU', _t("הסכם חברות")] });
  save();
  return pack;
}

function openContract(then) {
  const c = mbMe(); if (!needSign(c)) { if (then) then(); return; }
  mbc = { c, pack: 'basic', pts: [], then: then || null, auto: false };
  paintContract();
}
function mbSigPath(pts) { return pts.map(s => s.length ? 'M' + s.map(p => p.join(' ')).join('L') : '').join(''); }
const mbInk = pts => pts.reduce((n, s) => n + s.reduce((k, p, i) => k + (i ? Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0), 0); // כמה דיו יש בחתימה
function mbAutoSig() { // חתימה יפה שנוצרת לבד
  const s = [], k = rnd(30, 38), f = rnd(0, 6), A = 30;
  for (let i = 0; i <= 110; i++) { const t = i / 110, amp = t < .16 ? A : A * (.32 + .3 * Math.abs(Math.sin(t * 9 + f))); s.push([Math.round(34 + t * 220 + Math.cos(t * k) * 11), Math.round(58 - Math.sin(t * k) * amp)]); }
  return [s, [[30, 94], [90, 90], [170, 88], [284, 84]]];
}
const sigSVG = (d, cls = '') => `<svg class="mb-sig ${cls}" viewBox="0 0 310 110" aria-hidden="true"><path d="${esc(d || '')}"/></svg>`;
function paintContract() {
  const m = mbc; if (!m) return; const E = S.edition, first = !S.ever.includes(m.c), bud = mbRun(() => nat().budget);
  const signed = mbInk(m.pts) > 45;
  modal(`<div class="locked mb-doc">
    <div class="mb-head"><span class="mb-seal">⭐</span><div><div class="eyebrow">${_t("איגוד השידור · EBU")}</div><h2>${_t("הסכם חברות")}</h2></div>${flag(m.c, 'lg')}</div>
    <p class="mb-intro">${first ? nf(_t("{c} עוד לא השתתפה אף פעם. כדי להופיע לראשונה, {b} חייבת להיות חברה ב-EBU."), { c: `<b>${esc(cname(m.c))}</b>`, b: esc(broadcaster(m.c)) }) : nf(_t("{c} כבר השתתפה בעבר, אבל יש הסכם חדש: כל מדינה שאת/ה מנהל/ת חייבת לחתום עליו פעם אחת."), { c: `<b>${esc(cname(m.c))}</b>` })}</p>
    <ol class="mb-clauses">${MB_CLAUSES.map(x => `<li><span>${x[0]}</span><div><b>${x[1]}</b><p>${x[2]}</p></div></li>`).join('')}</ol>
    <h3>${_t("סוג החברות")} <small>${_t("התקציב שלך:")} €${Math.round(bud / 1e3).toLocaleString(LOCALE)}K</small></h3>
    <div class="mb-packs">${MB_PACKS.map(p => `<button class="${m.pack === p.id ? 'on' : ''}" data-mb="pack" data-v="${p.id}" ${p.cost > bud ? 'disabled' : ''}><b>${p.ic} ${p.n}</b><small>${p.d}</small><em>${p.cost ? `€${p.cost / 1e3}K` : _t("חינם")}</em></button>`).join('')}</div>
    <h3>${_t("החתימה שלך")} <small>${_t("מציירים עם העכבר או האצבע")}</small></h3>
    <div class="mb-pad" id="mbPad">${sigSVG(mbSigPath(m.pts))}<i>✕</i></div>
    <div class="mb-tools"><button class="btn ghost sm" data-mb="auto">${_t("🖊️ לחתום בשבילי")}</button><button class="btn ghost sm" data-mb="clear" ${m.pts.length ? '' : 'disabled'}>${_t("למחוק")}</button></div>
    <div class="modal-actions"><button class="btn primary" id="mbSign" data-mb="sign" ${signed ? '' : 'disabled'}>${_t("✍️ לחתום על ההסכם")}</button><button class="btn ghost" data-mb="close">${_t("לא עכשיו")}</button></div></div>`);
}
{ // ציור החתימה
  let draw = null;
  const at = ev => { const r = $('#mbPad').getBoundingClientRect(); return [Math.round(clamp((ev.clientX - r.left) / r.width, 0, 1) * 310), Math.round(clamp((ev.clientY - r.top) / r.height, 0, 1) * 110)]; };
  document.addEventListener('pointerdown', ev => { if (!mbc || !ev.target.closest || !ev.target.closest('#mbPad')) return; ev.preventDefault(); draw = [at(ev)]; mbc.pts.push(draw); });
  document.addEventListener('pointermove', ev => {
    if (!draw || !mbc || !$('#mbPad')) return; const p = at(ev), l = draw[draw.length - 1];
    if (Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) < 3 || mbc.pts.flat().length > 400) return;
    draw.push(p); $('#mbPad path').setAttribute('d', mbSigPath(mbc.pts));
    if (mbInk(mbc.pts) > 45) $('#mbSign').disabled = false;
  });
  const end = () => { if (draw) { draw = null; if (mbc && $('.mb-doc [data-mb="clear"]')) $('.mb-doc [data-mb="clear"]').disabled = false; } };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
}

// ---------- מדינות אחרות ----------
function mbBotSign(c, quiet) {
  const E = S.edition; if (isMember(c)) return;
  members()[c] = { y: E.year, w: E.week };
  if (quiet) return;
  const n = cname(c);
  addNews('ebu', c, pick([nf(_t("✍️ {c} חתמה על הסכם חברות ב-EBU"), { c: n }), nf(_t("🤝 חברה חדשה באיגוד: {c}"), { c: n }), nf(_t("📜 {c} בפנים: ההסכם עם ה-EBU נחתם"), { c: n })]),
    nf(_t("{b} חתמה על ההסכם. עכשיו {c} יכולה להשתתף בתחרות בפעם הראשונה."), { b: broadcaster(c), c: n }),
    [nf(_t("לפני שמדינה מופיעה לראשונה, השדרן שלה חייב לחתום על הסכם חברות. {c} סיימה את השלב הזה {w} שבועות לפני הגמר."), { c: n, w: E.week }),
      Q(director(c), pick([_t("חיכינו לרגע הזה שנים."), _t("העט שחתם על ההסכם יוצג במוזיאון שלנו."), _t("עכשיו מתחילה העבודה האמיתית.")])),
      LIST(MB_CLAUSES.slice(0, 3).map(x => `${x[0]} ${x[1]}: ${x[2]}`)), social('hype', 2, { c })],
    { tags: ['EBU', _t("הסכם חברות")] });
}
function mbBotFail(c, why, byYou) {
  const E = S.edition, pl = E.plan[c], n = cname(c);
  Object.assign(pl, { decision: 'no', kind: 'none', announceWeek: null, announced: false, stage: null, talkStage: null, mbNo: true }); delete E.entries[c];
  if (E.rival === c) E.rival = null;
  addNews('ebu', c, nf(_t("❌ אין חתימה – {c} לא תשתתף השנה"), { c: n }), why,
    [nf(_t("{b} רצתה להשתתף לראשונה, אבל בלי הסכם חברות זה לא אפשרי."), { b: broadcaster(c) }), Q(director(c), byYou ? _t("אנחנו מאוכזבים. ננסה שוב בשנה הבאה.") : _t("לא יכולנו לחתום על הסעיף הזה. נחזור לשולחן בשנה הבאה.")), social('neg', 3, { c })],
    { tags: ['EBU', _t("הסכם חברות")] });
}
const mbReqs = () => { const E = S.edition; return E.mbReq = E.mbReq || []; };
const mbForced = c => c === ALWAYS_IN || S.edition.autoQ.includes(c) || S.edition.host === c;
function mbWeek(w) {
  const E = S.edition; if (E.cancelled) return;
  members();
  const iAmEbu = isEbu();
  for (const c of Object.keys(E.plan)) {
    const pl = E.plan[c]; if (pl.isPlayer || c === S.dual || isMember(c)) continue;
    if (pl.decision !== 'yes') continue;
    if (pl.announced || mbForced(c)) { mbBotSign(c); continue; }
    const aw = pl.announceWeek || w, rq = mbReqs().find(r => r.c === c);
    if (iAmEbu && !rq && w > aw && w <= aw + 3) { mbReqs().push({ c, week: w, deadline: aw + 1, st: 'wait', ask: pick(Object.keys(MB_ASKS)) }); continue; }
    if (w <= aw) { // הגיע הזמן להודיע – בלי חתימה אי אפשר
      if (iAmEbu && rq && rq.st === 'wait') { rq.st = 'ok'; mbBotSign(c); }
      else if (pl.mbTrouble && w > 30 && chance(.4)) mbBotFail(c, _t("השיחות על ההסכם נתקעו ברגע האחרון."));
      else mbBotSign(c);
    } else if (!iAmEbu && w <= aw + 3 && !pl.mbTrouble) {
      if (chance(.16)) {
        pl.mbTrouble = true; const x = pick(MB_CLAUSES), n = cname(c);
        addNews('ebu', c, nf(_t("⚠️ {c} עוד לא חתמה: ויכוח על סעיף \"{s}\""), { c: n, s: x[1] }), nf(_t("{c} רוצה להשתתף לראשונה, אבל לא מסכימה לכל מה שכתוב בהסכם."), { c: n }),
          [nf(_t("הסעיף שמעכב את החתימה: \"{s}\""), { s: x[2] }), Q(director(c), _t("אנחנו רוצים להיות שם, אבל יש עוד על מה לדבר.")), _t("אם לא תהיה חתימה בזמן, המדינה תחכה שנה נוספת."), social('mixed', 2, { c })], { tags: ['EBU', _t("הסכם חברות")] });
      } else if (w <= aw + 2) mbBotSign(c);
    }
  }
}

// ---------- ה-EBU (השחקן) מחליט על מי לחתום ----------
const MB_ASKS = {
  clean: _t("הכול מסודר: השדרן קרא את ההסכם ומוכן לחתום."),
  money: _t("השדרן קטן ומבקש לשלם את דמי החבר בשנה הבאה."),
  ads: _t("השדרן מבקש לשים פרסומות גם באמצע המופע."),
  gov: _t("הממשלה רוצה לאשר את השיר לפני שהוא נשלח."),
};
const MB_FX = {
  clean: { yes: { trust: 1, view: 2 }, cond: { trust: 1 }, no: { trust: -4, view: -2 }, walk: .1 },
  money: { yes: { trust: 2, view: 1, budget: -2e5 }, cond: { trust: 1 }, no: { trust: -2, view: -1 }, walk: .3 },
  ads: { yes: { trust: -2, view: 1, budget: 2e5 }, cond: { trust: 2 }, no: { trust: 1, view: -1 }, walk: .25 },
  gov: { yes: { trust: -3, view: 1 }, cond: { trust: 3 }, no: { trust: 2, view: -1 }, walk: .4 },
};
function mbDecide(c, k) {
  const r = mbReqs().find(x => x.c === c && x.st === 'wait'), E = S.edition, pl = E.plan[c]; if (!r || !pl) return '';
  const F = MB_FX[r.ask], n = cname(c); ebuFx(F[k]);
  const walk = k === 'cond' && c !== ALWAYS_IN && chance(F.walk);
  if ((k === 'no' && c !== ALWAYS_IN) || walk) {
    r.st = 'no'; mbBotFail(c, walk ? nf(_t("{c} לא הסכימה לתנאים של ה-EBU ועזבה את השולחן."), { c: n }) : _t("ה-EBU סירב לחתום על ההסכם."), !walk);
    ebuLog('❌', `${_t("הסכם חברות:")} ${n}`, walk ? _t("לא הסכימה לתנאים") : _t("סירבת")); save();
    return walk ? nf(_t("🚪 {c} לא הסכימה לתנאים ועזבה"), { c: n }) : nf(_t("❌ {c} לא תהיה חברה השנה"), { c: n });
  }
  r.st = 'ok'; r.cond = k === 'cond'; pl.ebuOk = true; mbBotSign(c);
  ebuLog('✍️', `${_t("הסכם חברות:")} ${n}`, k === 'cond' ? _t("נחתם עם תנאים") : _t("נחתם")); save();
  return nf(_t("✍️ ההסכם עם {c} נחתם!"), { c: n });
}
function mbDeskHTML() {
  if (!isEbu()) return ''; const L = mbReqs().filter(r => r.st === 'wait'); if (!L.length) return '';
  return `<section class="card mb-desk"><h3>${_t("📜 הסכמי חברות שמחכים לחתימה שלך")}</h3><p class="muted">${_t("מדינה שמשתתפת לראשונה חייבת הסכם חתום. בלי החתימה שלך היא לא תופיע.")}</p>${L.map(r => `<div class="mb-req">${flag(r.c, 'lg')}<div><b>${esc(cname(r.c))}</b><p>${MB_ASKS[r.ask]}</p><small class="muted">${_t("עד שבוע")} ${r.deadline}</small></div>
    <div class="mb-btns"><button class="btn sm primary" data-mb="yes" data-v="${r.c}">${_t("✍️ לחתום")}</button><button class="btn sm" data-mb="cond" data-v="${r.c}">${_t("📎 לחתום עם תנאים")}</button>${r.c === ALWAYS_IN ? '' : `<button class="btn sm ghost" data-mb="no" data-v="${r.c}">${_t("לסרב")}</button>`}</div></div>`).join('')}</section>`;
}

// ---------- כרטיסים ----------
function mbCardHTML() { // בעמוד המשלחת
  const c = S.player, E = S.edition; if (isEbu() || !CMAP[c]) return '';
  if (needSign(c)) return E.week <= 0 || E.plan[c].decision === 'no' ? '' : `<section class="card mb-need"><div class="mb-ic">📜</div><div><h3>${_t("קודם חותמים על הסכם חברות ב-EBU")}</h3><p class="muted">${S.ever.includes(c) ? _t("גם מדינה שכבר השתתפה בעבר חייבת לחתום על ההסכם החדש, פעם אחת.") : _t("מדינה שמשתתפת לראשונה חייבת להיות חברה. בלי חתימה אי אפשר להמשיך.")}</p></div><button class="btn primary" data-mb="open">${_t("✍️ לפתוח את ההסכם")}</button></section>`;
  const m = members()[c], P = MB_PACKS.find(p => p.id === m.pack) || MB_PACKS[0];
  return `<section class="card mb-cert"><span class="mb-seal sm">⭐</span><div><b>${esc(cname(c))} ${_t("חברה ב-EBU")}</b><small>${P.ic} ${P.n} · ${_t("תאריך החתימה:")} ${mbDate(m)}</small></div>${m.sig ? sigSVG(m.sig, 'sm') : ''}</section>`;
}
function mbListHTML() { // בעמוד המשתתפות
  const E = S.edition, M = members(), all = Object.keys(M).filter(c => CMAP[c]), fresh = all.filter(c => M[c].y === E.year).sort((a, b) => M[a].w - M[b].w);
  const talk = Object.keys(E.plan).filter(c => !M[c] && ((E.plan[c].mbTrouble && E.plan[c].decision === 'yes') || mbReqs().some(r => r.c === c && r.st === 'wait')));
  return `<section class="card"><h3>${_t("📜 חברות ב-EBU")} <small class="muted">${all.length} ${_t("מדינות")}</small></h3><p class="muted">${_t("רק מדינה שחתמה על הסכם חברות יכולה להשתתף.")}</p>
    ${fresh.length ? `<h4>${_t("חתמו השנה")}</h4><div class="chips">${fresh.map(c => cchip(c)).join('')}</div>` : ''}${talk.length ? `<h4>${_t("עוד לא חתמו – יש דיונים")}</h4><div class="chips">${talk.map(c => cchip(c)).join('')}</div>` : ''}</section>`;
}
function mbNewsStart() {
  if (S.mbTold) return; S.mbTold = true;
  addNews('ebu', null, _t("📜 כלל חדש: בלי הסכם חברות אין שיר"), _t("ה-EBU מודיע: כל מדינה חייבת הסכם חברות חתום לפני שהיא מאשרת השתתפות."),
    [_t("מי שמשתתפת לראשונה חותמת לפני ההכרזה. ומה עם מדינות ותיקות? רובן כבר חתמו בשקט, והשאר חייבות לחתום עכשיו."), H(_t("ארבעת הסעיפים")), LIST(MB_CLAUSES.map(x => `${x[0]} ${x[1]}: ${x[2]}`)),
      Q(_t("דובר ה-EBU"), _t("זה דף אחד. מי שקורא אותו עד הסוף כבר מוכן לתחרות.")), social('mixed', 3, {})], { big: true, tags: ['EBU', _t("הסכם חברות")] });
}

// ---------- חיבורים ----------
{
  const _pw = processWeek, _pc = playerConfirm, _wt = worldTasks, _join = joinCountry, _apply = ebuApply, _click = onClick, _ng = newGame, _rd = renderDelegation, _rp = renderParticipants, _e3 = ebu3HTML, _qw = quickWizard, _ff = ffResolve, _cf = countryFacts, _render = render, _np = newsParticipation;
  processWeek = function (w) { mbNewsStart(); mbWeek(w); return _pw.apply(this, arguments); };
  newsParticipation = function (c) { const pl = S.edition.plan[c]; if (pl && pl.decision === 'yes' && !pl.isPlayer && !isMember(c)) mbBotSign(c); return _np.apply(this, arguments); };
  playerConfirm = function () { if (needSign(S.player)) signMine(S.player, { sig: mbSigPath(mbAutoSig()) }); return _pc.apply(this, arguments); };
  ffResolve = function () { const pl = S.edition.plan[S.player]; if (pl && pl.decision !== 'no' && needSign(S.player)) signMine(S.player, { sig: mbSigPath(mbAutoSig()) }); return _ff.apply(this, arguments); };
  quickWizard = function () { return needSign(mbMe()) ? openContract(() => _qw()) : _qw.apply(this, arguments); };
  joinCountry = function (c) { const r = _join.apply(this, arguments); if (!isMember(c)) mbBotSign(c); return r; };
  ebuApply = function (c) { const r = _apply.apply(this, arguments); if (r) { const a = (ebuEd().apps || []).find(x => x.c === c && x.status === 'pending'); if (a && a.note === 'new') a.note = 'late'; } return r; };
  worldTasks = function (t) {
    _wt(t); const E = S.edition; if (E.week <= 0) return;
    if (!isEbu()) { const pl = E.plan[S.player]; if (pl && pl.decision !== 'no' && needSign(S.player)) t.unshift({ id: 'mbSign', title: _t("לחתום על הסכם חברות ב-EBU"), deadline: 48, page: 'delegation' }); }
    else mbReqs().filter(r => r.st === 'wait').forEach(r => t.push({ id: 'mbReq_' + r.c, title: `${_t("הסכם חברות: להחליט על")} ${cname(r.c)}`, deadline: r.deadline, page: 'ebu' }));
  };
  newGame = function () { const r = _ng.apply(this, arguments); members(); mbNewsStart(); save(); return r; };
  onClick = function (ev) {
    const b = ev.target.closest && ev.target.closest('[data-act="confirmPart"]');
    if (b && S && needSign(mbMe())) { openContract(() => mbRun(() => { playerConfirm(); toast(`✅ ${esc(cname(S.player))} ${_t("משתתפת! עכשיו בחר שיטת בחירה")}`, 'big'); })); return; }
    return _click.apply(this, arguments);
  };
  renderDelegation = function () { return mbCardHTML() + _rd.apply(this, arguments); };
  renderParticipants = function () { return _rp.apply(this, arguments) + mbListHTML(); };
  ebu3HTML = function () { return mbDeskHTML() + _e3.apply(this, arguments); };
  countryFacts = function (c, extra = []) { const m = members()[c]; return _cf(c, [...extra, [_t("הסכם חברות ב-EBU"), m ? (m.y ? `${_t("נחתם ב-")}${m.y}` : _t("חתום")) : _t("עוד לא נחתם")]]); };
  render = function () { if (S && S.edition) members(); return _render.apply(this, arguments); };
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-mb]'); if (!b || b.disabled || !S) return; const a = b.dataset.mb, v = b.dataset.v;
  if (a === 'open') openContract();
  else if (a === 'yes' || a === 'cond' || a === 'no') { const m = mbDecide(v, a); if (m) toast(esc(m), 'big'); sfx.play('pop'); rerender(); }
  else if (!mbc) return;
  else if (a === 'pack') { mbc.pack = v; paintContract(); }
  else if (a === 'auto') { mbc.pts = mbAutoSig(); paintContract(); $('#mbPad').classList.add('ink'); $('#mbSign').scrollIntoView({ block: 'nearest' }); }
  else if (a === 'clear') { mbc.pts = []; paintContract(); }
  else if (a === 'close') { mbc = null; closeModal(); }
  else if (a === 'sign') {
    const m = mbc; mbc = null; closeModal();
    mbRun(() => signMine(m.c, { pack: m.pack, sig: mbSigPath(m.pts) })); save(); sfx.play('fanfare');
    toast(nf(_t("📜 ההסכם נחתם! {c} חברה ב-EBU"), { c: esc(cname(m.c)) }), 'big');
    if (m.then) m.then(); save(); rerender();
  }
});
