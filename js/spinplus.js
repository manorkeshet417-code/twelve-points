// ===== שדרוג גדול לתחרויות הנוספות: פופולריות, מדינות חברות, הכנות לשידור, תקריות, שידור והיסטוריה =====

// ---------- המדינה הקבועה (ברירת מחדל ישראל): תמיד בדיוק ב-4 תחרויות נוספות (לא כולל האירוויזיון הגדול) ----------
const IL_N = 4;
const IL_PREF = ['med', 'kids', 'school', 'asia', 'africa', 'america', 'cold'];
const ilCan = k => spinIsOpen(k) && SPIN[k].pool().includes(ALWAYS_IN);
function ilSpinKeys() {
  const out = (S.ilSpin || []).filter(ilCan);
  for (const k of [...IL_PREF, ...SPIN_KEYS]) if (out.length < IL_N && ilCan(k) && !out.includes(k)) out.push(k);
  return out.slice(0, IL_N);
}
const ilIn = k => (isEbu() || S.player !== ALWAYS_IN) && ilSpinKeys().includes(k);
function ilSetSpin(i, k) {
  const cur = ilSpinKeys(); if (!ilCan(k) || cur[i] === k) return '';
  if (cur.includes(k)) return `${aiName()} ${_t("כבר משתתפת בתחרות הזו")}`;
  const next = cur.slice(); next[i] = k; S.ilSpin = next.filter(Boolean);
  SPIN_KEYS.forEach(x => spinMembers(x));
  addNews('spin', ALWAYS_IN, `${aiName()} ${_t("תשתתף")} ${heP(_t("ב"), SPIN[k].n)}`, `${aiName()} ${_t("תמיד משתתפת בארבע תחרויות נוספות – חוץ מהאירוויזיון הגדול.")}`, [`${broadcaster(ALWAYS_IN)} ${_t("הודיעה שהשנה")} ${aiName()} ${_t("תשתתף")} ${heP(_t("ב"), SPIN[k].n)}.`, H(`${_t("התחרויות של")} ${aiName()} ${_t("השנה")}`), LIST([_t("🏆 האירוויזיון הגדול"), ...S.ilSpin.map(x => `${SPIN[x].ic} ${SPIN[x].n}`)]), social('hype', 2, { c: ALWAYS_IN })], { mine: isEbu(), tags: [aiName(), SPIN[k].tag] });
  save(); return `${aiName()} ${_t("עכשיו משתתפת")} ${heP(_t("ב"), SPIN[k].n)}`;
}
function ilSpinHTML() {
  const cur = ilSpinKeys(), can = SPIN_KEYS.filter(ilCan);
  return `<div class="il-spin"><b>${flag(ALWAYS_IN)} ${esc(aiName())} ${_t("תמיד ב-4 תחרויות נוספות")}</b> <small class="muted">${_t("(ועוד האירוויזיון הגדול)")}</small> <span class="spin-week ai-pick">📌 ${_t("המדינה הקבועה:")} ${alwaysInPickHTML()}</span><br> <span class="cchip">${_t("🏆 האירוויזיון הגדול")}</span>${cur.map((k, i) => `<span class="spin-week">${can.length > IL_N ? `<select class="input sm" id="ilSpin_${i}">${can.map(x => `<option value="${x}" ${x === k ? 'selected' : ''} ${x !== k && cur.includes(x) ? 'disabled' : ''}>${SPIN[x].ic} ${SPIN[x].n}</option>`).join('')}</select><button class="btn sm" data-act="ilSpin" data-v="${i}">${_t("החלף")}</button>` : `<span class="cchip">${SPIN[k].ic} ${esc(SPIN[k].n)}</span>`}</span>`).join('')}
    ${cur.length < IL_N ? `<small class="muted">${_t("⚠️ צריך לפתוח עוד")} ${IL_N - cur.length === 1 ? _t("תחרות אחת") : `${IL_N - cur.length} ${_t("תחרויות")}`} ${_t("ש")}${esc(aiName())} ${_t("יכולה להשתתף בהן – היא תצטרף אוטומטית.")}</small>` : ''}</div>`;
}

