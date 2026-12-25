// ===== סמכויות ה-EBU: ביטול מהדורה, העברת אירוח, השעיה והרחקה, כרטיס ישיר לגמר, קנסות =====
// כל סמכות עולה "סמכות" (0–100). הסמכות עולה כל שבוע – יותר מהר כשהאמון גבוה.
const EBU_CANCEL = [
  { id: 'safety', n: _t("חשש ביטחוני"), d: _t("מידע מודיעיני על איום על האירוע."), fx: { trust: -2, view: -10 } },
  { id: 'host', n: _t("המארחת לא מוכנה"), d: _t("האולם לא גמור, המלונות לא מוכנים, וההפקה בפיגור."), fx: { trust: -3, view: -10 } },
  { id: 'money', n: _t("משבר כספי ב-EBU"), d: _t("אין מספיק כסף כדי להפיק את התחרות."), fx: { trust: -5, view: -12 }, ok: () => ebuState().budget < 5e6 },
  { id: 'war', n: _t("המלחמה בין המדינות"), d: _t("המצב הביטחוני והפוליטי לא מאפשר תחרות."), fx: { trust: -1, view: -8 }, ok: () => !!S.edition.war },
  { id: 'pandemic', n: _t("מגפה"), d: _t("מגפה מתפשטת ואסור לקיים אירועים גדולים."), fx: { trust: 1, view: -6 } },
  { id: 'strike', n: _t("שביתה של עובדי השידור"), d: _t("עובדי השידור בכל אירופה שובתים."), fx: { trust: -3, view: -9 } },
  { id: 'none', n: _t("בלי סיבה – פשוט החלטה"), d: _t("ה-EBU החליט לבטל, בלי הסבר."), fx: { trust: -25, view: -20 } },
];
const POWER_COST = { cancel: 60, move: 40, suspend: 25, ban: 15, direct: 20, fine: 10, warn: 5 };

function authority() { const st = ebuState(); if (st.auth == null) st.auth = 50; return st.auth; }
function useAuth(k) { const st = ebuState(); authority(); if (st.auth < POWER_COST[k]) return false; st.auth -= POWER_COST[k]; return true; }
function powerWeek(w) {
  if (!isEbu()) return;
  const st = ebuState(); authority();
  st.auth = clamp(st.auth + 2 + Math.round(st.trust / 40), 0, 100);
}
function bannedNow(c) { const b = (ebuState().bans || {})[c]; return b && b >= S.edition.year; }
function applyBans() {
  if (!isEbu()) return;
  const E = S.edition, bans = ebuState().bans || {};
  for (const [c, until] of Object.entries(bans)) {
    if (until < E.year || !E.plan[c] || c === ALWAYS_IN || E.autoQ.includes(c)) continue;
    E.plan[c] = { decision: 'no', kind: 'withdraw', announceWeek: null, announced: true, excluded: _t("מורחקת ע\"י ה-EBU") };
    addNews('ebu', c, `⛔ ${cname(c)} ${_t("מורחקת גם השנה")}`, `${_t("העונש של ה-EBU עדיין בתוקף – עד")} ${until}.`, [`${cname(c)} ${_t("לא תוכל להשתתף ב")}${edName()}.`, social('mix', 3, { c })], { mine: true, tags: ['EBU', _t("הרחקה")] });
  }
}

