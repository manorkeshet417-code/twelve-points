// ===== אירוע חירום במדינה המארחת → הודעה ל-EBU → ה-EBU מחליט =====
const HOST_INCIDENTS = [
  { id: 'quake', ic: '🌋', n: _t("רעידת אדמה"), d: c => `${_t("רעידת אדמה חזקה פגעה ב")}${cname(c)}${_t(". יש נזק לכבישים, לגשרים ולמבנים.")}`, sev: [.5, .9] },
  { id: 'flood', ic: '🌊', n: _t("שיטפונות"), d: c => `${_t("גשמים כבדים הציפו ערים שלמות ב")}${cname(c)}${_t(". שדה התעופה נסגר.")}`, sev: [.3, .7] },
  { id: 'unrest', ic: '🔥', n: _t("מהומות והפגנות ענק"), d: c => `${_t("מאות אלפי מפגינים ברחובות של")} ${cname(c)}${_t(". המשטרה מתקשה לשלוט במצב.")}`, sev: [.3, .8] },
  { id: 'fire', ic: '🧯', n: _t("שריפה באולם"), d: () => `${_t("שריפה פרצה באולם שבו אמורה להתקיים התחרות")}${S.edition.venue ? ` (${S.edition.venue})` : ''}.`, sev: [.4, .8] },
  { id: 'strike', ic: '✊', n: _t("שביתה כללית"), d: c => `${_t("כל העובדים ב")}${cname(c)} ${_t("שובתים – כולל אנשי השידור, התחבורה והמלונות.")}`, sev: [.2, .6] },
  { id: 'threat', ic: '🚨', n: _t("איום ביטחוני"), d: c => `${_t("שירותי הביטחון ב")}${cname(c)} ${_t("מזהירים מאיום על אירועים גדולים.")}`, sev: [.4, .9] },
  { id: 'bankrupt', ic: '💸', n: _t("השדרן המארח בפשיטת רגל"), d: c => `${_t("ל")}${broadcaster(c)} ${_t("נגמר הכסף. אין תקציב להפקה.")}`, sev: [.4, .8] },
  { id: 'virus', ic: '🦠', n: _t("מגפה"), d: c => `${_t("מגפה מתפשטת ב")}${cname(c)}${_t(", והממשלה שוקלת לאסור אירועים גדולים.")}`, sev: [.3, .8] },
  { id: 'gov', ic: '🏛️', n: _t("משבר פוליטי – הממשלה נפלה"), d: c => `${_t("הממשלה ב")}${cname(c)} ${_t("נפלה, ואף אחד לא יודע מי יאשר את תקציב התחרות.")}`, sev: [.1, .5] },
];
const INC_OPTS = {
  go: { ic: '▶️', n: _t("התחרות ממשיכה כרגיל") },
  help: { ic: '🚑', n: _t("לשלוח צוות חירום וכסף – וממשיכים") },
  wait: { ic: '⏳', n: _t("לחכות שבועיים ולהחליט אחר כך") },
  move: { ic: '🔁', n: _t("להעביר את התחרות למדינה אחרת") },
  cancel: { ic: '🚫', n: _t("לבטל את המהדורה") },
};
const REPORTS = [
  ['ok', _t("👍 \"הכל בשליטה, נארח כרגיל\""), _t("מוריד את הסיכון שה-EBU יבטל")],
  ['help', _t("🆘 \"אנחנו צריכים עזרה\""), _t("ה-EBU כנראה ישלח צוות וכסף")],
  ['cant', _t("🙏 \"אנחנו לא נוכל לארח\""), _t("ה-EBU כנראה יעביר או יבטל")],
];
const pctRisk = s => Math.round(s * 100);