// ---------- פופולריות ומדינות חברות ----------
// עד 2 תחרויות שהשחקן בחר – הפופולריות שלהן לא יורדת מתחת ל-85
const POP_STAR_MIN = 85, POP_STAR_MAX = 2;
const popStars = () => (S.popStar = (S.popStar || []).filter(k => SPIN[k]));
const isPopStar = k => popStars().includes(k);
function popStarToggle(k) {
  const L = popStars(), i = L.indexOf(k);
  if (i >= 0) { L.splice(i, 1); save(); return `${SPIN[k].ic} ${SPIN[k].n} ${_t("כבר לא תמיד פופולרית")}`; }
  if (L.length >= POP_STAR_MAX) return `${_t("אפשר לבחור רק")} ${POP_STAR_MAX} ${_t("תחרויות. קודם תוריד/י אחת.")}`;
  L.push(k); const a = spinAll()[k];
  if (a && spinPop(k) < POP_STAR_MIN) spinPopAdd(k, POP_STAR_MIN - spinPop(k), _t("⭐ נבחרה להיות תמיד פופולרית"));
  save(); return `⭐ ${SPIN[k].n} ${_t("תמיד תהיה מעל")} ${POP_STAR_MIN} ${_t("בפופולריות")}`;
}
function spinPop(k) { const a = spinAll()[k]; if (!a) return 50; if (a.pop == null) a.pop = 50; if (isPopStar(k) && a.pop < POP_STAR_MIN) a.pop = POP_STAR_MIN; return a.pop; }
function spinPopAdd(k, n, why) {
  const a = spinAll()[k]; if (!a) return; const before = spinPop(k);
  a.pop = clamp(before + Math.round(n), isPopStar(k) ? POP_STAR_MIN : 5, 100);
  const d = a.pop - before;
  if (d && why) a.popWhy = [{ y: S.edition.year, w: S.edition.week, d, why }, ...(a.popWhy || [])].slice(0, 12);
  if (d && typeof spinPopLevel === 'function') spinPopLevel(k, before, a.pop);
}
const popWord = p => p >= 80 ? _t("🔥 להיט ענק") : p >= 60 ? _t("😍 אהובה") : p >= 40 ? _t("🙂 יציבה") : p >= 25 ? _t("😐 נחלשת") : _t("🥶 בסכנה");
function spinMembers(k) {
  const a = spinAll()[k], D = SPIN[k], pool = D.pool(); if (!a) return [];
  if (!a.members) a.members = shuffle(pool).slice(0, D.size);
  if (!a.big) { a.big = 1; const want = Math.min(D.size, pool.length); shuffle(pool.filter(c => !a.members.includes(c))).slice(0, Math.max(0, want - a.members.length)).forEach(c => a.members.push(c)); }
  a.members = a.members.filter(c => pool.includes(c) && c !== ALWAYS_IN);
  (D.autoQ || []).forEach(c => { if (pool.includes(c) && c !== ALWAYS_IN && !a.members.includes(c)) a.members.push(c); });
  if (ilIn(k)) a.members.push(ALWAYS_IN);
  return a.members;
}
const CHURN_LEAVE = [_t("בעיות תקציב אצל השדרן"), _t("הצופים בבית לא התעניינו"), _t("מחלוקת עם ה-EBU"), _t("השדרן מעדיף להשקיע באירוויזיון הגדול"), _t("תוצאות גרועות בשנים האחרונות")];
const CHURN_JOIN = [_t("השדרן ראה את ההצלחה של השכנים"), _t("ממשלה חדשה החליטה להשקיע בתרבות"), _t("האוהדים לחצו ברשתות"), _t("כוכבת מקומית ביקשה להשתתף"), _t("ה-EBU שכנע את השדרן")];
// בתחילת כל עונה (כשנפתחות המועמדויות) – יש מדינות שמצטרפות ויש שפורשות
// כתבה נפרדת על מדינה שפורשת מתחרות נוספת
function spinLeaveNews(k, c, reason, mine) {
  const D = SPIN[k], a = spinAll()[k], eds = a ? a.eds : [];
  const was = eds.filter(x => x.podium && x.podium.includes(c)).length, won = eds.filter(x => x.winner === c).length;
  addNews('spin', c, pick([`🚪 ${cname(c)} ${_t("פורשת")} ${heP(_t("מ"), D.n)}`, `${cname(c)} ${_t("לא תשתתף השנה")} ${heP(_t("ב"), D.n)}`, `${_t("מכה")} ${heP(_t("ל"), D.n)}: ${cname(c)} ${_t("פורשת")}`]), `${_t("הסיבה:")} ${reason}.`,
    [`${broadcaster(c)} ${_t("הודיעה ש")}${cname(c)} ${_t("לא תשתתף")} ${heP(_t("ב"), D.n)} ${S.edition.year}${_t(". הסיבה הרשמית:")} ${reason}.`,
      Q(director(c), pick([_t("זו לא הייתה החלטה קלה. אנחנו מקווים לחזור בקרוב."), _t("אנחנו צריכים לבחור איפה להשקיע, והשנה זה לא כאן."), _t("הדלת לא נסגרה. נבחן את זה שוב בשנה הבאה.")])),
      won ? `${cname(c)} ${_t("כבר ניצחה")} ${won === 1 ? _t("פעם אחת") : `${won} ${_t("פעמים")}`} ${_t("– והאוהדים שלה מאוכזבים.")}` : was ? `${cname(c)} ${_t("עלתה בעבר לפודיום, ועכשיו היא בחוץ.")}` : `${cname(c)} ${_t("עדיין לא הגיעה לפודיום בתחרות הזו.")}`,
      `${_t("בלי")} ${cname(c)}, ${heP(_t("ב"), D.n)} ${_t("ישתתפו השנה")} ${spinMembers(k).length} ${_t("מדינות.")}`, social('neg', 3, { c })],
    { mine: mine != null ? mine : isEbu(), tags: [D.tag, _t("משתתפות"), _t("פרישה")] });
}
function spinChurn(k) {
  const a = spinAll()[k], D = SPIN[k]; if (!a || !a.eds.length) { spinMembers(k); return; }
  const m = spinMembers(k), p = spinPop(k), out = D.pool().filter(c => !m.includes(c) && c !== ALWAYS_IN);
  const nl = p < 30 ? ri(2, 4) : p < 50 ? ri(1, 2) : p < 75 ? ri(0, 1) : (chance(.3) ? 1 : 0);
  const nj = p >= 80 ? ri(2, 4) : p >= 60 ? ri(1, 3) : p >= 40 ? ri(0, 2) : (chance(.3) ? 1 : 0);
  const leave = m.length - nl >= 6 ? shuffle(m.filter(c => c !== ALWAYS_IN && !(D.autoQ || []).includes(c))).slice(0, nl) : [];
  const join = shuffle(out).slice(0, nj);
  a.members = [...m.filter(c => !leave.includes(c)), ...join];
  if (!leave.length && !join.length) return;
  const why = {}; leave.forEach(c => { why[c] = pick(CHURN_LEAVE); spinLeaveNews(k, c, why[c]); });
  addNews('spin', null, `🔁 ${D.n}: ${join.length ? `${join.length} ${_t("מצטרפות")}` : ''}${join.length && leave.length ? ', ' : ''}${leave.length ? `${leave.length} ${_t("פורשות")}` : ''}`, `${a.members.length} ${_t("מדינות ישתתפו השנה.")}`,
    [`${_t("רשימת המשתתפות של")} ${D.n} ${_t("השתנתה לקראת העונה החדשה.")}`, `${_t("הפופולריות של התחרות:")} ${p}/100 (${popWord(p)}).`,
      ...(join.length ? [H(_t("🆕 מצטרפות")), LIST(join.map(c => `${cname(c)} – ${pick(CHURN_JOIN)}`))] : []),
      ...(leave.length ? [H(_t("👋 פורשות")), LIST(leave.map(c => `${cname(c)} – ${why[c]}`))] : []), social(join.length >= leave.length ? 'hype' : 'neg', 2)],
    { mine: isEbu(), tags: [SPIN[k].tag, _t("משתתפות")] });
}
function spinInvite(k, c) {
  const a = spinAll()[k], D = SPIN[k], E = S.edition; if (!a || !c) return '';
  if (a.invY === E.year) return _t("✉️ כבר שלחת הזמנה השנה לתחרות הזו");
  if (c === ALWAYS_IN) return `${aiName()} ${_t("כבר ב-4 תחרויות – משנים את זה בשורה של המדינה הקבועה")}`;
  if (spinMembers(k).includes(c) || !SPIN[k].pool().includes(c)) return '';
  a.invY = E.year;
  const ok = chance(.3 + spinPop(k) / 200);
  if (ok) {
    a.members.push(c); spinPopAdd(k, 2, `${cname(c)} ${_t("הצטרפה")}`); ebuFx({ trust: 1 });
    addNews('spin', c, `🆕 ${cname(c)} ${_t("מצטרפת")} ${heP(_t("ל"), D.n)}!`, _t("ההזמנה של ה-EBU התקבלה."), [`${_t("ה-EBU הזמין את")} ${cname(c)} ${_t("– והשדרן אמר כן.")}`, Q(`${_t("השדרן של")} ${cname(c)}`, pick([_t("אנחנו נרגשים להצטרף."), _t("הצופים שלנו חיכו לזה."), _t("באנו לנצח!")])), social('hype', 2, { c })], { mine: isEbu(), tags: [D.tag, _t("משתתפות")] });
  } else addNews('spin', c, `🙅 ${cname(c)} ${_t("דוחה את ההזמנה")} ${heP(_t("ל"), D.n)}`, _t("לפחות השנה – לא."), [`${_t("ה-EBU הזמין את")} ${cname(c)}${_t(", אבל השדרן סירב.")}`, Q(`${_t("השדרן של")} ${cname(c)}`, pick([_t("אין לנו תקציב השנה."), _t("אולי בשנה הבאה."), _t("אנחנו מתמקדים באירוויזיון הגדול.")])), social('mix', 2, { c })], { mine: isEbu(), tags: [D.tag, _t("משתתפות")] });
  save(); return ok ? `🆕 ${cname(c)} ${_t("הצטרפה!")}` : `🙅 ${cname(c)} ${_t("סירבה")}`;
}

