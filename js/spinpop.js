// ===== פופולריות שעולה ויורדת: כל שבוע, עם סיבות, אירועים, כתבות וגרפים =====

// אירועים שיכולים לקרות לתחרות בכל שבוע. [סמל, כותרת, פתיח, טווח שינוי]
const POP_UP = [
  ['📱', _t("שיר מהמהדורה הקודמת הפך לוויראלי"), _t("מיליוני צפיות בשבוע אחד – והתחרות חוזרת לשיחה."), [6, 12]],
  ['🌟', _t("כוכב/ת ענק אמר/ה בראיון שהוא/היא מעריץ/ה"), _t("פתאום כולם מדברים על התחרות."), [4, 8]],
  ['😂', _t("מם על התחרות כובש את הרשת"), _t("הסרטון שותף מאות אלפי פעמים."), [3, 9]],
  ['✍️', _t("אוהדים חתמו על עצומה להגדיל את התחרות"), _t("יותר מ-100 אלף חתימות בתוך שבוע."), [3, 6]],
  ['🎧', _t("שירים מהתחרות נכנסו לטופ 50 בסטרימינג"), _t("הקהל הצעיר מגלה את התחרות."), [4, 8]],
  ['🎬', _t("סדרת תיעודה על התחרות עלתה לסטרימינג"), _t("הביקורות מצוינות."), [5, 10]],
];
const POP_DOWN = [
  ['🥱', _t("מבקרים: התחרות נהייתה משעממת"), _t("יותר מדי שירים דומים, אומרים המבקרים."), [-8, -4]],
  ['📉', _t("רייטינג חלש לשידורים החוזרים"), _t("פחות אנשים צפו מבשנה שעברה."), [-7, -3]],
  ['💸', _t("נותן חסות גדול עזב"), _t("החברה הודיעה שהיא לא תממן את המהדורה הבאה."), [-6, -3]],
  ['⚽', _t("התחרות מתנגשת עם משחק כדורגל גדול"), _t("הצופים יצטרכו לבחור."), [-5, -2]],
  ['😤', _t("שדרנים מתלוננים על העלויות"), _t("כמה רשתות שידור אומרות שזה יקר מדי."), [-6, -2]],
  ['🙄', _t("סקר: רוב האנשים לא שמעו על התחרות"), _t("רק 18% ידעו לומר מה זה."), [-5, -2]],
];
const POP_LEVELS = [[80, 'hit'], [60, 'loved'], [40, 'ok'], [25, 'weak'], [0, 'danger']];
const popLevel = p => POP_LEVELS.find(l => p >= l[0])[1];
// מעל 45 = ירוק ועולה; מתחת = אדום
const POP_GREEN = 45;
const popGood = p => p >= POP_GREEN;
const popNum = p => `<b class="pop-num ${popGood(p) ? 'good' : 'bad'}">${p}${popGood(p) ? ' <i>↗</i>' : ''}</b>`;

// חדשות כשהתחרות עוברת לרמה אחרת (להיט / בסכנה)
function spinPopLevel(k, before, after) {
  const a = spinAll()[k], D = SPIN[k], E = S.edition; if (!a || !E) return;
  const was = popLevel(before), now = popLevel(after); if (was === now) return;
  if (a.popLvlW != null && a.popLvlY === E.year && a.popLvlW - E.week < 4) return; // לא להציף בכתבות
  const up = after > before;
  if (now === 'hit' && up) news('🔥', `${D.n}${_t(": להיט ענק!")}`, `${_t("הפופולריות עלתה ל-")}${after}.`, [`${D.n}${_t(": כבר לא \"תחרות קטנה\". הפופולריות הגיעה ל-")}${after} ${_t("מתוך 100.")}`, _t("שדרנים מכל העולם שואלים איך מצטרפים."), social('hype', 3)]);
  else if (now === 'danger' && !up) news('🥶', `${D.n} ${_t("בסכנה")}`, `${_t("הפופולריות ירדה ל-")}${after}.`, [`${_t("הפופולריות של")} ${D.n} ${_t("ירדה ל-")}${after} ${_t("מתוך 100.")}`, isEbu() ? _t("אם זה לא ישתפר, יש מי שכבר מדבר על סגירה. אפשר לנסות קמפיין פרסום.") : _t("ב-EBU כבר מדברים על הפסקה של התחרות."), social('neg', 3)]);
  else if (now === 'loved' && up) news('😍', `${_t("הפופולריות של")} ${D.n} ${_t("עולה")}`, `${_t("הפופולריות עלתה ל-")}${after}.`, [`${_t("הקהל מתחבר יותר ויותר")} ${heP(_t("ל"), D.n)}.`, social('hype', 2)]);
  else if (now === 'weak' && !up) news('📉', `${_t("הפופולריות של")} ${D.n} ${_t("יורדת")}`, `${_t("הפופולריות ירדה ל-")}${after}.`, [`${_t("הפופולריות של")} ${D.n} ${_t("ירדה מתחת ל-40.")}`, social('mix', 2)]);
  else return;
  a.popLvlW = E.week; a.popLvlY = E.year;
  function news(ic, t, lead, body) { addNews('spin', null, `${ic} ${t}`, lead, body, { mine: isEbu(), tags: [D.tag, _t("פופולריות")] }); }
}

