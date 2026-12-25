// ===== עוד ל-EBU: צוות, עצרת חברים, מסיבות עיתונאים · ועוד לחדשות: טורי דעה, שמועות, רייטינג, "בשבוע הבא" =====
NEWS_CATS.ebu = { n: _t("ה-EBU"), icon: '⭐' };
NEWS_CATS.opinion = { n: _t("טורי דעה"), icon: '✍️' };

// ---------- צוות ה-EBU ----------
const EBU_ROLES = [
  { id: 'sup', ic: '🧑‍⚖️', n: _t("מפקח/ת ראשי/ת"), d: _t("שומר/ת על החוקים ועל ההגינות"), fx: { trust: 3 } },
  { id: 'vote', ic: '🗳️', n: _t("אחראי/ת הצבעות"), d: _t("דואג/ת שאף אחד לא ירמה"), fx: { trust: 2, view: 1 } },
  { id: 'tv', ic: '🎬', n: _t("במאי/ת השידור"), d: _t("שידור מרהיב = יותר צופים"), fx: { view: 4 } },
  { id: 'pr', ic: '📣', n: _t("דובר/ת"), d: _t("מרכך/ת ביקורת בתקשורת"), fx: { trust: 1, view: 2 } },
  { id: 'cfo', ic: '💼', n: _t("מנהל/ת כספים"), d: _t("מביא/ה ספונסרים"), fx: { budget: 1.5e6 } },
];
const EBU_LVL = { star: { n: _t("כוכב/ת בתחום"), sal: 1.2e6, m: 1.5 }, good: { n: _t("מקצוען/ית"), sal: 6e5, m: 1 }, young: { n: _t("צעיר/ה ומבטיח/ה"), sal: 2.5e5, m: .5 } };
function scaleFx(fx, m) { const o = {}; for (const k in fx) o[k] = k === 'budget' ? Math.round(fx[k] * m) : Math.round(fx[k] * m); return o; }
function staffCands(role) {
  const B = ebuEd(); B.cands = B.cands || {};
  if (!B.cands[role]) B.cands[role] = Object.keys(EBU_LVL).map(l => ({ name: personName(pick(['fr', 'de', 'se', 'it', 'es', 'gb', 'nl', 'ch', 'ie', 'no'])), lvl: l }));
  return B.cands[role];
}
function staffHire(role, i) {
  const st = ebuState(), c = staffCands(role)[i], L = EBU_LVL[c.lvl], R = EBU_ROLES.find(r => r.id === role);
  if (st.budget < L.sal) return _t("אין מספיק כסף בקופה");
  st.staff = st.staff || {}; st.budget -= L.sal; st.staff[role] = c;
  ebuFx(scaleFx(R.fx, L.m)); ebuLog(R.ic, `${_t("גויס/ה:")} ${R.n}`, `${c.name} (${L.n})`);
  addNews('ebu', null, `${_t("⭐ מינוי חדש ב-EBU:")} ${c.name} – ${R.n}`, `${L.n}${_t(", שכר של")} ${money(L.sal)} ${_t("בשנה.")}`, [`${_t("ה-EBU הודיע על מינוי חדש לתפקיד")} ${R.n}.`, R.d + '.', Q(c.name, pick([_t("זה כבוד גדול. אני כבר מתחיל/ה לעבוד."), _t("התחרות הזו היא החלום שלי מגיל 6."), _t("יש לי הרבה רעיונות – תחכו ותראו.")]))], { mine: true, tags: ['EBU', _t("צוות")] });
  save(); return `${c.name} ${_t("הצטרף/ה לצוות")}`;
}
function staffFire(role) {
  const st = ebuState(), c = st.staff[role], R = EBU_ROLES.find(r => r.id === role);
  delete st.staff[role]; ebuFx({ trust: -2 }); ebuLog('🚪', `${_t("פוטר/ה:")} ${R.n}`, c.name);
  addNews('ebu', null, `🚪 ${c.name} ${_t("פוטר/ה מה-EBU")}`, `${R.n} ${_t("עוזב/ת אחרי מחלוקת.")}`, [`${_t("ה-EBU אישר:")} ${c.name} ${_t("כבר לא")} ${R.n}.`, social('mix', 3)], { mine: true, tags: ['EBU', _t("צוות")] });
  save();
}
function staffYearly() {
  const st = ebuState(); if (!st.staff) return;
  for (const [role, c] of Object.entries(st.staff)) { const L = EBU_LVL[c.lvl]; st.budget -= L.sal; ebuFx(scaleFx(EBU_ROLES.find(r => r.id === role).fx, L.m)); }
}
function staffHTML() {
  const st = ebuState(), E = S.edition; st.staff = st.staff || {};
  return `<section class="card"><h3>${_t("👥 הצוות של ה-EBU")}</h3><p class="muted">${_t("כל איש צוות נותן בונוס כל שנה – ועולה משכורת כל שנה.")}</p>
    ${EBU_ROLES.map(R => { const c = st.staff[R.id];
      return `<div class="staff-row"><span class="ci">${R.ic}</span><div><b>${R.n}</b><small class="muted">${R.d}</small></div>
      ${c ? `<div class="staff-who"><b>${esc(c.name)}</b><small>${EBU_LVL[c.lvl].n} · ${ebuFxText(scaleFx(R.fx, EBU_LVL[c.lvl].m))}</small><button class="btn sm ghost" data-act="staffFire" data-v="${R.id}">${_t("פיטורים")}</button></div>`
        : `<div class="staff-cands">${staffCands(R.id).map((k, i) => `<button class="btn sm" data-act="staffHire" data-v="${R.id}" data-i="${i}" ${st.budget < EBU_LVL[k.lvl].sal ? 'disabled' : ''}>${esc(k.name)}<small>${EBU_LVL[k.lvl].n} · ${money(EBU_LVL[k.lvl].sal)}</small></button>`).join('')}</div>`}</div>`; }).join('')}</section>`;
}