// ---------- הכנות לשידור: מנחים, שיטת הצבעה, סלוגן ----------
const SPIN_VOTE = {
  mix: [_t("🤝 חצי שופטים, חצי קהל"), {}, 12],
  jury: [_t("⚖️ רק שופטים מקצועיים"), { trust: 1 }, 8],
  tele: [_t("📱 רק הצבעת קהל"), { view: 2 }, 16],
  kidsjury: [_t("🧒 חבר שופטים של ילדים"), { trust: 1, view: 1 }, 10],
};
const spinVotes = k => Object.keys(SPIN_VOTE).filter(v => v !== 'kidsjury' || k === 'kids');
const SPIN_SLOGANS = [_t("יחד על במה אחת"), _t("תרימו את הקול"), _t("מוזיקה בלי גבולות"), _t("הלב שלנו שר"), _t("האור שבתוכנו"), _t("צבעים של עולם"), _t("קצב אחד"), _t("חלומות גדולים"), _t("שומעים אותנו?"), _t("הבית של כולנו")];
const PRES_KIND = [[_t("📺 מגישי טלוויזיה ותיקים"), .03, { trust: 1 }], [_t("🎤 זוכים לשעבר"), .06, { view: 2 }], [_t("😂 זוג קומיקאים"), .04, { view: 3, trust: -1 }], [_t("🎭 שחקנים מפורסמים"), .05, { view: 1 }], [_t("🌟 כוכבי רשת צעירים"), .02, { view: 4, trust: -2 }]];
function spinPrepStart(k) {
  const X = spinEd()[k], E = S.edition; if (!X || X.prep) return;
  const sw = X.show || spinShowW(k);
  X.prep = { pres: null, vote: null, slogan: null, city: null, venue: null, cityOpts: spinCityOpts(X.host), deadline: Math.max(sw + 1, Math.min(E.week - 1, sw + 4)),
    presOpts: shuffle(PRES_KIND).slice(0, 3).map(p => ({ names: `${personName(X.host)} & ${personName(X.host)}`, kind: p[0], q: p[1], fx: p[2] })),
    slogans: shuffle(SPIN_SLOGANS).slice(0, 3) };
}
const prepDone = X => X && X.prep && X.prep.pres != null && X.prep.vote && X.prep.slogan && (!X.prep.cityOpts || (X.prep.city && X.prep.venue != null));
function spinPrep(k, kind, v, auto) {
  const X = spinEd()[k], D = SPIN[k]; if (!X || !X.prep || prepDone(X)) return '';
  const P = X.prep;
  if (kind === 'pres' && P.pres == null) { P.pres = +v; ebuFx(P.presOpts[+v].fx); }
  if (kind === 'vote' && !P.vote) { P.vote = v; ebuFx(SPIN_VOTE[v][1]); }
  if (kind === 'slogan' && !P.slogan) P.slogan = v;
  if (kind === 'city' && !P.city) P.city = v;
  if (kind === 'venue' && P.venue == null) { P.venue = +v; ebuFx(SPIN_VENUES[+v][2]); }
  if (auto) ebuFx({ trust: -1 });
  if (prepDone(X)) {
    const pr = P.presOpts[P.pres];
    addNews('spin', X.host, `📺 ${D.n}${_t(": הכירו את המנחים –")} ${pr.names}`, `${_t("הסלוגן: \"")}${P.slogan}" · ${SPIN_VOTE[P.vote][0]}.`,
      [`${_t("ההכנות")} ${heP(_t("ל"), D.n)} ${_t("ב")}${cname(X.host)} ${_t("נכנסות לישורת האחרונה.")}`, FACTS(_t("מה כבר ידוע"), [[_t("מנחים"), `${pr.names} (${pr.kind})`], [_t("סלוגן"), `"${P.slogan}"`], [_t("שיטת הצבעה"), SPIN_VOTE[P.vote][0]], ...(P.city ? [[_t("עיר"), P.city], [_t("אולם"), SPIN_VENUES[P.venue][0]]] : []), [_t("תאריך"), wkDate(X.show || spinShowW(k))]]),
        Q(pr.names.split(' & ')[0], pick([_t("אנחנו כבר מתאמנים על הבדיחות."), _t("זה כבוד ענק להנחות את הערב הזה."), _t("מבטיחים ערב שלא תשכחו.")])), social('hype', 2, { c: X.host })],
      { mine: isEbu(), tags: [D.tag, _t("הכנות")] });
  }
  save(); return kind === 'pres' ? _t("🎙️ המנחים נבחרו") : kind === 'vote' ? _t("🗳️ שיטת ההצבעה נקבעה") : _t("💬 הסלוגן נבחר");
}