// כל שבוע: שינוי קטן, נטייה חזרה לאמצע, התרגשות לפני התחרות, דעיכה אחריה, ולפעמים אירוע
function spinPopWeek(w) {
  const E = S.edition;
  SPIN_KEYS.filter(spinIsOpen).forEach(k => {
    const a = spinAll()[k], D = SPIN[k], X = spinEd()[k]; if (!a) return;
    const p = spinPop(k), sw = spinWhen(k), m = spinMembers(k).length, size = Math.min(D.size, D.pool().length) || 1;
    // מעל 45: התחרות במומנטום – ממשיכה לעלות (לאט יותר ככל שמתקרבים ל-100). מתחת: נמשכת חזרה לאמצע
    let d = popGood(p) ? gauss() * .5 + .45 + (p > 85 ? (85 - p) * .04 : 0) : gauss() * .8 + (50 - p) * .012;
    // שיפור שעשית לאחרונה (קמפיין, אירוע טוב) נותן דחיפה נוספת לכמה שבועות
    const lastUp = (a.popWhy || []).find(r => r.d > 0 && r.y === E.year);
    if (popGood(p) && lastUp && lastUp.w - w <= 4) d += .5;
    if (X && X.status !== 'done' && w > sw && w - sw <= 6) d += .7;           // מתקרבים לתחרות
    if (X && X.status === 'done') d -= popGood(p) ? .15 : .3;                 // אחרי התחרות שוכחים
    if (m / size < .6) d -= .3; else if (m / size > .9) d += .2;
    const near = SPIN_KEYS.filter(o => o !== k && spinIsOpen(o) && Math.abs(spinWhen(o) - sw) <= 2).length;
    d -= near * .25;                                                          // תחרות אחרת באותו זמן
    a.popF = (a.popF || 0) + d;
    const whole = Math.trunc(a.popF);
    if (whole) { a.popF -= whole; spinPopAdd(k, whole); }
    // אירוע: כשהפופולריות נמוכה, סיכוי גבוה יותר לחדשות טובות (ולהפך)
    if (chance(.045)) {
      const good = isPopStar(k) ? chance(.8) : chance(.5 + (50 - spinPop(k)) / 160), ev = pick(good ? POP_UP : POP_DOWN), n = ri(ev[3][0], ev[3][1]);
      spinPopAdd(k, n, `${ev[0]} ${ev[1]}`);
      addNews('spin', null, `${ev[0]} ${D.n}: ${ev[1]}`, ev[2], [ev[2], `${_t("הפופולריות של התחרות")} ${n > 0 ? _t("עלתה") : _t("ירדה")} ${_t("ל-")}${spinPop(k)} (${n > 0 ? '+' : ''}${n}).`, social(good ? 'hype' : 'neg', 2)], { mine: isEbu(), tags: [D.tag, _t("פופולריות")] });
    }
    // תחרות אהובה מושכת מדינות חדשות; תחרות חלשה מאבדת מדינות
    if (chance(.03)) {
      const mem = spinMembers(k), out = D.pool().filter(c => !mem.includes(c) && c !== ALWAYS_IN);
      if (spinPop(k) >= 70 && out.length) { const c = pick(out); mem.push(c); addNews('spin', c, `✨ ${cname(c)} ${_t("מבקשת להצטרף")} ${heP(_t("ל"), D.n)}`, _t("התחרות כל כך פופולרית שגם היא רוצה להיות בפנים."), [`${broadcaster(c)} ${_t("פנתה ל-EBU וביקשה להצטרף")} ${heP(_t("ל"), D.n)} ${_t("– והבקשה אושרה.")}`, social('hype', 2, { c })], { mine: isEbu(), tags: [D.tag, _t("משתתפות")] }); }
      else if (spinPop(k) <= 30 && mem.length > 6) { const c = pick(mem.filter(x => x !== ALWAYS_IN && x !== S.player && !(D.autoQ || []).includes(x))); if (c) { mem.splice(mem.indexOf(c), 1); addNews('spin', c, `🚪 ${cname(c)} ${_t("עוזבת את")} ${D.n}`, _t("לא מספיק אנשים צופים, אומרים אצלה."), [`${broadcaster(c)} ${_t("הודיעה שהיא יוצאת")} ${heP(_t("מ"), D.n)}${_t(": \"הקהל אצלנו פשוט לא מתעניין\".")}`, social('neg', 2, { c })], { mine: isEbu(), tags: [D.tag, _t("משתתפות")] }); } }
    }
    a.popLog = [...(a.popLog || []), { y: E.year, w, p: spinPop(k) }].slice(-160);
  });
}

