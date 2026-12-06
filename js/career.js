// ===== קריירה: רמות, ניסיון (XP), הטבות וסיכום שנה =====
const CAREER_XP = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];
const CAREER_T = {
  c: [_t("מתמחה במשלחת"), _t("ראש משלחת מתחיל/ה"), _t("ראש משלחת"), _t("מנהל/ת משלחת ותיק/ה"), _t("אסטרטג/ית אירוויזיון"), _t("מאסטר/ית הבמה"), _t("אגדה לאומית"), _t("אייקון אירופי"), _t("היכל התהילה"), _t("אגדת אירוויזיון")],
  e: [_t("מתמחה ב-EBU"), _t("רכז/ת הפקה"), _t("מפיק/ה"), _t("מפיק/ה בכיר/ה"), _t("מנהל/ת תחרות"), _t("סמנכ\"ל/ית"), _t("מנהל/ת אירוע ראשי/ת"), _t("יו\"ר הוועד המנהל"), _t("מנכ\"ל/ית ה-EBU"), _t("אגדת ה-EBU")],
};
// הטבות לפי רמה: [רמה, טקסט מדינה, טקסט EBU]
const CAREER_PERKS = [
  [2, _t("+€200K לתקציב הבית בכל שנה"), _t("+€1M לקופה בכל שנה")],
  [4, _t("❤️ +5 תמיכה בבית בתחילת כל שנה"), _t("🤝 +5 אמון בתחילת כל שנה")],
  [6, _t("🎓 +0.5 נקודות כוח אצל השופטים"), _t("⚡ +15 סמכות בתחילת כל שנה")],
  [8, _t("📱 +1 נקודת כוח אצל הקהל"), _t("📺 +5 צפייה בתחילת כל שנה")],
  [10, _t("💶 עוד €500K לתקציב הבית"), _t("💶 עוד €3M לקופה")],
];
function career() { S.career = S.career || { xp: 0, lvl: 1, log: [], ach: Object.keys(S.ach || {}).length }; return S.career; }
const cMode = () => (typeof isEbu === 'function' && isEbu()) ? 'e' : 'c';
function careerTitle(l) { return CAREER_T[cMode()][(l || career().lvl) - 1]; }
function lvlFor(xp) { let l = 1; CAREER_XP.forEach((t, i) => { if (xp >= t) l = i + 1; }); return l; }
function addXP(n, why) {
  const C = career(); if (!n) return;
  C.xp += n; C.log.unshift({ n, why, year: S.edition ? S.edition.year : null }); C.log = C.log.slice(0, 30);
  const nl = lvlFor(C.xp);
  if (nl > C.lvl) {
    C.lvl = nl;
    const perk = CAREER_PERKS.find(p => p[0] === nl);
    if (typeof toast === 'function') toast(`${_t("⬆️ עלית לרמה")} ${nl}: ${careerTitle(nl)}!${perk ? _t(" · הטבה חדשה") : ''}`, 'big');
    if (typeof sfx !== 'undefined' && sfx.play) sfx.play('fanfare');
    if (S.edition) addNews('opinion', cMode() === 'e' ? null : S.player, `⬆️ ${cMode() === 'e' ? _t("ה-EBU") : _t("ראש המשלחת של ") + cname(S.player)} ${_t("עלה/תה לרמה")} ${nl}`, `${_t("התואר החדש:")} ${careerTitle(nl)}.`,
      [`${_t("אחרי")} ${C.xp} ${_t("נקודות ניסיון, מגיע תואר חדש:")} ${careerTitle(nl)}.`, perk ? `${_t("ההטבה החדשה:")} ${perk[cMode() === 'e' ? 2 : 1]}.` : _t("עוד כמה רמות – ומחכות הטבות חדשות."), social('hype', 2)], { mine: true, tags: [_t("קריירה")] });
  }
}
function applyPerks() {
  const E = S.edition, l = career().lvl; if (!E || E.perksDone) return; E.perksDone = true;
  if (cMode() === 'e') {
    const st = ebuState();
    if (l >= 2) st.budget += 1e6; if (l >= 4) st.trust = clamp(st.trust + 5, 0, 100);
    if (l >= 6 && typeof authority === 'function') { authority(); st.auth = clamp(st.auth + 15, 0, 100); }
    if (l >= 8) st.view = clamp(st.view + 5, 0, 100); if (l >= 10) st.budget += 3e6;
  } else {
    if (typeof nat !== 'function' || !nat()) return;
    const N = nat();
    if (l >= 2) N.budget += 2e5; if (l >= 4) natSupport(5); if (l >= 10) N.budget += 5e5;
  }
}
function careerFinalBoost() {
  if (cMode() === 'e' || !playerIn()) return; const l = career().lvl;
  if (l >= 6) natBoost(.5, 0); if (l >= 8) natBoost(0, 1);
}
function careerWeek(w) {
  if (w >= 46) applyPerks();
  if (w === 1) careerFinalBoost();
  const C = career(), a = Object.keys(S.ach || {}).length;
  if (a > C.ach) { addXP((a - C.ach) * 25, `${a - C.ach} ${_t("הישגים חדשים")}`); C.ach = a; }
}
// סיכום שנה – נקרא לפני ש-finishEdition עוברת לשנה הבאה
function careerYearXP() {
  const E = S.edition, rows = [];
  if (cMode() === 'e') {
    const st = ebuState();
    rows.push([_t("🎉 הפקת תחרות שלמה"), 80]);
    rows.push([`${_t("🤝 אמון")} ${st.trust}`, Math.round(st.trust * 1.5)]);
    rows.push([`${_t("📺 צפייה")} ${st.view}`, Math.round(st.view * 1.2)]);
    if (st.budget > 0) rows.push([_t("💶 קופה מאוזנת"), 40]);
  } else if (playerIn()) {
    const F = E.results && E.results.final, sh = E.show && E.show.final;
    let place = null;
    if (F && sh) { const order = sh.order.slice().sort((a, b) => (F.jury[b] + F.tele[b]) - (F.jury[a] + F.tele[a]) || F.tele[b] - F.tele[a]); place = order.indexOf(S.player) + 1 || null; }
    rows.push([_t("🎤 השתתפות"), 40]);
    if (place) rows.push([`${_t("🏁 מקום")} ${place} ${_t("בגמר")}`, place === 1 ? 500 : place <= 3 ? 300 : place <= 5 ? 220 : place <= 10 ? 140 : 80]);
    else rows.push([_t("💔 לא עלה/תה לגמר"), 10]);
    const N = E.nat; if (N && N.support >= 70) rows.push([`${_t("❤️ תמיכה בבית")} ${N.support}%`, 40]);
    const M = E.mc; if (M && M.mood >= 75) rows.push([`${_t("😊 אמן/ית מאושר/ת (")}${M.mood}%)`, 30]);
  } else rows.push([_t("🪑 שנה מהספסל"), 15]);
  if (E.host === S.player && cMode() === 'c') rows.push([_t("🏟️ אירוח התחרות"), 120]);
  return rows;
}
if (typeof finishEdition === 'function') {
  const _finishEdition = finishEdition;
  finishEdition = function () {
    let rows = [];
    try { rows = careerYearXP(); } catch (e) { console.warn(e); }
    const before = career().lvl, year = S.edition.year;
    _finishEdition.apply(this, arguments);
    const total = rows.reduce((a, r) => a + r[1], 0);
    addXP(total, `${_t("סיכום")} ${year}`);
    S.career.review = { year, rows, total, from: before, to: career().lvl };
    save();
    setTimeout(showYearReview, 400);
  };
}
function careerBarHTML() {
  const C = career(), cur = CAREER_XP[C.lvl - 1], nxt = CAREER_XP[C.lvl];
  const pct = nxt ? Math.round((C.xp - cur) / (nxt - cur) * 100) : 100;
  return `<div class="career-bar"><span class="lvl-badge">${C.lvl}</span><div class="cb-main"><b>${esc(careerTitle())}</b><div class="bar"><i style="width:${pct}%"></i></div><small>${C.xp} XP${nxt ? ` ${_t("· עוד")} ${nxt - C.xp} ${_t("לרמה")} ${C.lvl + 1}` : _t(" · רמה מקסימלית!")}</small></div></div>`;
}
function careerCardHTML() {
  const C = career(), m = cMode() === 'e' ? 2 : 1;
  return `<section class="card career-card"><h3>${_t("🎖️ הקריירה שלך")}</h3>${careerBarHTML()}
    <div class="perk-list">${CAREER_PERKS.map(p => `<span class="perk ${C.lvl >= p[0] ? 'on' : ''}">${C.lvl >= p[0] ? '✅' : '🔒'} ${_t("רמה")} ${p[0]}: ${esc(p[m])}</span>`).join('')}</div>
    ${C.log.length ? `<details><summary>${_t("מאיפה הגיעו הנקודות?")}</summary><ul class="rec-list">${C.log.slice(0, 8).map(x => `<li>+${x.n} · ${esc(x.why)}</li>`).join('')}</ul></details>` : `<p class="muted">${_t("מקבלים ניסיון בסוף כל שנה ועל כל הישג חדש.")}</p>`}</section>`;
}
function showYearReview() {
  const R = S.career && S.career.review; if (!R || R.shown) return; R.shown = true; save();
  modal(`<div class="year-review"><div class="eyebrow">${_t("סיכום שנת")} ${R.year}</div><h2>${R.to > R.from ? `${_t("⬆️ עלית לרמה")} ${R.to}!` : _t("🎖️ עוד שנה בקריירה")}</h2>
    <ul class="yr-rows">${R.rows.map(r => `<li><span>${esc(r[0])}</span><b>+${r[1]}</b></li>`).join('')}<li class="tot"><span>${_t("סה\"כ")}</span><b>+${R.total} XP</b></li></ul>
    ${careerBarHTML()}<button class="btn primary" data-act="closeReview">${_t("יאללה, לשנה הבאה! 🚀")}</button></div>`);
}
if (typeof dashExtras === 'function') {
  const _dashExtras = dashExtras;
  dashExtras = function () { return careerCardHTML() + _dashExtras.apply(this, arguments); };
}
function onCareerAction(a) {
  if (a === 'closeReview') { closeModal(); return true; }
  return false;
}