// ---------- תקריות בשבוע התחרות ----------
const SPIN_INC = {
  all: [
    [_t("⛈️ סערה ליד האולם – החזרה הגנרלית בסכנה"), [[_t("לבטל את החזרה ולקוות לטוב"), { view: -1 }, -2], [_t("לעבור לאולם גיבוי"), { trust: 1 }, 1], [_t("לעשות חזרה בגשם – זה יהיה ויראלי"), { view: 2, trust: -1 }, 2]]],
    [_t("💻 ניסיון פריצה למערכת ההצבעה"), [[_t("לעבור לשופטים בלבד השנה"), { trust: 2, view: -1 }, 0], [_t("להביא מומחי סייבר"), { trust: 1 }, 1], [_t("להתעלם"), { trust: -3 }, -3]]],
    [_t("🎫 הכרטיסים אזלו בדקה – אוהדים זועמים"), [[_t("להוסיף מופע נוסף"), { view: 2 }, 2], [_t("מסך ענק בכיכר העיר"), { view: 1, trust: 1 }, 2], [_t("לא לעשות כלום"), { trust: -1 }, -1]]],
  ],
  kids: [[_t("😢 זמרת צעירה בוכה מלחץ לפני ההופעה"), [[_t("להביא את ההורים מאחורי הקלעים"), { trust: 2 }, 2], [_t("להעביר אותה להופעה האחרונה"), {}, 0], [_t("להמשיך כרגיל"), { trust: -2 }, -2]]]],
  cold: [[_t("🥶 מינוס 30 מעלות – האוהדים קופאים בתור"), [[_t("לחלק שמיכות ושוקו חם"), { trust: 2 }, 2], [_t("לפתוח את הדלתות מוקדם"), { view: 1 }, 1], [_t("שיתמודדו – זו תחרות המדינות הקרות!"), { view: 1, trust: -2 }, 0]]]],
  school: [[_t("📚 בחינות בגרות באותו שבוע!"), [[_t("להזיז את החזרות לערב"), { trust: 2 }, 1], [_t("לבקש ממשרדי החינוך דחייה"), { trust: -1, view: 1 }, 0], [_t("להביא מורים פרטיים לאולם"), { view: 2 }, 2]]]],
  america: [[_t("✈️ טיסות בוטלו – שלוש משלחות תקועות"), [[_t("לשכור מטוס מיוחד"), { trust: 2 }, 1], [_t("שיופיעו בשידור מרחוק"), { view: -1 }, -1], [_t("להזיז אותן לסוף הסדר"), {}, 0]]]],
  med: [[_t("🌊 גלים ענקיים – הבמה על החוף בסכנה"), [[_t("להעביר את הבמה פנימה"), { trust: 1, view: -1 }, 0], [_t("לבנות מחסומי ים"), { view: 2 }, 2], [_t("להמשיך ולקוות"), { trust: -2, view: 1 }, -1]]]],
  africa: [[_t("🔌 הפסקת חשמל בעיר המארחת"), [[_t("להביא גנרטורים ענקיים"), { trust: 2 }, 2], [_t("לעבור למופע אקוסטי"), { view: 2 }, 1], [_t("לדחות ביום"), { trust: -2 }, -2]]]],
  asia: [[_t("🕐 הבדלי שעות – באירופה זה 4 בלילה"), [[_t("להזיז את השידור לצהריים"), { view: 2, trust: -1 }, 1], [_t("שידור חוזר באירופה בערב"), { view: 1 }, 1], [_t("להשאיר כמו שזה"), { trust: 1, view: -2 }, -1]]]],
};
function spinIncStart(k, sw) {
  const X = spinEd()[k]; if (!X || X.inc || !chance(.55)) return;
  const list = [...SPIN_INC.all, ...(SPIN_INC[k] || []), ...(SPIN_INC[k] || [])];
  const inc = pick(list);
  X.inc = { t: inc[0], opts: inc[1], ans: null, deadline: sw + 1 };
}
function spinIncAnswer(k, i, auto) {
  const X = spinEd()[k], D = SPIN[k]; if (!X || !X.inc || X.inc.ans != null) return '';
  const o = X.inc.opts[+i]; X.inc.ans = +i;
  ebuFx(o[1]); spinPopAdd(k, o[2], `${X.inc.t}: ${o[0]}`); X.incQ = o[2] * .02; if (auto) ebuFx({ trust: -1 });
  addNews('spin', X.host, `${X.inc.t.split(' ')[0]} ${D.n}: ${X.inc.t.slice(X.inc.t.indexOf(' ') + 1)}`, `${_t("ההחלטה של ה-EBU:")} ${o[0]}.`,
    [`${_t("כמה ימים לפני")} ${D.n} ${_t("ב")}${cname(X.host)} ${_t("– בעיה.")}`, `${_t("ה-EBU החליט:")} ${o[0]}.`, o[2] > 0 ? _t("האוהדים מחאו כפיים להחלטה.") : o[2] < 0 ? _t("לא כולם מרוצים מההחלטה.") : _t("התגובות מעורבות."), social(o[2] > 0 ? 'hype' : o[2] < 0 ? 'neg' : 'mix', 2, { c: X.host })],
    { mine: isEbu(), tags: [D.tag, _t("תקרית")] });
  save(); return `✔ ${o[0]}`;
}