// ---------- תצוגה ----------
function popTrend(k, weeks = 4) {
  const a = spinAll()[k]; if (!a || !a.popLog || a.popLog.length < 2) return 0;
  const L = a.popLog, past = L[Math.max(0, L.length - 1 - weeks)];
  return spinPop(k) - past.p;
}
const trendHTML = d => d > 0 ? `<span class="pt up">▲${d}</span>` : d < 0 ? `<span class="pt down">▼${-d}</span>` : '<span class="pt flat">▬</span>';
// קו קטן של הפופולריות בשבועות האחרונים
function popSpark(k, n = 40, wide) {
  const a = spinAll()[k], L = (a && a.popLog || []).slice(-n); if (L.length < 2) return '';
  const ps = L.map(e => e.p), lo = Math.max(0, Math.min(...ps) - 4), hi = Math.min(100, Math.max(...ps) + 4), W = wide ? 300 : 90, H = wide ? 70 : 24;
  const x = i => Math.round(i / (L.length - 1) * W), y = p => Math.round(H - (p - lo) / Math.max(1, hi - lo) * H);
  const d = L.map((e, i) => `${i ? 'L' : 'M'}${x(i)},${y(e.p)}`).join(' ');
  const good = popGood(L[L.length - 1].p), col = good ? '#5be39b' : '#ff6b81', gid = 'pg' + k + (wide ? 'w' : '');
  // קו ה-45: מעליו ירוק
  const g45 = POP_GREEN > lo && POP_GREEN < hi ? `<line x1="0" x2="${W}" y1="${y(POP_GREEN)}" y2="${y(POP_GREEN)}" stroke="rgba(255,255,255,.25)" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>` : '';
  return `<svg class="pop-spark ${wide ? 'wide' : ''} ${good ? 'good' : 'bad'}" viewBox="0 -2 ${W} ${H + 4}" preserveAspectRatio="none"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>${g45}<path d="${d} L${W},${H} L0,${H} Z" fill="url(#${gid})"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${wide ? 2.5 : 2}" vector-effect="non-scaling-stroke"/></svg>`;
}
function popWhyHTML(k, n = 5) {
  const a = spinAll()[k], L = (a && a.popWhy || []).slice(0, n); if (!L.length) return '';
  return `<ul class="pop-why">${L.map(r => `<li><b class="${r.d > 0 ? 'pos' : 'neg'}">${r.d > 0 ? '+' : ''}${r.d}</b> ${esc(r.why)} <small class="muted">${r.y === S.edition.year ? `${_t("שבוע")} ${r.w}` : r.y}</small></li>`).join('')}</ul>`;
}
// מצעד הפופולריות של כל התחרויות הפעילות
function popRankHTML() {
  const open = SPIN_KEYS.filter(spinIsOpen).filter(spinVis); if (!open.length) return '';
  const rows = open.map(k => ({ k, p: spinPop(k), t: popTrend(k) })).sort((x, y) => y.p - x.p);
  return `<section class="card"><h3>${_t("📊 מצעד הפופולריות")}</h3><p class="muted">${_t("הפופולריות משתנה כל שבוע: לפני התחרות היא עולה, אחריה היא יורדת, ויש גם אירועים. ▲▼ = השינוי בחודש האחרון.")}</p>
    <div class="pop-rank">${rows.map((r, i) => `<a class="pr-row ${popGood(r.p) ? 'good' : 'bad'}" href="#spin/${r.k}"><span class="pr-pl">${i + 1}</span><span class="pr-n">${isPopStar(r.k) ? '⭐ ' : ''}${SPIN[r.k].ic} ${esc(SPIN[r.k].n)}</span>${popSpark(r.k)}<span class="pr-w">${popWord(r.p)}</span>${popNum(r.p)}${trendHTML(r.t)}</a>`).join('')}</div>${popStarHTML(open)}</section>`;
}
// בחירת עד 2 תחרויות שתמיד יהיו מעל 85
function popStarHTML(open) {
  const L = popStars();
  return `<div class="pop-star"><h4>${_t("⭐ תמיד פופולריות")} <small class="muted">(${L.length}/${POP_STAR_MAX})</small></h4><p class="muted">${_t("בוחרים עד")} ${POP_STAR_MAX} ${_t("תחרויות – הפופולריות שלהן אף פעם לא תרד מתחת ל-")}${POP_STAR_MIN}.</p>
    <div class="chips">${open.map(k => { const on = L.includes(k), full = !on && L.length >= POP_STAR_MAX; return `<button class="cchip clickable ${on ? 'on' : ''}" data-act="popStar" data-v="${k}" ${full ? _t("disabled title=\"כבר בחרת 2\"") : ''}>${on ? '⭐' : '☆'} ${SPIN[k].ic} ${esc(SPIN[k].n)}</button>`; }).join('')}</div></div>`;
}
// שורת פופולריות מלאה לעמוד של תחרות
function popPanelHTML(k) {
  const a = spinAll()[k]; if (!a || !a.open) return '';
  const p = spinPop(k);
  const st = isPopStar(k), full = !st && popStars().length >= POP_STAR_MAX;
  return `<section class="card"><h3>${_t("📈 הפופולריות עכשיו:")} ${popNum(p)} ${trendHTML(popTrend(k))} <small class="muted">${popWord(p)}</small></h3>
    <p class="pop-hint ${popGood(p) ? 'good' : 'bad'}">${popGood(p) ? `${_t("🟢 מעל")} ${POP_GREEN} ${_t("– התחרות במומנטום ותמשיך לעלות כל שבוע")}` : `${_t("🔴 מתחת ל-")}${POP_GREEN} ${_t("– צריך שיפור (קמפיין, אירוע טוב) כדי להחזיר אותה לירוק")}`}</p>
    <p><button class="btn sm ${st ? 'primary' : 'ghost'}" data-act="popStar" data-v="${k}" ${full ? 'disabled' : ''}>${st ? `${_t("⭐ תמיד מעל")} ${POP_STAR_MIN} ${_t("– לבטל")}` : full ? `${_t("☆ כבר בחרת")} ${POP_STAR_MAX} ${_t("תחרויות")}` : `${_t("☆ לעשות שתמיד תהיה מעל")} ${POP_STAR_MIN}`}</button></p>
    ${popSpark(k, 60, true) || `<p class="muted">${_t("הגרף יתמלא כשיעברו כמה שבועות.")}</p>`}
    <h4>${_t("למה זה השתנה")}</h4>${popWhyHTML(k, 6) || `<p class="muted">${_t("עוד לא היו שינויים גדולים.")}</p>`}</section>`;
}

