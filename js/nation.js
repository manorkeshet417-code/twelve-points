// ===== להיות מדינה: עמוד "בבית" – תקציב ממשלתי, צוות, דיפלומטיה, תמיכה בבית, אירועים, מי מקריא את ה-12 =====
function nat() {
  const E = S.edition; if (!E) return null;
  E.nat = E.nat || { budget: 1.5e6, support: 55, team: {}, diplo: [], events: [], spoke: null, nextEv: ri(40, 44) };
  return E.nat;
}
const nationOn = () => S && !(typeof isEbu === 'function' && isEbu());
function natBoost(j, t) { ensurePromo(); const b = S.edition.my.boost; b.jury += j || 0; b.tele += t || 0; }
function natSupport(v) { const N = nat(); N.support = clamp(N.support + v, 0, 100); }

// ---------- צוות מקצועי ----------
const NAT_TEAM = [
  { id: 'choreo', ic: '💃', n: _t("כוריאוגרף/ית בינלאומי/ת"), d: _t("הופעה מהודקת על הבמה"), cost: 3e5, j: .8, t: 1.2 },
  { id: 'stylist', ic: '👗', n: _t("סטייליסט/ית של כוכבים"), d: _t("לוק שכולם ידברו עליו"), cost: 2e5, j: .3, t: 1.4 },
  { id: 'stage', ic: '🎆', n: _t("מעצב/ת במה"), d: _t("אפקטים, תאורה ו-LED"), cost: 4e5, j: 1, t: 1.5 },
  { id: 'lang', ic: '🗣️', n: _t("מאמן/ת הגייה"), d: _t("כל מילה ברורה – השופטים אוהבים את זה"), cost: 8e4, j: .9, t: .2 },
  { id: 'psy', ic: '🧘', n: _t("פסיכולוג/ית ספורט"), d: _t("פחות לחץ ביום הגמר"), cost: 6e4, j: .6, t: .4 },
  { id: 'social', ic: '📲', n: _t("צוות רשתות חברתיות"), d: _t("תוכן כל יום, בכל שפה"), cost: 1.5e5, j: 0, t: 1.6 },
];
function hireNat(id) {
  const N = nat(), T = NAT_TEAM.find(x => x.id === id), E = S.edition;
  if (N.team[id] || N.budget < T.cost) return _t("אי אפשר");
  N.budget -= T.cost; N.team[id] = E.week; natBoost(T.j, T.t); natSupport(2);
  addNews('songs', S.player, `${T.ic} ${cname(S.player)} ${_t("מגייסת")} ${T.n}`, T.d + '.', [`${_t("המשלחת של")} ${cname(S.player)} ${_t("מתחזקת לקראת הגמר.")}`, Q(hod(S.player), pick([_t("אנחנו לא משאירים שום דבר ליד המקרה."), _t("זה בדיוק מה שהיה חסר לנו."), _t("עכשיו אנחנו מוכנים באמת.")])), social('hype', 2, { c: S.player })], { mine: true, tags: [_t("המשלחת שלך"), _t("צוות")] });
  save(); return `${T.n} ${_t("הצטרף/ה")}`;
}