// ---------- הזוכה מופיע בגמר הגדול ----------
function spinCross(k) {
  const X = spinEd()[k], D = SPIN[k], E = S.edition; if (!X || X.status !== 'done' || X.cross || !X.top[0] || E.week <= 1) return '';
  X.cross = true; ebuFx({ view: 2, trust: 1 }); spinPopAdd(k, 4, _t("הופעה משותפת בגמר הגדול"));
  const w = X.top[0];
  addNews('spin', w.c, `🎤 ${w.artist} ${_t("מ")}${D.n} ${_t("יופיע/תופיע בגמר הגדול!")}`, `${_t("הזוכה מ")}${cname(w.c)} ${_t("יקבל/תקבל הופעת אורח בהפסקה של")} ${edName()}.`,
    [`${_t("ה-EBU הזמין את")} ${w.artist}${_t(", הזוכה של")} ${D.n}${_t(", להופיע בגמר הגדול עם \"")}${w.song}".`, Q(w.artist, pick([_t("זה חלום שמתגשם!"), _t("להופיע מול 160 מיליון צופים? אני רועד/ת."), `${_t("תודה ל")}${cname(w.c)} ${_t("ולכל מי שהצביע!")}`])), social('hype', 3, { c: w.c })],
    { mine: isEbu(), big: true, tags: [D.tag, _t("הגמר הגדול")] });
  save(); return `🎤 ${w.artist} ${_t("יופיע/תופיע בגמר הגדול")}`;
}
function spinCrossFinal() {
  const P = spinEd(), acts = SPIN_KEYS.filter(k => P[k] && P[k].cross && !P[k].crossDone);
  if (!acts.length) return;
  acts.forEach(k => P[k].crossDone = true);
  addNews('spin', null, `${_t("🌟 בהפסקה של הגמר:")} ${acts.length === 1 ? _t("אורח/ת מיוחד/ת") : `${acts.length} ${_t("אורחים מיוחדים")}`}`, _t("הזוכים מהתחרויות האחרות על הבמה הגדולה."),
    [`${_t("בגמר הגדול של")} ${edName()} ${_t("יופיעו בהפסקה:")}`, LIST(acts.map(k => { const w = P[k].top[0]; return `${SPIN[k].ic} ${w.artist} (${cname(w.c)}) – "${w.song}${_t("\", הזוכה של")} ${SPIN[k].n}`; })), social('hype', 3)],
    { mine: isEbu(), tags: ['EBU', _t("הגמר הגדול")] });
  ebuFx({ view: acts.length });
}

