// ===== ספר החוקים: חוקי הצבעה אמיתיים, הצבעות חברים, כפייה, הצבעה גם בתור מדינה =====
// כל אפשרות: [ערך, טקסט, פופולריות, השפעה על ה-EBU]
const RULES = [
  { id: 'split', ic: '⚖️', n: _t("חלוקת הכוח בגמר"), d: _t("כמה שווים השופטים לעומת הקהל."), opts: [['equal', _t("חצי שופטים, חצי קהל"), 0, {}], ['tele', _t("הקהל חזק יותר (השופטים נותנים פחות נקודות)"), .08, { view: 4, trust: -1 }], ['jury', _t("השופטים חזקים יותר (הקהל נותן פחות נקודות)"), -.05, { trust: 2, view: -3 }]] },
  { id: 'semiJury', ic: '🎓', n: _t("שופטים בחצאי הגמר"), d: _t("האם גם השופטים מחליטים מי עולה לגמר."), opts: [[false, _t("רק הקהל מצביע"), 0, {}], [true, _t("שופטים וקהל ביחד"), .02, { trust: 2 }]] },
  { id: 'row', ic: '🌐', n: _t("הצבעת שאר העולם"), d: _t("צופים ממדינות שלא משתתפות יכולים להצביע."), opts: [[true, _t("כן – כל העולם מצביע"), 0, { view: 2 }], [false, _t("לא – רק המדינות המשתתפות"), -.05, { view: -3, trust: 1 }]] },
  { id: 'autoQ', ic: '🎟️', n: _t("מי עולה ישר לגמר"), d: _t("הגדולות (שמממנות את ה-EBU) והמארחת לא צריכות חצי גמר."), opts: [['big5', _t("הגדולות + המארחת"), 0, {}], ['host', _t("רק המארחת"), -.08, { trust: 3, budget: -1e6 }]] },
  { id: 'fair', ic: '🤝', n: _t("הצבעת שכנים"), d: _t("מדינות שכנות נותנות אחת לשנייה הרבה נקודות."), opts: [[false, _t("בלי הגבלה"), 0, {}], [true, _t("הצבעת שכנים נחלשת בחצי"), .06, { trust: 3, view: -1 }]] },
  { id: 'pts', ic: '🔢', n: _t("שיטת הנקודות"), d: _t("כמה מדינות מקבלות נקודות מכל מצביע."), opts: [['classic', _t("12-10-8-7…1 (עשרה מקומות)"), 0, {}], ['top5', _t("רק חמישה מקומות: 12-10-8-6-4"), -.06, { view: 3, trust: -1 }]] },
];
const RULE_MAX = 2, RULE_FORCE = 35;
const ruleDef = id => RULES.find(r => r.id === id);
const ruleOpt = (id, v) => ruleDef(id).opts.find(o => String(o[0]) === String(v));
const ruleText = (id, v) => (ruleOpt(id, v) || [, '?'])[1];
function rulesEd() { const E = S.edition; E.rl = E.rl || { used: 0, votes: [], bot: null }; return E.rl; }
function ruleLog(id, v, how) { S.ruleLog = S.ruleLog || []; S.ruleLog.unshift({ year: S.edition.year, id, v, how }); S.ruleLog = S.ruleLog.slice(0, 20); }
function setRule(id, v) {
  const R = rules(), E = S.edition, o = ruleOpt(id, v); R[id] = o[0]; S.rules = R;
  if (id === 'autoQ' && !E.semis) {
    const extra = (E.autoQ || []).filter(c => c !== E.host && !E.big5.includes(c));
    E.autoQ = [...new Set([...autoQFor(E.big5, E.host), ...extra])];
  }
}
function ruleChangeNote(id) { return id === 'autoQ' && S.edition.semis ? _t(" (נכנס לתוקף בשנה הבאה – ההגרלה כבר התקיימה)") : ''; }
// תמיכת המדינות: תלויה באמון ובפופולריות ההצעה. ביום ההצבעה יש גם "אווירה באולם" – ולכן אף הצבעה לא בטוחה
function voteBase(pop) {
  const st = typeof ebuState === 'function' ? ebuState() : { trust: 55 };
  return clamp(.27 + (st.trust != null ? st.trust : 55) / 250 + pop + (st.staff && st.staff.pr ? .04 : 0), .1, .85);
}
const voteMood = () => rnd(-.16, .16) + rnd(-.1, .1);
const voteOdds = pop => clamp(Math.round(100 / (1 + Math.exp(-(voteBase(pop) - .505) * 13.5))), 3, 95);
const big5Shift = (id, v) => id !== 'autoQ' ? 0 : v === 'host' ? -.05 : .05;
const ruleOdds = (id, v) => voteOdds(ruleOpt(id, v)[2] + big5Shift(id, v));
const optPop = fx => clamp((fx.trust || 0) * .015, -.08, .08);
// הצבעה כללית של המדינות על הצעה של ה-EBU (חוקי הבמה, חוקי ההצבעה)
function bodyVote(fx) {
  const n = Math.max(20, participants(true).length), p = clamp(voteBase(optPop(fx)) + voteMood(), .05, .95);
  let yes = 0; for (let i = 0; i < n; i++) if (chance(p)) yes++;
  return { yes, no: n - yes, pass: yes > n - yes };
}
function bodyVoteFail(ic, name, prop, stays, res) {
  ebuFx({ trust: -2 }); ebuLog('❌', name, `${prop} – ${_t("נפלה")} (${res.yes}–${res.no})`);
  addNews('ebu', null, `${ic} ${_t("המדינות אמרו לא:")} ${prop}`, `${res.yes} ${_t("בעד,")} ${res.no} ${_t("נגד.")}`, [`${_t("ההצעה של ה-EBU לא קיבלה רוב.")} ${_t("נשאר:")} ${stays}.`, FACTS(_t("תוצאות ההצבעה"), [[_t("בעד"), res.yes], [_t("נגד"), res.no], [_t("תוצאה"), _t("❌ נפלה")]]), social('mix', 3)], { mine: true, tags: ['EBU', _t("חוקים")] });
  if (typeof sfx !== 'undefined') sfx.play('bad');
}
function memberVote(id, v, extraYes = 0) {
  const o = ruleOpt(id, v), E = S.edition;
  const voters = [...new Set([...participants(true), ...S.lastYear])].filter(c => CMAP[c]);
  const pr = clamp(voteBase(o[2]) + voteMood(), .05, .95);
  const votes = {};
  voters.forEach(c => {
    if (c === S.player && !isEbu() && rulesEd().bot && rulesEd().bot.my != null) { votes[c] = rulesEd().bot.my; return; }
    let p = pr; if (id === 'autoQ' && E.big5.includes(c)) p = v === 'host' ? .05 : .95;
    votes[c] = chance(p);
  });
  let yes = Object.values(votes).filter(Boolean).length + Math.max(0, extraYes), no = voters.length - Object.values(votes).filter(Boolean).length + Math.max(0, -extraYes);
  return { votes, yes, no, pass: yes > no };
}
function ruleNews(id, v, res, how) {
  const D = ruleDef(id), t = ruleText(id, v);
  const title = how === 'force' ? `${_t("⚡ ה-EBU כפה חוק חדש:")} ${D.n}` : res.pass ? `${_t("📜 חוק חדש!")} ${D.n}: ${t}` : `${_t("❌ ההצעה לשנות את \"")}${D.n}${_t("\" נפלה")}`;
  const body = [`${D.d}`, how === 'force' ? `${_t("ה-EBU השתמש בסמכות מיוחדת והחליט בלי הצבעה:")} ${t}.` : `${_t("החברים הצביעו על ההצעה:")} ${t}.`];
  if (res) body.push(FACTS(_t("תוצאות ההצבעה"), [[_t("בעד"), res.yes], [_t("נגד"), res.no], [_t("תוצאה"), res.pass ? _t("✅ עברה") : _t("❌ נפלה")]]));
  body.push(how === 'force' ? _t("המדינות כועסות: \"זה לא דמוקרטי\".") : res.pass ? _t("החוק החדש ישנה את הדרך שבה סופרים את הנקודות.") : _t("החוקים נשארים כמו שהם."));
  body.push(social(how === 'force' ? 'neg' : res.pass ? 'hype' : 'mix', 3));
  addNews('ebu', null, title, res ? `${res.yes} ${_t("בעד,")} ${res.no} ${_t("נגד.")}` : t + ruleChangeNote(id), body, { mine: true, big: how === 'force' || (res && res.pass), tags: ['EBU', _t("חוקים")] });
}
// ---------- בתור ה-EBU ----------
function ruleCanChange() { const E = S.edition; return isEbu() && !E.cancelled && E.week > 6 && rulesEd().used < RULE_MAX; }
function ruleProposeEbu(id, v, force) {
  if (!ruleCanChange()) return _t("⛔ אי אפשר לשנות עוד חוקים השנה");
  if (String(rules()[id]) === String(v)) return _t("זה כבר החוק הנוכחי");
  const L = rulesEd(), o = ruleOpt(id, v), st = ebuState();
  if (force) {
    if (authority() < RULE_FORCE) return `${_t("⚡ צריך")} ${RULE_FORCE} ${_t("סמכות")}`;
    st.auth -= RULE_FORCE; L.used++; setRule(id, v); ebuFx(o[3]); ebuFx({ trust: -6 });
    ruleLog(id, v, 'force'); ebuLog('⚡', `${_t("כפיית חוק:")} ${ruleDef(id).n}`, o[1]); ruleNews(id, v, null, 'force'); save();
    return `${_t("⚡ החוק שונה בכוח:")} ${o[1]}`;
  }
  L.used++;
  const res = memberVote(id, v);
  L.votes.unshift({ id, v, yes: res.yes, no: res.no, pass: res.pass, votes: res.votes });
  if (res.pass) { setRule(id, v); ebuFx(o[3]); ebuFx({ trust: 1 }); ruleLog(id, v, 'vote'); } else { ebuFx({ trust: -3 }); ruleLog(id, v, 'no'); }
  ebuLog('🗳️', `${_t("הצבעה:")} ${ruleDef(id).n}`, `${o[1]} – ${res.pass ? _t("עברה") : _t("נפלה")} (${res.yes}–${res.no})`);
  ruleNews(id, v, res, 'vote'); save();
  if (typeof sfx !== 'undefined') sfx.play(res.pass ? 'fanfare' : 'bad');
  return res.pass ? `${_t("✅ עבר")} ${res.yes}–${res.no}${ruleChangeNote(id)}` : `${_t("❌ נפל")} ${res.yes}–${res.no}`;
}
// ---------- בתור מדינה: ה-EBU מציע, את/ה מצביע/ה ----------
function rulesBotWeek(w) {
  const L = rulesEd(), E = S.edition;
  if (w === 40 && !L.bot && chance(.45)) {
    const D = pick(RULES), cur = String(rules()[D.id]), o = pick(D.opts.filter(x => String(x[0]) !== cur));
    L.bot = { id: D.id, v: o[0], deadline: 37, my: null, lobby: 0, done: false };
    addNews('ebu', null, `${_t("📜 ה-EBU מציע לשנות חוק:")} ${D.n}`, `${_t("ההצעה:")} ${o[1]}${_t(". כל המדינות יצביעו.")}`, [D.d, `${_t("לפי ההצעה:")} ${o[1]}.`, _t("ההצבעה תתקיים בעוד שלושה שבועות."), social('mix', 3)], { mine: true, tags: ['EBU', _t("חוקים")] });
  }
  if (L.bot && !L.bot.done && w < L.bot.deadline) botRuleResolve();
}
function botRuleResolve() {
  const L = rulesEd(), B = L.bot; if (!B || B.done) return;
  B.done = true;
  const res = memberVote(B.id, B.v, B.lobby);
  B.res = { yes: res.yes, no: res.no, pass: res.pass };
  if (res.pass) { setRule(B.id, B.v); ruleLog(B.id, B.v, 'vote'); } else ruleLog(B.id, B.v, 'no');
  ruleNews(B.id, B.v, res, 'vote');
  const mine = B.my != null && B.my === res.pass;
  if (B.my != null && typeof natSupport === 'function') natSupport(mine ? 2 : -1);
  save();
  return res;
}
function rulesMyVote(yes, lobby) {
  const L = rulesEd(), B = L.bot; if (!B || B.done) return '';
  if (lobby) { if (!natPay(1e5)) return _t("💸 אין מספיק תקציב בבית"); B.lobby = yes ? 4 : -4; }
  B.my = !!yes;
  const r = botRuleResolve();
  return `${yes ? _t("👍 הצבעת בעד") : _t("👎 הצבעת נגד")} · ${r.pass ? _t("✅ החוק עבר") : _t("❌ החוק נפל")} (${r.yes}–${r.no})`;
}
// ---------- חיבורים ----------
function rulesWeek(w) { if (!isEbu() && !S.edition.cancelled) rulesBotWeek(w); }
function rulesTasks(t) {
  const E = S.edition, L = rulesEd(); if (E.week <= 0) return;
  if (!isEbu() && L.bot && !L.bot.done) t.push({ id: 'ruleVote', title: `${_t("🗳️ הצבעה על חוק:")} ${ruleDef(L.bot.id).n}`, deadline: L.bot.deadline, page: 'home' });
}
function rulesBookHTML() {
  const R = rules(), L = rulesEd(), ebu = isEbu(), can = ebu && ruleCanChange();
  const rows = RULES.map(D => {
    const cur = R[D.id], others = D.opts.filter(o => String(o[0]) !== String(cur));
    return `<div class="rule-row"><div class="rr-main"><b>${D.ic} ${esc(D.n)}</b><small class="muted">${esc(D.d)}</small><span class="rr-cur">${_t("עכשיו:")} <b>${esc(ruleText(D.id, cur))}</b></span></div>
      ${can ? `<div class="rr-act"><select class="input sm" id="rsel_${D.id}">${others.map(o => `<option value="${String(o[0])}">${esc(o[1])} · ${_t("סיכוי לעבור:")} ${ruleOdds(D.id, o[0])}%</option>`).join('')}</select>
        <button class="btn primary sm" data-act="ruleVote" data-v="${D.id}">${_t("🗳️ הצבעה")}</button><button class="btn ghost sm" data-act="ruleForce" data-v="${D.id}" ${authority() < RULE_FORCE ? 'disabled' : ''}>${_t("⚡ לכפות")}</button></div>` : ''}</div>`;
  }).join('');
  const last = L.votes[0];
  const lastHTML = last ? `<div class="rr-last"><small>${_t("ההצבעה האחרונה:")} ${esc(ruleDef(last.id).n)} → ${esc(ruleText(last.id, last.v))}</small>
    <div class="vote-bar"><i class="y" style="width:${last.yes / (last.yes + last.no) * 100}%">${last.yes} ${_t("בעד")}</i><i class="n" style="width:${last.no / (last.yes + last.no) * 100}%">${last.no} ${_t("נגד")}</i></div></div>` : '';
  const hist = (S.ruleLog || []).slice(0, 5);
  return `<section class="card rules-book"><div class="card-head"><h3>${_t("📜 ספר החוקים")}</h3>${ebu ? `<span class="tag">${_t("הצעות השנה:")} ${L.used}/${RULE_MAX}</span>` : ''}</div>
    <p class="muted">${ebu ? `${_t("החוקים משנים באמת את ספירת הנקודות. הצבעה – החברים מחליטים, וגם הצעה פופולרית יכולה ליפול (אמון גבוה = סיכוי טוב יותר). כפייה – עולה")} ${RULE_FORCE} ${_t("סמכות ו-6 אמון, אבל בטוח עובר.")}` : _t("אלה החוקים של התחרות השנה. ה-EBU יכול לשנות אותם – ולפעמים המדינות מצביעות.")}</p>
    ${rows}${lastHTML}
    ${hist.length ? `<details><summary>${_t("הצעות קודמות")}</summary><ul class="rec-list">${hist.map(h => `<li>${h.year} · ${ruleDef(h.id).ic} ${esc(ruleDef(h.id).n)}: ${esc(ruleText(h.id, h.v))} ${h.how === 'no' ? _t("(❌ נפלה)") : h.how === 'force' ? _t("(בכפייה ⚡)") : _t("(בהצבעה 🗳️)")}</li>`).join('')}</ul></details>` : ''}</section>`;
}
function rulesVoteCardHTML() {
  const L = rulesEd(), B = L.bot; if (isEbu() || !B) return '';
  const D = ruleDef(B.id);
  if (B.done) return B.res ? `<section class="card"><h3>${_t("🗳️ ההצבעה על \"")}${esc(D.n)}"</h3><p>${B.res.pass ? _t("✅ עברה") : _t("❌ נפלה")} · ${B.res.yes} ${_t("בעד,")} ${B.res.no} ${_t("נגד")}${B.my != null ? ` ${_t("· הצבעת")} ${B.my ? _t("בעד") : _t("נגד")}` : ''}</p></section>` : '';
  const N = typeof nat === 'function' ? nat() : null, rich = N && N.budget >= 1e5;
  return `<section class="card crisis now"><div class="crisis-h"><span class="ci">🗳️</span><div><div class="eyebrow">${_t("הצבעה ב-EBU · עד שבוע")} ${B.deadline}</div><h3>${D.ic} ${esc(D.n)}: ${esc(ruleText(B.id, B.v))}?</h3><p>${esc(D.d)} ${_t("עכשיו:")} <b>${esc(ruleText(B.id, rules()[B.id]))}</b>. ${_t("סיכוי לעבור:")} ${ruleOdds(B.id, B.v)}%.</p></div></div>
    <div class="opt-grid"><button class="opt" data-act="myRule" data-v="1"><b>${_t("👍 בעד")}</b><small>${_t("קול אחד")}</small></button><button class="opt" data-act="myRule" data-v="0"><b>${_t("👎 נגד")}</b><small>${_t("קול אחד")}</small></button>
      <button class="opt" data-act="myRule" data-v="1" data-l="1" ${rich ? '' : 'disabled'}><b>${_t("📣 בעד + לשכנע מדינות")}</b><small>${_t("+4 קולות ·")} ${money(1e5)}</small></button><button class="opt" data-act="myRule" data-v="0" data-l="1" ${rich ? '' : 'disabled'}><b>${_t("📣 נגד + לשכנע מדינות")}</b><small>${_t("+4 קולות ·")} ${money(1e5)}</small></button></div></section>`;
}
function rulesStripHTML() {
  const R = rules(), changed = RULES.filter(D => String(R[D.id]) !== String(RULE_DEFAULTS[D.id]));
  return `<section class="card rules-strip"><b>${_t("📜 חוקי השנה:")}</b> ${changed.length ? changed.map(D => `<span class="cchip">${D.ic} ${esc(ruleText(D.id, R[D.id]))}</span>`).join('') : `<span class="muted">${_t("החוקים הקלאסיים")}</span>`}</section>`;
}
// ---------- עמוד ה-EBU: מה דחוף + קפיצה מהירה ----------
function ebuTopHTML() {
  const E = S.edition, ts = getTasks().filter(t => t.page === 'ebu' && t.id !== 'show').sort((a, b) => b.deadline - a.deadline);
  const jumps = [['📜', _t("ספר החוקים")], ['⚡', _t("הסמכויות")], ['👥', _t("הצוות")], ['📋', _t("יומן ההחלטות")]];
  return `<section class="card ebu-top"><div class="et-tasks">${ts.length ? `<b>🔴 ${ts.length} ${_t("החלטות מחכות לך:")}</b> ${ts.map(t => `<span class="cchip ${t.deadline >= E.week ? 'hot' : ''}">${esc(t.title)} ${_t("· עד שבוע")} ${t.deadline}</span>`).join('')}` : `<b>${_t("✅ אין החלטות דחופות השבוע")}</b>`}</div>
    <div class="et-jump">${jumps.map(([i, n]) => `<button class="cchip clickable" data-act="ebuJump" data-v="${n}">${i} ${n}</button>`).join('')}</div></section>`;
}
function onRulesAction(a, b) {
  switch (a) {
    case 'ruleVote': case 'ruleForce': { const id = b.dataset.v, v = $('#rsel_' + id).value; toast(ruleProposeEbu(id, v, a === 'ruleForce'), 'big'); rerender(); return true; }
    case 'myRule': toast(rulesMyVote(b.dataset.v === '1', b.dataset.l === '1'), 'big'); rerender(); return true;
    case 'ebuJump': { const h = [...document.querySelectorAll('#app h3')].find(x => x.textContent.includes(b.dataset.v)); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); return true; }
  }
  return false;
}
if (typeof dashExtras === 'function') {
  const _dashExtrasR = dashExtras;
  dashExtras = function () { return rulesStripHTML() + _dashExtrasR.apply(this, arguments); };
}