// ---------- דיפלומטיה ----------
const DIPLO = [
  { id: 'tour', ic: '🎤', n: _t("סיבוב הופעות במדינה"), d: _t("האמן מופיע שם – הקהל המקומי מתאהב"), cost: 1.2e5, rel: 3, sup: 1 },
  { id: 'duet', ic: '🎶', n: _t("דואט עם כוכב/ת מקומי/ת"), d: _t("שיר משותף שמגיע לרדיו שלהם"), cost: 2e5, rel: 4, sup: 2 },
  { id: 'tv', ic: '📺', n: _t("הופעה בתוכנית טלוויזיה שלהם"), d: _t("זול ויעיל"), cost: 4e4, rel: 2, sup: 0 },
  { id: 'gift', ic: '🎁', n: _t("משלוח מתנות לאוהדים"), d: _t("מחווה קטנה, הרבה אהבה"), cost: 2e4, rel: 1, sup: 0 },
  { id: 'embassy', ic: '🏛️', n: _t("אירוע בשגרירות"), d: _t("השגריר מארח מסיבת אירוויזיון"), cost: 6e4, rel: 2, sup: 1 },
];
function diploAct(c, id) {
  const N = nat(), D = DIPLO.find(x => x.id === id);
  if (!c || c === S.player) return _t("בחר מדינה");
  if (N.diplo.length >= 5) return _t("השנה כבר עשית 5 פעולות דיפלומטיות");
  if (N.budget < D.cost) return _t("אין מספיק תקציב");
  N.budget -= D.cost; N.diplo.push({ c, id, week: S.edition.week });
  addRel(c, D.rel); natSupport(D.sup);
  const flop = chance(.12);
  if (flop) addRel(c, -2);
  addNews('promo', c, `${D.ic} ${cname(S.player)} ${_t("ב")}${cname(c)}: ${D.n}`, flop ? _t("זה לא הלך כמו שתכננו…") : `${_t("הקהל ב")}${cname(c)} ${_t("אהב את זה.")}`,
    [`${_t("המשלחת של")} ${cname(S.player)} ${_t("יצאה למסע דיפלומטי ב")}${cname(c)}.`, flop ? pick([_t("האולם היה חצי ריק."), _t("מישהו התבלבל בשם של המדינה."), _t("התקשורת המקומית לא התרשמה.")]) : pick([_t("האוהדים המקומיים שרו את השיר בעל פה."), _t("העיתונים המקומיים כתבו על זה בעמוד הראשון."), _t("הסרטון מהאירוע הפך ויראלי.")]), social(flop ? 'neg' : 'hype', 3, { c })],
    { mine: true, tags: [_t("דיפלומטיה"), _t("המשלחת שלך")] });
  save(); return flop ? `${_t("😬 לא הצליח ב")}${cname(c)}` : `🤝 ${cname(c)} ${_t("אוהבת אתכם יותר")}`;
}