// ---------- חיבור לשבוע ולמשימות ----------
function spinPlusWeek(k, w, X, sw) {
  if (!X) return;
  if (X.status === 'set' && !X.prep) spinPrepStart(k);
  if (X.prep && !prepDone(X) && w < X.prep.deadline) {
    if (X.prep.pres == null) spinPrep(k, 'pres', 0, true);
    if (!X.prep.vote) spinPrep(k, 'vote', 'mix', true);
    if (!X.prep.slogan) spinPrep(k, 'slogan', X.prep.slogans[0], true);
    if (X.prep.cityOpts && !X.prep.city) spinPrep(k, 'city', X.prep.cityOpts[0], true);
    if (X.prep.cityOpts && X.prep.venue == null) spinPrep(k, 'venue', 1, true);
  }
  if (X.status === 'set' && w === sw + 2) spinIncStart(k, sw);
  if (X.inc && X.inc.ans == null && w < X.inc.deadline) spinIncAnswer(k, 1, true);
}
function spinPlusTasks(t) {
  const P = spinEd();
  SPIN_KEYS.forEach(k => { const X = P[k], D = SPIN[k]; if (!X) return;
    if (X.prep && !prepDone(X)) t.push({ id: 'spinPrep_' + k, title: `📺 ${D.n}${_t(": עיר, אולם, מנחים, הצבעה וסלוגן")}`, deadline: X.prep.deadline, page: 'spin' });
    if (X.inc && X.inc.ans == null) t.push({ id: 'spinInc_' + k, title: `🚨 ${D.n}: ${X.inc.t}`, deadline: X.inc.deadline, page: 'spin' }); });
}