// ---------- הפעולות ----------
function powerCancel(rid) {
  const E = S.edition, r = EBU_CANCEL.find(x => x.id === rid);
  if (!useAuth('cancel')) return _t("אין מספיק סמכות");
  ebuFx(r.fx);
  E.cancelInfo = { r: `${_t("ה-EBU ביטל:")} ${r.n}`, d: r.d };
  ebuLog('🚫', _t("ביטול המהדורה"), r.n);
  doCancel();
  addNews('ebu', E.host, `${_t("🚫 ה-EBU מסביר: למה ביטלנו את")} ${edName()}`, r.n, [`${_t("בהודעה רשמית הסביר ה-EBU את ההחלטה הקשה.")}`, r.d, Q(_t("הודעת ה-EBU"), rid === 'none' ? _t("זו החלטה של ההנהלה, ואין לנו מה להוסיף.") : _t("לא הייתה לנו ברירה. הבטיחות והתחרות עצמה חשובות יותר מכל שנה אחת.")), social(rid === 'none' ? 'neg' : 'mix', 5)], { mine: true, big: true, tags: ['EBU', _t("ביטול")] });
  save(); return _t("המהדורה בוטלה");
}
function powerMove(to) {
  const E = S.edition, from = E.host;
  if (!to || to === from) return _t("בחר מדינה אחרת");
  if (hostFixed()) return _t("המהדורה הזו קבועה בבורגס – אי אפשר להעביר אותה");
  if (!useAuth('move')) return _t("אין מספיק סמכות");
  ebuFx({ trust: -4, view: -2 });
  botTransferHost(to, `${_t("ה-EBU לקח את האירוח מ")}${cname(from)} ${_t("ונתן אותו ל")}${cname(to)}.`);
  ebuLog('🔁', _t("העברת האירוח"), `${_t("מ")}${cname(from)} ${_t("ל")}${cname(to)}`);
  save(); return `${_t("האירוח עבר ל")}${cname(to)}`;
}
function powerSuspend(c, ban) {
  if (!canExclude()) return _t("אחרי הגרלת חצאי הגמר כבר אי אפשר");
  if (S.edition.autoQ.includes(c)) return _t("אי אפשר להשעות מארחת או Big 5");
  if (c === ALWAYS_IN) return `${aiName()} ${_t("תמיד משתתפת – אי אפשר להשעות אותה")}`;
  if (!useAuth('suspend') || (ban && !useAuth('ban'))) return _t("אין מספיק סמכות");
  excludeCountry(c, ban ? _t("הושעתה והורחקה ע\"י ה-EBU") : _t("הושעתה ע\"י ה-EBU"));
  if (ban) { const st = ebuState(); st.bans = st.bans || {}; st.bans[c] = S.edition.year + 1; }
  ebuFx(ban ? { trust: -6, view: -3 } : { trust: -3, view: -2 });
  addNews('ebu', c, `${_t("⛔ ה-EBU משעה את")} ${cname(c)}${ban ? _t(" – וגם מרחיק אותה לשנה הבאה") : ''}`, _t("החלטה חריגה של ה-EBU."), [`${cname(c)} ${_t("לא תשתתף ב")}${edName()}.`, ban ? `${_t("העונש ממשיך גם ל-")}${S.edition.year + 1}.` : _t("היא תוכל לחזור בשנה הבאה."), Q(director(c), pick([_t("זו החלטה לא הוגנת ונערער עליה."), _t("אנחנו בהלם."), _t("נכבד את ההחלטה, למרות שהיא כואבת.")])), social('neg', 4, { c })], { mine: true, big: true, breaking: true, tags: ['EBU', _t("השעיה")] });
  ebuLog('⛔', `${_t("השעיה:")} ${cname(c)}`, ban ? _t("כולל הרחקה לשנה הבאה") : _t("לשנה הזו"));
  save(); return `${cname(c)} ${_t("הושעתה")}`;
}
function powerDirect(c) {
  const E = S.edition;
  if (!canExclude()) return _t("אחרי הגרלת חצאי הגמר כבר אי אפשר");
  if (E.autoQ.includes(c)) return _t("היא כבר בגמר");
  if (!useAuth('direct')) return _t("אין מספיק סמכות");
  E.autoQ.push(c); ebuFx({ trust: -5, view: 3 });
  addNews('ebu', c, `${_t("🎟️ ה-EBU נותן ל")}${cname(c)} ${_t("כרטיס ישיר לגמר!")}`, _t("בלי חצי גמר – ישר לגמר הגדול."), [`${_t("בהחלטה מפתיעה,")} ${cname(c)} ${_t("עולה ישר לגמר, כמו המארחת וה-Big 5.")}`, _t("מדינות אחרות כבר מתלוננות: \"למה הם ולא אנחנו?\""), social('mix', 4, { c })], { mine: true, big: true, tags: ['EBU', _t("גמר")] });
  ebuLog('🎟️', `${_t("כרטיס ישיר:")} ${cname(c)}`, _t("עולה ישר לגמר"));
  save(); return `${cname(c)} ${_t("עולה ישר לגמר")}`;
}
function powerFine(c) {
  if (!useAuth('fine')) return _t("אין מספיק סמכות");
  const amt = pick([2e5, 3e5, 5e5]); ebuFx({ budget: amt, trust: -1 });
  addNews('ebu', c, `${_t("💶 קנס של")} ${money(amt)} ${_t("ל")}${broadcaster(c)}`, pick([_t("על הפרת כללי השידור."), _t("על איחור בהגשת מסמכים."), _t("על פרסום מוקדם של השיר."), _t("על התנהגות לא ראויה של המשלחת.")]), [`${_t("ה-EBU הטיל קנס על")} ${broadcaster(c)}.`, social('mix', 3, { c })], { mine: true, tags: ['EBU', _t("קנס")] });
  ebuLog('💶', `${_t("קנס:")} ${cname(c)}`, money(amt));
  save(); return `${_t("קנס של")} ${money(amt)}`;
}
function powerWarn(c) {
  if (!useAuth('warn')) return _t("אין מספיק סמכות");
  ebuFx({ trust: 1 });
  addNews('ebu', c, `${_t("⚠️ מכתב אזהרה מה-EBU ל")}${cname(c)}`, _t("עוד הפרה אחת – ויהיו השלכות."), [`${_t("ה-EBU שלח מכתב אזהרה רשמי ל")}${broadcaster(c)}.`, social('mix', 2, { c })], { mine: true, tags: ['EBU'] });
  ebuLog('⚠️', `${_t("אזהרה:")} ${cname(c)}`, _t("מכתב רשמי")); save(); return _t("האזהרה נשלחה");
}