// ---------- הסתרת תחרויות נוספות (רק מהתצוגה – הן ממשיכות להתקיים) ----------
const spinHid = () => (S.spinHide = (S.spinHide || []).filter(k => SPIN[k]));
const spinVis = k => !(S && S.spinHide && S.spinHide.includes(k));
let spinHidOpen = false;
function spinEyeBtn(k) { return `<button class="sc-eye" data-act="spinHide" data-v="${k}" title="${_t("להסתיר את התחרות")}" aria-label="${_t("להסתיר את התחרות")}">👁️</button>`; }
function spinHiddenHTML() {
  const L = spinHid(); if (!L.length) return '';
  return `<div class="spin-hidden"><button class="btn ghost sm" data-act="spinHidToggle">🙈 ${_t("תחרויות מוסתרות")} (${L.length}) ${spinHidOpen ? '▴' : '▾'}</button>
    ${spinHidOpen ? `<div class="spin-hid-list">${L.map(k => `<div class="shl-row"><a href="#spin/${k}">${SPIN[k].ic} ${esc(SPIN[k].n)}</a>${spinIsOpen(k) ? '' : ` <small class="muted">${_t("(לא פעילה)")}</small>`}<button class="btn sm" data-act="spinUnhide" data-v="${k}">${_t("👁️ להחזיר")}</button></div>`).join('')}${L.length > 1 ? `<button class="btn ghost sm" data-act="spinUnhideAll">${_t("להחזיר את כולן")}</button>` : ''}</div>` : ''}</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || !S) return;
  const a = b.dataset.act, k = b.dataset.v;
  if (!['spinHide', 'spinUnhide', 'spinUnhideAll', 'spinHidToggle'].includes(a)) return;
  e.preventDefault(); e.stopPropagation();
  const L = spinHid();
  if (a === 'spinHide' && SPIN[k] && !L.includes(k)) { L.push(k); toast(`🙈 ${SPIN[k].n} ${_t("הוסתרה – אפשר להחזיר אותה בכפתור \"תחרויות מוסתרות\"")}`); }
  if (a === 'spinUnhide') { S.spinHide = L.filter(x => x !== k); toast(`👁️ ${SPIN[k].n} ${_t("חזרה לתצוגה")}`); }
  if (a === 'spinUnhideAll') { S.spinHide = []; spinHidOpen = false; }
  if (a === 'spinHidToggle') spinHidOpen = !spinHidOpen;
  save(); rerender();
}, true);