// ---------- אירועים בבית ----------
const HOME_EVENTS = [
  { id: 'parl', ic: '🏛️', n: _t("ויכוח בפרלמנט על השיר"), d: _t("חברי פרלמנט אומרים שהשיר \"לא מייצג את המדינה\"."),
    o: [[_t("להזמין אותם לחזרה"), 4, 0, 0], [_t("להתעלם"), -3, 0, 0], [_t("להגיב בחריפות ברשתות"), -6, 0, .8]] },
  { id: 'pm', ic: '🎖️', n: _t("ראש הממשלה רוצה להיפגש עם האמן"), d: _t("צילום משותף, נאום קצר, והרבה מצלמות."),
    o: [[_t("להיפגש"), 6, 0, .3], [_t("לסרב בנימוס"), -2, .3, 0], [_t("לשלוח מכתב תודה"), 1, 0, 0]] },
  { id: 'petition', ic: '📝', n: _t("עצומה להחלפת השיר"), d: _t("אלפי אנשים חתמו: \"תחליפו את השיר!\""),
    o: [[_t("להבטיח גרסה משופרת"), 5, .4, -.2], [_t("לא משנים כלום"), -4, 0, .3], [_t("לעשות סרטון שמצחיק על זה"), 3, 0, .8]] },
  { id: 'ratings', ic: '📺', n: _t("שיא רייטינג בבית"), d: _t("כל המדינה צפתה בהכרזה על השיר!"),
    o: [[_t("מסיבת צפייה ענקית בכיכר"), 8, 0, .5], [_t("להודות לכולם בסרטון"), 4, 0, 0]] },
  { id: 'rival', ic: '😤', n: _t("זמר/ת מפורסם/ת משמיץ/ה את השיר"), d: _t("\"היה צריך לשלוח אותי,\" אמר/ה בראיון."),
    o: [[_t("להזמין אותו/ה להופיע יחד"), 6, 0, 1], [_t("להתעלם"), 0, 0, 0], [_t("להגיב בעוקצנות"), -3, 0, 1]] },
  { id: 'school', ic: '🏫', n: _t("בתי ספר רוצים ללמד את השיר"), d: _t("משרד החינוך מציע שכל התלמידים ילמדו את הריקוד."),
    o: [[_t("כן! סרטון של מיליון ילדים רוקדים"), 7, 0, 1.2], [_t("לא, זה מוגזם"), -1, 0, 0]] },
  { id: 'sponsor', ic: '🥤', n: _t("חברה מקומית רוצה לממן"), d: _t("הם מציעים כסף – בתמורה ללוגו בקליפ."),
    o: [[_t("לקבל (תקציב +€250K)"), -2, 0, 0, 2.5e5], [_t("לסרב"), 2, 0, 0]] },
];
function homeEventWeek(w) {
  if (!nationOn() || !playerIn()) return;
  const E = S.edition, N = nat(), e = E.entries[S.player];
  if (!e || w > N.nextEv || w < 2) return;
  const used = new Set(N.events.map(x => x.id)), k = pick(HOME_EVENTS.filter(x => !used.has(x.id)));
  N.nextEv = w - ri(5, 9);
  if (!k) return;
  N.events.push({ id: k.id, week: w, deadline: Math.max(1, w - 2), done: false });
  addNews('fans', S.player, `${k.ic} ${_t("בבית:")} ${k.n}`, k.d, [k.d, `${_t("השאלה עכשיו: איך המשלחת של")} ${cname(S.player)} ${_t("תגיב?")}`, social('mix', 3, { c: S.player })], { mine: true, tags: [_t("בבית"), _t("המשלחת שלך")] });
}
function homeEventAnswer(i, j) {
  const N = nat(), ev = N.events[i], k = HOME_EVENTS.find(x => x.id === ev.id), [txt, sup, jr, tl, money_] = k.o[j];
  ev.done = true; ev.choice = j; natSupport(sup); natBoost(jr, tl); if (money_) N.budget += money_;
  addNews('fans', S.player, `${k.ic} ${cname(S.player)} ${_t("מגיבה:")} ${txt}`, `${k.n} ${_t("– וזו התגובה.")}`, [`${_t("המשלחת החליטה:")} ${txt}.`, sup >= 0 ? _t("בבית מרוצים.") : _t("בבית לא כולם אוהבים את זה."), social(sup >= 0 ? 'hype' : 'neg', 3, { c: S.player })], { mine: true, tags: [_t("בבית")] });
  save(); return txt;
}

// ---------- מי מקריא את ה-12 ----------
const SPOKES = [
  ['legend', _t("🎙️ זוכה תחרות לשעבר"), _t("נוסטלגיה – הקהל בבית מתרגש"), 6],
  ['comic', _t("😂 קומיקאי/ת"), _t("יגיד/תגיד משהו מצחיק בשידור"), 4],
  ['kid', _t("🧒 ילד/ה שזכה/תה בתחרות ארצית"), _t("מתוק – כולם יתאהבו"), 5],
  ['anchor', _t("📰 מגיש/ת החדשות"), _t("רציני ומכובד"), 2],
];
function setSpoke(id) { const N = nat(); if (N.spoke) return; N.spoke = id; const s = SPOKES.find(x => x[0] === id); natSupport(s[3]); save(); }