// ---------- מסך ----------
function powersHTML() {
  if (!isEbu()) return '';
  const E = S.edition, a = authority();
  if (E.cancelled || E.week <= 0) return '';
  const parts = participants(true).filter(c => c !== S.player).sort((x, y) => cname(x).localeCompare(cname(y), LOCALE));
  const opts = l => l.map(c => `<option value="${c}">${esc(cname(c))}</option>`).join('');
  const btn = (k, act, label, dis) => `<button class="btn sm ${k === 'cancel' ? 'danger' : ''}" data-act="${act}" ${a < POWER_COST[k] || dis ? 'disabled' : ''}>${label} <small>⚡${POWER_COST[k]}</small></button>`;
  const ex = canExclude();
  return `<section class="card powers"><div class="card-head"><h3>${_t("⚡ הסמכויות של ה-EBU")}</h3><span class="tag">⚡ ${a}${_t("/100 סמכות")}</span></div>
    <p class="muted">${_t("כל פעולה עולה סמכות. הסמכות חוזרת כל שבוע – יותר מהר כשהאמון בך גבוה.")}</p>
    <div class="pw-grid">
      <div class="pw-box"><b>${_t("🎯 פעולה על מדינה")}</b><select id="pwC" class="input">${opts(parts)}</select>
        <div class="pw-btns">${btn('warn', 'pwWarn', _t("⚠️ אזהרה"))}${btn('fine', 'pwFine', _t("💶 קנס"))}${btn('direct', 'pwDirect', _t("🎟️ כרטיס ישיר לגמר"), !ex)}${btn('suspend', 'pwSuspend', _t("⛔ השעיה"), !ex)}${btn('suspend', 'pwBan', _t("⛔ השעיה + הרחקה לשנה הבאה"), !ex || a < POWER_COST.suspend + POWER_COST.ban)}</div>
        ${ex ? '' : `<small class="muted">${_t("אחרי הגרלת חצאי הגמר אי אפשר להשעות או לתת כרטיס ישיר.")}</small>`}</div>
      <div class="pw-box"><b>${_t("🔁 להעביר את האירוח")}</b><small class="muted">${_t("מ")}${esc(cname(E.host))} ${_t("למדינה אחרת")}</small><select id="pwHost" class="input">${opts(parts.filter(c => c !== E.host && CORE.has(c)))}</select>
        <div class="pw-btns">${btn('move', 'pwMove', _t("🔁 להעביר"), E.week <= 8 || hostFixed())}</div>${hostFixed() ? `<small class="muted">${_t("המהדורה הזו קבועה בבורגס – אי אפשר להעביר אותה")}</small>` : ''}</div>
      <div class="pw-box danger-zone"><b>${_t("🚫 לבטל את המהדורה")}</b><small class="muted">${_t("הצעד הכי גדול שיש. כל המשלחות, השירים וההפקה – הכל נעצר.")}</small>
        <select id="pwReason" class="input">${EBU_CANCEL.map(r => `<option value="${r.id}">${r.n}${r.ok && !r.ok() ? _t(" (לא משכנע עכשיו)") : ''}</option>`).join('')}</select>
        <div class="pw-btns">${btn('cancel', 'pwCancelAsk', _t("🚫 לבטל"))}</div></div>
    </div></section>`;
}
function onPowerAction(a, b) {
  const c = $('#pwC') && $('#pwC').value;
  const done = msg => { toast(msg); rerender(); return true; };
  switch (a) {
    case 'pwWarn': return done(powerWarn(c));
    case 'pwFine': return done(powerFine(c));
    case 'pwDirect': return done(powerDirect(c));
    case 'pwSuspend': return done(powerSuspend(c, false));
    case 'pwBan': return done(powerSuspend(c, true));
    case 'pwMove': return done(powerMove($('#pwHost').value));
    case 'pwCancelAsk': {
      const r = EBU_CANCEL.find(x => x.id === $('#pwReason').value), weak = r.ok && !r.ok();
      const fx = weak ? { trust: r.fx.trust - 10, view: r.fx.view } : r.fx;
      modal(`<h2>${_t("🚫 לבטל את")} ${edName()}?</h2><p>${_t("הסיבה:")} <b>${esc(r.n)}</b>. ${esc(r.d)}</p>
        <p class="muted">${_t("אחרי זה אין דרך חזרה.")} ${esc(cname(S.edition.host))} ${_t("תארח בשנה הבאה.")}</p><p>${ebuFxText(fx)}${weak ? ` <span class="neg">${_t("(הסיבה לא משכנעת עכשיו – יותר ביקורת)")}</span>` : ''}</p>
        <div class="modal-actions"><button class="btn danger" data-act="pwCancelGo" data-v="${r.id}">${_t("כן, לבטל")}</button><button class="btn ghost" data-act="close">${_t("לא, להשאיר")}</button></div>`);
      return true;
    }
    case 'pwCancelGo': {
      const r = EBU_CANCEL.find(x => x.id === b.dataset.v);
      if (r.ok && !r.ok()) ebuFx({ trust: -10 });
      const msg = powerCancel(b.dataset.v); closeModal(); go('dash'); render(); toast(msg, 'err'); return true;
    }
  }
  return false;
}