function hostIncident(w) {
  const E = S.edition; if (E.incident || E.cancelled) return;
  const k = pick(HOST_INCIDENTS), host = E.host, mineHost = host === S.player;
  E.incident = { id: k.id, host, week: w, sev: +rnd(k.sev[0], k.sev[1]).toFixed(2), status: 'pending', deadline: Math.max(1, w - 2), waited: false, report: null };
  addNews('host', host, `${k.ic} ${k.n} ${_t("ב")}${cname(host)} ${_t("– התחרות בסכנה!")}`, `${cname(host)} ${_t("שלחה הודעה דחופה ל-EBU. עכשיו ה-EBU צריך להחליט.")}`,
    [k.d(host), `${broadcaster(host)} ${_t("שלח הלילה הודעה דחופה ל-EBU: ייתכן שלא נוכל לארח את")} ${edName()}.`,
      FACTS(_t("מצב החירום"), [[_t("מה קרה"), k.n], [_t("רמת הסיכון לתחרות"), `${pctRisk(E.incident.sev)}%`], [_t("ה-EBU יחליט עד"), `${_t("שבוע")} ${E.incident.deadline}`]]),
      H(_t("מה ה-EBU יכול לעשות?")), LIST([_t("להמשיך כרגיל"), _t("לשלוח עזרה"), _t("להעביר את התחרות למדינה אחרת"), _t("לבטל את המהדורה")]),
      social('neg', 5)], { big: true, breaking: true, mine: isEbu() || mineHost, tags: [_t("חירום"), _t("מארחת"), 'EBU'] });
}
function incidentWeek(w) {
  const E = S.edition, I = E.incident;
  if (E.cancelWeek === w && !I && !E.cancelled) hostIncident(w);
  if (!I || I.status !== 'pending' || w > I.deadline) return;
  if (isEbu()) { if (w < I.deadline) incidentDecide(I.sev > .6 ? 'cancel' : 'go', true); return; }
  // EBU אוטומטי (במשחק רגיל)
  let s = I.sev;
  if (I.report === 'ok') s -= .2; if (I.report === 'cant') s += .25;
  const p = { cancel: clamp(s * .55, .03, .8), move: E.week > 8 && !hostFixed() ? (I.report === 'cant' ? .35 : .18) : 0, help: I.report === 'help' ? .45 : .22 };
  p.go = Math.max(.05, 1 - p.cancel - p.move - p.help);
  let r = Math.random() * (p.cancel + p.move + p.help + p.go), pickK = 'go';
  for (const k of ['cancel', 'move', 'help', 'go']) { r -= p[k]; if (r <= 0) { pickK = k; break; } }
  incidentDecide(pickK);
}
function incidentDecide(k, auto) {
  const E = S.edition, I = E.incident, inc = HOST_INCIDENTS.find(x => x.id === I.id), host = I.host;
  if (k === 'wait') {
    I.waited = true; I.deadline = Math.max(1, E.week - 2);
    I.sev = clamp(+(I.sev + rnd(-.3, .25)).toFixed(2), .05, .95);
    ebuFx({ trust: -1 });
    addNews('ebu', host, `${_t("⏳ ה-EBU מחכה: ההחלטה על")} ${cname(host)} ${_t("נדחית בשבועיים")}`, `${_t("הסיכון לתחרות עכשיו:")} ${pctRisk(I.sev)}%.`, [`${_t("ה-EBU רוצה לראות איך המצב ב")}${cname(host)} ${_t("מתפתח.")}`, I.sev < .4 ? _t("הסימנים הראשונים דווקא טובים.") : _t("המצב לא משתפר."), social('mix', 3)], { mine: true, tags: [_t("חירום"), 'EBU'] });
    save(); return;
  }
  I.status = k;
  const fx = { go: I.sev > .6 ? { trust: -6, view: 2 } : { trust: 3 }, help: { trust: 4, budget: -2e6 }, move: { trust: 1, view: -3 }, cancel: I.sev > .6 ? { view: -8 } : { trust: -10, view: -12 } }[k];
  ebuFx(fx); if (auto) ebuFx({ trust: -3 });
  if (isEbu()) ebuLog(inc.ic, `${_t("חירום ב")}${cname(host)}: ${inc.n}`, INC_OPTS[k].n + (auto ? _t(" (אוטומטית)") : ''));
  const who = isEbu() ? _t("הודעת ה-EBU") : _t("מנהל התחרות ב-EBU");
  if (k === 'cancel') {
    E.cancelInfo = { r: `${inc.n} ${_t("ב")}${cname(host)}`, d: `${inc.d(host)} ${_t("אחרי ש")}${cname(host)} ${_t("דיווחה על המצב, ה-EBU החליט לבטל את התחרות.")}` };
    doCancel(); save(); return;
  }
  if (k === 'move') {
    const to = ebuPickNewHost();
    addNews('ebu', host, `${_t("🔁 ה-EBU מחליט: התחרות עוברת מ")}${cname(host)}`, `${_t("בגלל")} ${inc.n} ${_t("– מדינה אחרת תארח.")}`, [`${_t("אחרי שבדק את המצב, ה-EBU החליט שאי אפשר לקיים את התחרות ב")}${cname(host)}.`, Q(who, _t("הבטיחות קודמת לכל. אנחנו מודים ל") + cname(host) + _t(" ומקווים לחזור אליה בעתיד.")), social('mix', 4)], { mine: true, big: true, tags: [_t("חירום"), 'EBU'] });
    botTransferHost(to, `${_t("בגלל")} ${inc.n} ${_t("ב")}${cname(host)}${_t(", ה-EBU העביר את התחרות ל")}${cname(to)}.`);
    save(); return;
  }
  if (k === 'help' && E.hostOps && E.hostOps.host === host && typeof applyFx === 'function') applyFx({ prestige: 4, fans: 3 });
  addNews('ebu', host, k === 'help' ? `${_t("🚑 ה-EBU שולח עזרה ל")}${cname(host)} ${_t("– התחרות ממשיכה!")}` : `${_t("▶️ ה-EBU: התחרות ב")}${cname(host)} ${_t("מתקיימת כרגיל")}`,
    k === 'help' ? _t("צוות חירום ומיליוני יורו בדרך.") : `${_t("למרות")} ${inc.n}${_t(", אין שינוי בתוכניות.")}`,
    [k === 'help' ? `${_t("ה-EBU שלח צוות של מומחים ותקציב חירום כדי לעזור ל")}${cname(host)} ${_t("להתאושש.")}` : `${_t("ה-EBU בדק את המצב והחליט שאין סיבה לבטל או להעביר.")}`,
      Q(who, k === 'help' ? _t("אנחנו עומדים לצד ") + cname(host) + _t(". נעבור את זה ביחד.") : _t("קיבלנו את הדיווח, בדקנו – והתחרות תתקיים כמתוכנן.")),
      Q(director(host), pick([_t("תודה ל-EBU על האמון."), _t("נעשה הכל כדי שזו תהיה תחרות מדהימה."), _t("זה היה שבוע קשה, אבל אנחנו מוכנים.")])), social('hype', 3)], { mine: isEbu() || host === S.player, big: true, tags: [_t("חירום"), 'EBU'] });
  save();
}
function incidentTasks(t) {
  const E = S.edition, I = E.incident; if (!I || I.status !== 'pending') return;
  if (isEbu()) t.push({ id: 'incident', title: `${_t("🚨 חירום ב")}${cname(I.host)}${_t(": להחליט מה קורה עם התחרות")}`, deadline: I.deadline, from: I.week, page: 'ebu' });
  else if (I.host === S.player && !I.report) t.push({ id: 'incReport', title: _t("🚨 מה לדווח ל-EBU על המצב במדינה?"), deadline: Math.max(1, I.deadline + 1), page: 'dash' });
}
function incidentCardHTML() {
  const E = S.edition, I = E.incident; if (!I) return '';
  const inc = HOST_INCIDENTS.find(x => x.id === I.id), host = I.host;
  const head = `<div class="crisis-h"><span class="ci">${inc.ic}</span><div><div class="eyebrow">${_t("🚨 חירום במדינה המארחת · סיכון")} ${pctRisk(I.sev)}%</div><h3>${esc(inc.n)} ${_t("ב")}${esc(cname(host))}</h3><p>${esc(inc.d(host))}</p></div></div>
    <div class="risk-bar"><i style="width:${pctRisk(I.sev)}%"></i></div>`;
  if (I.status !== 'pending') return `<section class="card">${head}<p><b>${_t("ההחלטה של ה-EBU:")} ${INC_OPTS[I.status].ic} ${INC_OPTS[I.status].n}</b></p></section>`;
  if (isEbu()) {
    const ks = ['go', 'help', I.waited ? null : 'wait', E.week > 8 && !hostFixed() ? 'move' : null, 'cancel'].filter(Boolean);
    const fxOf = { go: I.sev > .6 ? { trust: -6, view: 2 } : { trust: 3 }, help: { trust: 4, budget: -2e6 }, wait: { trust: -1 }, move: { trust: 1, view: -3 }, cancel: I.sev > .6 ? { view: -8 } : { trust: -10, view: -12 } };
    return `<section class="card crisis now">${head}<p>📩 <b>${_t("הודעה מ")}${esc(broadcaster(host))}:</b> "${esc(pick([_t("המצב קשה. אנחנו צריכים את ההחלטה שלכם."), _t("אנחנו עושים הכל, אבל אנחנו לא בטוחים שנצליח."), _t("תגידו לנו מה לעשות.")]))}"</p>
      <p class="muted">${_t("אתה ה-EBU – אתה מחליט עד שבוע")} ${I.deadline}${_t(". אם לא תחליט, ההחלטה תתקבל אוטומטית.")}</p>
      <div class="opt-grid">${ks.map(k => `<button class="opt ${k === 'cancel' ? 'hot' : ''}" data-act="incDecide" data-v="${k}"><span>${INC_OPTS[k].ic}</span><b>${INC_OPTS[k].n}</b><small>${ebuFxText(fxOf[k])}${k === 'go' && I.sev > .6 ? _t(" · מסוכן!") : ''}</small></button>`).join('')}</div></section>`;
  }
  if (host === S.player) {
    return `<section class="card crisis now">${head}<p>${_t("אתה המארח. ה-EBU מחכה לדיווח שלך – ואז הוא יחליט (עד שבוע")} ${I.deadline}).</p>
      ${I.report ? `<p>${_t("הדיווח שלך:")} <b>${esc(REPORTS.find(r => r[0] === I.report)[1])}</b> ${_t("· מחכים להחלטת ה-EBU…")}</p>` : `<div class="opt-grid">${REPORTS.map(([k, n, d]) => `<button class="opt" data-act="incReport" data-v="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>`}</section>`;
  }
  return `<section class="card crisis">${head}<p class="muted">${esc(cname(host))} ${_t("דיווחה ל-EBU. ההחלטה צפויה עד שבוע")} ${I.deadline}.</p></section>`;
}
function onIncidentAction(a, b) {
  if (a === 'incDecide') { const k = b.dataset.v; incidentDecide(k); sfx.play(k === 'cancel' ? 'bad' : 'good'); toast(`${INC_OPTS[k].ic} ${INC_OPTS[k].n}`, k === 'cancel' ? 'err' : ''); if (S.edition.cancelled) { go('dash'); render(); } else rerender(); return true; }
  if (a === 'incReport') {
    const I = S.edition.incident; I.report = b.dataset.v;
    addNews('host', I.host, `📩 ${cname(I.host)} ${_t("דיווחה ל-EBU:")} ${REPORTS.find(r => r[0] === I.report)[1].replace(/^\S+\s/, '')}`, _t("עכשיו ההחלטה בידי ה-EBU."), [`${broadcaster(I.host)} ${_t("שלח ל-EBU דיווח מפורט על המצב.")}`, social('mix', 3)], { mine: true, tags: [_t("חירום")] });
    save(); toast(_t("📩 הדיווח נשלח ל-EBU")); rerender(); return true;
  }
  return false;
}