// ---------- השפעה על הגמר: תמיכה בבית ----------
function supportBonus() { const N = S.edition && S.edition.nat; if (!N) return 0; return (N.support - 50) / 40; }
function natWeek(w) {
  if (!nationOn() || !playerIn()) return;
  homeEventWeek(w);
  const N = nat();
  N.events.filter(x => !x.done && w < x.deadline).forEach(x => { x.done = true; x.choice = -1; natSupport(-4); });
  if (w === 1 && !N.applied) { N.applied = true; natBoost(0, supportBonus()); if (Math.abs(supportBonus()) > .2) addNews('fans', S.player, N.support >= 50 ? `${_t("❤️ כל")} ${cname(S.player)} ${_t("מאחורי")} ${S.edition.entries[S.player]?.artist || _t("הנציג")}` : `${_t("💔 בבית לא ממש מאמינים")}`, `${_t("התמיכה בבית:")} ${N.support}%.`, [N.support >= 50 ? _t("המדינה כולה מתכוננת לגמר – ומצביעה מכל הלב.") : _t("הרבה אנשים בבית כבר לא בטוחים בשיר."), social(N.support >= 50 ? 'hype' : 'neg', 3, { c: S.player })], { mine: true, tags: [_t("בבית")] }); }
  if (w === 38 && !N.grant) { N.grant = true; const g = pick([3e5, 5e5, 8e5]); N.budget += g; addNews('general', S.player, `${_t("💶 הממשלה מוסיפה")} ${money(g)} ${_t("לתקציב המשלחת")}`, _t("יותר כסף לצוות ולדיפלומטיה."), [`${_t("משרד התרבות ב")}${cname(S.player)} ${_t("אישר תוספת תקציב.")}`], { mine: true, tags: [_t("בבית")] }); }
}
function natTasks(t) {
  if (!nationOn() || !playerIn() || S.edition.week <= 0) return;
  const N = nat();
  N.events.forEach(x => { if (!x.done) { const k = HOME_EVENTS.find(z => z.id === x.id); t.push({ id: 'home_' + x.id, title: `${k.ic} ${_t("בבית:")} ${k.n}`, deadline: x.deadline, page: 'home' }); } });
  if (!N.spoke && S.edition.week <= 10) t.push({ id: 'spoke', title: _t("🎙️ לבחור מי יקריא את ה-12 נקודות"), deadline: 3, page: 'home' });
}

