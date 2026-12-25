// ===== מערכת החדשות: כתבות מלאות ועשירות לכל החלטה =====
const NEWS_CATS = {
  host: { n: _t("אירוח"), icon: '🏟️' },
  part: { n: _t("השתתפות"), icon: '🌍' },
  select: { n: _t("בחירת נציג"), icon: '🎤' },
  songs: { n: _t("שירים ואמנים"), icon: '🎵' },
  promo: { n: _t("קידום"), icon: '🚀' },
  rumor: { n: _t("שמועות"), icon: '🕵️' },
  interview: { n: _t("ראיונות"), icon: '🎙️' },
  fans: { n: _t("אוהדים"), icon: '💬' },
  draw: { n: _t("הגרלות"), icon: '🎲' },
  odds: { n: _t("הימורים"), icon: '📈' },
  analysis: { n: _t("ניתוח"), icon: '📊' },
  show: { n: _t("המופעים"), icon: '✨' },
  general: { n: _t("כללי"), icon: '📰' },
};

// ---------- אבני בניין לכתבה ----------
const H = text => ({ t: 'h', text });
const Q = (who, text) => ({ t: 'quote', who, text });
const FACTS = (title, rows) => ({ t: 'facts', title, rows });
const POLL = (title, rows, votes) => ({ t: 'poll', title, rows, votes });
const SOCIAL = posts => ({ t: 'social', posts });
const LIST = items => ({ t: 'list', items });
const LINKS = ids => ({ t: 'links', ids });
const STATS = items => ({ t: 'stats', items });

const JOURNALISTS = [_t("דנה כהן"), _t("יואב שגיא"), _t("מאיה רוזן"), _t("תומר אבני"), _t("שירן מלכה"), _t("אלון פרץ"), _t("ליה גולן"), _t("רון אדלר"), _t("נעמה ברק"), _t("עידו שטרן"), _t("הילה אזולאי"), _t("גיא מור")];
const DESKS = [_t("כתב/ת התחרות"), _t("עורך/ת החדשות"), _t("פרשן/ית מוזיקה"), _t("כתב/ת מהשטח"), _t("דסק האוהדים"), _t("כתב/ת ההימורים")];

function addNews(cat, c, title, lead, body, opts = {}) {
  const E = S.edition;
  S.newsSeq = (S.newsSeq || 0) + 1;
  if (typeof voiceTailor === 'function') body = voiceTailor(cat, c, title, lead, body, opts.tags);
  S.news.unshift({
    id: S.newsSeq, year: E.year, week: E.week, cat, c, title, lead, body,
    mine: !!opts.mine, big: !!opts.big, list: opts.list || null,
    author: opts.author || pick(JOURNALISTS), desk: opts.desk || pick(DESKS),
    tags: opts.tags || [], breaking: !!opts.breaking, views: ri(800, 60000) * (opts.big ? 3 : 1),
    sn: typeof newsSnap === 'function' ? (() => { try { return newsSnap(cat, c, opts.tags); } catch (e) { return null; } })() : null,
  });
  return S.newsSeq;
}
const q = s => `"${s}"`;
function edName() { return `${_t("אירוויזיון")} ${S.edition.year}`; }
function hostPlace() { const E = S.edition; return E.hostCity ? `${E.hostCity}, ${cname(E.host)}` : cname(E.host); }
function hodName(c) { const E = S.edition; E.hods = E.hods || {}; if (!E.hods[c]) E.hods[c] = personName(c); return E.hods[c]; }
function hod(c) { return `${hodName(c)}${_t(", ראש המשלחת של")} ${cname(c)}`; }
function director(c) { const E = S.edition; E.dirs = E.dirs || {}; if (!E.dirs[c]) E.dirs[c] = personName(c); return `${E.dirs[c]}${_t(", מנכ\"ל/ית")} ${broadcaster(c)}`; }
function wins(c) { return S.history.filter(h => h.winner === c).length; }
function lastResult(c) {
  const h = S.history[S.history.length - 1];
  if (!h) return '—';
  if (!h.participants.includes(c)) return _t("לא השתתפה");
  const i = h.top.findIndex(t => t.c === c);
  return i >= 0 ? `${_t("מקום")} ${i + 1} ${_t("בגמר (")}${h.top[i].pts} ${_t("נק')")}` : _t("לא עלתה לגמר");
}
function countryFacts(c, extra = []) {
  const pl = S.edition.plan[c], e = S.edition.entries[c];
  const rows = [
    [_t("אזור"), REGION_NAMES[CMAP[c].r]], [_t("בירה"), CMAP[c].cap],
    [_t("השתתפויות"), S.counts[c] ? String(S.counts[c]) : _t("אף פעם")], [_t("ניצחונות (בסימולציה)"), String(wins(c))],
    [_t("בשנה שעברה"), lastResult(c)],
  ];
  if (pl && pl.method && pl.decision === 'yes') rows.push([_t("שיטת בחירה"), methodText(pl.method)]);
  if (e && e.revealedArtist) rows.push([_t("אמן"), e.artist]);
  if (e && e.revealedSong && e.song) rows.push([_t("שיר"), e.song]);
  return FACTS(`${_t("כרטיס מדינה:")} ${cname(c)}`, [...rows, ...extra]);
}
function oddsRank(c) { const o = S.edition.odds || []; const i = o.findIndex(x => x.c === c); return i < 0 ? null : i + 1; }

// ---------- רשתות חברתיות ----------
const HANDLES = ['eurofan', 'douze_points', 'glitterbomb', 'escaddict', 'stagekid', 'popqueen', 'vote4love', 'jurygate', 'tiaraboy', 'windmachine', 'keychange', 'nulpoints', 'bigfiveclub', 'wiwi', 'oneverse'];
const CITYTAGS = ['tlv', 'ber', 'sto', 'mad', 'ath', 'kyiv', 'rom', 'par', 'lon', 'osl', 'war', 'lis', 'dub', 'zg', 'bud', 'hel', 'syd'];
const SOCIAL_LINES = {
  hype: [_t("אני לא בסדר. {a} הולכים לנצח בזה, אני קורא את זה עכשיו 🏆"), _t("{c} באו לשחק השנה 🔥🔥🔥"), _t("הקליפ הזה על ריפיט כבר שעה. עזרה."), _t("כבר מתאמן על הכוריאוגרפיה של {s} בסלון"), _t("ZERO skips. השיר של השנה."), _t("{c} = טופ 5. תשמרו את הציוץ הזה.")],
  neg: [_t("לא יודע מה הם חשבו... {c} מגיעה לה יותר 😬"), _t("אחלה שיר לרדיו של 2009"), _t("זה... בחירה. אני מכבד, לא מבין."), _t("מאוכזב. היה להם מועמד הרבה יותר טוב."), _t("זה לא עובר את חצי הגמר, סליחה")],
  mixed: [_t("הפזמון מעולה, הבית קצת חלש. נראה על הבמה."), _t("אני צריך עוד שלוש האזנות כדי להחליט"), _t("גראוור. כל האזנה זה עולה לי בעוד מקום ברשימה"), _t("הכל תלוי בהופעה החיה"), _t("השפה זה פלוס ענק, הסאונד קצת מיושן")],
  general: [_t("הספירה לאחור התחילה ואני כבר לא ישן 😅"), _t("מישהו יודע מתי נפתחת מכירת הכרטיסים?"), _t("השנה הזאת הולכת להיות מטורפת"), _t("אני מזמין טיסה ל{h} כבר עכשיו"), _t("ברוכים הבאים לעונה הכי יפה בשנה ✨")],
};
function social(mood, n, ctx = {}) {
  const posts = [];
  const moods = mood === 'any' ? ['hype', 'neg', 'mixed'] : [mood];
  for (let i = 0; i < n; i++) {
    const m = mood === 'mix' ? pick(['hype', 'hype', 'mixed', 'neg']) : pick(moods);
    const text = pick(SOCIAL_LINES[m]).replace('{c}', ctx.c ? cname(ctx.c) : _t("הם")).replace('{a}', ctx.a || _t("הם")).replace('{s}', ctx.s || _t("השיר")).replace('{h}', S.edition.hostCity || cname(S.edition.host));
    posts.push({ user: `@${pick(HANDLES)}_${pick(CITYTAGS)}${ri(1, 99)}`, text, likes: ri(12, 9800), mood: m });
  }
  return { t: 'social', posts, raw: { mood, n, ctx: { c: ctx.c, a: ctx.a, s: ctx.s, h: ctx.h } } };
}