// ---------- מסכים ----------
function spinPlusCards() {
  const P = spinEd();
  return SPIN_KEYS.map(k => {
    const X = P[k], D = SPIN[k]; if (!X) return '';
    let h = '';
    if (X.prep && !prepDone(X)) {
      const R = X.prep;
      h += `<section class="card crisis now spin-prep"><div class="crisis-h"><span class="ci">📺</span><div><div class="eyebrow">${D.ic} ${esc(D.n)} ${_t("· עד שבוע")} ${R.deadline}</div><h3>${_t("ההכנות לשידור ב")}${esc(cname(X.host))}</h3><p>${_t("בחר עיר, אולם, מנחים, שיטת הצבעה וסלוגן. שופטים = תוצאות צפויות יותר, קהל = יותר הפתעות.")}</p></div></div>
        ${R.cityOpts ? `<h4>${_t("🏙️ עיר מארחת")} ${R.city ? '<span class="pos">✔</span>' : ''}</h4><div class="opt-grid">${R.cityOpts.map(c => `<button class="opt ${R.city === c ? 'on' : ''}" data-act="spinPrep" data-k="${k}" data-t="city" data-v="${esc(c)}" ${R.city ? 'disabled' : ''}><b>${esc(c)}</b></button>`).join('')}</div>
        <h4>${_t("🏟️ אולם")} ${R.venue != null ? '<span class="pos">✔</span>' : ''}</h4><div class="opt-grid">${SPIN_VENUES.map((v, i) => `<button class="opt ${R.venue === i ? 'on' : ''}" data-act="spinPrep" data-k="${k}" data-t="venue" data-v="${i}" ${R.venue != null ? 'disabled' : ''}><b>${v[0]}</b><small>${v[1]}</small><small>${ebuFxText(v[2])}</small></button>`).join('')}</div>` : ''}
        <h4>${_t("🎙️ מנחים")} ${R.pres != null ? '<span class="pos">✔</span>' : ''}</h4><div class="opt-grid">${R.presOpts.map((p, i) => `<button class="opt ${R.pres === i ? 'on' : ''}" data-act="spinPrep" data-k="${k}" data-t="pres" data-v="${i}" ${R.pres != null ? 'disabled' : ''}><b>${esc(p.names)}</b><small>${esc(p.kind)}</small><small>${ebuFxText(p.fx)}</small></button>`).join('')}</div>
        <h4>${_t("🗳️ שיטת הצבעה")} ${R.vote ? '<span class="pos">✔</span>' : ''}</h4><div class="opt-grid">${spinVotes(k).map(v => `<button class="opt ${R.vote === v ? 'on' : ''}" data-act="spinPrep" data-k="${k}" data-t="vote" data-v="${v}" ${R.vote ? 'disabled' : ''}><b>${esc(SPIN_VOTE[v][0])}</b><small>${ebuFxText(SPIN_VOTE[v][1]) || _t("בלי השפעה מיוחדת")}</small></button>`).join('')}</div>
        <h4>${_t("💬 סלוגן")} ${R.slogan ? '<span class="pos">✔</span>' : ''}</h4><div class="opt-grid">${R.slogans.map(s => `<button class="opt ${R.slogan === s ? 'on' : ''}" data-act="spinPrep" data-k="${k}" data-t="slogan" data-v="${esc(s)}" ${R.slogan ? 'disabled' : ''}><b>"${esc(s)}"</b></button>`).join('')}</div></section>`;
    }
    if (X.inc && X.inc.ans == null) {
      h += `<section class="card crisis now spin-inc"><div class="crisis-h"><span class="ci">🚨</span><div><div class="eyebrow">${D.ic} ${esc(D.n)} ${_t("· עד שבוע")} ${X.inc.deadline}</div><h3>${esc(X.inc.t)}</h3><p>${_t("מה ה-EBU עושה? ההחלטה משפיעה גם על הפופולריות של התחרות.")}</p></div></div>
        <div class="opt-grid">${X.inc.opts.map((o, i) => `<button class="opt" data-act="spinInc" data-k="${k}" data-v="${i}"><b>${esc(o[0])}</b><small>${ebuFxText(o[1]) || '–'} ${_t("· פופולריות")} ${o[2] > 0 ? '+' : ''}${o[2]}</small></button>`).join('')}</div></section>`;
    }
    return h;
  }).join('');
}
function spinCardExtra(k) {
  const a = spinAll()[k]; if (!a || !a.open) return '';
  const p = spinPop(k), m = spinMembers(k), E = S.edition, open = spinIsOpen(k);
  const out = SPIN[k].pool().filter(c => !m.includes(c) && c !== ALWAYS_IN);
  return `<div class="spin-pop"><span>${_t("📈 פופולריות:")} <b>${p}</b> ${trendHTML(popTrend(k))} · ${popWord(p)} ${popSpark(k)}</span><div class="bar"><i style="width:${p}%"></i></div><small class="muted">🌍 ${m.length} ${_t("מדינות חברות")}</small></div>
    ${open && out.length && a.invY !== E.year ? `<div class="spin-week"><label>${_t("✉️ להזמין:")}</label><select class="input sm" id="spinInv_${k}">${out.map(c => `<option value="${c}">${esc(cname(c))}</option>`).join('')}</select><button class="btn sm" data-act="spinInvite" data-v="${k}">${_t("שלח הזמנה")}</button></div>` : ''}
    ${a.eds.length ? spinHistoryHTML(k) : ''}`;
}
function spinHistoryHTML(k) {
  const a = spinAll()[k], wins = {};
  a.eds.forEach(x => wins[x.winner] = (wins[x.winner] || 0) + 1);
  const best = Object.entries(wins).sort((x, y) => y[1] - x[1])[0];
  const rp = a.eds.reduce((m, x) => x.pts > m.pts ? x : m, a.eds[0]), rv = a.eds.reduce((m, x) => x.viewers > m.viewers ? x : m, a.eds[0]);
  return `<details class="spin-hist"><summary>${_t("📜 ההיסטוריה (")}${a.eds.length} ${_t("מהדורות)")}</summary>
    <div class="hist-recs"><span class="cchip">${_t("👑 הכי הרבה ניצחונות:")} ${flag(best[0])} ${esc(cname(best[0]))} (${best[1]})</span><span class="cchip">${_t("💯 שיא נקודות:")} ${rp.pts} – ${esc(cname(rp.winner))} ${rp.year}</span><span class="cchip">${_t("📺 שיא צופים:")} ${rv.viewers}M – ${rv.year}</span></div>
    <table class="hist-tbl"><tr><th>${_t("שנה")}</th><th>${_t("מארחת")}</th><th>${_t("זוכה")}</th><th>${_t("שיר")}</th><th>${_t("נק'")}</th><th>${_t("צופים")}</th></tr>${a.eds.map(x => `<tr><td>${x.year}</td><td>${flag(x.host)} ${esc(cname(x.host))}</td><td>${flag(x.winner)} <b>${esc(cname(x.winner))}</b></td><td>${esc(x.artist)} – "${esc(x.song)}"</td><td>${x.pts}</td><td>${x.viewers}M</td></tr>`).join('')}</table></details>`;
}
function spinResultExtra(k, X) {
  return `<div class="row-btns"><button class="btn sm primary" data-act="spinWatch" data-v="${k}">${_t("📺 לצפות בשידור")}</button>${!X.cross && S.edition.week > 1 && X.top[0] ? `<button class="btn sm" data-act="spinCross" data-v="${k}">${_t("🎤 להזמין את הזוכה לגמר הגדול")}</button>` : X.cross ? `<span class="tag">${_t("🎤 הזוכה יופיע בגמר הגדול")}</span>` : ''}</div>`;
}
function spinWatch(k) {
  const X = spinEd()[k], D = SPIN[k]; if (!X || !X.top || !X.top.length) return;
  const R = X.prep, pr = R && R.pres != null ? R.presOpts[R.pres] : null, max = X.top[0].pts || 1;
  const tw = {}; Object.values(X.twelve || {}).forEach(c => tw[c] = (tw[c] || 0) + 1);
  const order = (X.order || X.top.map(t => t.c)).map(c => X.top.find(t => t.c === c)).filter(Boolean);
  modal(`<div class="spin-watch"><div class="eyebrow">${D.ic} ${esc(D.n)} ${S.edition.year} · ${esc(cname(X.host))}</div><h2>${_t("📺 השידור המלא")}</h2>
    <div class="hist-recs">${pr ? `<span class="cchip">🎙️ ${esc(pr.names)}</span>` : ''}${R && R.slogan ? `<span class="cchip">💬 "${esc(R.slogan)}"</span>` : ''}${R && R.vote ? `<span class="cchip">${esc(SPIN_VOTE[R.vote][0])}</span>` : ''}<span class="cchip">👀 ${X.viewers}${_t("M צופים")}</span></div>
    <details><summary>${_t("🎤 סדר ההופעות (")}${order.length})</summary><ol class="pts-list">${order.map(t => `<li>${flag(t.c)} ${esc(cname(t.c))} – ${esc(t.artist)}, "${esc(t.song)}"</li>`).join('')}</ol></details>
    <h3>${_t("🏆 טבלת הניקוד")}</h3><div class="sw-board">${X.top.map((t, i) => `<div class="sw-row ${i === 0 ? 'win' : ''}"><span class="sw-pl">${i + 1}</span>${flag(t.c)}<span class="sw-n">${esc(cname(t.c))}${tw[t.c] ? ` <small>· ${tw[t.c]}× 12</small>` : ''}</span><div class="sw-bar"><i style="width:${Math.round(t.pts / max * 100)}%"></i></div><b>${t.pts}</b></div>`).join('')}</div>
    <button class="btn primary" data-act="closeSpinWatch">${_t("סגור")}</button></div>`);
}
function onSpinPlusAction(a, b) {
  switch (a) {
    case 'spinPrep': toast(spinPrep(b.dataset.k, b.dataset.t, b.dataset.v)); rerender(); return true;
    case 'spinInc': toast(spinIncAnswer(b.dataset.k, b.dataset.v)); rerender(); return true;
    case 'spinInvite': toast(spinInvite(b.dataset.v, $('#spinInv_' + b.dataset.v).value), 'big'); rerender(); return true;
    case 'spinCross': toast(spinCross(b.dataset.v), 'big'); rerender(); return true;
    case 'spinWatch': spinWatch(b.dataset.v); return true;
    case 'closeSpinWatch': closeModal(); return true;
    case 'alwaysIn': toast(setAlwaysIn($('#alwaysInSel').value) || _t("לא השתנה"), 'big'); rerender(); return true;
    case 'ilSpin': toast(ilSetSpin(+b.dataset.v, $('#ilSpin_' + b.dataset.v).value) || _t("לא השתנה")); rerender(); return true;
  }
  return onSpinMoreAction(a, b);
}