// ---------- עצרת חברי ה-EBU ----------
const EBU_PROPS = [
  { id: 'semi3', n: _t("להוסיף חצי גמר שלישי"), pop: .05, fx: { view: 6, budget: -3e6 } },
  { id: 'nobig5', n: _t("לבטל את ה-Big 5 – כולם עוברים בחצי גמר"), pop: -.12, fx: { trust: 7, view: -2 } },
  { id: 'fund', n: _t("קרן כספית לשדרנים קטנים"), pop: .15, fx: { trust: 5, budget: -2e6 } },
  { id: 'ai', n: _t("איסור על שירים שנכתבו בבינה מלאכותית"), pop: .1, fx: { trust: 4 } },
  { id: 'age', n: _t("גיל מינימום 18 לאמנים"), pop: -.05, fx: { trust: 2, view: -2 } },
  { id: 'world', n: _t("לפתוח את התחרות למדינות מכל העולם"), pop: -.08, fx: { view: 8, trust: -3 } },
  { id: 'live', n: _t("חובה לשיר הכל בלייב"), pop: .02, fx: { trust: 3, view: 2 } },
  { id: 'jury', n: _t("להגדיל את צוות השופטים בכל מדינה"), pop: .08, fx: { trust: 3, budget: -1e6 } },
];
function assemblyStart() {
  const B = ebuEd(); if (B.asm) return;
  B.asm = { status: 'choose', opts: shuffle(EBU_PROPS).slice(0, 3).map(p => p.id), deadline: 42 };
  addNews('ebu', null, `${_t("🏛️ עצרת חברי ה-EBU מתכנסת")}`, _t("ה-EBU צריך להחליט איזו הצעה להביא להצבעה."), [_t("כל השדרנים החברים ב-EBU יתכנסו בז'נבה לעצרת השנתית."), LIST(B.asm.opts.map(id => EBU_PROPS.find(p => p.id === id).n))], { mine: true, tags: ['EBU', _t("עצרת")] });
}
function assemblyVote(id) {
  const B = ebuEd(), A = B.asm, P = EBU_PROPS.find(p => p.id === id), st = ebuState();
  const voters = [...new Set([...participants(true), ...S.lastYear])].filter(c => c !== S.player && CMAP[c]);
  const pr = clamp(.3 + st.trust / 200 + P.pop + (st.staff && st.staff.pr ? .05 : 0), .1, .92);
  A.votes = {}; voters.forEach(c => { A.votes[c] = chance(pr); });
  A.prop = id; A.yes = Object.values(A.votes).filter(Boolean).length; A.no = voters.length - A.yes;
  A.status = A.yes > A.no ? 'pass' : 'fail';
  if (A.status === 'pass') ebuFx(P.fx); else ebuFx({ trust: -3 });
  ebuLog('🏛️', `${_t("עצרת:")} ${P.n}`, A.status === 'pass' ? `${_t("עברה (")}${A.yes}–${A.no})` : `${_t("נפלה (")}${A.yes}–${A.no})`);
  const yesL = Object.keys(A.votes).filter(c => A.votes[c]), noL = Object.keys(A.votes).filter(c => !A.votes[c]);
  addNews('ebu', null, `🏛️ ${A.status === 'pass' ? _t("עברה!") : _t("נפלה:")} ${_t("ההצעה \"")}${P.n}"`, `${A.yes} ${_t("בעד,")} ${A.no} ${_t("נגד.")}`,
    [`${_t("העצרת השנתית של ה-EBU הצביעה על ההצעה:")} ${P.n}.`, FACTS(_t("תוצאות ההצבעה"), [[_t("בעד"), A.yes], [_t("נגד"), A.no], [_t("תוצאה"), A.status === 'pass' ? _t("✅ ההצעה עברה") : _t("❌ ההצעה נפלה")]]),
      H(_t("מי הצביעה בעד?")), yesL.slice(0, 12).map(cname).join(', ') + (yesL.length > 12 ? _t(" ועוד") : ''),
      H(_t("מי נגד?")), noL.slice(0, 12).map(cname).join(', ') + (noL.length > 12 ? _t(" ועוד") : ''), social(A.status === 'pass' ? 'hype' : 'mix', 4)], { mine: true, big: true, tags: ['EBU', _t("עצרת")] });
  save();
}
function assemblyHTML() {
  const B = ebuEd(), A = B.asm; if (!A) return '';
  if (A.status === 'choose') return `<section class="card crisis now"><div class="crisis-h"><span class="ci">🏛️</span><div><div class="eyebrow">${_t("עצרת חברי ה-EBU · עד שבוע")} ${A.deadline}</div><h3>${_t("איזו הצעה להביא להצבעה?")}</h3><p>${_t("כל המדינות יצביעו. ככה שהאמון בך גבוה יותר – יותר מדינות יצביעו בעד. הצעה שנופלת מורידה אמון.")}</p></div></div>
    <div class="opt-grid">${A.opts.map(id => { const P = EBU_PROPS.find(p => p.id === id); return `<button class="opt" data-act="asmVote" data-v="${id}"><b>${esc(P.n)}</b><small>${P.pop > .04 ? _t("👍 פופולרית") : P.pop < -.04 ? _t("👎 שנויה במחלוקת") : _t("🤷 חצי-חצי")} ${_t("· אם עוברת:")} ${ebuFxText(P.fx)}</small></button>`; }).join('')}</div></section>`;
  const P = EBU_PROPS.find(p => p.id === A.prop), tot = A.yes + A.no;
  return `<section class="card"><h3>${_t("🏛️ העצרת:")} ${esc(P.n)} – ${A.status === 'pass' ? `<span class="pos">${_t("עברה")}</span>` : `<span class="neg">${_t("נפלה")}</span>`}</h3>
    <div class="vote-bar"><i class="y" style="width:${A.yes / tot * 100}%">${A.yes} ${_t("בעד")}</i><i class="n" style="width:${A.no / tot * 100}%">${A.no} ${_t("נגד")}</i></div>
    <div class="vote-flags">${Object.entries(A.votes).map(([c, v]) => `<span class="${v ? 'y' : 'n'}" title="${esc(cname(c))}">${flag(c)}</span>`).join('')}</div></section>`;
}

