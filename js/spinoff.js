// ===== תחרויות נוספות שה-EBU יכול לפתוח: אירוויזיון הילדים, המדינות הקרות, התיכון =====
const COLD_EXTRA = ['ru', 'by', 'ca', 'kz', 'mn'];
const coldPool = () => COUNTRIES.filter(x => x.r === 'N' || x.r === 'B' || COLD_EXTRA.includes(x.c)).map(x => x.c);
const regionPool = (regs, extra = []) => [...new Set([...COUNTRIES.filter(x => regs.includes(x.r)).map(x => x.c), ...extra.filter(c => CMAP[c])])];
const MED_EXTRA = ['fr', 'mc', 'hr', 'si', 'al', 'me', 'ba', 'tr', 'il', 'lb', 'sy', 'eg', 'ly', 'tn', 'dz', 'ma', 'ps'];
const regEntry = c => ({ artist: genArtist(c), song: genSongTitle(c, chance(.5) ? 'en' : 'native') });
const SCHOOL_WORDS = [_t("הכוכבים"), _t("הגפן"), _t("הים"), _t("האלונים"), _t("הרוח"), _t("האור"), _t("הנחל"), _t("הדקלים"), _t("ההר"), _t("השקמה")];
const SPIN = {
  kids: {
    ic: '🧒', n: _t("אירוויזיון הילדים"), d: _t("זמרים וזמרות בני 9 עד 14 מכל אירופה."), bidAt: 36, pickBy: 31, show: 18, size: 30,
    pool: () => participants(true).filter(c => CMAP[c]),
    entry: c => ({ artist: `${personName(c).split(' ')[0]} (${ri(9, 14)})`, song: genSongTitle(c, 'native') }),
    themes: [['eco', _t("💚 שירים על שמירה על כדור הארץ"), { trust: 2 }, .05], ['free', _t("🎈 נושא חופשי"), { view: 2 }, .1], ['lang', _t("📚 כל ילד שר בשפה שלו"), { trust: 3, view: -1 }, 0]],
    open: { view: 4, trust: 3 }, tag: _t("ילדים"),
  },
  cold: {
    ic: '❄️', n: _t("אירוויזיון המדינות הקרות"), d: _t("רק למדינות של שלג וקרח – מהנורדיות והבלטיות ועד קנדה ומונגוליה."), bidAt: 32, pickBy: 27, show: 14, size: 28,
    pool: () => coldPool(),
    entry: c => ({ artist: genArtist(c), song: genSongTitle(c, chance(.5) ? 'en' : 'native') }),
    themes: [['ice', _t("🧊 במה על קרח אמיתי"), { view: 4, trust: -1 }, .15], ['fire', _t("🔥 מדורות ענק באולם"), { view: 3 }, .1], ['aurora', _t("🌌 הופעה בחוץ תחת הזוהר הצפוני"), { view: 6, trust: -2 }, .2]],
    open: { view: 3, trust: 1 }, tag: _t("קרות"),
  },
  school: {
    ic: '🎒', n: _t("אירוויזיון התיכון"), d: _t("להקות של בתי ספר תיכון מתחרות על הגביע הגדול."), bidAt: 28, pickBy: 23, show: 10, size: 30,
    pool: () => participants(true).filter(c => CMAP[c]),
    entry: c => ({ artist: `${_t("להקת תיכון")} ${pick(SCHOOL_WORDS)}, ${pick(CMAP[c].cities)}`, song: genSongTitle(c, 'en') }),
    themes: [['live', _t("🎸 רק להקות שמנגנות בעצמן"), { trust: 2 }, .05], ['public', _t("🏫 רק בתי ספר ציבוריים"), { trust: 3, view: -1 }, 0], ['any', _t("🎓 כל בית ספר יכול"), { view: 3 }, .1]],
    open: { view: 3, trust: 2 }, tag: _t("תיכון"),
  },
  america: {
    ic: '🌎', n: _t("אירוויזיון אמריקה"), d: _t("מקנדה ועד ארגנטינה – כל היבשת האמריקאית על במה אחת."), bidAt: 44, pickBy: 40, show: 24, size: 32,
    pool: () => regionPool(['AMN', 'CAR', 'AMS']), entry: regEntry,
    themes: [['latin', _t("💃 לילה לטיני"), { view: 4 }, .1], ['stadium', _t("🏟️ הופעה באצטדיון ענק"), { view: 6, trust: -1 }, .15], ['roots', _t("🪘 מוזיקה מקומית מסורתית"), { trust: 3 }, .05]],
    open: { view: 6, trust: 1 }, tag: _t("אמריקה"),
  },
  med: {
    ic: '🌊', n: _t("אירוויזיון הים התיכון"), d: _t("כל המדינות סביב הים התיכון – מספרד ועד ישראל, ממרוקו ועד טורקיה."), bidAt: 42, pickBy: 38, show: 22, size: 26,
    pool: () => regionPool(['MED', 'IB'], MED_EXTRA), entry: regEntry,
    themes: [['beach', _t("🏖️ במה על החוף"), { view: 5 }, .15], ['boat', _t("⛵ הופעה על ספינה"), { view: 4, trust: -1 }, .1], ['peace', _t("🕊️ שירים על שלום בין העמים"), { trust: 4 }, .05]],
    open: { view: 4, trust: 2 }, tag: _t("ים תיכון"),
  },
  africa: {
    ic: '🌍', n: _t("האירוויזיון האפריקאי"), d: _t("עשרות מדינות מכל אפריקה – מצפון היבשת ועד דרום אפריקה."), bidAt: 40, pickBy: 35, show: 16, size: 40,
    pool: () => regionPool(['NA', 'AF']), entry: regEntry,
    themes: [['drums', _t("🥁 תזמורת תופים ענקית"), { view: 4 }, .1], ['safari', _t("🦁 הופעה בפארק לאומי"), { view: 5, trust: -1 }, .15], ['young', _t("🌱 רק אמנים צעירים"), { trust: 3 }, .05]],
    open: { view: 5, trust: 3 }, tag: _t("אפריקה"),
  },
  asia: {
    ic: '🌏', n: _t("אירוויזיון אסיה"), d: _t("מיפן וקוריאה ועד הודו והמזרח התיכון – היבשת הכי גדולה בעולם."), bidAt: 38, pickBy: 33, show: 12, size: 40,
    pool: () => regionPool(['EA', 'SEA', 'SA', 'CAS', 'ME']), entry: regEntry,
    themes: [['kpop', _t("🎤 ערב בסגנון קיי-פופ"), { view: 7, trust: -1 }, .15], ['lanterns', _t("🏮 פסטיבל פנסים"), { view: 4 }, .1], ['classic', _t("🎶 כלים מסורתיים מכל מדינה"), { trust: 3 }, .05]],
    open: { view: 7, trust: 1 }, tag: _t("אסיה"),
  },
};
const SPIN_KEYS = Object.keys(SPIN);
const heP = (p, n) => IS_EN ? p + n : p + (n.startsWith('ה') ? n.slice(1) : n);
NEWS_CATS.spin = { n: _t("תחרויות נוספות"), icon: '🌐' };
// ---------- סטטוס של תחרות: בכורה, הפסקה, חזרה ----------
const SPIN_ST = {
  none: { ic: '➖', n: _t("לא מתוכננת"), fx: {}, fresh: true },
  study: { ic: '🔍', n: _t("ה-EBU בודק את הרעיון"), fx: { view: 1 }, fresh: true },
  debutChance: { ic: '🤔', n: _t("יש סיכוי להופעת בכורה"), fx: { view: 2 }, fresh: true, chance: true },
  debutSoon: { ic: '✨', n: _t("בכורה בשנה הבאה"), fx: { view: 3, trust: 1 }, fresh: true, soon: true },
  pause: { ic: '⏸️', n: _t("בהפסקה"), fx: { trust: -1, view: -1 } },
  returnChance: { ic: '🔄', n: _t("יש סיכוי לחזרה"), fx: { view: 2 }, chance: true },
  returnSoon: { ic: '✅', n: _t("חוזרת בשנה הבאה"), fx: { view: 3, trust: 1 }, soon: true },
  ended: { ic: '⛔', n: _t("נסגרה לתמיד"), fx: { trust: -2, view: -2 } },
};
const EBU_VOICE = _t("דובר/ת ה-EBU");
function spinAll() { S.spin = S.spin || {}; if (typeof spinSyncCustom === 'function') spinSyncCustom(); return S.spin; }
function spinEd() { const E = S.edition; E.spin = E.spin || {}; return E.spin; }
const spinIsOpen = k => !!(spinAll()[k] && spinAll()[k].open && !spinAll()[k].closed);
const spinRan = k => !!(spinAll()[k] && spinAll()[k].open);
function spinStatus(k) { const a = spinAll()[k]; if (!a) return 'none'; if (a.open && !a.closed) return 'on'; return a.status || (a.closed ? 'pause' : 'none'); }
const spinStOpts = k => Object.keys(SPIN_ST).filter(st => !!SPIN_ST[st].fresh === !spinRan(k));
const winnersList = a => a.eds.map(x => `${x.year}: ${cname(x.winner)} – ${x.artist}, "${x.song}"`);
function spinStNews(k, st, a) {
  const D = SPIN[k], n = a.eds.length;
  const T = {
    none: [`➖ ${D.n} ${_t("יורד מהפרק")}`, _t("ה-EBU לא מתכנן את התחרות כרגע."), [`${_t("ה-EBU הודיע שהרעיון של")} ${D.n} ${_t("לא על השולחן כרגע.")}`, Q(EBU_VOICE, pick([_t("יש לנו מספיק על הראש השנה."), _t("אולי בעתיד. כרגע – לא."), _t("בדקנו, וזה לא הזמן המתאים.")])), social('mix', 2)]],
    study: [`${_t("🔍 ה-EBU בודק: האם יהיה")} ${D.n}?`, _t("צוות מיוחד יבדוק אם יש מספיק מדינות ותקציב."), [`${_t("ה-EBU הקים צוות שיבדוק את הרעיון של")} ${D.n}.`, D.d, _t("הצוות ידבר עם השדרנים, יבדוק תקציבים ויחזור עם המלצה."), POLL(_t("סקר קוראים: הייתם צופים?"), [[_t("בטח!"), ri(30, 60)], [_t("אולי"), ri(15, 35)], [_t("לא מעניין אותי"), ri(5, 25)]], ri(1500, 20000)), social('hype', 2)]],
    debutChance: [`${_t("🤔 יש סיכוי:")} ${D.n} ${_t("בדרך?")}`, _t("ה-EBU לא סוגר את הדלת – אבל גם לא מבטיח."), [`${_t("לראשונה, ה-EBU אומר בקול: יש סיכוי להופעת בכורה של")} ${D.n}.`, D.d, Q(EBU_VOICE, pick([_t("אנחנו בשיחות עם כמה שדרנים. עוד מוקדם לחגוג."), _t("אם יהיו מספיק מדינות – זה יקרה."), _t("הרעיון מרגש אותנו. נראה לאן זה יתקדם.")])), H(_t("מי עשויה להשתתף?")), LIST(shuffle(D.pool()).slice(0, 5).map(c => cname(c))), social('hype', 3)]],
    debutSoon: [`${_t("✨ רשמי:")} ${D.n} ${_t("יעלה לראשונה בשנה הבאה!")}`, _t("הבכורה נקבעה – האוהדים חוגגים."), [`${_t("זה סופי:")} ${D.n} ${_t("יתקיים לראשונה בשנה הבאה.")}`, D.d, Q(EBU_VOICE, pick([_t("זה יום היסטורי."), _t("חיכינו לרגע הזה הרבה זמן."), _t("תתכוננו – זה הולך להיות גדול.")])), social('hype', 4)]],
    pause: [`⏸️ ${D.n}${_t(": התחרות יוצאת להפסקה")}`, `${_t("אחרי")} ${n} ${_t("מהדורות – עצירה.")}`, [`${_t("ה-EBU הודיע ש")}${D.n} ${_t("לא יתקיים בשנה הקרובה.")}`, Q(EBU_VOICE, pick([_t("זו הפסקה, לא פרידה."), _t("אנחנו צריכים לחשוב מחדש על הפורמט."), _t("לא היו מספיק מדינות שהתחייבו.")])), n ? H(_t("הזוכות עד עכשיו")) : '', n ? LIST(winnersList(a).slice(0, 6)) : '', social('neg', 3)].filter(Boolean)],
    returnChance: [`${_t("🔄 יש סיכוי ש")}${D.n} ${_t("יחזור")}`, _t("אחרי ההפסקה – ה-EBU שוקל חזרה."), [`${_t("ה-EBU מאשר: יש סיכוי לחזרה של")} ${D.n}.`, Q(EBU_VOICE, pick([_t("הרבה מדינות ביקשו. אנחנו מקשיבים."), _t("עוד לא החלטנו, אבל זה בהחלט אפשרי."), _t("האוהדים לא מוותרים – וגם אנחנו לא.")])), POLL(_t("סקר קוראים: לחזור?"), [[_t("כן! מתגעגעים"), ri(40, 70)], [_t("רק עם פורמט חדש"), ri(10, 30)], [_t("לא צריך"), ri(5, 20)]], ri(2000, 25000)), social('hype', 3)]],
    returnSoon: [`✅ ${D.n} ${_t("חוזר בשנה הבאה!")}`, _t("ההפסקה נגמרה – התחרות חוזרת."), [`${_t("החדשות הטובות:")} ${D.n} ${_t("חוזר בשנה הבאה.")}`, n ? `${_t("הזוכה האחרונה הייתה")} ${cname(a.eds[0].winner)} (${a.eds[0].year}).` : '', Q(EBU_VOICE, pick([_t("אמרנו שזו רק הפסקה."), _t("חוזרים חזקים יותר."), _t("תודה לאוהדים שלא ויתרו.")])), social('hype', 4)].filter(Boolean)],
    ended: [`${_t("⛔ סוף עידן:")} ${D.n} ${_t("נסגר לתמיד")}`, `${_t("אחרי")} ${n} ${_t("מהדורות – ה-EBU מוריד את המסך.")}`, [`${_t("ה-EBU הודיע ש")}${D.n} ${_t("לא יחזור.")}`, Q(EBU_VOICE, pick([_t("זו החלטה קשה, אבל נכונה."), _t("היו לנו שנים יפות. הגיע הזמן להמשיך הלאה."), _t("התקציב צריך ללכת לדברים אחרים.")])), n ? H(_t("כל הזוכות")) : '', n ? LIST(winnersList(a)) : '', social('neg', 4)].filter(Boolean)],
  };
  return T[st];
}
function spinSetStatus(k, st) {
  const D = SPIN[k], A = spinAll(), E = S.edition, T = SPIN_ST[st]; if (!T) return '';
  const a = A[k] || (A[k] = { open: null, closed: false, eds: [] });
  const was = spinStatus(k); if (was === st) return '';
  if (!!T.fresh === spinRan(k)) return '';
  if (was === 'on') { a.closed = true; const P = spinEd(); if (P[k] && P[k].status !== 'done') delete P[k]; }
  const wasChance = SPIN_ST[was] && SPIN_ST[was].chance;
  a.status = st; a.stYear = E.year;
  ebuFx(T.fx); if (wasChance && !SPIN_ST[st].soon) ebuFx({ trust: -1 });
  ebuLog(T.ic, D.n, T.n);
  const [title, lead, body] = spinStNews(k, st, a);
  addNews('spin', null, title, lead, body, { mine: isEbu(), big: !!T.soon || st === 'ended', tags: ['EBU', D.tag, _t("סטטוס")] });
  save(); return `${T.ic} ${D.n}: ${T.n}`;
}
// בתחילת כל שנה: "בשנה הבאה" נפתחות, "יש סיכוי" שלא קרה – מאכזב
function spinStatusYear() {
  const A = spinAll(), E = S.edition;
  SPIN_KEYS.forEach(k => {
    const a = A[k], st = spinStatus(k), D = SPIN[k], T = SPIN_ST[st]; if (!a || !T) return;
    if (T.soon && (a.stYear || 0) < E.year) spinOpen(k);
    else if (T.chance && E.year - (a.stYear || E.year) >= 2) {
      a.stYear = E.year; ebuFx({ trust: -2 });
      addNews('spin', null, `${_t("😒 עדיין מחכים: מה קורה עם")} ${D.n}?`, `${_t("כבר שנתיים \"")}${T.n}${_t("\" – ושום דבר לא זז.")}`, [`${_t("האוהדים מתחילים לאבד סבלנות.")}`, `${_t("ה-EBU אמר ש")}${T.n.replace(_t("יש "), _t("יש "))} ${_t("– אבל מאז עברו שנתיים.")}`, Q(_t("אוהד/ת מאוכזב/ת"), pick([_t("כמה עוד אפשר לחכות?"), _t("או שעושים, או שאומרים לא."), _t("הבטחות, הבטחות...")])), social('neg', 3)], { mine: isEbu(), tags: ['EBU', D.tag, _t("סטטוס")] });
    }
  });
}
// באמצע השנה: שמועות על תחרויות שאולי יגיעו או יחזרו
function spinRumors() {
  SPIN_KEYS.forEach(k => {
    const st = spinStatus(k), D = SPIN[k], a = spinAll()[k];
    if (!['study', 'debutChance', 'returnChance', 'pause'].includes(st) || !chance(.6)) return;
    const c = pick(D.pool());
    if (st === 'study') addNews('spin', null, `${_t("🔍 דוח ביניים:")} ${D.n}`, `${ri(6, D.size + 4)} ${_t("שדרנים אמרו שהם מעוניינים.")}`, [`${_t("הצוות שבודק את")} ${D.n} ${_t("מסר דוח ביניים.")}`, FACTS(_t("מה מצאו"), [[_t("שדרנים מעוניינים"), ri(6, D.size + 4)], [_t("עלות משוערת"), `€${ri(3, 12)}M`], [_t("צופים צפויים"), `${ri(2, 9)} ${_t("מיליון")}`]]), _t("ההחלטה הסופית – אצל ה-EBU."), social('mix', 2)], { mine: isEbu(), tags: ['EBU', D.tag, _t("סטטוס")] });
    else if (st === 'pause') addNews('spin', c, `💭 ${cname(c)} ${_t("מתגעגעת")} ${heP(_t("ל"), D.n)}`, _t("השדרן שואל אם התחרות תחזור."), [`${_t("השדרן של")} ${cname(c)} ${_t("פנה ל-EBU ושאל אם")} ${D.n} ${_t("יחזור.")}`, a && a.eds.length ? `${_t("התחרות נעצרה אחרי")} ${a.eds.length} ${_t("מהדורות.")}` : '', Q(`${_t("השדרן של")} ${cname(c)}`, pick([_t("הצופים שלנו אהבו את זה."), _t("אנחנו מוכנים לארח אם צריך."), _t("חבל שזה נעצר.")])), social('mix', 2, { c })].filter(Boolean), { mine: isEbu(), tags: [D.tag, _t("שמועה")] });
    else addNews('spin', c, `${_t("🗞️ שמועה:")} ${cname(c)} ${_t("רוצה לארח את")} ${D.n}`, st === 'debutChance' ? _t("אם תהיה בכורה – הם רוצים להיות הראשונים.") : _t("אם התחרות תחזור – הם מוכנים."), [`${_t("לפי מקורות ב")}${cname(c)}${_t(", השדרן כבר הכין הצעה לארח את")} ${D.n}.`, Q(_t("מקור בשדרן"), pick([_t("יש לנו אולם, יש לנו תקציב, יש לנו חשק."), _t("מחכים רק לאישור מה-EBU."), _t("זה יהיה חגיגה ענקית.")])), _t("ה-EBU סירב להגיב."), social('hype', 2, { c })], { mine: isEbu(), tags: [D.tag, _t("שמועה")] });
  });
}
// ---------- עוד כתבות לאורך התחרות ----------
const SPIN_IVQ = [_t("אני עדיין לא מאמין/ה שאני כאן."), _t("השיר הזה נכתב בחדר שלי, בלילה אחד."), _t("אני רוצה שכל המדינה תהיה גאה."), _t("החזרות היו קשות, אבל אנחנו מוכנים."), _t("יש לנו הפתעה על הבמה – לא אגלה מה."), _t("אמא שלי תהיה בקהל. זה הכי חשוב לי.")];
function spinInterview(k) {
  const X = spinEd()[k], D = SPIN[k]; if (!X || !X.subs || X.iv) return; X.iv = true;
  const s = pick(X.subs.filter(z => z.st !== 'no')); if (!s) return;
  addNews('spin', s.c, `${_t("🎤 ראיון:")} ${s.artist} ${_t("לפני ")}${D.n}`, `"${pick(SPIN_IVQ)}"`, [`${s.artist} ${_t("מ")}${cname(s.c)} ${_t("ישיר/תשיר את \"")}${s.song}" ${heP(_t("ב"), D.n)}.`, H(_t("על השיר")), Q(s.artist, pick(SPIN_IVQ)), H(_t("על התחרות")), Q(s.artist, pick([_t("ראיתי את כל המתחרים. הם מעולים – אבל אנחנו יותר."), _t("לא באתי לנצח, באתי ליהנות. טוב, גם לנצח."), `${_t("הבמה ב")}${cname(X.host)} ${_t("ענקית!")}`])), social('hype', 2, { c: s.c })], { mine: isEbu(), tags: [D.tag, _t("ראיון")] });
}
function spinPreview(k) {
  const X = spinEd()[k], D = SPIN[k]; if (!X || !X.subs || X.pv) return; X.pv = true;
  const ok = X.subs.filter(z => z.st !== 'no').sort((a, b) => b.q - a.q); if (ok.length < 3) return;
  const fav = ok.slice(0, 3);
  addNews('spin', fav[0].c, `🔮 ${D.n}${_t(": מי הפייבוריטית?")}`, `${cname(fav[0].c)} ${_t("בראש התחזיות –")} ${ok.length} ${_t("שירים בתחרות.")}`, [`${_t("החזרות ב")}${cname(X.host)} ${_t("התחילו, והמבקרים כבר בחרו את המועמדות שלהם.")}`,
    H(_t("שלוש הפייבוריטיות")), LIST(fav.map((f, i) => `${i + 1}. ${cname(f.c)} – ${f.artist}, "${f.song}"`)),
    H(_t("מהחזרות")), `${pick([_t("התאורה הייתה מרהיבה"), _t("היו כמה תקלות במיקרופונים"), _t("הקהל באולם כבר שר יחד")])}. ${pick([_t("ההפקה של"), _t("האנשים של")])} ${cname(X.host)} ${pick([_t("מבטיחים ערב בלתי נשכח"), _t("עובדים מסביב לשעון"), _t("עוד מתקנים פרטים אחרונים")])}.`,
    POLL(_t("סקר קוראים: מי תנצח?"), fav.map(f => [cname(f.c), ri(10, 50), f.c]), ri(1000, 15000)), social('hype', 3)], { mine: isEbu(), tags: [D.tag, _t("תחזית")] });
}
const SPIN_MOMENTS = [
  (t, D) => `${cname(t.c)} ${_t("גרמה לכל האולם לקום על הרגליים.")}`,
  (t, D) => `${_t("ההופעה של")} ${t.artist} ${_t("נגמרה בדמעות – על הבמה ובקהל.")}`,
  (t, D) => `${cname(t.c)} ${_t("הפתיעה עם תלבושת שהחליפה צבע באמצע השיר.")}`,
  (t, D) => `${_t("תקלה קטנה: המיקרופון של")} ${t.artist} ${_t("נפל – והשיר נמשך בלי לעצור.")}`,
  (t, D) => `${cname(t.c)} ${_t("קיבלה את ה-12 הראשונות של הערב – והאולם התפוצץ.")}`,
];
function spinAfter(k, top, th) {
  const X = spinEd()[k], D = SPIN[k], w = top[0], last = top[top.length - 1];
  addNews('spin', w.c, `${_t("✨ הרגעים הגדולים של")} ${D.n}`, `${_t("מהניצחון של")} ${cname(w.c)} ${_t("ועד המקום האחרון.")}`, [
    H(_t("הרגעים שכולם מדברים עליהם")), LIST(shuffle(SPIN_MOMENTS).slice(0, 3).map((f, i) => f(top[Math.min(i + 1, top.length - 1)], D))),
    H(_t("הזוכה מדבר/ת")), Q(w.artist, pick([_t("אני לא מאמין/ה! תודה לכל מי שהצביע!"), `${_t("זה בשביל")} ${cname(w.c)}!`, _t("חלמתי על זה מאז שהייתי קטן/ה.")])),
    H(_t("ובתחתית הטבלה")), `${cname(last.c)} ${_t("סיימה אחרונה עם")} ${last.pts} ${_t("נקודות.")} ${pick([_t("בשנה הבאה זה יהיה אחרת."), _t("האמנים אמרו שהם בכל זאת נהנו."), _t("השדרן כבר מבטיח שינוי.")])}`,
    `${cname(w.c)} ${pick([_t("כבר הודיעה"), _t("רמזה")])} ${_t("שהיא רוצה לארח את")} ${D.n} ${_t("בשנה הבאה.")}`, social('hype', 3, { c: w.c })], { mine: isEbu(), tags: [D.tag, _t("אחרי התחרות")] });
}
// ---------- השבוע של כל תחרות (ה-EBU בוחר) ----------
const SPIN_MIN = 2, SPIN_MAX = 44;
function spinShowW(k) { const a = spinAll()[k]; return (a && a.week) || SPIN[k].show; }
function spinBidW(k) { const a = spinAll()[k]; return a && a.week ? Math.min(47, a.week + 18) : SPIN[k].bidAt; }
function spinPickW(k) { const a = spinAll()[k]; return a && a.week ? Math.max(a.week + 2, Math.min(spinBidW(k) - 2, a.week + 13)) : SPIN[k].pickBy; }
function spinWhen(k) { const X = spinEd()[k]; return (X && X.show) || spinShowW(k); }
function wkDate(w) { try { return weekDate(w).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long' }); } catch (e) { return ''; } }
function spinSetWeek(k, w) {
  const A = spinAll()[k], E = S.edition, X = spinEd()[k], D = SPIN[k];
  if (!A || !spinIsOpen(k)) return '';
  w = clamp(Math.round(+w) || D.show, SPIN_MIN, SPIN_MAX);
  A.week = w; let note = '';
  if (X && X.status !== 'done') {
    if (X.status === 'bids' && w < E.week - 2) { X.show = w; X.deadline = Math.max(w + 1, Math.min(X.deadline, E.week - 1)); note = _t(" – כבר השנה"); }
    else if (X.status === 'set' && !X.subs && w < E.week - 1) { X.show = w; note = _t(" – כבר השנה"); }
    else note = _t(" – השנה כבר מאוחר מדי, זה ייכנס לתוקף בשנה הבאה");
  } else if (!X) {
    if (E.week <= spinBidW(k) && E.week > w + 4) { spinBids(k); note = _t(" – המועמדויות לאירוח נפתחו עכשיו"); }
    else if (E.week <= spinBidW(k)) note = _t(" – השנה כבר מאוחר מדי, זה ייכנס לתוקף בשנה הבאה");
  }
  ebuLog('🗓️', D.n, `${_t("השבוע נקבע: שבוע")} ${w} ${_t("לגמר")}`);
  save(); return `🗓️ ${D.n}${_t(": שבוע")} ${w} ${_t("לגמר (")}${wkDate(w)})${note}`;
}

function spinBids(k) {
  const D = SPIN[k], E = S.edition, P = spinEd();
  spinChurn(k);
  const lastW = spinAll()[k] && spinAll()[k].eds[0] && spinAll()[k].eds[0].winner;
  let pool = shuffle(D.pool().filter(c => c !== E.host && c !== lastW)).slice(0, 3);
  if (lastW && lastW !== E.host && D.pool().includes(lastW)) pool = [lastW, ...pool.slice(0, 2)];
  if (pool.length < 2) return;
  const late = E.week <= spinBidW(k), show = spinShowW(k);
  P[k] = { status: 'bids', show, bids: pool.map(c => ({ c, q: +rnd(.3, .95).toFixed(2) })), host: null, theme: null, deadline: late ? Math.max(show + 1, Math.min(spinPickW(k), E.week - 3)) : spinPickW(k) };
  addNews('spin', null, `${D.ic} ${D.n}: ${pool.length} ${_t("מדינות רוצות לארח")}`, _t("ה-EBU יבחר מארחת ונושא."), [D.d, H(_t("המועמדות")), LIST(pool.map(c => cname(c) + (c === lastW ? _t(" (הזוכה של השנה שעברה)") : ''))), ...(spinAll()[k].eds.length ? [H(_t("הזוכות הקודמות")), LIST(winnersList(spinAll()[k]).slice(0, 5))] : []), social('hype', 2)], { mine: isEbu(), tags: ['EBU', D.tag] });
  spinAnnStart(k);
}
function spinOpen(k) {
  const D = SPIN[k], A = spinAll(), E = S.edition;
  if (spinIsOpen(k) || spinStatus(k) === 'ended') return '';
  const back = spinRan(k);
  A[k] = { ...(A[k] || {}), open: E.year, closed: false, status: null, eds: (A[k] && A[k].eds) || [] };
  ebuFx(back ? { view: 3, trust: 1 } : D.open); ebuLog(D.ic, `${back ? _t("חזר") : _t("נפתח")}: ${D.n}`, D.d);
  const now = E.week > spinShowW(k) + 4;
  addNews('spin', null, back ? `🔄 ${D.n} ${_t("חוזר!")}` : `${D.ic} ${_t("חדש! ה-EBU פותח את")} ${D.n}`, D.d, [back ? `${_t("אחרי הפסקה,")} ${D.n} ${_t("חוזר.")} ${A[k].eds.length} ${_t("מהדורות היו עד עכשיו.")}` : `${_t("ה-EBU הודיע היום על תחרות חדשה:")} ${D.n}.`, D.d, now ? `${_t("התחרות הראשונה תתקיים כבר השנה, בעוד")} ${E.week - spinShowW(k)} ${_t("שבועות.")}` : _t("התחרות הראשונה תתקיים בשנה הבאה."), social('hype', 4)], { mine: isEbu(), big: true, tags: ['EBU', D.tag] });
  if (now) spinBids(k);
  save(); return `${D.ic} ${D.n} ${back ? _t("חוזר") : _t("נפתח")}!${now ? '' : _t(" (מתחיל בשנה הבאה)")}`;
}
function spinClose(k) { return spinSetStatus(k, 'pause'); }
function spinPick(k, kind, v, auto) {
  const P = spinEd()[k], D = SPIN[k]; if (!P || P.status !== 'bids') return '';
  if (kind === 'host') P.host = P.bids[+v].c; else P.theme = v;
  if (auto) ebuFx({ trust: -1 });
  if (P.host && P.theme) {
    P.status = 'set'; const th = D.themes.find(t => t[0] === P.theme); ebuFx(th[2]);
    ebuLog(D.ic, D.n, `${_t("ב")}${cname(P.host)} · ${th[1]}`);
    addNews('spin', P.host, `${D.ic} ${D.n} ${_t("יתקיים ב")}${cname(P.host)}!`, `${_t("הנושא השנה:")} ${th[1]}.`, [`${_t("ה-EBU בחר את")} ${cname(P.host)} ${_t("לארח את")} ${D.n}.`, `${_t("הנושא:")} ${th[1]}.`, `${_t("התחרות תתקיים בעוד")} ${S.edition.week - spinWhen(k)} ${_t("שבועות (")}${wkDate(spinWhen(k))}).`, social('hype', 3, { c: P.host })], { mine: isEbu(), tags: ['EBU', D.tag] });
  }
  save(); return kind === 'host' ? `🏟️ ${cname(P.host)} ${_t("תארח")}` : _t("🎨 הנושא נבחר");
}
// גם המדינות האחרות בוחרות את השיר הטוב מבין שניים
const spinBotQ = () => Math.max(rnd(40, 90), rnd(40, 90));
function spinShow(k) {
  const P = spinEd()[k], D = SPIN[k], A = spinAll(); if (!P || P.status !== 'set') return;
  let cs, ent = {};
  if (P.subs) { const ok = P.subs.filter(s => s.st !== 'no'); cs = ok.map(s => s.c); ok.forEach(s => ent[s.c] = s); }
  else { cs = shuffle(spinMembers(k)).slice(0, D.size); if (!cs.includes(P.host)) cs.push(P.host); if (ilIn(k) && !cs.includes(ALWAYS_IN)) cs.push(ALWAYS_IN); cs.forEach(c => { ent[c] = { ...D.entry(c), q: spinBotQ() + (c === P.host ? 3 : 0) }; }); }
  if (cs.length < 3) { P.status = 'done'; P.top = []; addNews('spin', null, `😬 ${D.n} ${_t("בוטל")}`, _t("נשארו פחות מדי שירים אחרי הפסילות."), [_t("ה-EBU פסל כמעט את כל ההגשות – ולא נשאר עם מה לעשות תחרות."), social('neg', 3)], { mine: isEbu(), tags: ['EBU', D.tag] }); ebuFx({ trust: -5, view: -4 }); return; }
  const bad = P.subs ? P.subs.filter(s => s.st === 'ok' && s.note) : [];
  const scandal = bad.find(() => chance(.4));
  if (scandal) { ebuFx({ trust: -3 }); addNews('spin', scandal.c, `${_t("🔥 שערורייה")} ${heP(_t("ב"), D.n)}: ${cname(scandal.c)}`, scandal.note + _t(" – וה-EBU אישר בכל זאת."), [`${_t("התברר ש")}${scandal.note}.`, _t("מדינות אחרות דורשות לדעת למה ה-EBU אישר את ההגשה."), social('neg', 3, { c: scandal.c })], { mine: isEbu(), tags: ['EBU', D.tag] }); }
  const R = P.prep || {}, presQ = R.pres != null ? R.presOpts[R.pres].q : 0, venQ = R.venue != null ? SPIN_VENUES[R.venue][3] : 0;
  spinBuildShow(k, cs, ent);
  const bid = P.bids.find(b => b.c === P.host), th = D.themes.find(t => t[0] === P.theme);
  P.q = clamp(bid.q + th[3] + presQ + venQ + (P.incQ || 0) + rnd(-.15, .15), 0, 1);
  P.viewers = Math.round((2 + P.q * 8) * (k === 'kids' ? 1.5 : 1) * (.6 + spinPop(k) / 125) * (cs.length >= 20 ? 1.2 : 1) * 10) / 10;
  P.status = 'live'; P.liveDeadline = isEbu() ? S.edition.week : Math.max(0, S.edition.week - 1);
  // לא משתתפים? השידור עדיין פתוח לצפייה השבוע, בלי לחסום את ההתקדמות
  if (!isEbu() && !(P.me && P.me.st === 'in')) { P.watch = true; P.liveDeadline = S.edition.week; }
  addNews('spin', P.host, `🔴 ${D.n} ${_t("– הערב בשידור חי!")}`, `${cs.length} ${_t("מדינות")}${P.live.sf.length ? _t(", 2 חצאי גמר וגמר") : ''} ${_t("ב")}${R.city || cname(P.host)}.`, [`${_t("הערב עולה")} ${D.n} ${S.edition.year} ${_t("לשידור")}${spinVenueName(P) ? ` ${_t("מ")}${spinVenueName(P)}` : ''}.`, P.live.sf.length ? `${_t("קודם שני חצאי גמר, ואז גמר של")} ${P.top.length} ${_t("מדינות.")}` : `${cs.length} ${_t("מדינות על הבמה בגמר אחד.")}`, social('hype', 2, { c: P.host })], { mine: !P.watch, tags: [D.tag, _t("שידור חי")] });
}
// ---------- הגשות: בתקופה של כל תחרות ה-EBU מאשר או דוחה ----------
const SUB_NOTES = {
  all: [_t("ההגשה הגיעה אחרי המועד"), _t("חשד שהשיר מועתק"), _t("השיר פורסם לפני התאריך המותר"), _t("השיר ארוך מ-3 דקות"), _t("יש במילים מסר פוליטי")],
  kids: [_t("הזמר/ת בן/בת 15 – מעל הגיל המותר"), _t("השיר נכתב על ידי מבוגרים בלבד")],
  school: [_t("חלק מחברי הלהקה כבר סיימו תיכון"), _t("הלהקה מנגנת עם פלייבק")],
  cold: [_t("המדינה בכלל לא קרה? 🤔")],
};
function spinSubsOpen(k) {
  const X = spinEd()[k], D = SPIN[k], E = S.edition; if (!X || X.subs) return;
  const cs = shuffle(spinMembers(k)).slice(0, D.size + 4);
  if (!cs.includes(X.host)) cs.push(X.host);
  if (ilIn(k) && !cs.includes(ALWAYS_IN)) cs.push(ALWAYS_IN);
  if (!ilIn(k) && cs.includes(ALWAYS_IN) && X.host !== ALWAYS_IN && !(X.me && X.me.st === 'in' && S.player === ALWAYS_IN)) cs.splice(cs.indexOf(ALWAYS_IN), 1);
  // ישראל בפנים → החברות הקבועות שלה שיכולות להשתתף בתחרות הזו נכנסות (עד 2)
  (D.autoQ || []).forEach(c => { if (spinMembers(k).includes(c) && !cs.includes(c) && c !== S.player) cs.push(c); });
  if (cs.includes(ALWAYS_IN)) { const pool = D.pool(), have = IL_FRIENDS.filter(c => cs.includes(c)).length; IL_FRIENDS.filter(c => !cs.includes(c) && pool.includes(c) && c !== S.player).slice(0, Math.max(0, 2 - have)).forEach(c => cs.push(c)); }
  spinMeCs(k, X, cs);
  const notes = [...SUB_NOTES.all, ...(SUB_NOTES[k] || [])];
  X.subs = cs.map(c => ({ c, ...D.entry(c), q: spinBotQ() + (c === X.host ? 3 : 0), note: c !== X.host && c !== ALWAYS_IN && chance(.22) ? pick(notes) : null, st: null }));
  spinMeSub(k, X);
  X.subDeadline = Math.max(X.show + 1, Math.min(E.week - 1, X.show + 2));
  addNews('spin', null, `📝 ${D.n}: ${X.subs.length} ${_t("הגשות הגיעו")}`, _t("ה-EBU צריך לאשר כל הגשה."), [`${_t("המדינות שלחו את השירים שלהן")} ${heP(_t("ל"), D.n)}.`, `${X.subs.filter(s => s.note).length} ${_t("הגשות עם בעיה שצריך לבדוק.")}`, H(_t("כל השירים")), LIST(X.subs.map(s => `${cname(s.c)} – ${s.artist}, "${s.song}"`)), social('mix', 2)], { mine: isEbu(), tags: ['EBU', D.tag] });
}
function spinSubDecide(k, i, ok, quiet) {
  const X = spinEd()[k], D = SPIN[k]; if (!X || !X.subs) return '';
  const s = X.subs[i]; if (!s || s.st) return '';
  if (!ok && s.c === ALWAYS_IN) return `${aiName()} ${_t("תמיד משתתפת – אי אפשר לדחות")}`;
  s.st = ok ? 'ok' : 'no';
  if (!ok && s.note) ebuFx({ trust: 1 });
  if (!ok && !s.note) { ebuFx({ trust: -2 }); if (!quiet) addNews('spin', s.c, `❌ ${cname(s.c)} ${_t("נפסלה")} ${heP(_t("ב"), D.n)}`, _t("בלי סיבה ברורה – והמדינה כועסת."), [`${_t("ה-EBU פסל את")} ${s.artist} – "${s.song}".`, social('neg', 2, { c: s.c })], { mine: isEbu(), tags: ['EBU', D.tag] }); }
  if (!quiet) save();
  return ok ? `✅ ${cname(s.c)} ${_t("אושרה")}` : `❌ ${cname(s.c)} ${_t("נדחתה")}`;
}
function spinSubBulk(k, kind) {
  const X = spinEd()[k]; if (!X || !X.subs) return '';
  let n = 0; X.subs.forEach((s, i) => { if (s.st) return; if (kind === 'okClean' && !s.note) { spinSubDecide(k, i, true, true); n++; } if (kind === 'noBad' && s.note) { spinSubDecide(k, i, false, true); n++; } });
  save(); return kind === 'okClean' ? `✅ ${n} ${_t("הגשות אושרו")}` : `❌ ${n} ${_t("הגשות בעייתיות נדחו")}`;
}
const subsPending = X => X && X.subs ? X.subs.filter(s => !s.st).length : 0;

// ---------- מועד הגמר הגדול ----------
const FD_MIN = -6, FD_MAX = 7;
function fdTag(sh) {
  if (sh === 2) return [_t("⚽ באותו ערב יש גמר כדורגל גדול"), { view: -5 }];
  if (sh <= -4) return [_t("🌧️ מוקדם – פחות זמן להכנות"), { trust: -2, view: -1 }];
  if (sh >= 4) return [_t("☀️ קיץ – אוהדים בחופש, אבל שדרנים בחופשה"), { view: 3, trust: -1 }];
  if (sh === 0) return [_t("🌸 המועד הקלאסי"), { trust: 1 }];
  return [_t("🌷 אביב"), {}];
}
function fdDate(sh) { const S0 = S.finalShift; const keep = S0 && S0[S.edition.year]; S.finalShift = { ...(S0 || {}), [S.edition.year]: sh }; const d = finalDate(S.edition.year); if (keep == null) delete S.finalShift[S.edition.year]; else S.finalShift[S.edition.year] = keep; return d; }
function fdSet(sh) {
  const E = S.edition; if (E.fdSet || E.week < 40) return _t("🔒 המועד כבר נקבע");
  sh = clamp(Math.round(+sh), FD_MIN, FD_MAX);
  S.finalShift = S.finalShift || {}; S.finalShift[E.year] = sh; E.fdSet = true;
  const t = fdTag(sh); ebuFx(t[1]);
  ebuLog('🗓️', _t("מועד הגמר הגדול"), fmtDate(finalDate(E.year)));
  addNews('ebu', E.host, `${_t("🗓️ נקבע: הגמר הגדול של")} ${edName()} ${_t("יתקיים ב-")}${fmtDate(finalDate(E.year))}`, t[0], [`${_t("ה-EBU קבע את מועד הגמר.")}`, t[0] + '.', _t("חצאי הגמר יתקיימו באותו שבוע."), social('hype', 3)], { mine: isEbu(), big: true, tags: ['EBU', _t("מועד")] });
  save(); return `${_t("🗓️ הגמר:")} ${fmtDate(finalDate(E.year))}`;
}
function finalDateHTML() {
  const E = S.edition, open = !E.fdSet && E.week >= 40;
  const opts = []; for (let i = FD_MIN; i <= FD_MAX; i++) opts.push(i);
  return `<div class="cal-final"><b>${_t("🏆 הגמר הגדול:")}</b> ${fmtDate(finalDate(E.year))} ${E.fdSet ? `<span class="tag">${_t("נקבע ✔")}</span>` : ''}
    ${open ? `<div class="spin-week"><select class="input sm" id="fdSel">${opts.map(i => `<option value="${i}" ${i === 0 ? 'selected' : ''}>${fmtDate(fdDate(i))} · ${fdTag(i)[0]}</option>`).join('')}</select><button class="btn primary sm" data-act="fdSet">${_t("קבע מועד")}</button></div><small class="muted">${_t("אפשר לקבוע עד שבוע 40. אחרי זה המועד נשאר קבוע.")}</small>` : (!E.fdSet ? `<small class="muted">${_t("(המועד הקלאסי – כבר מאוחר מדי לשנות השנה)")}</small>` : '')}</div>`;
}
// ---------- לוח השנה ----------
function ebuCalendarHTML() {
  if (!isEbu()) return '';
  const E = S.edition, P = spinEd(), max = 48;
  const ev = SPIN_KEYS.filter(spinIsOpen).map(k => { const X = P[k]; return { w: spinWhen(k), ic: SPIN[k].ic, n: SPIN[k].n, done: X && X.status === 'done' }; });
  ev.push({ w: 0, ic: '🏆', n: _t("הגמר הגדול"), done: false });
  const pos = w => (100 * (max - w) / max).toFixed(1);
  return `<section class="card ebu-cal"><h3>${_t("📅 לוח השנה של ה-EBU")}</h3>${finalDateHTML()}
    <div class="cal-bar"><i class="cal-past" style="width:${pos(E.week)}%"></i>${ev.map(e => `<span class="cal-ev ${e.done ? 'done' : ''}" style="right:${pos(e.w)}%" title="${esc(e.n)} ${_t("· שבוע")} ${e.w}">${e.ic}</span>`).join('')}<span class="cal-now" style="right:${pos(E.week)}%" title="${_t("היום")}"></span></div>
    <div class="cal-list">${ev.sort((a, b) => b.w - a.w).map(e => `<span class="cchip ${e.w > E.week || e.done ? 'muted' : ''}">${e.ic} ${esc(e.n)} · ${e.w ? `${_t("שבוע")} ${e.w}` : _t("הגמר")} · ${wkDate(e.w)}${e.done ? ' ✔' : ''}</span>`).join('')}</div></section>`;
}

// ---------- חיבורים ----------
function spinWeek(w) {
  if (S.edition.cancelled) return;
  const P = spinEd(), E = S.edition;
  if (w >= 46 && !E.spinStDone) { E.spinStDone = true; spinStatusYear(); if (!isEbu()) spinBotYear(); }
  if (w === 30) spinRumors();
  if (w === 1) spinCrossFinal();
  SPIN_KEYS.forEach(k => {
    if (!spinIsOpen(k)) return; const D = SPIN[k];
    if (w === spinBidW(k) && !P[k]) spinBids(k);
    const X = P[k];
    if (X && X.status === 'bids' && w < X.deadline) { if (!X.host) spinPick(k, 'host', 0, true); if (!X.theme) spinPick(k, 'theme', D.themes[0][0], true); }
    const sw = X && (X.show || spinShowW(k));
    if (X && X.status === 'set' && !X.subs && w > sw && w <= sw + 3) spinSubsOpen(k);
    if (X && X.subs && subsPending(X) && w < X.subDeadline) { X.subs.forEach((s, i) => { if (!s.st) spinSubDecide(k, i, true, true); }); ebuFx({ trust: -1 }); }
    spinPlusWeek(k, w, X, sw);
    if (!isEbu()) { spinBotStep(k, P[k]); spinMeWeek(k, w, P[k], sw || spinWhen(k)); }
    if (X && X.status === 'set' && X.subs && w === sw + 2) spinInterview(k);
    if (X && X.status === 'set' && X.subs && w === sw + 1) spinPreview(k);
    if (X && X.status === 'set' && w === sw) spinShow(k);
    if (X && X.status === 'live' && (w < X.liveDeadline || w <= 0)) spinFinalize(k);
    if (X && X.ann) spinAnnWeek(k, w);
  });
  spinPopWeek(w);
  if (typeof spinNewsWeek === "function") spinNewsWeek(w);
}
function spinTasks(t) {
  if (S.edition.week <= 0) return;
  spinLiveTasks(t);
  if (!isEbu()) { spinMeTasks(t); return; }
  const P = spinEd();
  SPIN_KEYS.forEach(k => { const X = P[k]; if (X && X.status === 'bids') t.push({ id: 'spin_' + k, title: `${SPIN[k].ic} ${SPIN[k].n}${_t(": לבחור מארחת ונושא")}`, deadline: X.deadline, page: 'spin' });
    if (X && X.status === 'set' && subsPending(X)) t.push({ id: 'spinSub_' + k, title: `📝 ${SPIN[k].n}: ${subsPending(X)} ${_t("הגשות מחכות לאישור")}`, deadline: X.subDeadline, page: 'spin' }); });
  spinPlusTasks(t);
}
function spinCardHTML(k) {
  const P = spinEd(), A = spinAll(), E = S.edition;
    const D = SPIN[k], a = A[k], X = P[k], open = spinIsOpen(k);
    let status;
    if (!open) {
      const st = spinStatus(k), T = SPIN_ST[st], ran = spinRan(k);
      status = `<p class="muted">${esc(D.d)}</p><div class="spin-st"><span class="st-badge st-${st}">${T.ic} ${esc(T.n)}</span>${a && a.stYear ? `<small class="muted">${_t("מאז")} ${a.stYear}</small>` : ''}</div>
        <div class="spin-week"><label>${_t("📌 סטטוס:")}</label><select class="input sm" id="spinSt_${k}">${spinStOpts(k).map(o => `<option value="${o}" ${o === st ? 'selected' : ''}>${SPIN_ST[o].ic} ${SPIN_ST[o].n}</option>`).join('')}</select><button class="btn sm" data-act="spinStatus" data-v="${k}">${_t("עדכן")}</button></div>
        ${spinCardExtra(k)}${a && a.eds.length ? `<div class="spin-wins">${a.eds.slice(0, 4).map(x => `<span class="cchip">${x.year} ${flag(x.winner)} ${esc(cname(x.winner))}</span>`).join('')}</div>` : ''}
        ${st === 'ended' ? `<small class="muted">${_t("התחרות נסגרה לתמיד. אפשר לשנות סטטוס ל\"יש סיכוי לחזרה\".")}</small>` : `<button class="btn primary sm" data-act="spinOpen" data-v="${k}">${ran ? _t("🔄 להחזיר עכשיו") : _t("🚀 לפתוח עכשיו")}</button>`}`;
    }
    else {
      const when = !X ? (E.week > spinBidW(k) ? _t("המהדורה הבאה – בשנה הבאה") : `${_t("המועמדויות לאירוח ייפתחו בשבוע")} ${spinBidW(k)}`)
        : X.status === 'bids' ? _t("⏳ מחכה להחלטה שלך – מארחת ונושא") : X.status === 'live' ? `${_t("🔴 בשידור חי עכשיו!")} <a href="#spinlive/${k}">${_t("לשידור ◂")}</a>` : X.status === 'set' ? `${_t("🗓️ יתקיים ב")}${esc(cname(X.host))} ${_t("בשבוע")} ${spinWhen(k)} (${wkDate(spinWhen(k))})${X.subs ? ` · 📝 ${X.subs.filter(s => s.st !== 'no').length} ${_t("שירים")}` : ''}` : `${_t("🏆 זכתה השנה:")} ${flag(X.top[0].c)} <b>${esc(cname(X.top[0].c))}</b> · ${X.viewers}${_t("M צופים")}`;
      const cw = spinShowW(k), weeks = [];
      for (let i = SPIN_MAX; i >= SPIN_MIN; i--) weeks.push(i);
      const picker = `<div class="spin-week"><label>${_t("🗓️ באיזה שבוע?")}</label><select class="input sm" id="spinW_${k}">${weeks.map(i => `<option value="${i}" ${i === cw ? 'selected' : ''}>${_t("שבוע")} ${i} ${_t("לגמר ·")} ${wkDate(i)}</option>`).join('')}</select><button class="btn sm" data-act="spinWeek" data-v="${k}">${_t("קבע")}</button></div>`;
      status = `<p>${when}</p>${picker}${a.eds.length ? `<div class="spin-wins">${a.eds.slice(0, 4).map(x => `<span class="cchip">${x.year} ${flag(x.winner)} ${esc(cname(x.winner))}</span>`).join('')}</div>` : ''}
        ${spinCardExtra(k)}
        <div class="row-btns"><button class="btn ghost sm" data-act="spinClose" data-v="${k}">${_t("⏸️ להעביר להפסקה")}</button><button class="btn ghost sm" data-act="spinEnd" data-v="${k}">${_t("⛔ לסגור לתמיד")}</button></div>`;
    }
    return `<div class="spin-card ${open ? 'on' : ''}"><div class="sc-head"><span class="sc-ic">${D.ic}</span><a class="sc-name" href="#spin/${k}"><b>${esc(D.n)}</b></a>${spinEyeBtn(k)}${D.custom ? `<span class="tag">${_t("✨ שלך")}</span>` : ''}${D.custom && isEbu() ? `<button class="btn ghost sm sc-del" data-act="spinCreateForm" data-v="${k}" title="${_t("לערוך את התחרות והמדינות")}">✏️</button>` : ''}${D.custom ? `<button class="btn ghost sm sc-del" data-act="spinDel" data-v="${k}" title="${_t("למחוק את התחרות")}">🗑️</button>` : ''}${open ? `<span class="tag">${_t("פעיל מ-")}${a.open}</span>` : `<span class="tag">${SPIN_ST[spinStatus(k)].ic}</span>`}</div>${status}<a class="btn ghost sm sc-more" href="#spin/${k}">${_t("📊 הכל על התחרות ◂")}</a></div>`;
}
function spinHTML() {
  if (!isEbu()) return '';
  const P = spinEd(), A = spinAll(), E = S.edition;
  const pending = SPIN_KEYS.map(k => { const X = P[k], D = SPIN[k]; if (!X || X.status !== 'bids') return '';
    return `<section class="card crisis now spin-pick"><div class="crisis-h"><span class="ci">${D.ic}</span><div><div class="eyebrow">${esc(D.n)} ${_t("· עד שבוע")} ${X.deadline}</div><h3>${_t("מי תארח ומה הנושא?")}</h3><p>${esc(D.d)}</p></div></div>
      <h4>${_t("🏟️ מארחת")} ${X.host ? `– <span class="pos">${esc(cname(X.host))} ✔</span>` : ''}</h4>
      <div class="opt-grid">${X.bids.map((b, i) => `<button class="opt ${X.host === b.c ? 'on' : ''}" data-act="spinPick" data-k="${k}" data-t="host" data-v="${i}" ${X.host ? 'disabled' : ''}>${flag(b.c, 'lg')}<b>${esc(cname(b.c))}</b><small>${_t("איכות הפקה:")} ${b.q >= .75 ? '⭐⭐⭐' : b.q >= .5 ? '⭐⭐' : '⭐'}</small></button>`).join('')}</div>
      <h4>${_t("🎨 נושא")} ${X.theme ? '– <span class="pos">✔</span>' : ''}</h4>
      <div class="opt-grid">${D.themes.map(t => `<button class="opt ${X.theme === t[0] ? 'on' : ''}" data-act="spinPick" data-k="${k}" data-t="theme" data-v="${t[0]}" ${X.theme ? 'disabled' : ''}><b>${esc(t[1])}</b><small>${ebuFxText(t[2])}</small></button>`).join('')}</div></section>`; }).join('');
  const subs = SPIN_KEYS.map(k => { const X = P[k], D = SPIN[k]; if (!X || X.status !== 'set' || !subsPending(X)) return '';
    return `<section class="card crisis now spin-subs"><div class="crisis-h"><span class="ci">📝</span><div><div class="eyebrow">${D.ic} ${esc(D.n)} ${_t("· עד שבוע")} ${X.subDeadline}</div><h3>${_t("הגשות שמחכות לאישור (")}${subsPending(X)})</h3><p>${_t("הגשה עם ⚠️ – כדאי לבדוק. לדחות הגשה תקינה מכעיס את המדינות. לאשר הגשה בעייתית – יכול להיגמר בשערורייה.")}</p></div></div>
      <div class="row-btns"><button class="btn primary sm" data-act="spinBulk" data-k="${k}" data-v="okClean">${_t("✅ לאשר את כל התקינות")}</button><button class="btn ghost sm" data-act="spinBulk" data-k="${k}" data-v="noBad">${_t("❌ לדחות את כל הבעייתיות")}</button></div>
      <div class="sub-list">${X.subs.map((s, i) => `<div class="sub-row ${s.st || ''} ${s.note ? 'warn' : ''}">${flag(s.c)}<div class="sr-main"><b>${esc(cname(s.c))}</b><small>${esc(s.artist)} – "${esc(s.song)}"</small>${s.note ? `<small class="neg">⚠️ ${esc(s.note)}</small>` : ''}</div>
        ${s.st ? `<span class="tag">${s.st === 'ok' ? _t("✅ אושרה") : _t("❌ נדחתה")}</span>` : `<button class="btn sm" data-act="spinSub" data-k="${k}" data-v="${i}" data-y="1">✅</button>${s.c === ALWAYS_IN ? '' : `<button class="btn ghost sm" data-act="spinSub" data-k="${k}" data-v="${i}" data-y="0">❌</button>`}`}</div>`).join('')}</div></section>`; }).join('');
  const cards = SPIN_KEYS.filter(spinVis).map(spinCardHTML).join('');
  const last = SPIN_KEYS.map(k => [k, P[k]]).filter(([, X]) => X && X.status === 'done');
  const res = last.map(([k, X]) => `<details><summary>${SPIN[k].ic} ${_t("תוצאות")} ${esc(SPIN[k].n)} ${E.year}</summary><ol class="pts-list">${X.top.slice(0, 10).map(t => `<li>${flag(t.c)} ${esc(cname(t.c))} – ${esc(t.artist)} <b>${t.pts}</b></li>`).join('')}</ol>${spinResultExtra(k, X)}</details>`).join('');
  return pending + subs + spinPlusCards() + `<section class="card spin-box"><h3>${_t("🏆 התחרויות של ה-EBU")}</h3><p class="muted">${_t("חוץ מהאירוויזיון הגדול, ה-EBU יכול לפתוח עוד תחרויות. כל תחרות מתקיימת פעם בשנה – אתה בוחר מארחת ונושא. אפשר גם לשים תחרות על סטטוס: בהפסקה, יש סיכוי לחזרה, יש סיכוי להופעת בכורה ועוד.")}</p>${spinCreateBtnHTML()}${ilSpinHTML()}<div class="spin-grid">${cards}</div>${res}</section>`;
}
function onSpinAction(a, b) {
  switch (a) {
    case 'spinOpen': toast(spinOpen(b.dataset.v), 'big'); rerender(); return true;
    case 'spinClose': if (confirm(_t("להעביר את התחרות להפסקה?"))) { toast(spinSetStatus(b.dataset.v, 'pause')); rerender(); } return true;
    case 'spinEnd': if (confirm(_t("לסגור את התחרות לתמיד? זה יוריד אמון."))) { toast(spinSetStatus(b.dataset.v, 'ended')); rerender(); } return true;
    case 'spinStatus': toast(spinSetStatus(b.dataset.v, $('#spinSt_' + b.dataset.v).value) || _t("הסטטוס לא השתנה")); rerender(); return true;
    case 'spinWeek': toast(spinSetWeek(b.dataset.v, $('#spinW_' + b.dataset.v).value), 'big'); rerender(); return true;
    case 'spinSub': toast(spinSubDecide(b.dataset.k, +b.dataset.v, b.dataset.y === '1')); rerender(); return true;
    case 'spinBulk': toast(spinSubBulk(b.dataset.k, b.dataset.v)); rerender(); return true;
    case 'fdSet': toast(fdSet($('#fdSel').value), 'big'); rerender(); return true;
    case 'spinPick': toast(spinPick(b.dataset.k, b.dataset.t, b.dataset.v)); rerender(); return true;
  }
  return onSpinPlusAction(a, b);
}