// ---------- עמוד ----------
function renderHome() {
  const E = S.edition, me = S.player;
  if (!nationOn()) return `<div class="page-title"><h1>${_t("🏛️ בבית")}</h1></div><p class="muted">${_t("העמוד הזה הוא למשחק בתור מדינה.")}</p>`;
  const N = nat(), inn = playerIn();
  const parts = participants(true).filter(c => c !== me).sort((a, b) => cname(a).localeCompare(cname(b), LOCALE));
  const rel = Object.entries(E.rel || {}).filter(([, v]) => v).sort((a, b) => b[1] - a[1]);
  const supTxt = N.support >= 75 ? _t("כל המדינה איתכם!") : N.support >= 55 ? _t("רוב האנשים תומכים") : N.support >= 35 ? _t("הדעות חלוקות") : _t("בבית לא מרוצים");
  return `<div class="page-title"><h1>🏛️ ${esc(cname(me))} ${_t("– בבית")}</h1><p class="muted">${_t("הממשלה, הקהל בבית והקשרים עם מדינות אחרות. התמיכה בבית מוסיפה (או מורידה) קולות בגמר.")}</p></div>
  <section class="card nat-top"><div class="hmeter"><span>${_t("❤️ תמיכה בבית")}</span><div class="bar"><i style="width:${N.support}%"></i></div><b>${N.support}%</b></div>
    <div class="nat-row"><span>${_t("💶 תקציב ממשלתי:")} <b>${money(N.budget)}</b></span><span class="muted">${supTxt}</span></div></section>
  ${bcastCardHTML()}
  ${typeof megaHomeHTML === 'function' ? megaHomeHTML() : ''}
  ${typeof rulesVoteCardHTML === 'function' ? rulesVoteCardHTML() + rulesBookHTML() : ''}
  ${!inn ? `<section class="card"><p class="muted">${_t("המדינה לא משתתפת השנה – אין צוות ואין דיפלומטיה. תחזרו בשנה הבאה!")}</p></section>` : `
  ${N.events.map((x, i) => { if (x.done) return ''; const k = HOME_EVENTS.find(z => z.id === x.id);
    return `<section class="card crisis now"><div class="crisis-h"><span class="ci">${k.ic}</span><div><div class="eyebrow">${_t("בבית · עד שבוע")} ${x.deadline}</div><h3>${esc(k.n)}</h3><p>${esc(k.d)}</p></div></div>
      <div class="opt-grid">${k.o.map((o, j) => `<button class="opt" data-act="homeEv" data-v="${i}" data-i="${j}"><b>${esc(o[0])}</b><small><span class="${o[1] >= 0 ? 'pos' : 'neg'}">❤️ ${o[1] >= 0 ? '+' : ''}${o[1]}</span>${o[3] ? ` ${_t("· קהל +")}${o[3]}` : ''}${o[2] ? ` ${_t("· שופטים +")}${o[2]}` : ''}</small></button>`).join('')}</div></section>`; }).join('')}
  <div class="grid g2">
    <section class="card"><h3>${_t("👥 הצוות המקצועי")}</h3><p class="muted">${_t("כל אחד מוסיף נקודות אצל השופטים ו/או הקהל.")}</p>
      <div class="opt-grid">${NAT_TEAM.map(T => `<button class="opt" data-act="natHire" data-v="${T.id}" ${N.team[T.id] || N.budget < T.cost ? 'disabled' : ''}><span>${T.ic}</span><b>${esc(T.n)}</b><small>${esc(T.d)} · ${N.team[T.id] ? _t("✔ בצוות") : money(T.cost)}</small></button>`).join('')}</div></section>
    <section class="card"><h3>${_t("🌍 דיפלומטיה (")}${N.diplo.length}/5)</h3><p class="muted">${_t("מדינות שאוהבות אתכם נותנות לכם יותר נקודות.")}</p>
      <div class="field"><label>${_t("לאיזו מדינה?")}</label><select id="diploC" class="input">${parts.map(c => `<option value="${c}">${esc(cname(c))}${E.rel && E.rel[c] ? ` (${E.rel[c] > 0 ? '+' : ''}${E.rel[c]})` : ''}</option>`).join('')}</select></div>
      <div class="opt-grid">${DIPLO.map(D => `<button class="opt" data-act="diplo" data-v="${D.id}" ${N.diplo.length >= 5 || N.budget < D.cost ? 'disabled' : ''}><span>${D.ic}</span><b>${esc(D.n)}</b><small>${esc(D.d)} · ${money(D.cost)} · 🤝 +${D.rel}</small></button>`).join('')}</div>
      ${rel.length ? `<h4>${_t("היחסים שלכם")}</h4><div class="inv-list">${rel.map(([c, v]) => `<span class="cchip">${flag(c)}${esc(cname(c))} <b class="${v > 0 ? 'pos' : 'neg'}">${v > 0 ? '+' : ''}${v}</b></span>`).join('')}</div>` : ''}</section>
  </div>
  <section class="card"><h3>${_t("🎙️ מי יקריא את ה-12 נקודות של")} ${esc(cname(me))}?</h3>
    ${N.spoke ? `<p>${_t("נבחר/ה:")} <b>${esc(SPOKES.find(s => s[0] === N.spoke)[1])}</b></p>` : `<div class="opt-grid">${SPOKES.map(([id, n, d, s]) => `<button class="opt" data-act="natSpoke" data-v="${id}"><b>${n}</b><small>${d} · ❤️ +${s}</small></button>`).join('')}</div>`}</section>`}`;
}
function onNationAction(a, b) {
  switch (a) {
    case 'natHire': toast(hireNat(b.dataset.v)); rerender(); return true;
    case 'diplo': toast(diploAct($('#diploC').value, b.dataset.v)); rerender(); return true;
    case 'homeEv': toast(homeEventAnswer(+b.dataset.v, +b.dataset.i)); rerender(); return true;
    case 'bcSave': { const r = setBcast($('#bcName').value, $('#bcLogo').value); toast(r); rerender(); return true; }
    case 'bcSug': $('#bcName').value = b.dataset.v; return true;
    case 'bcReset': S.bcast = null; save(); toast(_t("↩️ חזרתם לשם הרגיל")); rerender(); return true;
    case 'natSpoke': setSpoke(b.dataset.v); toast(_t("🎙️ נבחר/ה!")); rerender(); return true;
  }
  return false;
}