// ---------- פתיחת מהדורה ----------
function newsEditionStart() {
  const E = S.edition, me = S.player, prev = S.history[S.history.length - 1];
  const ago = prev && prev.year < E.year - 1 ? _t("לפני שנתיים") : _t("בשנה שעברה");
  addNews('general', E.host, `${_t("הספירה לאחור החלה:")} ${edName()} ${_t("יתקיים ב")}${cname(E.host)}`,
    `${_t("48 שבועות לפני הגמר הגדול –")} ${cname(E.host)} ${_t("מתכוננת לארח את התחרות אחרי הניצחון של")} ${cname(prev.winner)} ${ago}.`,
    [
      `${_t("התחרות ה-")}${E.num} ${_t("במספר תתקיים ב")}${cname(E.host)}${_t(", אחרי ש")}${cname(prev.winner)} ${_t("זכתה")} ${ago} ${_t("ב")}${prev.hostCity} ${_t("עם השיר")} ${q(prev.song)} ${_t("של")} ${prev.artist}${_t(", שצבר")} ${prev.points} ${_t("נקודות.")}`,
      `${_t("הגמר הגדול ייערך ב-")}${fmtDate(finalDate(E.year))}${_t(". שני חצאי הגמר יתקיימו באותו שבוע, ובכל אחד מהם 10 מדינות יעלו לגמר.")}`,
      H(_t("מה ידוע עד עכשיו")),
      LIST([
        `${_t("המארחת:")} ${E.hostCity ? `${E.hostCity}, ` : ''}${cname(E.host)}${E.hostCity ? '' : ` ${_t("(העיר עוד לא נבחרה)")}`}`,
        `${_t("ה-Big 5 שעולות ישירות לגמר:")} ${E.big5.map(cname).join(', ')}`,
        `${_t("המועד האחרון לאישור השתתפות:")} ${fmtDate(weekDate(30))}`,
        `${_t("הגרלת חצאי הגמר:")} ${fmtDate(weekDate(22))}`,
        `${_t("המועד האחרון להגשת שירים:")} ${fmtDate(weekDate(6))}`,
      ]),
      Q(director(E.host), pick([_t("אנחנו מתחילים לעבוד כבר מחר בבוקר. זו אחריות ענקית וגם הזדמנות ענקית."), _t("כל המדינה מחכה לזה. אנחנו נעשה את התחרות הכי גדולה שהייתה."), _t("יש לנו שנה אחת להכין מופע שכל העולם יראה. אנחנו מוכנים.")])),
      `${_t("ההחלטה על העיר המארחת צפויה בשבועות הקרובים.")} ${E.host === me ? _t("הפעם ההחלטה בידיים שלך: אפשר לבחור עיר – או להעביר את האירוח למדינה אחרת.") : `${broadcaster(E.host)} ${_t("כבר קיבלה פניות מכמה ערים.")}`}`,
      H(_t("ברשתות")),
      social('general', 3),
    ], { big: true, breaking: true, tags: [_t("פתיחת עונה")] });
  addNews('part', null, `${_t("ה-Big 5 של")} ${E.year}: ${E.big5.map(cname).join(', ')}`,
    `${_t("החמישייה הפותחת של השנה שעברה מקבלת כרטיס ישיר לגמר.")}`,
    [
      `${_t("כמו בכל שנה, חמש המדינות המובילות במהדורה הקודמת לא יצטרכו לעבור את חצאי הגמר. זה יתרון גדול – אבל גם לחץ: הן מופיעות מול הקהל רק פעם אחת, בגמר עצמו.")}`,
      POLL(_t("הניקוד בגמר הקודם"), E.big5.map((c, i) => [cname(c), prev.top[i] ? prev.top[i].pts : 0, c]), null),
      `${_t("המדינות האלו יופיעו בגמר הגדול ויצביעו באחד מחצאי הגמר לפי הגרלה.")}`,
      Q(pick(JOURNALISTS) + _t(", פרשן/ית"), pick([_t("היסטורית, להיות ב-Big 5 זה לא תמיד ברכה – אין חזרה גנרלית מול הקהל."), _t("אני צופה שלפחות שתיים מהחמש יישארו בצמרת גם השנה."), _t("הקהל אוהב אנדרדוגים. ה-Big 5 יצטרכו לעבוד קשה.")])),
    ], { list: E.big5, tags: ['Big 5'] });
}

// ---------- השחקן: השתתפות ----------
function newsPlayerConfirm(auto) {
  const E = S.edition, me = S.player, k = E.plan[me].kind;
  const title = k === 'debut' ? `${_t("היסטוריה:")} ${cname(me)} ${_t("תופיע לראשונה באירוויזיון!")}` : k === 'return' ? `${cname(me)} ${_t("חוזרת לאירוויזיון!")}` : E.host === me ? `${cname(me)} ${_t("מאשרת השתתפות כמדינה המארחת")}` : `${cname(me)} ${_t("מאשרת: נהיה ב")}${hostPlace()}`;
  addNews('part', me, title, `${broadcaster(me)} ${_t("אישרה רשמית את ההשתתפות ב")}${edName()}.`,
    [
      k === 'debut' ? `${_t("זו הפעם הראשונה ש")}${cname(me)} ${_t("שולחת נציג לתחרות – רגע היסטורי לתעשיית המוזיקה המקומית.")}` : k === 'return' ? `${_t("אחרי הפסקה,")} ${cname(me)} ${_t("חוזרת לבמה הגדולה.")}` : `${cname(me)} ${_t("תשתתף בתחרות פעם נוספת, אחרי")} ${S.counts[me] || 1} ${_t("השתתפויות בעבר.")}`,
      auto ? `${_t("כמדינה המארחת, ההשתתפות הייתה מובנת מאליה – והמשלחת עולה ישירות לגמר.")}` : `${_t("ההודעה הגיעה")} ${E.week} ${_t("שבועות לפני הגמר.")}`,
      Q(director(me), pick([_t("אנחנו לא באים להשתתף – אנחנו באים לנצח."), _t("זו החלטה שקיבלנו בשמחה גדולה. הקהל שלנו ראוי לזה."), _t("המשלחת כבר בעבודה. יש לנו תוכניות גדולות.")])),
      `${_t("שיטת הבחירה של הנציג תוכרז בקרוב.")}`,
      countryFacts(me),
      H(_t("תגובות")), social('hype', 3, { c: me }),
    ], { mine: true, big: k !== 'continue', tags: [_t("המשלחת שלך")] });
}
function newsPlayerWithdraw(reason, wasIn) {
  const E = S.edition, me = S.player;
  addNews('part', me, wasIn ? `${_t("הלם:")} ${cname(me)} ${_t("פורשת מהתחרות אחרי שכבר אישרה")}` : `${cname(me)} ${_t("לא תשתתף ב")}${edName()}`,
    `${broadcaster(me)} ${_t("הודיעה על פרישה. הסיבה:")} ${reason}.`,
    [
      `${broadcaster(me)} ${_t("פרסמה הודעה קצרה:")} ${cname(me)} ${_t("לא תשלח נציג ל")}${hostPlace()} ${_t("השנה.")}`,
      `${_t("הסיבה הרשמית:")} ${reason}.`,
      wasIn ? `${_t("ההחלטה מפתיעה במיוחד, כי")} ${cname(me)} ${_t("כבר אישרה השתתפות. האיגוד עשוי לגבות קנס על הפרישה המאוחרת.")}` : `${_t("ההחלטה התקבלה לפני המועד האחרון להרשמה, כך שלא צפוי קנס.")}`,
      Q(director(me), pick([_t("זו לא הייתה החלטה קלה. נחזור כשנהיה מוכנים."), _t("אנחנו מתנצלים בפני האוהדים. הדלת לא נסגרה."), _t("השנה אנחנו מתמקדים בדברים אחרים. נתראה בעתיד.")])),
      `${cname(me)} ${_t("עדיין תוכל לצפות בשידורים – אבל לא תצביע ולא תופיע.")}`,
      H(_t("תגובות האוהדים")), social('neg', 4, { c: me }),
    ], { mine: true, big: true, breaking: true, tags: [_t("פרישה")] });
}