// ---------- במשחק רגיל: ה-EBU (בוט) משתמש בסמכויות ----------
function botEbuWeek(w) {
  if (isEbu() || w <= 2 || !chance(.07)) return;
  const E = S.edition, me = S.player;
  const pool = participants(true).filter(c => CMAP[c]);
  if (!pool.length) return;
  const c = playerIn() && chance(.2) ? me : pick(pool);
  const mine = c === me;
  if (chance(.6)) {
    addNews('ebu', c, `${_t("⚠️ ה-EBU שלח מכתב אזהרה ל")}${cname(c)}`, pick([_t("על פוסט פוליטי של אחד מאנשי המשלחת."), _t("על איחור בהגשת החומרים."), _t("על תלונות של מדינות אחרות.")]), [`${_t("ה-EBU הזהיר את")} ${broadcaster(c)}${_t(": עוד הפרה – ויהיו השלכות.")}`, mine ? _t("זו האזהרה הראשונה למשלחת שלך השנה. כדאי להיזהר.") : '', social('mix', 3, { c })].filter(Boolean), { mine, tags: ['EBU'] });
  } else {
    const amt = pick([1e5, 2e5, 3e5]);
    addNews('ebu', c, `${_t("💶 ה-EBU קנס את")} ${cname(c)} ${IS_EN ? "" : "ב-"}${money(amt)}`, pick([_t("על שידור קטע מהשיר לפני הזמן."), _t("על הפרת חוקי הבמה בחזרות."), _t("על ביטול ראיון של האמן ברגע האחרון.")]), [`${broadcaster(c)} ${_t("ישלם")} ${money(amt)}.`, mine ? _t("הקנס פוגע קצת בתדמית של המשלחת שלך.") : '', social('mix', 3, { c })].filter(Boolean), { mine, tags: ['EBU', _t("קנס")] });
    if (mine && E.my && E.my.boost) E.my.boost.jury -= .3;
  }
}

function ebuWeekBrief() {
  const E = S.edition, B = ebuEd(), st = ebuState();
  const rows = [
    [_t("📂 תיקים פתוחים"), B.cases.filter(x => !x.done).length],
    [_t("📨 בקשות השתתפות"), (B.apps || []).filter(a => a.status === 'pending').length],
    [_t("🌍 מדינות מאושרות"), participants().length],
    [_t("⛔ מושעות"), Object.values(E.plan).filter(p => p.excluded).length],
    [_t("⚡ סמכות"), `${authority()}/100`],
  ];
  return `<div class="brief">${rows.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>${st.trust < 35 ? `<p class="neg small-note">${_t("⚠️ האמון נמוך – המדינות מאיימות.")}</p>` : ''}`;
}