// ---------- רשת השידור של המדינה ----------
const BCAST_REAL = { il: _t("כאן – תאגיד השידור הישראלי"), gb: 'BBC', se: 'SVT', no: 'NRK', dk: 'DR', fi: 'Yle', de: 'ARD', fr: 'France Télévisions', it: 'RAI', es: 'RTVE', nl: 'AVROTROS', be: 'RTBF', ie: 'RTÉ', at: 'ORF', ch: 'SRG SSR', pt: 'RTP', gr: 'ERT', cy: 'CyBC', ua: 'Suspilne', pl: 'TVP', cz: 'ČT', hr: 'HRT', rs: 'RTS', si: 'RTVSLO', ee: 'ERR', lv: 'LTV', lt: 'LRT', is: 'RÚV', mt: 'PBS', au: 'SBS', al: 'RTSH', am: 'AMPTV', az: 'İTV', ge: 'GPB', md: 'TRM', ro: 'TVR', bg: 'BNT', hu: 'MTVA', sm: 'SMRTV', lu: 'RTL', mk: 'MRT', me: 'RTCG', ba: 'BHRT', sk: 'STVR', tr: 'TRT' };
const BCAST_LOGOS = ['📺', '📡', '🎙️', '⭐', '🌈', '🔵', '🦁', '🌊', '🔥', '🎵'];
function bcastSuggest(c) {
  const n = cname(c), out = [];
  if (BCAST_REAL[c]) out.push(BCAST_REAL[c]);
  out.push(`${_t("ערוץ")} ${n} ${_t("הלאומי")}`, `${_t("תאגיד השידור של")} ${n}`, `${n} TV`, `${_t("רדיו וטלוויזיה")} ${n}`);
  return out;
}
function setBcast(name, logo) {
  name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (name.length < 2) return _t("✏️ צריך לכתוב שם (לפחות 2 אותיות)");
  const old = broadcaster(S.player), first = !S.bcast;
  S.bcast = { name, logo: BCAST_LOGOS.includes(logo) ? logo : '📺' };
  if (old !== name && S.edition) addNews('part', S.player, `${S.bcast.logo} ${first ? _t("שם חדש") : _t("מיתוג מחדש")}: ${old} ${_t("הופכת ל\"")}${name}"`, `${_t("רשת השידור של")} ${cname(S.player)} ${_t("תשדר את")} ${edName()} ${_t("תחת השם החדש.")}`,
    [`${name} ${_t("הוא השם החדש של השדרן הלאומי של")} ${cname(S.player)}.`, Q(director(S.player), pick([_t("שם חדש, אותה אהבה לאירוויזיון."), _t("זה הזמן לפתוח דף חדש."), _t("הקהל ביקש משהו רענן – והנה הוא.")])), social('mixed', 3, { c: S.player })], { mine: true, tags: [_t("המשלחת שלך"), _t("שדרן")] });
  save();
  return `${S.bcast.logo} ${_t("רשת השידור שלכם עכשיו:")} ${name}`;
}
function bcastCardHTML() {
  const me = S.player, cur = S.bcast;
  return `<section class="card bcast-card"><h3>${cur ? cur.logo : '📺'} ${_t("רשת השידור שלכם")}</h3>
    <p class="muted">${_t("השם יופיע בכל החדשות, בהודעות וכשמדברים עליכם. עכשיו:")} <b>${esc(broadcaster(me))}</b></p>
    <div class="bc-row"><input id="bcName" class="input" maxlength="40" placeholder="${_t("איך קוראים לרשת?")}" value="${esc(cur ? cur.name : '')}">
      <select id="bcLogo" class="input bc-logo">${BCAST_LOGOS.map(l => `<option ${cur && cur.logo === l ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <button class="btn primary" data-act="bcSave">${_t("שמירה")}</button>${cur ? `<button class="btn ghost" data-act="bcReset">${_t("ביטול")}</button>` : ''}</div>
    <div class="inv-list">${bcastSuggest(me).map(n => `<button class="cchip clickable" data-act="bcSug" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div></section>`;
}