// ---------- אירוח ----------
function newsHostBid() {
  const E = S.edition;
  const cities = shuffle(CMAP[E.host].cities).slice(0, Math.min(4, CMAP[E.host].cities.length));
  E.bidCities = cities;
  if (cities.length < 2) return;
  addNews('host', E.host, `${cities.length} ${_t("ערים נאבקות על אירוח")} ${edName()}`,
    `${broadcaster(E.host)} ${_t("חשפה את הערים שהגישו מועמדות – והמרוץ מתחמם.")}`,
    [
      `${_t("הערים שבמרוץ:")} ${cities.join(', ')}${_t(". כל עיר נדרשת להציג אולם עם לפחות 10,000 מקומות, מרכז עיתונאים לאלפי כתבים ומספיק חדרי מלון.")}`,
      H(_t("המועמדות")),
      LIST(cities.map(ci => `${ci} – ${pick([_t("הציעה את האולם הגדול במדינה"), _t("מבטיחה כפר אוהדים ענק בחוף"), _t("מדגישה תחבורה ציבורית חינם לאוהדים"), _t("הבטיחה תקציב עירוני חסר תקדים"), _t("מציעה אולם חדש שעוד לא נפתח")])}`)),
      Q(`${_t("ראש העיר")} ${cities[0]}`, pick([_t("אין עיר שמוכנה לזה יותר מאיתנו."), _t("נהפוך את העיר כולה לבמה אחת גדולה.")])),
      POLL(_t("סקר קוראים: איפה התחרות צריכה להיות?"), cities.map(ci => [ci, ri(5, 60)]), ri(2000, 40000)),
      `${_t("ההחלטה הסופית צפויה בעוד כמה שבועות.")}`,
    ], { list: [E.host], tags: [_t("עיר מארחת")] });
}
function newsHostCity(mine) {
  const E = S.edition;
  addNews('host', E.host, `${_t("רשמי:")} ${E.hostCity} ${_t("תארח את")} ${edName()}!`,
    `${_t("התחרות תתקיים ב")}${E.venue}${_t(". הסלוגן של השנה: \"")}${E.slogan}".`,
    [
      `${broadcaster(E.host)} ${_t("הודיעה הבוקר ש")}${E.hostCity} ${_t("נבחרה לארח את התחרות.")}`,
      FACTS(_t("התחרות במספרים"), [[_t("עיר"), E.hostCity], [_t("אולם"), E.venue], [_t("קיבולת משוערת"), `${ri(9, 18)},${ri(100, 999)} ${_t("מקומות")}`], [_t("סלוגן"), E.slogan], [_t("תאריך הגמר"), fmtDate(finalDate(E.year))], [_t("עיתונאים צפויים"), `${_t("כ-")}${ri(12, 20)}00`]]),
      `${_t("ההופעות של חצאי הגמר והגמר הגדול ייערכו כולן במקום, ובמהלך השבוע יוקם בעיר כפר אירוויזיון לאוהדים עם הופעות חינם.")}`,
      `${_t("הסלוגן הרשמי – \"")}${E.slogan}${_t("\" – ילווה את כל העיצוב הגרפי והגלויות של התחרות.")}`,
      mine ? `${_t("זו החלטה ראשונה גדולה למשלחת כמארחת.")}` : Q(director(E.host), pick([_t("אנחנו מוכנים לקבל את אירופה בזרועות פתוחות."), _t("זה יהיה המופע הגדול ביותר שראיתם."), _t("העיר הזאת נולדה בשביל זה.")])),
      H(_t("ברשתות")), social('general', 3),
    ], { mine, big: true, breaking: true, tags: [_t("עיר מארחת")] });
}
function newsTransfer(to) {
  const E = S.edition, me = S.player;
  addNews('host', me, `${_t("הפתעה:")} ${cname(me)} ${_t("מעבירה את אירוח התחרות ל")}${cname(to)}`,
    `${cname(to)} ${_t("תארח את")} ${edName()} ${_t("במקום הזוכה.")}`,
    [
      `${broadcaster(me)} ${_t("הודיעה שלא תארח את התחרות השנה, והאירוח עובר ל")}${cname(to)}.`,
      Q(director(me), _t("שקלנו את כל האפשרויות. זו ההחלטה הנכונה כדי שהתחרות תקבל את הבית הכי טוב שאפשר.")),
      Q(director(to), _t("קיבלנו את הבקשה בהתרגשות ובכבוד. נעשה הכל כדי להצדיק את האמון.")),
      `${cname(to)} ${_t("עולה אוטומטית לגמר הגדול כמדינה המארחת ותודיע על העיר המארחת בקרוב.")} ${cname(me)} ${_t("עדיין יכולה להשתתף כרגיל.")}`,
      H(_t("תגובות")), social('mixed', 3, { c: me }),
    ], { mine: true, big: true, breaking: true, list: [me, to], tags: [_t("עיר מארחת"), _t("המשלחת שלך")] });
}
function newsHostPrep(w) {
  const E = S.edition, h = E.host, hp = hostPlace();
  if (w === 38) addNews('host', h, `${_t("נחשף העיצוב הרשמי של")} ${edName()}`, `${_t("הלוגו, הצבעים והגרפיקה של התחרות ב")}${hp}.`,
    [`${broadcaster(h)} ${_t("חשפה את הזהות הוויזואלית של התחרות:")} ${pick([_t("גלים צבעוניים שמתחברים ללב"), _t("קווי אור שיוצרים את קו הרקיע של העיר"), _t("פרחים זוהרים בהשראת הטבע המקומי"), _t("תבנית גיאומטרית בהשראת אמנות עממית")])}.`, E.slogan ? `${_t("הסלוגן \"")}${E.slogan}${_t("\" יופיע בכל גלויה לפני ההופעות.")}` : _t("הסלוגן ייחשף בהמשך."), H(_t("תגובות")), social('mixed', 3)], { tags: [_t("הפקה")] });
  if (w === 26) addNews('host', h, `${_t("הכרטיסים לגמר נגמרו תוך")} ${ri(4, 40)} ${_t("דקות")}`, `${_t("ביקוש שיא: יותר מ-")}${ri(2, 9)}${_t("00 אלף אנשים בתור הווירטואלי.")}`,
    [`${_t("מכירת הכרטיסים לשבוע התחרות נפתחה הבוקר – והאתר קרס כמעט מיד.")}`, STATS([[_t("כרטיסים שנמכרו"), `${ri(70, 120)} ${_t("אלף")}`], [_t("זמן עד אזילה"), `${ri(4, 40)} ${_t("דק'")}`], [_t("אנשים בתור"), `${ri(200, 900)} ${_t("אלף")}`]]), `${_t("עוד כרטיסים יימכרו לחזרות הגנרליות בהמשך.")}`, social('neg', 2), social('hype', 1)], { tags: [_t("הפקה")] });
  if (w === 20 && !E.presenters) { const p1 = personName(h), p2 = personName(pick(participants(true)) || h); E.presenters = [p1, p2];
    addNews('host', h, `${_t("אלה המנחים של")} ${edName()}`, `${p1} ${_t("ו-")}${p2} ${_t("יובילו את שלושת המופעים.")}`,
      [`${broadcaster(h)} ${_t("הכריזה על צמד המנחים:")} ${p1}, ${pick([_t("שחקנית מוכרת"), _t("מגיש טלוויזיה ותיק"), _t("זמרת מצליחה"), _t("קומיקאי פופולרי")])}${_t(", ו-")}${p2}, ${pick([_t("זוכה תחרות לשעבר"), _t("כוכב/ת רשת"), _t("מגיש/ה רדיו אהוב/ה")])}.`, Q(p1, _t("אני חולם/ת על הרגע הזה מאז שהייתי ילד/ה מול הטלוויזיה.")), social('hype', 3)], { tags: [_t("הפקה")] }); }
  if (w === 17) addNews('host', h, `${_t("ככה תיראה הבמה ב")}${hp}`, `${_t("הדמיות ראשונות של הבמה פורסמו.")}`,
    [`${_t("עיצוב הבמה כולל")} ${pick([_t("מסך LED באורך 60 מטר"), _t("מסלול ריצה מעל הקהל"), _t("פלטפורמה מסתובבת במרכז"), _t("מפלי אור ומים")])}, ${pick([_t("גשר מתרומם"), _t("מעליות במה מתחת לרצפה"), _t("קירות שקופים")])} ${_t("ו-")}${pick([_t("2,000 גופי תאורה"), _t("מערכת לייזרים חדשה"), _t("מסכים שקופים בהיקף מלא")])}.`, Q(`${personName(h)}${_t(", מעצב/ת הבמה")}`, _t("רצינו במה שכל משלחת תוכל להפוך לעולם שלה.")), social('hype', 2)], { tags: [_t("הפקה")] });
  if (w === 8) addNews('host', h, `${_t("נחשפו מופעי הביניים של")} ${edName()}`, `${_t("זוכים לשעבר יחזרו לבמה.")}`,
    [`${_t("בגמר הגדול יופיעו")} ${pick([_t("שלושה זוכים לשעבר במחרוזת"), _t("הזוכה של השנה שעברה עם שיר חדש"), _t("תזמורת סימפונית עם מחרוזת להיטי תחרות")])}.`, `${_t("בחצאי הגמר:")} ${pick([_t("מופע ריקוד מסורתי מקומי"), _t("מחווה לשירי התחרות משנות ה-90"), _t("קטע קומי של המנחים")])}.`, social('hype', 2)], { tags: [_t("הפקה")] });
  if (w === 3) addNews('host', h, `${_t("כפר האירוויזיון ב")}${E.hostCity || cname(h)} ${_t("נפתח")}`, `${_t("עשרות אלפי אוהדים כבר בעיר.")}`,
    [`${_t("הכפר כולל במה מרכזית, מסכי ענק, דוכני אוכל מכל המדינות המשתתפות ואזור \"קריוקי אירוויזיון\".")}`, STATS([[_t("אוהדים ביום הראשון"), `${ri(15, 60)} ${_t("אלף")}`], [_t("הופעות בכפר"), ri(40, 90)], [_t("דוכנים"), ri(60, 150)]]), social('hype', 3)], { tags: [_t("הפקה")] });
}