// ---------- מסיבות עיתונאים של ה-EBU ----------
function pressQs() {
  const E = S.edition, B = ebuEd(), st = ebuState(), q = [];
  if (E.war) q.push([`${_t("מה עמדת ה-EBU על המלחמה בין")} ${cname(E.war.a)} ${IS_EN ? 'and ' : 'ל'}${cname(E.war.b)}?`, [[_t("\"התחרות מעל לכל סכסוך.\""), { trust: 2 }], [_t("\"נפעל בתקיפות נגד כל מי שמביא פוליטיקה לבמה.\""), { trust: 4, view: -1 }], [_t("\"אין לנו תגובה.\""), { trust: -3 }]]]);
  const rej = (B.apps || []).filter(a => a.status === 'no');
  if (rej.length) q.push([`${_t("למה דחיתם את")} ${cname(rej[0].c)}?`, [[_t("\"הכללים חלים על כולם.\""), { trust: 3 }], [_t("\"נשמח לראות אותם בשנה הבאה.\""), { trust: 1, view: 1 }], [_t("\"זו החלטה סופית ואין מה לדבר.\""), { trust: -2 }]]]);
  if (st.trust < 45) q.push([_t("המדינות אומרות שהן לא סומכות על ה-EBU. מה תגידו?"), [[_t("\"שמענו את הביקורת ואנחנו משתפרים.\""), { trust: 5 }], [_t("\"הביקורת לא מוצדקת.\""), { trust: -3, view: 1 }], [_t("\"נפרסם דו\"ח שקיפות מלא.\""), { trust: 4, budget: -3e5 }]]]);
  if ((S.cancelled || []).length) q.push([_t("מה עושים כדי שלא יהיה עוד ביטול?"), [[_t("\"תוכנית חירום חדשה – כל מארחת תקבל גיבוי.\""), { trust: 4, budget: -1e6 }], [_t("\"אי אפשר להבטיח כלום.\""), { trust: -2 }], [_t("\"הביטול היה מקרה חד-פעמי.\""), { trust: 1 }]]]);
  const gen = [
    [_t("כמה צופים אתם מצפים השנה?"), [[_t("\"שיא כל הזמנים!\""), { view: 4, trust: -1 }], [_t("\"מעל 160 מיליון.\""), { view: 2 }], [_t("\"נחכה ונראה.\""), {}]]],
    [_t("למה הכרטיסים כל כך יקרים?"), [[_t("\"נוריד את המחירים לאוהדים צעירים.\""), { view: 3, budget: -5e5 }], [_t("\"זה המחיר של הפקה ענקית.\""), { trust: -1 }], [_t("\"זה תלוי במארחת, לא בנו.\""), { trust: -2, view: 1 }]]],
    [_t("האם ההצבעה הוגנת?"), [[_t("\"מערכת ההצבעה נבדקת כל שנה.\""), { trust: 3 }], [_t("\"אין מערכת מושלמת.\""), { trust: -1, view: 1 }], [_t("\"מי שלא מאמין – מוזמן לבדוק.\""), { trust: 1 }]]],
    [`${_t("מה דעתכם על")} ${cname(E.host)} ${_t("כמארחת?")}`, [[_t("\"הם עושים עבודה מדהימה.\""), { view: 2 }], [_t("\"יש עוד הרבה עבודה.\""), { trust: 2 }], [_t("\"נדבר על זה אחרי התחרות.\""), {}]]],
    [_t("יש שמועות על מדינות חדשות. מי מצטרפת?"), [[_t("\"הפתעות גדולות בדרך.\""), { view: 4, trust: -1 }], [_t("\"הדלת פתוחה לכולם.\""), { view: 2, trust: 1 }], [_t("\"לא מגיבים על שמועות.\""), {}]]],
  ];
  return [...q, ...shuffle(gen)].slice(0, 3);
}
function pressCheck(w) {
  const B = ebuEd();
  if ([36, 16, 3].includes(w) && !(B.press && B.press.week === w)) B.press = { week: w, deadline: Math.max(1, w - 1), qs: pressQs(), ans: [] };
}
function ebuPressAnswer(i) {
  const B = ebuEd(), P = B.press, q = P.qs[P.ans.length], o = q[1][i];
  P.ans.push(i); ebuFx(o[1]);
  if (P.ans.length >= P.qs.length) {
    ebuLog('🎤', _t("מסיבת עיתונאים"), `${P.qs.length} ${_t("שאלות נענו")}`);
    addNews('ebu', null, `${_t("🎤 ה-EBU במסיבת עיתונאים:")} ${P.qs[0][1][P.ans[0]][0]}`, `${P.qs.length} ${_t("שאלות קשות – והתשובות.")}`,
      [`${_t("מאות עיתונאים הגיעו למסיבת העיתונאים של ה-EBU.")}`, ...P.qs.flatMap((qq, k) => [H(qq[0]), Q(_t("דובר/ת ה-EBU"), qq[1][P.ans[k]][0].replace(/"/g, ''))]), social('mix', 4)], { mine: true, tags: ['EBU', _t("מסיבת עיתונאים")] });
  }
  save();
}
function pressHTML() {
  const B = ebuEd(), P = B.press; if (!P || P.ans.length >= P.qs.length) return '';
  const q = P.qs[P.ans.length];
  return `<section class="card press-card"><div class="eyebrow">${_t("🎤 מסיבת עיתונאים · שאלה")} ${P.ans.length + 1} ${_t("מתוך")} ${P.qs.length}</div><h3>${esc(q[0])}</h3>
    <div class="opt-grid">${q[1].map((o, i) => `<button class="opt" data-act="ebuPress" data-v="${i}"><b>${esc(o[0])}</b><small>${ebuFxText(o[1])}</small></button>`).join('')}</div></section>`;
}

// ---------- חדשות: טורי דעה ----------
const COLUMNISTS = [
  { n: _t("אבי ברק"), t: _t("הציניקן"), ic: '😏', open: [_t("שוב אותו סיפור."), _t("אני אגיד את מה שכולם חושבים."), _t("סליחה, אבל מישהו צריך להגיד את זה.")], close: [_t("אבל מה אני מבין, נכון?"), _t("נתראה בגמר. אני אהיה זה שלא מוחא כפיים."), _t("זכרו שאמרתי.")] },
  { n: _t("נוגה שחר"), t: _t("הסופר-פאנית"), ic: '🥰', open: [_t("אני לא ישנה כבר שבוע!"), _t("אני מתרגשת מכל דבר השנה!!!"), _t("אוקיי, אני חייבת לדבר על זה.")], close: [_t("לא מחכה לגמר, אני רצה לגמר!!!"), _t("מי מגיעה איתי למסיבת הצפייה?"), _t("אוהבת את כולם, גם את השירים הגרועים.")] },
  { n: _t("פרופ' מיכאל לוי"), t: _t("הוותיק"), ic: '🧐', open: [_t("ראיתי 40 תחרויות. זו שונה."), _t("בימים שלי, הכל היה פשוט יותר."), _t("מי שמכיר את ההיסטוריה יודע:")], close: [_t("ההיסטוריה תשפוט."), _t("כך היה, וכך יהיה."), _t("אני כבר מחכה לשנה הבאה.")] },
];
function columnTopic() {
  const E = S.edition, st = isEbu() ? ebuState() : null, t = [];
  const odds = (E.odds || [])[0];
  if (E.war) t.push(['war', `${_t("על המלחמה בין")} ${cname(E.war.a)} ${IS_EN ? 'and ' : 'ל'}${cname(E.war.b)}`, [`${_t("הסכסוך בין")} ${cname(E.war.a)} ${IS_EN ? 'and ' : 'ל'}${cname(E.war.b)} ${_t("הגיע גם לבמה שלנו.")}`, E.war.status === 'war' ? _t("ה-EBU עוד לא החליט – והזמן אוזל.") : `${_t("ההחלטה של ה-EBU:")} ${warName(E.war.out || 'both', E.war)}${_t(". האם זה מספיק?")}`]]);
  if (st) t.push(['ebu', `${_t("על ה-EBU:")} ${st.trust >= 60 ? _t("עבודה טובה") : _t("משבר אמון")}`, [`${_t("האמון ב-EBU עומד על")} ${st.trust}.`, st.trust >= 60 ? _t("צריך להודות: ההחלטות השנה היו חכמות.") : _t("המדינות מתלוננות, השדרנים כועסים, והאוהדים מבולבלים.")]]);
  if (E.hostCity) t.push(['host', `${_t("על")} ${E.hostCity} ${_t("כמארחת")}`, [`${hostPlace()} ${_t("מתכוננת לאירוע הגדול של חייה.")}`, pick([_t("האולם נראה מרשים בתמונות."), _t("יש עדיין שאלות על המלונות והתחבורה."), _t("הסלוגן? נגיד שראיתי טובים יותר.")])]]);
  t.push(['trend', _t("על הטרנד של השנה"), [`${_t("כולם מדברים על")} ${GMAP[E.trend] ? GMAP[E.trend].n : _t("הסגנון החדש")}.`, pick([_t("זה יעבוד על הקהל, אבל השופטים?"), _t("בעוד שנתיים כולם ישכחו מזה."), _t("סוף סוף משהו חדש!")])]]);
  const me = S.player, e = E.entries[me];
  if (!isEbu() && e && e.song) t.push(['mine', `${_t("על")} ${cname(me)} ${_t("ו\"")}${e.song}"`, [`${e.artist} ${_t("מייצג/ת את")} ${cname(me)} ${_t("עם \"")}${e.song}".`, pick([_t("יש פה פוטנציאל לטופ 10."), _t("אני לא בטוח שזה מספיק."), _t("הבמה תחליט.")])]]);
  if (odds) t.push(['fav', `${_t("על")} ${cname(odds.c || odds)} ${_t("– הפייבוריטית")}`, [`${cname(odds.c || odds)} ${_t("בראש טבלת ההימורים.")}`, pick([_t("פייבוריטיות נוטות ליפול."), _t("קשה לראות מישהו עוצר אותה."), _t("עוד מוקדם להכתיר.")])]]);
  const used = E.colUsed = E.colUsed || [];
  const fresh = t.filter(x => !used.includes(x[0]));
  const ch = pick(fresh.length ? fresh : t); used.push(ch[0]);
  return ch;
}
function newsColumn(w) {
  const col = COLUMNISTS[(Math.abs(48 - w) / 6 | 0) % COLUMNISTS.length], [kind, title, para] = columnTopic();
  const mood = col.t === _t("הציניקן") ? 'neg' : col.t === _t("הסופר-פאנית") ? 'hype' : 'mix';
  addNews('opinion', null, `${col.ic} ${col.n} ${title}`, `${_t("טור דעה ·")} ${col.t}`,
    [pick(col.open), ...para, H(pick([_t("מה אני חושב/ת באמת"), _t("השורה התחתונה"), _t("ולסיום")])), pick(col.close), POLL(_t("מסכימים עם הטור?"), [[_t("מסכים/ה לגמרי"), ri(20, 50)], [_t("חלקית"), ri(15, 35)], [_t("ממש לא"), ri(10, 40)]], ri(800, 9000)), social(mood, 3)].filter(Boolean),
    { author: col.n, desk: _t("טורי דעה"), mine: kind === 'mine' || kind === 'ebu', tags: [_t("טור דעה"), col.t] });
}

// ---------- חדשות: טחנת השמועות ----------
function newsRumorMill(w) {
  const E = S.edition;
  const cands = Object.keys(E.plan).filter(c => { const p = E.plan[c]; return !p.isPlayer && !p.announced && p.announceWeek && p.announceWeek < w && p.announceWeek > w - 10; });
  if (!cands.length) return;
  const c = pick(cands), pl = E.plan[c], truth = chance(.7), says = truth ? pl.decision === 'yes' : pl.decision !== 'yes';
  const rel = truth ? ri(55, 90) : ri(25, 70);
  E.rumors = E.rumors || []; E.rumors.push({ c, says, w, truth });
  addNews('rumor', c, `${_t("🕵️ שמועה:")} ${cname(c)} ${says ? _t("תשתתף") : _t("לא תשתתף")} ${_t("השנה?")}`, `${_t("מקור \"קרוב לשדרן\" טוען – אבל כמה אפשר לסמוך עליו?")}`,
    [`${_t("לפי מקור אנונימי ב")}${broadcaster(c)}${_t(", ההחלטה כבר התקבלה:")} ${says ? _t("כן, משתתפים") : _t("לא, השנה מוותרים")}.`, FACTS(_t("מד האמינות"), [[_t("אמינות המקור"), `${rel}%`], [_t("מתי תהיה הודעה רשמית?"), `${_t("בעוד")} ${pl.announceWeek ? Math.max(1, w - pl.announceWeek) : '?'} ${_t("שבועות בערך")}`]]),
      _t("השדרן סירב להגיב."), social('mix', 3, { c })], { tags: [_t("שמועה")] });
}
function rumorCheck(c) {
  const E = S.edition, r = (E.rumors || []).find(x => x.c === c && x.w != null && !x.checked); if (!r) return;
  r.checked = true;
  addNews('rumor', c, `${r.truth ? _t("✅ השמועה התאמתה") : _t("❌ השמועה התבדתה")}: ${cname(c)} ${E.plan[c].decision === 'yes' ? _t("משתתפת") : _t("לא משתתפת")}`, `${_t("לפני")} ${r.w - E.week} ${_t("שבועות כתבנו שמועה. הנה האמת.")}`, [`${_t("בשבוע")} ${r.w} ${_t("דיווחנו ש")}${cname(c)} ${r.says ? _t("תשתתף") : _t("לא תשתתף")}.`, r.truth ? _t("המקור צדק.") : _t("המקור טעה – ואנחנו מתנצלים.")], { tags: [_t("שמועה")] });
}

// ---------- חדשות: רייטינג אחרי הגמר ----------
function newsRatings() {
  const h = S.history[S.history.length - 1]; if (!h || h.fake || h.ratingsDone) return;
  h.ratingsDone = true;
  const base = isEbu() ? 120 + ebuState().view * .8 : rnd(140, 190);
  const tot = Math.round(base + rnd(-8, 8));
  const tops = shuffle(h.participants || []).slice(0, 6).map(c => [cname(c), `${(rnd(25, 92)).toFixed(0)}${_t("% מהצופים")}`]);
  addNews('analysis', h.winner, `${_t("📺 הרייטינג:")} ${tot} ${_t("מיליון צפו בגמר של")} ${h.year}`, tot >= 180 ? _t("שיא כל הזמנים!") : tot >= 160 ? _t("שנה חזקה מאוד.") : _t("ירידה קטנה לעומת שנה שעברה."),
    [`${_t("לפי נתוני ה-EBU,")} ${tot} ${_t("מיליון איש צפו בגמר ב")}${h.hostCity}.`, FACTS(_t("אחוזי צפייה לפי מדינה"), tops), H(_t("הרגע הכי נצפה")), `${_t("הרגע שבו")} ${cname(h.winner)} ${_t("הוכרזה כזוכה –")} ${(tot * rnd(.7, .9)).toFixed(0)} ${_t("מיליון צופים באותה שנייה.")}`, social('hype', 3)],
    { big: true, mine: isEbu(), tags: [_t("רייטינג")] });
}

// ---------- חדשות: "בשבוע הבא" בצד של עמוד החדשות ----------
function nextWeekHTML() {
  const E = S.edition; if (E.week <= 0) return '';
  const w = E.week - 1, items = [];
  const ann = Object.values(E.plan).filter(p => !p.isPlayer && !p.announced && p.announceWeek === w).length;
  if (ann) items.push(`🌍 ${ann} ${_t("מדינות צפויות להודיע אם הן משתתפות")}`);
  const songs = Object.entries(E.plan).filter(([, p]) => p.decision === 'yes' && (p.songWeek === w || p.nfWeek === w)).length;
  if (songs) items.push(`🎵 ${songs} ${_t("שירים או גמרים ארציים")}`);
  if (w === 22) items.push(_t("🎲 הגרלת חצאי הגמר"));
  if (w === 6) items.push(_t("⏰ מועד אחרון להגשת שירים"));
  if (w === 0) items.push(_t("✨ שבוע התחרות!"));
  if (E.war && E.war.status === 'war' && E.war.meet === w) items.push(_t("⚔️ פגישת החירום של ה-EBU"));
  getTasks().filter(t => t.deadline === w).forEach(t => items.push('📌 ' + t.title));
  return `<section class="card"><h3>${_t("📆 בשבוע הבא")}</h3>${items.length ? `<ul class="nextweek">${items.slice(0, 6).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p class="muted">${_t("שבוע שקט… בינתיים.")}</p>`}</section>`;
}
function columnsSideHTML() {
  const cols = S.news.filter(n => n.cat === 'opinion').slice(0, 3);
  if (!cols.length) return '';
  return `<section class="card"><h3>${_t("✍️ טורי דעה")}</h3><div class="col-list">${cols.map(n => `<a href="#news/${n.id}"><b>${esc(n.author)}</b><span>${esc(n.title.replace(/^\S+\s/, ''))}</span></a>`).join('')}</div></section>`;
}

// ---------- חיבורים ----------
function ebuPlusWeek(w) {
  if (!S.edition.cancelled) {
    if ([42, 36, 30, 24, 18, 12, 6].includes(w)) newsColumn(w);
    if (w > 24 && w % 5 === 3) newsRumorMill(w);
    if (w === 47) newsRatings();
  }
  if (!isEbu()) return;
  if (w === 46) assemblyStart();
  const B = ebuEd();
  if (B.asm && B.asm.status === 'choose' && w < B.asm.deadline) assemblyVote(pick(B.asm.opts));
  pressCheck(w);
  if (B.press && B.press.ans.length < B.press.qs.length && w < B.press.deadline) { while (B.press.ans.length < B.press.qs.length) ebuPressAnswer(2); ebuFx({ trust: -3 }); }
  if (w === 30 && ebuState().trust < 35) addNews('opinion', null, _t("🔥 ה-EBU תחת אש"), _t("המדינות מאיימות, השדרנים כועסים."), [_t("בפעם הראשונה מזה שנים, יותר מעשר מדינות חתמו על מכתב ביקורת נגד ה-EBU."), _t("השאלה הגדולה: האם ההנהלה תשרוד את השנה?"), social('neg', 4)], { mine: true, big: true, tags: ['EBU'] });
  if (w === 30 && ebuState().trust > 80) addNews('opinion', null, _t("👏 שנת הזהב של ה-EBU?"), _t("כמעט כולם מרוצים."), [_t("קשה למצוא השנה מדינה שמתלוננת על ה-EBU."), social('hype', 3)], { mine: true, tags: ['EBU'] });
}
function ebuPlusTasks(t) {
  if (!isEbu()) return;
  const B = ebuEd(), E = S.edition; if (E.week <= 0) return;
  if (B.asm && B.asm.status === 'choose') t.push({ id: 'asm', title: _t("🏛️ לבחור הצעה לעצרת חברי ה-EBU"), deadline: B.asm.deadline, page: 'ebu' });
  if (B.press && B.press.ans.length < B.press.qs.length) t.push({ id: 'ebuPress', title: _t("🎤 מסיבת עיתונאים של ה-EBU"), deadline: B.press.deadline, from: B.press.week, page: 'ebu' });
}
function onEbuPlusAction(a, b) {
  switch (a) {
    case 'staffHire': toast(staffHire(b.dataset.v, +b.dataset.i)); rerender(); return true;
    case 'staffFire': staffFire(b.dataset.v); toast(_t("🚪 פוטר/ה")); rerender(); return true;
    case 'asmVote': assemblyVote(b.dataset.v); { const A = ebuEd().asm; sfx.play(A.status === 'pass' ? 'fanfare' : 'bad'); toast(A.status === 'pass' ? `${_t("✅ ההצעה עברה")} ${A.yes}–${A.no}` : `${_t("❌ ההצעה נפלה")} ${A.yes}–${A.no}`, A.status === 'pass' ? 'big' : 'err'); } rerender(); return true;
    case 'ebuPress': ebuPressAnswer(+b.dataset.v); rerender(); return true;
  }
  return false;
}