// ---------- השתתפות ----------
const WITHDRAW_REASONS = [_t("קשיים תקציביים"), _t("תוצאות מאכזבות בשנים האחרונות"), _t("שינויים ברשות השידור"), _t("חוסר עניין של הקהל המקומי"), _t("עומס בלוח השידורים"), _t("מחאה על חוקי התחרות")];
function newsParticipation(c) {
  const E = S.edition, pl = E.plan[c], n = cname(c);
  const fx = countryFacts(c);
  if (pl.kind === 'withdraw') {
    const reason = pick(WITHDRAW_REASONS);
    addNews('part', c, pick([`${n} ${_t("פורשת מהתחרות")}`, `${_t("רשמי:")} ${n} ${_t("לא תהיה ב")}${hostPlace()}`, `${_t("מכה לאוהדים:")} ${n} ${_t("פורשת מ")}${edName()}`]),
      `${broadcaster(c)} ${_t("הודיעה שלא תשתתף ב")}${edName()}${_t(". הסיבה:")} ${reason}.`,
      [`${_t("ההודעה הגיעה")} ${E.week} ${_t("שבועות לפני הגמר. הסיבה הרשמית:")} ${reason}.`, Q(director(c), pick([_t("אנחנו נמשיך לעקוב ונבחן את המצב בשנה הבאה."), _t("זו החלטה כואבת, אבל נכונה לעכשיו."), _t("הדלת לא נסגרה. נחזור.")])),
        `${n} ${_t("השתתפה בתחרות")} ${S.counts[c] || 1} ${_t("פעמים עד היום. בשנה שעברה:")} ${lastResult(c)}.`, fx, H(_t("תגובות")), social('neg', 3, { c })], { tags: [_t("פרישה")] });
  } else if (pl.kind === 'debut') {
    addNews('part', c, pick([`${_t("הופעת בכורה:")} ${n} ${_t("מצטרפת לאירוויזיון לראשונה!")}`, `${_t("היסטוריה:")} ${n} ${_t("בדרך לבמה הגדולה")}`, `${_t("מדינה חדשה!")} ${n} ${_t("תופיע לראשונה")}`]),
      `${_t("מדינה חדשה על המפה –")} ${n} ${_t("תשלח נציג לתחרות בפעם הראשונה.")}`,
      [`${broadcaster(c)} ${_t("הצטרפה לאיגוד השידור ואישרה השתתפות ב")}${edName()}.`, Q(director(c), pick([_t("זה חלום שמתגשם לכל המדינה."), _t("אנחנו באים כדי להפתיע."), _t("העולם עומד להכיר את המוזיקה שלנו.")])),
        H(_t("מה אנחנו יודעים על הסצנה המוזיקלית")), `${n} ${_t("מאזור")} ${REGION_NAMES[CMAP[c].r]}. ${pick([_t("הסצנה המקומית חזקה במיוחד בפופ ובמוזיקה עממית."), _t("זמרים מקומיים כבר הביעו עניין ברשתות."), _t("הרדיו הלאומי פתח קול קורא לכותבים.")])}`,
        fx, H(_t("ברשתות")), social('hype', 3, { c })], { big: true, tags: [_t("בכורה")] });
  } else if (pl.kind === 'return') {
    addNews('part', c, pick([`${n} ${_t("חוזרת לאירוויזיון!")}`, `${_t("הקאמבק של השנה:")} ${n} ${_t("חוזרת")}`, `${_t("אחרי הפסקה:")} ${n} ${_t("שוב על הבמה")}`]), `${_t("אחרי היעדרות,")} ${n} ${_t("אישרה שתחזור לבמה.")}`,
      [`${broadcaster(c)} ${_t("הודיעה על החזרה לתחרות, צעד שהאוהדים ציפו לו זמן רב.")}`, Q(director(c), pick([_t("התגעגענו לבמה הזאת."), _t("הגיע הזמן לחזור בגדול."), _t("הקהל שלנו ביקש – ואנחנו הקשבנו.")])), fx, social('hype', 2, { c })], { tags: [_t("חזרה")] });
  } else if (pl.kind === 'continue') {
    addNews('part', c, `${n} ${_t("מאשרת השתתפות ב")}${edName()}`, `${broadcaster(c)} ${_t("אישרה שתהיה ב")}${hostPlace()}.`,
      [`${n} ${_t("תשתתף שוב בתחרות – השתתפות מספר")} ${(S.counts[c] || 0) + 1}${_t(". בשנה שעברה:")} ${lastResult(c)}.`, Q(hod(c), pick([_t("אנחנו כבר עובדים על משהו גדול."), _t("הפעם אנחנו רוצים את הטופ 10."), _t("פרטים על הבחירה – בקרוב.")])), fx], { tags: [_t("השתתפות")] });
  }
}
function newsDeadline() {
  const E = S.edition;
  for (const c of Object.keys(E.plan)) { const pl = E.plan[c]; if (!pl.announced && pl.kind !== 'none' && !pl.isPlayer) pl.announced = true; }
  const parts = participants(true);
  const deb = parts.filter(c => E.plan[c].kind === 'debut'), ret = parts.filter(c => E.plan[c].kind === 'return');
  const wd = Object.keys(E.plan).filter(c => E.plan[c].kind === 'withdraw' && E.plan[c].decision === 'no');
  const byRegion = {};
  parts.forEach(c => { const r = REGION_NAMES[CMAP[c].r]; byRegion[r] = (byRegion[r] || 0) + 1; });
  addNews('part', null, `${_t("הרשימה הסופית:")} ${parts.length} ${_t("מדינות ב")}${edName()}`,
    `${_t("המועד האחרון להרשמה עבר.")} ${deb.length} ${_t("הופעות בכורה,")} ${ret.length} ${_t("חזרות ו-")}${wd.length} ${_t("פרישות.")}`,
    [
      `${_t("איגוד השידור פרסם את רשימת המשתתפות הרשמית:")} ${parts.length} ${_t("מדינות יופיעו ב")}${hostPlace()}.`,
      STATS([[_t("משתתפות"), parts.length], [_t("בכורה"), deb.length], [_t("חוזרות"), ret.length], [_t("פרשו"), wd.length]]),
      H(_t("הופעות בכורה")), deb.length ? deb.map(cname).join(', ') : _t("השנה אין הופעות בכורה."),
      H(_t("חוזרות")), ret.length ? ret.map(cname).join(', ') : _t("השנה אין מדינות חוזרות."),
      H(_t("פרשו")), wd.length ? wd.map(cname).join(', ') : _t("אף מדינה לא פרשה השנה."),
      POLL(_t("משתתפות לפי אזור"), Object.entries(byRegion).sort((a, b) => b[1] - a[1]).map(([r, n]) => [r, n]), null),
    ], { big: true, list: parts, tags: [_t("רשימה סופית")] });
}

// ---------- בחירת נציג ----------
function methodText(m) { return m === 'internal' ? _t("בחירה פנימית") : m === 'nf1' ? _t("גמר ארצי שבוחר אמן ושיר") : _t("גמר ארצי שבוחר רק אמן"); }
function newsMethod(c) {
  const E = S.edition, pl = E.plan[c], n = cname(c);
  if (pl.method === 'internal') {
    addNews('select', c, `${n} ${_t("תבחר את הנציג בבחירה פנימית")}`, `${broadcaster(c)} ${_t("תבחר בעצמה את האמן והשיר – בלי גמר ארצי.")}`,
      [`${_t("הוועדה המוזיקלית של")} ${broadcaster(c)} ${_t("כבר החלה לקבל הצעות מחברות תקליטים ומאמנים.")}`, Q(hod(c), pick([_t("יש לנו כבר כמה שמות גדולים על השולחן."), _t("אנחנו מחפשים מישהו שיגרום לאירופה לעצור."), _t("השנה אנחנו הולכים על זה בכל הכוח.")])),
        H(_t("למה בחירה פנימית?")), pick([_t("בשנים האחרונות בחירות פנימיות הביאו תוצאות טובות יותר למדינות רבות."), _t("הגמר הארצי האחרון היה יקר מדי ונגמר בתוצאה מאכזבת."), _t("כך אפשר לשכנע כוכבים גדולים שלא רוצים להתחרות בבית.")]),
        `${_t("החשיפה צפויה בסביבות")} ${fmtDate(weekDate(pl.artistWeek))}.`, social('mixed', 2, { c })], { tags: [_t("בחירה פנימית")] });
  } else {
    addNews('select', c, `${n} ${_t("מכריזה על הגמר הארצי \"")}${pl.nfName}"`, `${methodText(pl.method)} ${_t("– הגמר ייערך ב-")}${fmtDate(weekDate(pl.nfWeek))}.`,
      [`${broadcaster(c)} ${_t("מחזירה את ההחלטה לידי הקהל:")} ${pl.method === 'nf1' ? _t("הגמר הארצי יקבע גם את האמן וגם את השיר.") : _t("הגמר יקבע רק את האמן, והשיר ייבחר אחר כך בבחירה פנימית.")}`,
        FACTS(`"${pl.nfName}"`, [[_t("סוג"), methodText(pl.method)], [_t("תאריך"), fmtDate(weekDate(pl.nfWeek))], [_t("הצבעה"), _t("50% שופטים, 50% קהל")], [_t("מנחה"), personName(c)]]),
        `${_t("ההרשמה לאמנים נפתחה, ואת המתמודדים יחשפו בהמשך.")}`, social('hype', 2, { c })], { tags: [_t("גמר ארצי")] });
  }
}
function newsNfLineup(c) {
  const E = S.edition, pl = E.plan[c], e = ensureBotEntry(c);
  const size = ri(6, 10);
  pl.lineup = shuffle([e.artist, ...Array.from({ length: size - 1 }, () => genArtist(c))]);
  addNews('select', c, `${IS_EN ? `${size} contestants revealed for "` : `${_t("נחשפו")} ${size} ${_t("המתמודדים של \"")}`}${pl.nfName}"`, `${cname(c)} ${_t("פרסמה את רשימת המתמודדים לגמר הארצי.")}`,
    [`${broadcaster(c)} ${_t("חשפה את האמנים שיתחרו על הכרטיס ל")}${hostPlace()}:`, LIST(pl.lineup.map(a => `${a} – ${pick([_t("זמר/ת פופ מצליח/ה"), _t("להקה עולה"), _t("משתתף/ת ריאליטי לשעבר"), _t("כותב/ת שירים ותיק/ה"), _t("כוכב/ת טיקטוק"), _t("אמן/ית אינדי")])}`)),
      POLL(_t("סקר האוהדים: מי ייצג?"), pl.lineup.slice(0, 5).map(a => [a, ri(4, 40)]), ri(1000, 20000)),
      `${_t("הגמר עצמו ייערך ב-")}${fmtDate(weekDate(pl.nfWeek))}.`], { tags: [_t("גמר ארצי")] });
}
function newsNfResult(c) {
  const E = S.edition, pl = E.plan[c], e = ensureBotEntry(c);
  e.revealedArtist = true;
  if (pl.method === 'nf1') e.revealedSong = true;
  const others = pl.lineup ? pl.lineup.filter(a => a !== e.artist) : [genArtist(c), genArtist(c)];
  const rows = [[e.artist, ri(140, 220)], ...shuffle(others).slice(0, 4).map(a => [a, ri(40, 135)])];
  addNews('select', c, pl.method === 'nf1' ? `${e.artist} ${_t("תייצג את")} ${cname(c)} ${_t("עם")} ${q(e.song)}` : `${e.artist} ${_t("זכה/תה ב\"")}${pl.nfName}"`,
    `${_t("הגמר הארצי של")} ${cname(c)} ${_t("הסתיים –")} ${e.artist} ${_t("ניצח/ה בשילוב קולות השופטים והקהל.")}`,
    [
      `${_t("לאחר ערב מותח,")} ${e.artist} ${pl.method === 'nf1' ? `${_t("ניצח/ה עם השיר")} ${q(e.song)} (${GMAP[e.genre].n})` : _t("ניצח/ה")} ${_t("ויטוס/תטוס ל")}${hostPlace()}.`,
      POLL(`${_t("תוצאות \"")}${pl.nfName}${_t("\" (נקודות)")}`, rows, null),
      Q(e.artist, pick([_t("אני עדיין לא מאמין/ה. תודה לכל מי שהצביע!"), _t("אנחנו הולכים לנצח את כל אירופה."), _t("זה בשבילכם, כל מי שהאמין בי.")])),
      pl.method === 'nf2' ? `${_t("השיר שיבוצע בתחרות ייבחר בשבועות הקרובים.")}` : `${_t("השיר מבוצע ב")}${LMAP[e.lang].n}${_t(", עם קונספט במה של")} ${SMAP[e.staging].n}.`,
      H(_t("תגובות")), social('mix', 4, { c, a: e.artist, s: e.song }),
    ], { big: pl.method === 'nf1', tags: [_t("גמר ארצי"), _t("תוצאות")] });
}
function newsRumor(c) {
  const E = S.edition, e = ensureBotEntry(c);
  const right = chance(.65), name = right ? e.artist : genArtist(c);
  E.rumors = E.rumors || []; E.rumors.push({ c, name, right });
  addNews('rumor', c, pick([`${_t("שמועה:")} ${name} ${_t("בדרך לייצג את")} ${cname(c)}?`, `${_t("מקורות:")} ${name} ${_t("במגעים מתקדמים עם")} ${broadcaster(c)}`, `${_t("בלעדי:")} ${name} ${_t("נראה/תה יוצא/ת מבניין רשות השידור")}`]),
    `${broadcaster(c)} ${_t("מסרבת להגיב – אבל הרמזים מצטברים.")}`,
    [`${_t("לפי מקורות בתעשיית המוזיקה של")} ${cname(c)}, ${name} ${pick([_t("נפגש/ה השבוע עם הוועדה המוזיקלית"), _t("הקליט/ה שיר באולפן שקשור לרשות השידור"), _t("ביטל/ה הופעות בחודש מאי")])}.`,
      Q(`${_t("דובר/ת")} ${broadcaster(c)}`, _t("אנחנו לא מגיבים לשמועות. ההכרזה תגיע בזמן.")), `${name} ${_t("עצמו/ה פרסם/ה ברשתות")} ${pick([_t("אימוג׳י של מיקרופון ודגל"), _t("תמונה מהאולפן בלי מילים"), _t("רק \"בקרוב...\"")])}.`,
      H(_t("האוהדים מנחשים")), social('mix', 4, { c, a: name })], { tags: [_t("שמועה")] });
}
function newsInternalArtist(c, withSong) {
  const E = S.edition, e = ensureBotEntry(c);
  e.revealedArtist = true;
  if (withSong) e.revealedSong = true;
  const rum = (E.rumors || []).find(r => r.c === c && r.name);
  addNews(withSong ? 'songs' : 'select', c, withSong ? `${cname(c)}: ${e.artist} ${_t("עם")} ${q(e.song)}` : `${e.artist} ${_t("תייצג את")} ${cname(c)}`,
    withSong ? `${broadcaster(c)} ${_t("חשפה גם את האמן וגם את השיר.")}` : `${broadcaster(c)} ${_t("חשפה את בחירתה הפנימית.")}`,
    [
      `${_t("אחרי חודשים של")} ${rum ? _t("שמועות") : _t("סודיות")}, ${broadcaster(c)} ${_t("אישרה:")} ${e.artist} ${_t("ייצג/תייצג את")} ${cname(c)} ${_t("ב")}${hostPlace()}.${rum ? (rum.right ? _t(" השמועות התבררו כנכונות.") : ` ${_t("השמועות על")} ${rum.name} ${_t("התבררו כשגויות.")}`) : ''}`,
      withSong ? `${_t("השיר")} ${q(e.song)} ${_t("הוא")} ${GMAP[e.genre].n} ${_t("ב")}${LMAP[e.lang].n}.` : `${_t("השיר ייחשף בהמשך.")}`,
      Q(e.artist, pick([_t("זה הכבוד הגדול של חיי."), _t("יש לנו משהו מיוחד בשבילכם."), _t("אני מוכן/ה לבמה הכי גדולה בעולם.")])),
      Q(hod(c), pick([_t("זו הייתה ההחלטה הכי קלה שקיבלנו."), _t("ברגע ששמענו את ההקלטה, ידענו.")])),
      countryFacts(c), H(_t("תגובות")), social('mix', 4, { c, a: e.artist, s: e.song }),
    ], { tags: [_t("בחירה פנימית")] });
}
function songReview(e) {
  const score = clamp(Math.round((juryAppeal(e) + teleAppeal(e)) / 2 / 10 + rnd(-1.5, 1.5)), 2, 10);
  return { score, text: score >= 8 ? _t("מועמד אמיתי לניצחון.") : score >= 6 ? _t("שיר יציב שאמור לעבור לגמר.") : score >= 4 ? _t("יצטרך הופעה חזקה כדי לבלוט.") : _t("קשה לראות את זה עובר את חצי הגמר.") };
}
function newsSongReveal(c) {
  const E = S.edition, e = ensureBotEntry(c);
  e.revealedSong = true; e.revealedArtist = true;
  const rv = songReview(e);
  addNews('songs', c, pick([`${_t("השיר של")} ${cname(c)}: ${q(e.song)}`, `${e.artist} ${_t("חושף/ת את")} ${q(e.song)}`, `${_t("שמענו:")} ${q(e.song)} ${_t("של")} ${cname(c)}`]), `${e.artist} ${_t("חשף/ה את השיר שיבוצע ב")}${hostPlace()}.`,
    [
      `${_t("השיר")} ${q(e.song)} ${_t("הוא")} ${GMAP[e.genre].n} ${_t("ב")}${LMAP[e.lang].n}${_t(", עם קונספט במה של")} ${SMAP[e.staging].n}.`,
      H(_t("הביקורת שלנו")), `${_t("ציון:")} ${rv.score}/10. ${rv.text} ${pick([_t("הפזמון נדבק אחרי האזנה אחת."), _t("ההפקה מודרנית ומבריקה."), _t("הקול של האמן/ית הוא נקודת החוזק."), _t("יש פה רגע של שינוי סולם שיעיף את הקהל."), _t("הבית הראשון קצת איטי.")])}`,
      e.genre === E.trend ? `${_t("השיר תואם בדיוק את הטרנד של השנה (")}${GMAP[e.genre].n}${_t(") – וזה עשוי לעזור בהצבעת הקהל.")}` : '',
      Q(e.artist, pick([_t("כתבתי את השיר הזה בלילה אחד."), _t("זה השיר הכי אישי שלי."), _t("חכו לראות מה נעשה על הבמה.")])),
      H(_t("ברשתות")), social(rv.score >= 7 ? 'hype' : rv.score <= 4 ? 'neg' : 'mix', 4, { c, a: e.artist, s: e.song }),
    ].filter(Boolean), { tags: [_t("חשיפת שיר"), GMAP[e.genre].n] });
}
function newsVideo(c) {
  const E = S.edition, e = ensureBotEntry(c);
  if (!e.revealedSong) return;
  const views = ri(80, 2500);
  addNews('songs', c, `${_t("הקליפ של")} ${cname(c)} ${_t("יצא –")} ${views >= 1000 ? (views / 1000).toFixed(1) + _t(" מיליון") : views + _t(" אלף")} ${_t("צפיות ב-24 שעות")}`, `${e.artist} ${_t("שחרר/ה קליפ רשמי ל")}${q(e.song)}.`,
    [`${_t("הקליפ צולם")} ${pick([_t("במדבר בזריחה"), _t("בטירה עתיקה"), _t("בתחנת רכבת נטושה"), _t("מתחת למים"), _t("בעיר הבירה בלילה")])} ${_t("ו")}${pick([_t("מלא אפקטים"), _t("צולם בשוט אחד"), _t("כולל מאות ניצבים"), _t("בשחור-לבן")])}.`,
      STATS([[_t("צפיות"), `${views}K`], [_t("לייקים"), `${ri(5, 90)}K`], [_t("תגובות"), `${ri(1, 20)}K`]]), social('mix', 3, { c, a: e.artist, s: e.song })], { tags: [_t("קליפ")] });
}
function newsInterview(c) {
  const E = S.edition, e = ensureBotEntry(c);
  if (!e.revealedArtist) return;
  addNews('interview', c, `${_t("ראיון:")} ${e.artist} – "${pick([_t("אני לא מפחד/ת מהבמה, אני מפחד/ת מהשקט"), _t("כל החיים התכוננתי לשלוש הדקות האלה"), _t("אנחנו לא באים בשביל המקום – באים בשביל הרגע")])}"`,
    `${_t("שיחה עם הנציג/ה של")} ${cname(c)} ${_t("לקראת")} ${edName()}.`,
    [
      `${_t("פגשנו את")} ${e.artist} ${pick([_t("בבית קפה קטן בבירה"), _t("בהפסקה בין חזרות"), _t("בשיחת וידאו מהאולפן")])}.`,
      H(_t("איך הכל התחיל?")), Q(e.artist, pick([_t("התחלתי לשיר במקהלה של בית הספר."), _t("אמא שלי לקחה אותי לכל תחרות כישרונות אפשרית."), _t("הייתי מצלם/ת את עצמי שר/ה בחדר והעליתי לרשת.")])),
      H(_t("מה הקהל יראה על הבמה?")), Q(e.artist, pick([_t("אני לא יכול/ה לגלות הכל, אבל יהיה רגע שאף אחד לא ישכח."), _t("הכל סובב סביב הקול. בלי גימיקים."), _t("הרבה אור, הרבה אנרגיה, והפתעה אחת גדולה.")])),
      H(_t("מי המתחרים המסוכנים?")), Q(e.artist, `${pick([_t("אני מאוד אוהב/ת את"), _t("אני מעריץ/ה את"), _t("מי שמפחיד אותי זה")])} ${cname(pick(participants(true).filter(x => x !== c)) || c)}.`),
      H(_t("ומה החלום?")), Q(e.artist, pick([_t("להחזיר את התחרות הביתה."), _t("טופ 10. ואז נראה."), _t("שאנשים ישירו את השיר שלי ברחובות.")])),
    ], { tags: [_t("ראיון")] });
}

// ---------- השחקן: בחירת נציג ----------
function newsPlayerMethod() {
  const E = S.edition, my = E.my, me = S.player;
  if (my.method === 'internal') {
    addNews('select', me, `${cname(me)} ${_t("תבחר את הנציג בבחירה פנימית")}`, `${_t("ההחלטה התקבלה: אין גמר ארצי השנה.")}`,
      [`${broadcaster(me)} ${_t("תבחר בעצמה את האמן והשיר.")}`, Q(director(me), _t("אנחנו רוצים שליטה מלאה על כל פרט – מהשיר ועד הבמה.")), `${_t("החשיפה צפויה עד המועד האחרון להגשת שירים.")}`, social('mixed', 3, { c: me })], { mine: true, tags: [_t("המשלחת שלך")] });
  } else {
    addNews('select', me, `${cname(me)} ${_t("מכריזה על הגמר הארצי \"")}${my.nfName}"`, `${methodText(my.method)} ${_t("– הגמר ייערך ב-")}${fmtDate(weekDate(my.nfWeek))}.`,
      [`${broadcaster(me)} ${_t("תיתן לקהל לבחור.")}`, FACTS(`"${my.nfName}"`, [[_t("סוג"), methodText(my.method)], [_t("תאריך"), fmtDate(weekDate(my.nfWeek))], [_t("מתמודדים"), String(my.nfSize)], [_t("הצבעה"), my.nfVote || _t("שופטים + קהל")]]), social('hype', 3, { c: me })], { mine: true, tags: [_t("המשלחת שלך"), _t("גמר ארצי")] });
  }
}
function newsPlayerLineup() {
  const my = S.edition.my, me = S.player;
  addNews('select', me, `${IS_EN ? `${my.lineup.length} contestants revealed for "` : `${_t("נחשפו")} ${my.lineup.length} ${_t("המתמודדים של \"")}`}${my.nfName}"`, `${cname(me)} ${_t("פרסמה את רשימת המתמודדים.")}`,
    [`${_t("המתמודדים:")}`, LIST(my.lineup.map(e => my.method === 'nf1' ? `${e.artist} – ${q(e.song)} (${GMAP[e.genre].n})` : e.artist)),
      POLL(_t("סקר האוהדים: מי ינצח?"), my.lineup.slice(0, 6).map(e => [e.artist, ri(3, 40)]), ri(1000, 30000)),
      `${_t("מי יזכה? נגלה ב-")}${fmtDate(weekDate(my.nfWeek))}.`], { mine: true, tags: [_t("המשלחת שלך"), _t("גמר ארצי")] });
}
function newsPlayerNfResult(rows) {
  const my = S.edition.my, me = S.player, w = my.lineup[rows[0].i], s = my.lineup[rows[1].i];
  addNews('select', me, my.method === 'nf1' ? `${w.artist} ${_t("תייצג את")} ${cname(me)} ${_t("עם")} ${q(w.song)}!` : `${w.artist} ${_t("זכה/תה ב\"")}${my.nfName}"!`,
    `${w.artist} ${_t("ניצח/ה בגמר הארצי עם")} ${rows[0].total} ${_t("נקודות.")}`,
    [rows[0].jury && rows[0].tele ? `${_t("ניקוד:")} ${rows[0].jury} ${_t("משופטים ו-")}${rows[0].tele} ${_t("מהקהל (")}${rows[0].pct.toFixed(1)}${_t("% מהקולות).")}` : `${_t("ניקוד:")} ${rows[0].total}`,
      POLL(_t("התוצאות המלאות"), rows.map(r => [my.lineup[r.i].artist, r.total]), null),
      `${_t("במקום השני:")} ${s.artist} ${_t("עם")} ${rows[1].total} ${_t("נקודות.")}`, Q(w.artist, _t("אין לי מילים. ניפגש על הבמה הגדולה!")),
      my.method === 'nf2' ? _t("עכשיו נשאר לבחור את השיר.") : `${_t("השיר:")} ${q(w.song)} (${GMAP[w.genre].n}).`, social('mix', 4, { c: me, a: w.artist, s: w.song })], { mine: true, big: true, breaking: true, tags: [_t("המשלחת שלך"), _t("גמר ארצי")] });
}
function newsPlayerSong() {
  const me = S.player, e = S.edition.entries[me], rv = songReview(e);
  addNews('songs', me, `${_t("השיר של")} ${cname(me)}: ${q(e.song)}`, `${e.artist} ${_t("יבצע/תבצע")} ${GMAP[e.genre].n} ${_t("ב")}${LMAP[e.lang].n}.`,
    [`${S.edition.my.redo ? _t("זה השיר החדש, אחרי שהקודם בוטל. קונספט הבמה:") : _t("השיר נבחר בבחירה פנימית אחרי הגמר הארצי. קונספט הבמה:")} ${SMAP[e.staging].n}.`, H(_t("הביקורת שלנו")), `${_t("ציון:")} ${rv.score}/10. ${rv.text}`, social(rv.score >= 7 ? 'hype' : 'mix', 4, { c: me, a: e.artist, s: e.song })], { mine: true, tags: [_t("המשלחת שלך")] });
}
function newsPlayerInternal() {
  const me = S.player, e = S.edition.entries[me], rv = songReview(e);
  addNews('songs', me, `${cname(me)}: ${e.artist} ${_t("עם")} ${q(e.song)}`, `${_t("הבחירה הפנימית נחשפה!")}`,
    [`${broadcaster(me)} ${_t("חשפה את הנציג:")} ${e.artist}.`, `${_t("השיר")} ${q(e.song)} ${_t("הוא")} ${GMAP[e.genre].n} ${_t("ב")}${LMAP[e.lang].n}${_t(", עם במה של")} ${SMAP[e.staging].n}.`,
      H(_t("הביקורת שלנו")), `${_t("ציון:")} ${rv.score}/10. ${rv.text}`, Q(e.artist, _t("אני כל כך גאה לייצג את המדינה שלי.")), countryFacts(me), social(rv.score >= 7 ? 'hype' : 'mix', 4, { c: me, a: e.artist, s: e.song })], { mine: true, big: true, breaking: true, tags: [_t("המשלחת שלך")] });
}

// ---------- כללי ----------
function newsTrend() {
  const E = S.edition, g = GMAP[E.trend];
  addNews('analysis', null, `${_t("הטרנד של השנה:")} ${g.n}`, `${_t("מומחים צופים ש")}${g.n} ${_t("יהיה הסגנון החם של")} ${edName()}.`,
    [`${_t("ניתוח של המצעדים ברחבי העולם מראה עלייה חדה בפופולריות של")} ${g.n}.`, POLL(_t("סגנונות מובילים בסטרימינג"), shuffle(GENRES).slice(0, 5).map(x => [x.n, x.id === E.trend ? 40 : ri(8, 30)]).sort((a, b) => b[1] - a[1]), null),
      `${_t("שירים בסגנון הזה צפויים לקבל יתרון בהצבעת הקהל, ובמידה פחותה גם אצל השופטים.")}`, Q(pick(JOURNALISTS) + _t(", פרשן/ית מוזיקה"), _t("מי שיקפוץ על הטרנד בזמן – ירוויח. מי שיאחר – יישמע כמו חיקוי."))], { tags: [_t("טרנדים")] });
}
function newsAllocation() {
  const E = S.edition, me = S.player, s = E.semis;
  const auto1 = Object.keys(s.voteIn).filter(c => s.voteIn[c] === 1), auto2 = Object.keys(s.voteIn).filter(c => s.voteIn[c] === 2);
  const mine = playerIn() ? `${cname(me)} ${s[1].includes(me) ? _t("תופיע בחצי הגמר הראשון") : s[2].includes(me) ? _t("תופיע בחצי הגמר השני") : `${_t("עולה ישירות לגמר ותצביע בחצי גמר")} ${s.voteIn[me]}`}.` : `${cname(me)} ${_t("לא משתתפת השנה.")}`;
  const sem = n => { const o = (E.odds && E.odds.length ? E.odds : computeOdds()).filter(x => s[n].includes(x.c)).slice(0, 3); return o.length ? `${_t("הפייבוריטיות בחצי הזה:")} ${o.map(x => cname(x.c)).join(', ')}.` : ''; };
  addNews('draw', null, `${_t("הגרלת חצאי הגמר: הנה החלוקה")}`, `${s[1].length} ${_t("מדינות בחצי הגמר הראשון,")} ${s[2].length} ${_t("בשני.")} ${mine}`,
    [
      `${_t("ההגרלה התקיימה ב")}${hostPlace()}${_t(". המדינות חולקו לסלים לפי אזורים כדי לצמצם הצבעות שכנים.")}`,
      H(_t("חצי גמר 1")), s[1].map(cname).join(', ') + '.', sem(1), `${_t("מצביעות גם:")} ${auto1.map(cname).join(', ') || '—'}.`,
      H(_t("חצי גמר 2")), s[2].map(cname).join(', ') + '.', sem(2), `${_t("מצביעות גם:")} ${auto2.map(cname).join(', ') || '—'}.`,
      H(_t("ומה איתנו?")), mine,
      Q(pick(JOURNALISTS) + _t(", פרשן/ית"), s[1].length > s[2].length ? _t("חצי הגמר הראשון נראה כמו \"חצי גמר המוות\" השנה.") : _t("השני צפוף יותר – כל טעות קטנה תעלה ביוקר.")),
    ], { big: true, tags: [_t("הגרלה")] });
}
function newsOdds(w) {
  const odds = computeOdds().slice(0, 10);
  if (!odds.length) return;
  const me = S.player, mr = oddsRank(me);
  addNews('odds', odds[0].c, pick([`${_t("סוכנויות ההימורים:")} ${cname(odds[0].c)} ${_t("הפייבוריטית")}`, `${cname(odds[0].c)} ${_t("בראש טבלת ההימורים")}`, `${_t("מי תנצח?")} ${cname(odds[0].c)} ${_t("מובילה ב-")}${odds[0].chance}%`]), `${w} ${_t("שבועות לגמר – כך נראית הצמרת.")}`,
    [`${_t("לפי ממוצע סוכנויות ההימורים, אלה המדינות עם הסיכוי הגבוה ביותר לנצח:")}`,
      POLL(_t("סיכויי זכייה"), odds.map(o => [cname(o.c), o.chance, o.c]), null),
      mr ? `${cname(me)} ${_t("נמצאת כרגע במקום")} ${mr} ${_t("אצל המהמרים.")}` : playerIn() ? `${cname(me)} ${_t("עדיין לא בטבלה – השיר לא נחשף.")}` : '',
      Q(pick(JOURNALISTS) + _t(", כתב/ת ההימורים"), pick([_t("ההימורים טעו לא פעם. החזרות ישנו הכל."), _t("פער כזה בצמרת הוא נדיר – אבל לא סופי."), _t("שימו עין על המקומות 4–8. משם מגיעות ההפתעות.")])),
    ].filter(Boolean), { list: odds.map(o => o.c), tags: [_t("הימורים")] });
}
function newsFanPoll(w) {
  const E = S.edition;
  const pool = participants(true).filter(c => E.entries[c] && E.entries[c].revealedSong && E.entries[c].song);
  if (pool.length < 5) return;
  const ranked = pool.map(c => ({ c, s: teleAppeal(E.entries[c]) + gauss() * 8 })).sort((a, b) => b.s - a.s).slice(0, 8);
  const tot = ranked.reduce((a, r) => a + Math.max(1, r.s), 0);
  addNews('fans', ranked[0].c, `${_t("סקר מועדוני האוהדים:")} ${cname(ranked[0].c)} ${_t("במקום הראשון")}`, `${_t("אלפי אוהדים מ-")}${ri(30, 45)} ${_t("מועדונים דירגו את השירים.")}`,
    [`${_t("מועדוני האוהדים הרשמיים פרסמו את סקר")} ${w} ${_t("השבועות לגמר.")}`, POLL(_t("אחוז מהקולות"), ranked.map(r => [cname(r.c), Math.round(100 * Math.max(1, r.s) / tot), r.c]), ri(5000, 60000)),
      `${pick([_t("הסקר הזה צדק בעבר יותר מההימורים."), _t("אבל זכרו: אוהדים מצביעים אחרת מהקהל הרחב."), _t("הפתעה: כמה מהפייבוריטיות של ההימורים נמצאות נמוך.")])}`, social('mix', 3, { c: ranked[0].c })], { list: ranked.map(r => r.c), tags: [_t("סקר")] });
}
const CONTRO = [
  c => [`${_t("סערה: האיגוד דורש מ")}${cname(c)} ${_t("לשנות מילים בשיר")}`, _t("שורה אחת בשיר הוגדרה \"פוליטית מדי\" – והמשלחת זועמת."), [_t("האיגוד שלח מכתב רשמי: יש לשנות שורה אחת בבית השני תוך שבועיים."), _t("המשלחת הודיעה שתשנה את המילים \"בלב כבד\".")]],
  c => [`${_t("האם השיר של")} ${cname(c)} ${_t("מועתק? טענות ברשת")}`, _t("משתמשים טוענים לדמיון לשיר ישן – הכותבים מכחישים."), [_t("השוואה של שני השירים הפכה ויראלית."), _t("הכותבים פרסמו הקלטות מוקדמות כהוכחה שהשיר מקורי. האיגוד בודק ולא צפויה פסילה.")]],
  c => [`${_t("תקלה בחזרה:")} ${cname(c)} ${_t("תשנה את הבמה")}`, _t("אביזר הבמה המרכזי לא עמד בבדיקות הבטיחות."), [_t("צוות ההפקה פסל את האביזר שתוכנן לרגע השיא."), _t("המשלחת עובדת על פתרון חלופי, והאוהדים חוששים שזה יפגע בהופעה.")]],
  c => [`${_t("נציג/ת")} ${cname(c)} ${_t("נעלם/ה מהרשתות – מה קרה?")}`, _t("האוהדים מודאגים, המשלחת מרגיעה."), [_t("אחרי שבוע בלי פוסט, האוהדים החלו לנחש."), _t("המשלחת מסרה: \"הכל בסדר, אנחנו פשוט מתאמנים בלי הפסקה\".")]],
];
function newsControversy() {
  const E = S.edition;
  const pool = participants(true).filter(c => E.entries[c] && E.entries[c].revealedSong && c !== S.player);
  if (!pool.length) return;
  const c = pick(pool), [title, lead, ps] = pick(CONTRO)(c);
  addNews('general', c, title, lead, [...ps, Q(hod(c), pick([_t("אנחנו מכבדים את התהליך ומתמקדים בהופעה."), _t("זו סערה בכוס מים."), _t("לא נגיב לכל רעש ברשת.")])), H(_t("תגובות")), social('mix', 4, { c })], { breaking: true, tags: [_t("סערה")] });
}
function newsSongDeadline() {
  const E = S.edition;
  for (const c of participants(true)) { if (E.plan[c].isPlayer) continue; const e = ensureBotEntry(c); e.revealedArtist = e.revealedSong = true; }
  addNews('songs', null, `${_t("המועד האחרון להגשת שירים עבר")}`, `${_t("כל")} ${participants(true).length} ${_t("השירים של")} ${edName()} ${_t("ידועים.")}`,
    [`${_t("כל המשלחות הגישו את השירים הרשמיים. מעכשיו אסור לשנות את השיר – רק את ההופעה.")}`, H(_t("כל השירים")),
      LIST(participants(true).filter(c => E.entries[c]).sort((a, b) => cname(a).localeCompare(cname(b), LOCALE)).map(c => `${cname(c)}: ${E.entries[c].artist} – ${q(E.entries[c].song)}`)),
      `${_t("האוהדים כבר מדרגים את השירים ברשתות, והחזרות ב")}${hostPlace()} ${_t("יתחילו בקרוב.")}`], { big: true, tags: [_t("שירים")] });
}
function newsStats() {
  const E = S.edition, list = participants(true).map(c => E.entries[c]).filter(e => e && e.genre);
  if (!list.length) return;
  const cnt = (key, map) => { const o = {}; list.forEach(e => { const n = map[e[key]].n; o[n] = (o[n] || 0) + 1; }); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  const nf = list.filter(e => e.method !== 'internal').length;
  addNews('analysis', null, `${_t("התחרות במספרים:")} ${list.length} ${_t("שירים,")} ${cnt('genre', GMAP).length} ${_t("סגנונות")}`, `${_t("ניתוח מלא של השירים של")} ${edName()}.`,
    [`${_t("עברנו על כל השירים שהוגשו. הנה מה שמצאנו.")}`, STATS([[_t("שירים"), list.length], [_t("מגמר ארצי"), nf], [_t("בחירה פנימית"), list.length - nf], [_t("באנגלית"), list.filter(e => e.lang === 'en').length]]),
      POLL(_t("לפי סגנון"), cnt('genre', GMAP), null), POLL(_t("לפי שפה"), cnt('lang', LMAP), null), POLL(_t("קונספט במה"), cnt('staging', SMAP), null),
      `${list.filter(e => e.genre === E.trend).length} ${_t("שירים בסגנון הטרנד של השנה (")}${GMAP[E.trend].n}).`], { tags: [_t("סטטיסטיקה")] });
}
function newsRehearsals() {
  const E = S.edition;
  addNews('show', null, `${_t("החזרות ב")}${E.venue || hostPlace()} ${_t("התחילו")}`, `${_t("המשלחות הגיעו ל")}${hostPlace()}.`,
    [`${_t("המשלחות הראשונות עלו לבמה לחזרות טכניות.")}`, `${_t("הדיווחים מהאולם מדברים על במה ענקית ותאורה מרשימה.")}`, pick([_t("כמה מדינות כבר שינו את קונספט הבמה אחרי החזרה הראשונה."), _t("העיתונאים באולם מתלהבים במיוחד מכמה הופעות מפתיעות.")]), social('hype', 3)], { tags: [_t("חזרות")] });
}
function newsRehearsalReport() {
  const E = S.edition, pool = shuffle(participants(true).filter(c => E.entries[c] && E.entries[c].song)).slice(0, 8);
  if (!pool.length) return;
  addNews('show', null, `${_t("יומן חזרות: מי הרשים ומי נתקע?")}`, `${_t("הכתבים שלנו ראו")} ${pool.length} ${_t("חזרות היום. הנה הסיכום.")}`,
    [`${_t("ישבנו כל היום במרכז העיתונאים ב")}${hostPlace()}${_t(". הנה הרשמים:")}`, ...pool.flatMap(c => {
      const e = E.entries[c], g = clamp(Math.round(teleAppeal(e) / 10 + rnd(-1, 2)), 3, 10);
      return [H(`${cname(c)} – ${e.artist}`), `${pick([_t("הקול יציב ומדויק."), _t("היו בעיות בשמיעה בחלק הראשון."), _t("הכוריאוגרפיה עדיין לא מלוטשת."), _t("הרגע של השינוי בסולם קיבל מחיאות כפיים מהעיתונאים."), _t("המצלמות עוד לא מסונכרנות עם הבמה.")])} ${pick([_t("הבמה (") + SMAP[e.staging].n + _t(") נראית מצוין בטלוויזיה."), _t("האפקטים עובדים."), _t("יש עוד עבודה.")])} ${_t("ציון חזרה:")} ${g}/10.`];
    })], { tags: [_t("חזרות")], desk: _t("כתב/ת מהשטח") });
}
function newsShowWeek() {
  const E = S.edition;
  addNews('show', null, `${_t("זה השבוע!")} ${edName()} ${_t("מתחיל")}`, `${_t("חצי גמר 1, חצי גמר 2 והגמר הגדול – הכל השבוע.")}`,
    [`${_t("לפני כל מופע תתקיים הגרלת סדר ההופעות.")}`, `${_t("בכל מופע יהיו לצופים 30 שניות להצביע. אפשר להצביע רק בחצי הגמר שהמדינה שלך משובצת אליו.")}`,
      E.presenters ? `${_t("המנחים:")} ${E.presenters.join(_t(" ו-"))}.` : '', social('hype', 4)].filter(Boolean), { big: true, breaking: true, tags: [_t("שבוע התחרות")] });
}
function newsSemiResult(n, res) {
  const E = S.edition, me = S.player;
  const odds = E.odds || [];
  const flop = odds.find(o => res.ranking.includes(o.c) && !res.qualifiers.includes(o.c));
  const surprise = res.qualifiers.slice().sort((a, b) => (oddsRank(b) || 99) - (oddsRank(a) || 99))[0];
  addNews('show', null, `${_t("אלה 10 המדינות שעלו לגמר מחצי גמר")} ${n}`, `${res.qualifiers.map(cname).join(', ')}.`,
    [`${_t("חצי הגמר ה")}${n === 1 ? _t("ראשון") : _t("שני")} ${_t("ב")}${hostPlace()} ${_t("הסתיים.")}`, H(_t("עלו לגמר")), res.qualifiers.map(cname).join(', ') + '.', H(_t("נשארו בחוץ")), res.ranking.slice(res.qualifiers.length).map(cname).join(', ') + '.',
      res.ranking.includes(me) ? (res.qualifiers.includes(me) ? `🎉 ${cname(me)} ${_t("בגמר!")}` : `💔 ${cname(me)} ${_t("לא עלתה לגמר.")}`) : '', social('mix', 3)].filter(Boolean), { big: true, breaking: true, list: res.qualifiers, tags: [_t("תוצאות")] });
  addNews('analysis', surprise, `${_t("ניתוח חצי גמר")} ${n}${_t(": ההפתעות והאכזבות")}`, `${_t("מי עלתה בלי שאף אחד ציפה, ומי נפלה.")}`,
    [surprise ? `${_t("ההפתעה הגדולה:")} ${cname(surprise)}${_t(", שהייתה במקום")} ${oddsRank(surprise) || _t("נמוך")} ${_t("אצל המהמרים, עלתה לגמר.")}` : '',
      flop ? `${_t("האכזבה:")} ${cname(flop.c)}${_t(", שהייתה במקום")} ${oddsRank(flop.c)} ${_t("בהימורים, לא עלתה.")}` : _t("כל הפייבוריטיות עלו כמצופה."),
      `${_t("התוצאות המלאות (נקודות קהל) יפורסמו אחרי הגמר – אבל כבר עכשיו אפשר לומר ש")}${pick([_t("הבלדות עבדו טוב השנה"), _t("הקהל אהב אנרגיה"), _t("השכנים הצביעו לשכנים כרגיל"), _t("הבמה עשתה את ההבדל")])}.`,
      Q(pick(JOURNALISTS) + _t(", פרשן/ית"), pick([_t("חצי גמר מהטובים שראיתי."), _t("כמה מהמדינות שלא עלו בהחלט לא מגיע להן."), _t("הגמר הגדול יהיה צמוד במיוחד.")]))].filter(Boolean), { tags: [_t("ניתוח")] });
}
function newsWinner(winner, pts) {
  const E = S.edition, e = E.entries[winner], F = E.results.final, me = S.player;
  const order = E.show.final.order.slice().sort((a, b) => (F.jury[b] + F.tele[b]) - (F.jury[a] + F.tele[a]));
  const juryWin = order.slice().sort((a, b) => F.jury[b] - F.jury[a])[0], teleWin = order.slice().sort((a, b) => F.tele[b] - F.tele[a])[0];
  addNews('show', winner, `${cname(winner)} ${_t("זוכה ב")}${edName()}!`, `${e.artist} ${_t("עם")} ${q(e.song)} ${_t("ניצח/ה עם")} ${pts} ${_t("נקודות.")}`,
    [`${_t("ב")}${hostPlace()} ${_t("הוכרזה הזוכה:")} ${cname(winner)}!`, `${e.artist} ${_t("ביצע/ה את")} ${q(e.song)} (${GMAP[e.genre].n}${_t(") וזכה/תה ב-")}${F.jury[winner]} ${_t("נקודות שופטים ו-")}${F.tele[winner]} ${_t("נקודות קהל.")}`,
      POLL(_t("חמש הראשונות"), order.slice(0, 5).map(c => [cname(c), F.jury[c] + F.tele[c], c]), null),
      Q(e.artist, pick([_t("אני לא מאמין/ה! זה בשביל כל מי שחלם בגדול."), _t("תודה אירופה! תודה עולם!"), _t("נתראה בשנה הבאה – אצלנו!")])),
      `${_t("לפי המסורת,")} ${cname(winner)} ${_t("תארח את התחרות בשנה הבאה.")} ${wins(winner) ? `${_t("זה הניצחון ה-")}${wins(winner) + 1} ${_t("שלה בסימולציה.")}` : ''}`, social('hype', 5, { c: winner, a: e.artist, s: e.song })], { big: true, breaking: true, tags: [_t("זוכה")] });
  addNews('analysis', null, `${_t("שופטים מול קהל: ניתוח הגמר הגדול")}`, juryWin === teleWin ? `${_t("השופטים והקהל הסכימו:")} ${cname(juryWin)}.` : `${_t("השופטים בחרו ב")}${cname(juryWin)}${_t(", הקהל ב")}${cname(teleWin)}.`,
    [STATS([[_t("מנצחת השופטים"), cname(juryWin)], [_t("מנצחת הקהל"), cname(teleWin)], [_t("פער בין 1 ל-2"), (F.jury[order[0]] + F.tele[order[0]]) - (F.jury[order[1]] + F.tele[order[1]])]]),
      POLL(_t("נקודות שופטים – טופ 5"), order.slice().sort((a, b) => F.jury[b] - F.jury[a]).slice(0, 5).map(c => [cname(c), F.jury[c], c]), null),
      POLL(_t("נקודות קהל – טופ 5"), order.slice().sort((a, b) => F.tele[b] - F.tele[a]).slice(0, 5).map(c => [cname(c), F.tele[c], c]), null),
      order.includes(me) ? `${cname(me)} ${_t("סיימה במקום")} ${order.indexOf(me) + 1} ${_t("עם")} ${F.jury[me] + F.tele[me]} ${_t("נקודות (")}${F.jury[me]} ${_t("שופטים,")} ${F.tele[me]} ${_t("קהל).")}` : '',
      `${_t("חמש הראשונות –")} ${order.slice(0, 5).map(cname).join(', ')} ${_t("– יהיו ה-Big 5 של השנה הבאה.")}`].filter(Boolean), { tags: [_t("ניתוח"), _t("גמר")] });
}

// ---------- סיכום שבועי ----------
function newsWeekly(w) {
  const E = S.edition;
  const items = S.news.filter(n => n.year === E.year && n.week === w && !n.weekly);
  if (items.length < 3 || w <= 0) return;
  const top = items.slice().sort((a, b) => b.views - a.views);
  const upcoming = [];
  getTasks().forEach(t => { if (t.deadline < w && t.deadline >= w - 4) upcoming.push(`${_t("המשימה שלך:")} ${t.title} ${_t("(עד שבוע")} ${t.deadline})`); });
  if (w > 22 && w - 4 <= 22) upcoming.push(_t("הגרלת חצאי הגמר בשבוע 22"));
  if (w > 30 && w - 4 <= 30) upcoming.push(_t("סגירת ההרשמה בשבוע 30"));
  if (w > 6 && w - 4 <= 6) upcoming.push(_t("מועד אחרון להגשת שירים בשבוע 6"));
  const id = addNews('general', null, `${_t("השבוע בתחרות:")} ${top[0].title}`, `${items.length} ${_t("כתבות השבוע – כל מה שפספסת ב-")}${w} ${_t("שבועות לגמר.")}`,
    [`${_t("שבוע עמוס עבר על עולם התחרות. הנה הכותרות:")}`, LINKS(top.map(n => n.id)), upcoming.length ? H(_t("מה צפוי בשבועות הקרובים")) : '', upcoming.length ? LIST(upcoming) : ''].filter(Boolean),
    { tags: [_t("סיכום שבועי")], desk: _t("עורך/ת החדשות") });
  S.news.find(n => n.id === id).weekly = true;
}
