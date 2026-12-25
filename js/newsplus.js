// ===== חדשות 2.0: שער, סיפורים בהמשכים, עיתון שבועי, חידון וכתבות מסוגים חדשים =====
newsFilter.mode = 'front';
const npW = w => (w > 0 ? `${w} ${_t("שבועות לגמר")}` : _t("שבוע התחרות"));

// ==================== סיפורים בהמשכים ====================
// כל סיפור: 3 פרקים שמתפרסמים בהפרש של שבועיים-שלושה, ואז סוף אחד מתוך שלושה. הקורא יכול לנחש את הסוף.
// {c} מדינה, {a} אמן/ית, {s} שיר, {d} מדינה שנייה, {b} אמן/ית שני/ה, {h} עיר מארחת, {j} עיתונאי/ת
const THREADS = [
  { id: 'mural', ic: '🎨', cat: 'host', n: _t("הציור המסתורי"), from: 38, ch: [
    [_t("🎨 ציור ענק הופיע בלילה על קיר ב{h}"), _t("בבוקר התעוררו התושבים וגילו לב צבעוני בגובה שלוש קומות. אף אחד לא יודע מי צייר."), [_t("הציור מראה לב שמורכב מדגלים קטנים של כל המדינות. בפינה למטה יש רק חתימה אחת: המספר 12."), _t("\"ישנתי מול הקיר הזה כל הלילה ולא שמעתי כלום\", מספרת שכנה.")]],
    [_t("🎨 עוד ציור, עוד רמז: האמן האלמוני חזר"), _t("שבועיים אחרי הציור הראשון הופיע ציור שני, הפעם ליד תחנת הרכבת ב{h}."), [_t("בציור החדש יש מיקרופון ישן ותאריך של תחרות מלפני שנים רבות."), _t("תיירים כבר עומדים בתור כדי להצטלם, והעירייה החליטה לא למחוק.")]],
    [_t("🎨 {j} על עקבות האמן: צבע טרי, סולם ופתק"), _t("הכתב שלנו חיכה שני לילות ליד קיר ריק, ומצא פתק."), [_t("בפתק כתוב: \"אגלה מי אני כשהאולם יהיה מלא\"."), _t("יש שלושה חשודים: אמנית מקומית, זוכה לשעבר, ומשרד פרסום.")]],
  ], ends: [
    [_t("סבתא מקומית"), _t("🎨 התעלומה נפתרה: סבתא בת 81 ציירת את הכול"), _t("היא עלתה על סולם כל לילה, כי \"העיר הייתה צריכה קצת צבע\"."), [_t("העירייה נתנה לה קיר חדש, הפעם עם אור ועם כיסא נוח.")]],
    [_t("זוכה לשעבר"), _t("🎨 מאחורי הציור: זוכה בתחרות מלפני שנים"), _t("אחרי הקריירה על הבמה הגיע תור הצבעים."), [_t("\"רציתי להגיד תודה בלי שיצלמו אותי\", נכתב בהודעה קצרה.")]],
    [_t("משרד פרסום"), _t("🎨 אכזבה: הציור היה פרסומת"), _t("חברת צבעים הודתה שהיא עמדה מאחורי הכול."), [_t("התושבים כועסים קצת, אבל ביקשו להשאיר את הלב על הקיר.")]],
  ] },
  { id: 'tickets', ic: '🎟️', cat: 'fans', n: _t("פרשת הכרטיסים"), from: 34, ch: [
    [_t("🎟️ שילמו על כרטיסים וקיבלו תמונה של חתול"), _t("עשרות אוהדים קנו כרטיסים באתר שנראה אמיתי. במקום כרטיס הגיעה תמונה."), [_t("האתר העתיק את העיצוב הרשמי, אבל שכח לתקן שגיאת כתיב אחת בכותרת."), _t("המארגנים מזכירים: קונים רק באתר הרשמי.")]],
    [_t("🎟️ בדקנו בעצמנו: {j} מנסה לקנות כרטיס מזויף"), _t("תוך שתי דקות האתר ביקש פעמיים את אותו התשלום. לא שילמנו."), [_t("מספר הטלפון באתר הוביל לפיצרייה שלא שמעה על התחרות."), _t("בעל הפיצרייה מקבל עכשיו מאה שיחות ביום.")]],
    [_t("🎟️ האוהדים התאחדו: קבוצה של 4,000 איש מחפשת את האתר"), _t("אוהדים ממדינות שונות מחברים רמזים בלילות."), [_t("הם מצאו שהאתר נבנה מאותו מחשב שבנה גם אתר לביטוח אופניים."), _t("המשטרה ב{h} קיבלה את כל החומר.")]],
  ], ends: [
    [_t("נתפסו"), _t("🎟️ נתפסו! מפעילי האתר המזויף נעצרו"), _t("הרמז של האוהדים הוביל ישר לכתובת הנכונה."), [_t("הקבוצה שמצאה אותם תקבל סיור מאחורי הקלעים.")]],
    [_t("הכסף הוחזר"), _t("🎟️ הפתעה: כל הכסף חזר לאוהדים"), _t("האתר נעלם בלילה, ובבוקר כולם קיבלו החזר מלא."), [_t("איש לא יודע למה. אחד האוהדים אומר: \"אולי החתול התחרט\".")]],
    [_t("נעלמו"), _t("🎟️ האתר נעלם, והתיק נשאר פתוח"), _t("החוקרים לא מצאו מי עמד מאחורי האתר."), [_t("המארגנים פתחו קו עזרה, ומחלקים כרטיסים לחלק מהנפגעים.")]],
  ] },
  { id: 'similar', ic: '🎼', cat: 'songs', n: _t("השיר שנשמע מוכר"), from: 26, song: 1, ch: [
    [_t("🎼 שמעתם את זה כבר? \"{s}\" מזכיר שיר ישן"), _t("אוהדים שמו זה ליד זה את השיר של {c} ושיר ילדים מלפני 40 שנה."), [_t("הסרטון עם ההשוואה הגיע למיליון צפיות ביום אחד."), _t("המשלחת של {c}: \"יש רק 12 תווים בעולם. זה קורה\".")]],
    [_t("🎼 מומחה בדק את \"{s}\": \"ארבעה תווים, לא יותר\""), _t("פרופסור למוזיקה ניגן את שני השירים על פסנתר מול המצלמה שלנו."), [_t("לדבריו הפתיחה דומה, אבל הפזמון שונה לגמרי."), _t("המלחין של השיר הישן עוד לא הגיב.")]],
    [_t("🎼 המלחין של השיר הישן מדבר לראשונה"), _t("הוא בן 77, גר ליד הים, ושמע את \"{s}\" רק השבוע."), [_t("\"הנכדה שלי השמיעה לי. ביקשתי לשמוע שוב\", הוא אומר."), _t("ה-EBU ייתן תשובה סופית בקרוב.")]],
  ], ends: [
    [_t("השיר נקי"), _t("🎼 סוף הפרשה: \"{s}\" הוא שיר מקורי"), _t("ה-EBU בדק ופסק: מותר להופיע."), [_t("{a}: \"עכשיו אפשר לחזור לשיר\".")], 1],
    [_t("קרדיט משותף"), _t("🎼 פתרון יפה: גם המלחין הוותיק ייכתב כיוצר"), _t("שני הצדדים נפגשו לקפה והסכימו."), [_t("המלחין הוותיק יוזמן לשבת בקהל בגמר.")], 1],
    [_t("גרסה חדשה"), _t("🎼 {c} מחליפה את הפתיחה של \"{s}\""), _t("כדי לסגור את העניין, השיר הוקלט מחדש."), [_t("חלק מהאוהדים אוהבים את הגרסה החדשה. אחרים מתגעגעים.")], -1],
  ] },
  { id: 'voice', ic: '🤐', cat: 'songs', n: _t("הקול שנעלם"), from: 22, song: 1, ch: [
    [_t("🤐 {a} ביטל/ה שלוש הופעות ברגע האחרון"), _t("המשלחת של {c} אמרה רק: \"צריך קצת מנוחה\"."), [_t("אוהדים שמו לב שהאמן/ית מגיב/ה רק בכתב כבר שבוע."), _t("התחרות עוד רחוקה, אבל בבית כבר דואגים.")]],
    [_t("🤐 הרופא של {a}: \"שבועיים בלי לדבר\""), _t("עכשיו זה רשמי: הקול צריך מנוחה מלאה."), [_t("{a} מסתובב/ת עם לוח קטן וטוש. ההודעה הראשונה הייתה: \"תה. דחוף\"."), _t("ב{c} מתכננים חזרות בלי שירה, רק תנועה.")]],
    [_t("🤐 שמענו חזרה סגורה: {a} שר/ה שוב, בשקט"), _t("עיתונאית שלנו עמדה מחוץ לאולפן ושמעה חצי פזמון."), [_t("זה היה קצר ונקי. אחר כך הייתה הפסקה ארוכה."), _t("ההחלטה אם לשנות את השיר תתקבל בקרוב.")]],
  ], ends: [
    [_t("חזרה חזקה"), _t("🎤 {a} חזר/ה, והקול חזק מתמיד"), _t("ההופעה הראשונה אחרי המנוחה הסתיימה במחיאות כפיים של שלוש דקות."), [_t("\"שבועיים של שקט לימדו אותי להקשיב\".")], 1],
    [_t("שיר קל יותר"), _t("🎤 {c} משנה את \"{s}\": בלי התו הגבוה"), _t("הרופא ביקש, והמשלחת הסכימה."), [_t("המעריצים מבטיחים לשיר את התו הגבוה במקום.")], -1],
    [_t("עזרה מהמקהלה"), _t("🎤 זמרי ליווי יצטרפו ל{a} על הבמה"), _t("שלושה קולות חדשים יתמכו בפזמון."), [_t("מי ששמע את החזרה אומר שזה נשמע אפילו גדול יותר.")], 0],
  ] },
  { id: 'feud', ic: '🥊', cat: 'rumor', n: _t("הריב של העונה"), from: 18, song: 2, ch: [
    [_t("🥊 {a} נגד {b}: מי העתיק ממי את הבמה?"), _t("שני הנציגים פרסמו תמונה של אותה במה בדיוק, באותו יום."), [_t("{c} ו{d} טוענות שהרעיון שלהן היה ראשון."), _t("המעצב שעבד עם שתיהן לא עונה לטלפון.")]],
    [_t("🥊 {b} עונה בשיר: 30 שניות של עקיצות"), _t("הסרטון עלה בחצות. בבוקר כולם כבר שרו אותו."), [_t("{a} הגיב/ה עם אימוג'י אחד: 🥱."), _t("בטבלאות של הרשתות שני השירים עלו.")]],
    [_t("🥊 פגישה במסדרון: מה באמת קרה בין {a} ל{b}?"), _t("שניהם הגיעו לאותו אירוע, ולאותה מעלית."), [_t("המעלית נתקעה לארבע דקות. אין צילום, רק עדים ששמעו צחוק."), _t("עכשיו כולם מחכים להודעה משותפת.")]],
  ], ends: [
    [_t("דואט"), _t("🎶 מהריב לדואט: {a} ו{b} הקליטו שיר ביחד"), _t("השיר נכתב, לדבריהם, בתוך המעלית."), [_t("כל ההכנסות יעברו לבתי ספר למוזיקה בשתי המדינות.")], 1],
    [_t("התנצלות"), _t("🤝 {b} מתנצל/ת: \"הגזמתי\""), _t("ההתנצלות התקבלה, והבמה של {d} תשתנה."), [_t("המעצב סוף סוף ענה לטלפון. הוא בחופשה.")], 0],
    [_t("תרגיל פרסום"), _t("🙄 הכול היה מתוכנן: הריב היה תרגיל פרסום"), _t("הודעה שנשלחה בטעות גילתה את התוכנית."), [_t("חלק מהאוהדים צחקו. אחרים מבטיחים לא להצביע.")], -1],
  ] },
  { id: 'costume', ic: '🧳', cat: 'show', n: _t("המזוודה האבודה"), from: 11, song: 1, ch: [
    [_t("🧳 התלבושת של {a} לא הגיעה"), _t("המזוודה עם השמלה, הז'קט והאורות יצאה מ{c}, ולא נחתה."), [_t("בתלבושת יש 2,000 נורות קטנות שנתפרו ביד במשך ארבעה חודשים."), _t("חברת התעופה: \"אנחנו מחפשים\".")]],
    [_t("🧳 המזוודה נראתה בשלושה שדות תעופה"), _t("אוהדים בכל העולם שולחים תמונות של מזוודות ורודות."), [_t("עד עכשיו נמצאו 41 מזוודות ורודות. אף אחת לא נכונה."), _t("ב{c} כבר מכינים תוכנית ב'.")]],
  ], ends: [
    [_t("נמצאה"), _t("🧳 נמצאה! המזוודה חיכתה כל הזמן במלון ב{h}"), _t("היא הגיעה ראשונה, לפני כולם, ואף אחד לא בדק."), [_t("פקידת הקבלה: \"חשבתי שזה קישוט\".")], 1],
    [_t("תלבושת חדשה"), _t("🧵 סבתא אחת, שלושה לילות, תלבושת חדשה"), _t("המשפחה של {a} תפרה הכול מחדש."), [_t("יש רק 300 נורות, אבל כל אחת עם סיפור.")], 1],
    [_t("ג'ינס וחולצה"), _t("👖 {a} יופיע/תופיע בג'ינס וחולצה לבנה"), _t("אין תלבושת, ואין זמן. נשאר רק השיר."), [_t("המעצבים בהלם. הקהל דווקא אוהב את זה.")], 0],
  ] },
];
const TH = Object.fromEntries(THREADS.map(t => [t.id, t]));
const npThr = () => { const E = S.edition; return E.thr = E.thr || []; };
const npPress = () => (S.npress = S.npress || { pts: 0, right: 0, guesses: 0, quiz: {} });

function thrStart(D) {
  const E = S.edition, T = { id: D.id, ch: 0, next: E.week, ids: [], guess: null, end: null, v: {}, j: pick(JOURNALISTS) };
  T.v = { h: E.hostCity || cname(E.host), j: T.j };
  if (D.song) {
    const used = npThr().map(t => t.c).concat(npThr().map(t => t.d));
    const L = shuffle(participants(true).filter(c => c !== S.player && c !== S.dual && !used.includes(c) && E.entries[c] && E.entries[c].revealedSong && E.entries[c].song));
    if (L.length < D.song + 1) return false;
    T.c = L[0]; Object.assign(T.v, { c: cname(L[0]), a: E.entries[L[0]].artist, s: E.entries[L[0]].song });
    if (D.song > 1) { T.d = L[1]; Object.assign(T.v, { d: cname(L[1]), b: E.entries[L[1]].artist }); }
  }
  npThr().push(T); return true;
}
function thrStep(T) {
  const E = S.edition, D = TH[T.id]; if (!D || T.end != null) return;
  // אם המדינה פרשה או הושעתה – הסיפור נעצר
  if (T.c && (!E.entries[T.c] || !E.plan[T.c] || E.plan[T.c].decision !== 'yes')) { T.end = -1; return; }
  const last = T.ch >= D.ch.length, i = last ? ri(0, D.ends.length - 1) : null;
  const X = last ? D.ends[i].slice(1) : D.ch[T.ch], F = s => nf(s, T.v);
  if (last) T.end = i;
  const id = addNews(D.cat, T.c || (D.cat === 'host' ? E.host : null), F(X[0]), F(X[1]),
    [...X[2].map(F), { t: 'thread', id: T.id, y: E.year }, social(last ? 'mixed' : 'mix', 3, { c: T.c, a: T.v.a, s: T.v.s })],
    { author: T.j, desk: _t("תחקירים"), big: last || T.ch === 0, tags: [D.n, _t("סיפור בהמשכים")] });
  T.ids.push(id); T.ch++; T.next = E.week - ri(2, 3);
  if (last) {
    if (X[3] && T.c) tweakEntry(T.c, X[3]);
    if (T.guess != null) { const P = npPress(), ok = T.guess === i; P.guesses++; if (ok) { P.right++; P.pts += 3; } T.ok = ok; }
  }
}
function thrWeek(w) {
  const E = S.edition; if (E.cancelled || w <= 0) return;
  for (const T of npThr()) if (T.end == null && w <= T.next) thrStep(T);
  const live = npThr().filter(t => t.end == null).length;
  if (live < 2 && npThr().length < 4) { const told = S.npTold || [], D = shuffle(THREADS.filter(d => w <= d.from && w >= d.from - 9 && !npThr().some(t => t.id === d.id) && w > d.ch.length * 3)).sort((x, y) => told.indexOf(x.id) - told.indexOf(y.id)); if (D.length && chance(.4) && thrStart(D[0])) { S.npTold = told.filter(x => x !== D[0].id).concat(D[0].id); thrStep(npThr()[npThr().length - 1]); } }
}
function thrHTML(b) {
  const T = b.y === S.edition.year && npThr().find(t => t.id === b.id), D = TH[b.id]; if (!T || !D) return '';
  const arts = T.ids.map(id => S.news.find(n => n.id === id)).filter(Boolean), done = T.end != null && T.end >= 0;
  return `<div class="np-thr"><div class="fb-title">${D.ic} ${_t("סיפור בהמשכים:")} ${D.n}</div>
    <ol>${arts.map((n, i) => `<li><a href="#news/${n.id}"><small>${done && i === arts.length - 1 ? _t("הסוף") : `${_t("פרק")} ${i + 1}`} · ${npW(n.week)}</small><b>${esc(n.title)}</b></a></li>`).join('')}${done || T.end === -1 ? '' : `<li class="next"><small>${_t("ההמשך יבוא בשבועות הקרובים…")}</small></li>`}</ol>
    ${T.end === -1 ? `<p class="muted">${_t("הסיפור נעצר כי המדינה כבר לא משתתפת.")}</p>` : `<div class="np-guess"><b>${done ? _t("איך זה נגמר?") : _t("🔮 איך לדעתך זה ייגמר?")}</b><div>${D.ends.map((e, i) => `<button class="btn sm ${done && T.end === i ? 'good' : T.guess === i ? 'primary' : 'ghost'}" data-np="guess" data-v="${T.id}" data-i="${i}" ${done ? 'disabled' : ''}>${done && T.end === i ? '✔ ' : ''}${e[0]}</button>`).join('')}</div>${done && T.guess != null ? `<p>${T.guess === T.end ? _t("🎉 ניחשת נכון! קיבלת 3 נקודות עיתונאי.") : _t("הפעם לא. בסיפור הבא!")}</p>` : ''}</div>`}</div>`;
}

// ==================== כתבות מסוגים חדשים, מהנתונים של המשחק ====================
const npSongs = () => participants(true).filter(c => { const e = S.edition.entries[c]; return e && e.revealedSong && e.song; });
const npCount = (L, f) => { const m = {}; L.forEach(x => { const k = f(x); if (k != null) m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
const NP_TYPES = {
  // דירוג הכוח: מי עלתה ומי ירדה
  rank() {
    const E = S.edition, o = (E.odds || []).slice(0, 10); if (o.length < 8) return;
    const old = E.npRank, rows = o.map((x, i) => ({ c: x.c, was: old && old.includes(x.c) ? old.indexOf(x.c) - i : old ? 'new' : 0 }));
    E.npRank = (E.odds || []).map(x => x.c);
    const up = rows.filter(r => r.was > 0).sort((a, b) => b.was - a.was)[0], n = cname(o[0].c);
    addNews('analysis', o[0].c, nf(_t("📈 דירוג הכוח: {c} בראש"), { c: n }), up ? nf(_t("הקפיצה הגדולה: {c}, {k} מקומות למעלה."), { c: cname(up.c), k: up.was }) : _t("עשר המדינות שהכי קרובות עכשיו לגביע."),
      [_t("הדירוג שלנו מבוסס על ההימורים, ומתעדכן כמה פעמים בעונה."), { t: 'rank', rows }, H(_t("מה אפשר ללמוד?")), nf(_t("ההפרש בין המקום הראשון למקום העשירי: {k}% סיכוי לניצחון."), { k: Math.max(0, Math.round((o[0].chance - o[9].chance) * 10) / 10) }), _t("זכרו: דירוג הוא לא תוצאה. בלילה אחד הכול יכול להשתנות.")], { tags: [_t("דירוג הכוח"), _t("הימורים")] });
  },
  // המספרים של העונה
  data() {
    const E = S.edition, L = npSongs(), P = participants(true); if (P.length < 8) return;
    if (L.length < 10) {
      const r = npCount(P, c => REGION_NAMES[CMAP[c].r]);
      addNews('analysis', null, nf(_t("📊 המפה במספרים: {k} מדינות כבר בפנים"), { k: P.length }), nf(_t("האזור הכי גדול השנה: {r}."), { r: r[0][0] }), [_t("ספרנו מאיפה מגיעות המדינות שכבר אישרו השתתפות."), POLL(_t("מדינות לפי אזור"), r.slice(0, 7).map(x => [x[0], x[1]])), STATS([[_t("בכורה"), String(P.filter(c => E.plan[c].kind === 'debut').length)], [_t("חוזרות"), String(P.filter(c => E.plan[c].kind === 'return').length)], [_t("סה\"כ"), String(P.length)]])], { tags: [_t("נתונים")] });
      return;
    }
    const g = npCount(L, c => E.entries[c].genre && GMAP[E.entries[c].genre] ? GMAP[E.entries[c].genre].n : null), en = Math.round(100 * L.filter(c => E.entries[c].lang === 'en').length / L.length);
    addNews('analysis', null, nf(_t("📊 {k} שירים, סגנון אחד מנצח: {g}"), { k: L.length, g: g[0][0] }), nf(_t("{p}% מהשירים הם באנגלית בלבד. כל המספרים במקום אחד."), { p: en }),
      [_t("הקשבנו לכל השירים שכבר יצאו וחילקנו אותם לסגנונות."), POLL(_t("שירים לפי סגנון"), g.slice(0, 8).map(x => [x[0], x[1]])), STATS([[_t("באנגלית"), en + '%'], [_t("בשפת המקום"), Math.round(100 * L.filter(c => E.entries[c].lang === 'native').length / L.length) + '%'], [_t("שירים"), String(L.length)]]), nf(_t("הסגנון הנדיר ביותר: {g}. לפעמים דווקא זה מה שבולט."), { g: g[g.length - 1][0] })], { tags: [_t("נתונים"), _t("שירים")] });
  },
  // ראש בראש
  versus() {
    const E = S.edition, o = (E.odds || []).filter(x => E.entries[x.c] && E.entries[x.c].revealedSong && E.entries[x.c].song).slice(0, 8); if (o.length < 4) return;
    const seen = E.npVs = E.npVs || [], L = shuffle(o.filter(x => !seen.includes(x.c))); if (L.length < 2) return;
    const [a, b] = L.map(x => x.c); seen.push(a, b); const ea = E.entries[a], eb = E.entries[b], od = c => (E.odds.find(x => x.c === c) || {}).chance;
    addNews('analysis', a, nf(_t("⚔️ ראש בראש: {a} מול {b}"), { a: cname(a), b: cname(b) }), nf(_t("\"{x}\" נגד \"{y}\". מי חזק יותר?"), { x: ea.song, y: eb.song }),
      [_t("שמנו שתי מתחרות חזקות זו מול זו, ובדקנו רק עובדות."), { t: 'vs', a, b, rows: [[_t("אמן"), ea.artist, eb.artist], [_t("שיר"), ea.song, eb.song], [_t("סגנון"), GMAP[ea.genre] ? GMAP[ea.genre].n : '—', GMAP[eb.genre] ? GMAP[eb.genre].n : '—'], [_t("סיכוי לניצחון"), od(a) + '%', od(b) + '%'], [_t("השתתפויות"), String(S.counts[a] || 0), String(S.counts[b] || 0)], [_t("בשנה שעברה"), lastResult(a), lastResult(b)]] }, od(a) === od(b) ? _t("לפי ההימורים זה תיקו מוחלט.") : nf(_t("לפי ההימורים היתרון קטן, והוא של {c}."), { c: cname(od(a) > od(b) ? a : b) }), social('mix', 3, { c: a, a: ea.artist, s: ea.song })], { tags: [_t("ראש בראש")] });
  },
  // בדיקת עובדות
  check() {
    const E = S.edition, P = participants(true), L = npSongs(), h = S.history[S.history.length - 1], out = [];
    if (h) out.push([nf(_t("\"השנה יש יותר מדינות מבשנה שעברה\""), {}), P.length > h.participants.length, nf(_t("השנה {a}, בשנה שעברה {b}."), { a: P.length, b: h.participants.length })]);
    if (L.length > 6) { const en = L.filter(c => E.entries[c].lang === 'en').length; out.push([_t("\"רוב השירים באנגלית\""), en > L.length / 2, nf(_t("{a} מתוך {b} שירים הם באנגלית בלבד."), { a: en, b: L.length })]); }
    if (E.odds && E.odds[0]) { const f = E.odds[0].c, w = wins(f); out.push([nf(_t("\"הפייבוריטית, {c}, עוד לא ניצחה מאז שהתחלנו לעקוב\""), { c: cname(f) }), !w, w ? nf(_t("היא ניצחה {k} פעמים."), { k: w }) : _t("אין לה ניצחון ברשימות שלנו.")]); }
    const hs = S.history.filter(x => x.host === E.host).length; out.push([nf(_t("\"{c} כבר אירחה בשנים האחרונות\""), { c: cname(E.host) }), hs > 0, hs ? nf(_t("זה קרה {k} פעמים."), { k: hs }) : _t("לא מצאנו אירוח קודם ברשימות שלנו.")]);
    if (P.length) { const top = P.slice().sort((a, b) => (S.counts[b] || 0) - (S.counts[a] || 0))[0]; out.push([nf(_t("\"אף מדינה לא השתתפה יותר מ{c}\""), { c: cname(top) }), true, nf(_t("{k} השתתפויות עד היום."), { k: S.counts[top] || 0 })]); }
    const rows = shuffle(out).slice(0, 4), bad = rows.filter(r => !r[1]).length;
    addNews('analysis', null, bad ? nf(_t("🔎 בדיקת עובדות: {k} טענות שלא עברו"), { k: bad }) : _t("🔎 בדיקת עובדות: הפעם כולם צדקו"), _t("בדקנו מה שאומרים ברשתות מול המספרים האמיתיים."), [_t("כל שבוע רצות ברשת עשרות טענות. בחרנו כמה שחזרו הרבה."), { t: 'check', rows }, _t("ראיתם משהו שנראה לא נכון? כתבו לנו.")], { tags: [_t("בדיקת עובדות")] });
  },
  // חמש שאלות
  five() {
    const E = S.edition, done = E.npQa = E.npQa || [], L = npSongs().filter(c => !done.includes(c) && c !== S.player); if (!L.length) return;
    const c = pick(L), e = E.entries[c], g = GMAP[e.genre] ? GMAP[e.genre].n : ''; done.push(c);
    const QA = shuffle([
      [_t("מה אכלת לפני ההופעה הכי חשובה שלך?"), pick([_t("כלום. אחר כך שלוש פיצות."), _t("בננה אחת, בעמידה."), _t("את המרק של סבתא. תמיד.")])],
      [_t("מה עושים כשהקהל שותק?"), pick([_t("נושמים ושרים לאדם אחד בשורה הראשונה."), _t("מחייכים. בסוף מישהו תמיד מוחא כף."), _t("שקט זה גם סוג של מחיאות כפיים.")])],
      [_t("איזה שיר היית רוצה לכתוב?"), pick([_t("כל שיר שאנשים שרים באוטובוס בלי לשים לב."), _t("את השיר הבא שלי."), _t("שיר ערש. זה הכי קשה.")])],
      [_t("מה התחביב הסודי שלך?"), pick([_t("אני אוסף/ת כרטיסי רכבת."), _t("אפייה. לא תמיד זה מצליח."), _t("שחמט, ואני מפסיד/ה הרבה.")])],
      [_t("מי מפחיד אותך בתחרות?"), pick([nf(_t("אף אחד. טוב, אולי {c}."), { c: cname(pick(participants(true).filter(x => x !== c))) }), _t("רק המדרגות של הבמה."), _t("השעון. שלוש דקות זה מעט.")])],
      [_t("מה תעשה/י אם תנצח/י?"), pick([_t("אתקשר לאמא. היא כבר תדע."), _t("אישן יומיים."), _t("אשיר את השיר שוב, אבל לאט.")])],
    ]).slice(0, 4);
    addNews('interview', c, nf(_t("🎙️ חמש שאלות ל{a}"), { a: e.artist }), nf(_t("הנציג/ה של {c} עונה מהר, קצר ובלי יחסי ציבור."), { c: cname(c) }), [nf(_t("נפגשנו לרבע שעה אחרי חזרה. ברקע התנגן \"{s}\"."), { s: e.song }), { t: 'qa', rows: [[nf(_t("איך היית מתאר/ת את \"{s}\" במשפט אחד?"), { s: e.song }), pick([nf(_t("{g}, אבל עם לב."), { g }), _t("שלוש דקות שמתחילות בשקט ונגמרות בצעקה."), _t("זה השיר שהייתי צריך/ה לשמוע לפני שנה.")])], ...QA] }, social('any', 2, { c, a: e.artist, s: e.song })], { tags: [_t("חמש שאלות"), _t("ראיון")] });
  },
  // מכתבים למערכת
  letters() {
    const E = S.edition, h = E.hostCity || cname(E.host), pool = shuffle([
      [_t("למה אין קרנפים על הבמה?"), _t("מאיה, בת 9"), _t("כי הם מגיעים תמיד באיחור לחזרות. אבל שאלנו את המארגנים, והם מבטיחים לחשוב על זה.")],
      [_t("אבא שלי שר את כל השירים במקלחת. יש דרך להוריד לו נקודות?"), _t("קורא מודאג"), _t("לפי החוקים אפשר לתת 0. מומלץ לעשות זאת מרחוק.")],
      [nf(_t("כדאי לנסוע ל{h} גם בלי כרטיס?"), { h }), _t("קבוצת חברים"), _t("כן! בכפר האוהדים יש מסך ענק, מוזיקה כל היום, ולא צריך כרטיס.")],
      [_t("אני אוהב שיר שכולם שונאים. מה לעשות?"), _t("לבד מול הטלוויזיה"), _t("להצביע. בדיוק בשביל זה יש קהל.")],
      [_t("למה תמיד הזמרים מצביעים למצלמה?"), _t("שואלת סקרנית"), _t("כי זה עובד. הסתכלת, נכון?")],
      [_t("סבתא שלי זוכרת כל זוכה מאז שהייתה ילדה. היא יכולה להיות שופטת?"), _t("נכד גאה"), _t("בעינינו היא כבר שופטת. שלחו לנו את הטופ 10 שלה.")],
      [_t("כמה זמן לוקח להחליף במה בין שירים?"), _t("חובב טכנולוגיה"), _t("פחות מדקה. עשרות אנשים בשחור רצים בחושך, ואף אחד לא מוחא להם כפיים. אז הנה: 👏")],
      [_t("מה עושים בשבוע שאחרי הגמר?"), _t("עצוב מראש"), _t("מקשיבים לכל השירים שוב, ומתחילים לספור לשנה הבאה.")],
    ]).filter(x => !(S.npLet || []).includes(x[0])).slice(0, 3);
    if (pool.length < 3) { S.npLet = []; return; } S.npLet = (S.npLet || []).concat(pool.map(x => x[0]));
    addNews('fans', null, `💌 ${_t("מכתבים למערכת:")} ${pool[0][0]}`, _t("אתם שואלים, אנחנו עונים. פחות או יותר ברצינות."), [_t("קיבלנו השבוע מאות מכתבים. אלה שלושה שלא יכולנו לשכוח."), { t: 'qa', rows: pool.map(x => [`${x[0]} — ${x[1]}`, x[2]]) }], { author: _t("המערכת"), desk: _t("דסק האוהדים"), tags: [_t("מכתבים")] });
  },
  // מהארכיון
  archive() {
    const E = S.edition, used = S.npArc = S.npArc || [], L = S.history.filter(h => !used.includes(h.year) && h.top && h.top.length > 4); if (!L.length) return;
    const h = pick(L), t = h.top; used.push(h.year);
    addNews('general', h.winner, nf(_t("🗃️ מהארכיון: הלילה של {c} בשנת {y}"), { c: cname(h.winner), y: h.year }), nf(_t("{a} ניצח/ה עם \"{s}\", ב{h}."), { a: h.artist, s: h.song, h: h.hostCity || cname(h.host) }),
      [nf(_t("הפער בין המקום הראשון לשני היה {k} נקודות."), { k: t[0].pts - t[1].pts }) + ' ' + (t[0].pts - t[1].pts < 40 ? _t("זה היה צמוד עד הקול האחרון.") : _t("זה היה ניצחון ברור.")), POLL(_t("הטופ 5 של אותה שנה"), t.slice(0, 5).map(x => [cname(x.c), x.pts, x.c])), nf(_t("בתחתית הטבלה סיימה {c}, עם {k} נקודות."), { c: cname(t[t.length - 1].c), k: t[t.length - 1].pts }), participants(true).includes(h.winner) ? nf(_t("השנה {c} מנסה לעשות את זה שוב."), { c: cname(h.winner) }) : _t("השנה היא עוד לא ברשימת המשתתפות.")], { tags: [_t("ארכיון")] });
  },
};
const NP_PLAN = { 45: 'archive', 41: 'letters', 37: 'data', 33: 'check', 29: 'archive', 27: 'letters', 23: 'five', 21: 'versus', 19: 'rank', 17: 'data', 16: 'five', 14: 'check', 13: 'rank', 11: 'versus', 10: 'letters', 9: 'five', 7: 'rank', 4: 'versus', 3: 'data', 2: 'rank' };

function npRenderBlock(b) {
  if (b.t === 'thread') return thrHTML(b);
  if (b.t === 'rank') return `<div class="np-rank">${b.rows.map((r, i) => `<div data-cty="${r.c}"><b>${i + 1}</b>${flag(r.c)}<span>${esc(cname(r.c))}</span><em class="${r.was === 'new' ? 'new' : r.was > 0 ? 'up' : r.was < 0 ? 'down' : ''}">${r.was === 'new' ? _t("חדשה") : r.was > 0 ? '▲ ' + r.was : r.was < 0 ? '▼ ' + -r.was : '＝'}</em></div>`).join('')}</div>`;
  if (b.t === 'vs') return `<div class="np-vs"><div class="np-vs-h"><div>${flag(b.a, 'xl')}<b>${esc(cname(b.a))}</b></div><i>VS</i><div>${flag(b.b, 'xl')}<b>${esc(cname(b.b))}</b></div></div>${b.rows.map(r => `<div class="np-vs-r"><span>${esc(r[1])}</span><small>${esc(r[0])}</small><span>${esc(r[2])}</span></div>`).join('')}</div>`;
  if (b.t === 'check') return `<div class="np-check">${b.rows.map(r => `<div class="${r[1] ? 'ok' : 'no'}"><em>${r[1] ? _t("✔ נכון") : _t("✖ לא נכון")}</em><b>${esc(r[0])}</b><p>${esc(r[2])}</p></div>`).join('')}</div>`;
  if (b.t === 'qa') return `<div class="np-qa">${b.rows.map(r => `<div><b>${esc(r[0])}</b><p>${esc(r[1])}</p></div>`).join('')}</div>`;
  return null;
}

// ==================== השער ====================
function npScore(n) { const E = S.edition; return (n.big ? 3 : 0) + (n.breaking ? 2 : 0) + (n.mine ? 2 : 0) + ((n.tags || []).includes(_t("סיפור בהמשכים")) ? 1 : 0) - (n.week - E.week) * 1.1 - (S.readNews[n.id] ? 1.5 : 0) - (n.weekly ? 4 : 0) + Math.min(1, (n.views || 0) / 2e5); }
const NP_SECT = [['part'], ['ebu'], ['songs', 'select'], ['odds', 'analysis'], ['host', 'show'], ['interview', 'opinion'], ['fans', 'rumor'], ['spin']];
function npCard(n, cls = '') {
  return `<a class="np-c ${cls} cat-${n.cat} ${S.readNews[n.id] ? 'read' : ''}" href="#news/${n.id}"><div class="np-pic cat-${n.cat}">${newsFlag(n, cls === 'lead' ? 'hero' : 'xl')}</div><div class="np-tx"><small>${n.breaking ? `<b class="brk">${_t("מבזק")}</b> ` : ''}${NEWS_CATS[n.cat].icon} ${NEWS_CATS[n.cat].n} · ${npW(n.week)}</small><h3>${esc(n.title)}</h3><p>${esc(n.lead)}</p></div></a>`;
}
function npFrontHTML() {
  const E = S.edition, Y = S.news.filter(n => n.year === E.year), used = new Set(); if (!Y.length) return `<p class="muted">${_t("אין עדיין כתבות.")}</p>`;
  const rank = Y.filter(n => n.week <= E.week + 4).sort((a, b) => npScore(b) - npScore(a)), take = (L, k) => { const r = []; for (const n of L) { if (r.length >= k) break; if (used.has(n.id)) continue; used.add(n.id); r.push(n); } return r; };
  const lead = take(rank, 1)[0] || take(Y, 1)[0], cs = new Set([lead.cat]), sub = [];
  for (const n of rank) { if (sub.length >= 4) break; if (used.has(n.id) || cs.has(n.cat)) continue; cs.add(n.cat); used.add(n.id); sub.push(n); } sub.push(...take(rank, 4 - sub.length));
  const live = npThr().filter(t => t.end !== -1 && t.ids.length).slice(-3).reverse(), latest = Y.slice(0, 7);
  const sect = NP_SECT.map(ks => { const L = take(Y.filter(n => ks.includes(n.cat)), 3); return L.length ? `<section class="np-sect"><h3><button data-act="newsCat" data-v="${ks[0]}">${NEWS_CATS[ks[0]].icon} ${NEWS_CATS[ks[0]].n} <i>◂</i></button></h3>${npCard(L[0], 'mid')}${L.slice(1).map(n => `<a class="np-line ${S.readNews[n.id] ? 'read' : ''}" href="#news/${n.id}">${newsFlag(n)}<span>${esc(n.title)}</span></a>`).join('')}</section>` : ''; }).join('');
  return `<div class="np-front">${npCard(lead, 'lead')}<div class="np-subs">${sub.map(n => npCard(n)).join('')}</div>
    <div class="np-row"><section class="card np-now"><h3>${_t("🕐 עכשיו בחדשות")}</h3>${latest.map(n => `<a href="#news/${n.id}" class="${S.readNews[n.id] ? 'read' : ''}"><small>${n.week > 0 ? `${_t("שבוע")} ${n.week}` : _t("שבוע התחרות")}</small><span>${esc(n.title)}</span></a>`).join('')}</section>
      <div class="np-tools">${npPaperCard()}${npQuizCard()}</div></div>
    ${live.length ? `<section class="np-live"><h2>${_t("📖 סיפורים בהמשכים")}</h2><div>${live.map(T => { const D = TH[T.id], n = S.news.find(x => x.id === T.ids[T.ids.length - 1]); return n ? `<a href="#news/${n.id}" class="card"><small>${D.ic} ${D.n}</small><b>${esc(n.title)}</b><div class="np-dots">${[...D.ch, 0].map((_, i) => `<i class="${i < T.ch ? 'on' : ''}"></i>`).join('')}<span>${T.end != null ? _t("הסתיים") : T.guess == null ? _t("🔮 אפשר לנחש את הסוף") : _t("הניחוש שלך נשמר")}</span></div></a>` : ''; }).join('')}</div></section>` : ''}
    <div class="np-sects">${sect}</div></div>`;
}

// ==================== העיתון השבועי ====================
const npPaperWeeks = () => { const y = S.edition.year; return [...new Set(S.news.filter(n => n.year === y && !n.weekly).map(n => n.week))].filter(w => S.news.filter(n => n.year === y && n.week === w && !n.weekly).length >= 3).sort((a, b) => a - b); };
function npPaperCard() { const W = npPaperWeeks(); return W.length ? `<a class="card np-pc" href="#news/paper-${W[0]}"><span>🗞️</span><div><b>${_t("העיתון השבועי")}</b><small>${_t("הגיליון החדש:")} ${npW(W[0])}</small></div></a>` : ''; }
const NP_ADS = [[_t("נוצצים בע\"מ"), _t("נצנצים בקילו. לא יורד בכביסה. אף פעם.")], [_t("מכונות רוח \"סערה\""), _t("השיער שלך מגיע לגמר. גם אם השיר לא.")], [_t("בית ספר למנחים"), _t("לומדים להגיד \"איזה ערב!\" ב-40 שפות.")], [_t("אטמי אוזניים \"שקט\""), _t("לשכנים של אוהדים. מבצע לחודש מאי.")], [_t("מעלית סולם"), _t("עולים חצי טון? אנחנו מעלים אתכם. שינוי סולם בפזמון האחרון.")]];
function npPaper(w) {
  const E = S.edition, W = npPaperWeeks(); if (!W.length) return `<p>${_t("אין עדיין גיליון.")}</p>`; if (!W.includes(w)) w = W[0];
  const L = S.news.filter(n => n.year === E.year && n.week === w && !n.weekly).sort((a, b) => (b.big * 3 + b.breaking * 2 + b.views / 1e5) - (a.big * 3 + a.breaking * 2 + a.views / 1e5));
  const r = seeded(hashStr('pp' + E.year + '-' + w)), P = a => a[Math.floor(r() * a.length)], i = W.indexOf(w), lead = L[0], txt = n => n.body.filter(b => typeof b === 'string' && b.length > 30);
  const qs = L.flatMap(n => n.body.filter(b => b && b.t === 'quote').map(b => ({ ...b, n }))), qt = qs.length ? P(qs) : null, ad = P(NP_ADS), temp = Math.round(4 + r() * 20), sky = P([_t("☀️ שמש"), _t("⛅ חצי מעונן"), _t("🌧️ גשם קל"), _t("🌬️ רוח, כמו בקליפ")]);
  const col = n => `<article><a href="#news/${n.id}"><h3>${esc(n.title)}</h3></a><p>${esc(n.lead)}</p>${txt(n)[0] ? `<p>${esc(txt(n)[0])}</p>` : ''}<small>${esc(n.author || '')}</small></article>`;
  return `<div class="np-pnav"><a class="btn ghost sm" href="#news">${_t("◂ חזרה לחדשות")}</a><span>${i < W.length - 1 ? `<a class="btn sm" href="#news/paper-${W[i + 1]}">${_t("הגיליון הקודם")}</a>` : ''}${i > 0 ? `<a class="btn sm" href="#news/paper-${W[i - 1]}">${_t("הגיליון הבא")}</a>` : ''}</span></div>
  <div class="np-paper"><header><small>${_t("גיליון מספר")} ${49 - w} · ${fmtDate(weekDate(w))}</small><h1>${_t("עיתון שתים עשרה הנקודות")}</h1><small>${npW(w)} · ${esc(E.hostCity || cname(E.host))}: ${sky}, ${temp}°</small></header>
    <section class="np-plead"><a href="#news/${lead.id}"><h2>${esc(lead.title)}</h2></a><div>${newsFlag(lead, 'hero')}<div><p class="ld">${esc(lead.lead)}</p>${txt(lead).slice(0, 3).map(t => `<p>${esc(t)}</p>`).join('')}<small>${_t("מאת")} ${esc(lead.author || '')}</small></div></div></section>
    <div class="np-cols">${L.slice(1, 5).map(col).join('')}</div>
    <div class="np-boxes">${qt ? `<div class="q"><h4>${_t("הציטוט של השבוע")}</h4><blockquote>"${esc(qt.text)}"</blockquote><small>— ${esc(qt.who)}</small></div>` : ''}<div><h4>${_t("המספר של השבוע")}</h4><b class="num">${L.length}</b><small>${_t("כתבות התפרסמו השבוע")}</small></div><div class="ad"><small>${_t("פרסומת")}</small><b>${ad[0]}</b><p>${ad[1]}</p></div></div>
    ${L.length > 5 ? `<section class="np-brief"><h4>${_t("בקצרה")}</h4><ul>${L.slice(5, 13).map(n => `<li><a href="#news/${n.id}">${esc(n.title)}</a></li>`).join('')}</ul></section>` : ''}</div>`;
}

// ==================== חידון השבוע ====================
const NP_RANKS = [[0, _t("🐣 מתמחה")], [6, _t("📝 כתב/ת")], [20, _t("🎙️ כתב/ת בכיר/ה")], [45, _t("🗞️ עורך/ת")], [90, _t("👑 עורך/ת ראשי/ת")]];
const npRank = () => NP_RANKS.filter(r => npPress().pts >= r[0]).pop()[1];
const npKey = () => S.edition.year + '-' + S.edition.week;
function npQuizMake() {
  const E = S.edition, P = npPress(), all = COUNTRIES.map(x => x.c).filter(c => c !== 'eu' && !CMAP[c].ebu), qs = [];
  const opts = (ok, pool) => shuffle([ok, ...shuffle(pool.filter(x => x !== ok)).slice(0, 3)]);
  const parts = participants(true);
  const heads = shuffle(S.news.filter(n => n.year === E.year && n.week <= E.week + 3 && n.c && !n.own && CMAP[n.c] && n.title.includes(cname(n.c)) && cname(n.c).length > 3));
  heads.slice(0, 2).forEach(n => qs.push({ q: _t("איזו מדינה חסרה בכותרת?"), h: n.title.split(cname(n.c)).join('_____'), o: opts(n.c, parts.length > 5 ? parts : all), a: n.c, id: n.id }));
  const sng = npSongs(); if (sng.length > 5) { const c = pick(sng); qs.push({ q: nf(_t("איזו מדינה שולחת את \"{s}\"?"), { s: E.entries[c].song }), o: opts(c, sng), a: c }); }
  if (E.odds && E.odds.length > 6) { const f = E.odds[0].c; qs.push({ q: _t("מי הפייבוריטית בהימורים עכשיו?"), o: opts(f, E.odds.slice(1, 7).map(x => x.c)), a: f }); }
  const h = pick(S.history); if (h && h.top && h.top.length > 5) qs.push({ q: nf(_t("מי ניצחה בשנת {y}?"), { y: h.year }), o: opts(h.winner, h.top.slice(1, 8).map(x => x.c)), a: h.winner });
  P.quiz = { k: npKey(), i: 0, ok: 0, qs: shuffle(qs).slice(0, 3), my: [] }; save();
}
function npQuizCard() {
  const P = npPress(), Q_ = P.quiz && P.quiz.k === npKey() ? P.quiz : null, done = Q_ && Q_.qs.length && Q_.i >= Q_.qs.length;
  return `<section class="card np-qc"><h3>${_t("🧠 חידון השבוע")}</h3><p class="muted">${done ? `${_t("ענית נכון על")} ${Q_.ok} ${_t("מתוך")} ${Q_.qs.length}. ${_t("חידון חדש בשבוע הבא.")}` : _t("3 שאלות על מה שקרה בחדשות.")}</p><div class="np-press"><b>${npRank()}</b><small>${P.pts} ${_t("נקודות עיתונאי")}</small></div>${done ? '' : `<button class="btn primary sm" data-np="quiz">${Q_ && Q_.i ? _t("להמשיך") : _t("להתחיל")}</button>`}</section>`;
}
function npQuizPaint() {
  const P = npPress(), Q_ = P.quiz, q = Q_.qs[Q_.i];
  if (!q) { modal(`<div class="np-quiz end"><div class="big-ic">${Q_.ok === Q_.qs.length ? '🏆' : Q_.ok ? '👏' : '📚'}</div><h2>${Q_.ok} / ${Q_.qs.length}</h2><p>${Q_.ok === Q_.qs.length ? _t("מושלם! קראת כל מילה.") : _t("יש עוד מה לקרוא. חידון חדש בשבוע הבא.")}</p><p><b>${npRank()}</b> · ${P.pts} ${_t("נקודות עיתונאי")}</p><div class="modal-actions"><button class="btn primary" data-np="qx">${_t("סיום")}</button></div></div>`); return; }
  const my = Q_.my[Q_.i];
  modal(`<div class="np-quiz"><div class="eyebrow">${_t("שאלה")} ${Q_.i + 1} / ${Q_.qs.length}</div><h2>${esc(q.q)}</h2>${q.h ? `<blockquote>${esc(q.h)}</blockquote>` : ''}<div class="np-opts">${q.o.map(c => `<button class="${my ? (c === q.a ? 'ok' : c === my ? 'no' : '') : ''}" data-np="ans" data-v="${c}" ${my ? 'disabled' : ''}>${flag(c)} ${esc(cname(c))}</button>`).join('')}</div>${my ? `<p>${my === q.a ? _t("✔ נכון!") : `${_t("התשובה:")} ${esc(cname(q.a))}`}</p><div class="modal-actions"><button class="btn primary" data-np="qn">${_t("הלאה ▸")}</button></div>` : ''}</div>`);
}

// ==================== חיבורים ====================
{
  const _rn = renderNews, _rb = renderBlock, _bt = blockText, _nw = newsWeekly;
  renderBlock = function (b) { const h = b && typeof b === 'object' ? npRenderBlock(b) : null; return h != null ? h : _rb(b); };
  blockText = function (b) {
    if (b && typeof b === 'object') { if (b.t === 'qa') return b.rows.map(r => `${r[0]} ${r[1]}`).join(' '); if (b.t === 'check') return b.rows.map(r => `${r[0]} ${r[1] ? _t("✔ נכון") : _t("✖ לא נכון")} ${r[2]}`).join(' '); }
    return _bt(b);
  };
  newsWeekly = function (w) { if (!S.edition.cancelled) { thrWeek(w); const t = NP_PLAN[w]; if (t) NP_TYPES[t](); } return _nw.apply(this, arguments); };
  const plain = () => { const f = newsFilter; return f.cat === 'all' && !f.q.trim() && !f.country && !f.tag && !f.year && !f.unread && f.sort === 'new'; };
  renderNews = function (id) {
    if (id && /^paper/.test(id)) return npPaper(+(id.split('-')[1] || -1));
    if (id) return _rn.apply(this, arguments);
    const front = plain() && newsFilter.mode === 'front', d = document.createElement('div'), lim = newsFilter.limit;
    if (front) newsFilter.limit = 1;
    try { d.innerHTML = _rn.apply(this, arguments); } finally { newsFilter.limit = lim; }
    const pt = d.querySelector('.page-title');
    pt.insertAdjacentHTML('afterend', `<div class="seg np-seg"><button class="${front ? 'on' : ''}" data-np="mode" data-v="front">${_t("🗞️ השער")}</button><button class="${front ? '' : 'on'}" data-np="mode" data-v="all">${_t("📚 כל הכתבות")}</button></div>`);
    if (front) { const tb = d.querySelector('.tabs.wrap'); if (tb) tb.remove(); d.querySelector('.news-main').innerHTML = npFrontHTML(); }
    return d.innerHTML;
  };
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-np]'); if (!b || b.disabled || !S) return; const a = b.dataset.np, v = b.dataset.v, P = npPress();
  if (a === 'mode') { newsFilter.mode = v; if (v === 'front') Object.assign(newsFilter, { cat: 'all', q: '', country: '', tag: '', year: 0, unread: false, sort: 'new' }); rerender(); }
  if (a === 'guess') { const T = npThr().find(t => t.id === v); if (T && T.end == null) { T.guess = +b.dataset.i; save(); toast(_t("🔮 הניחוש נשמר! נחכה לסוף הסיפור.")); rerender(); } }
  if (a === 'quiz') { if (!P.quiz || P.quiz.k !== npKey()) npQuizMake(); if (P.quiz.qs.length) npQuizPaint(); else toast(_t("אין עדיין מספיק חדשות לחידון. נסו בשבוע הבא.")); }
  if (a === 'ans') { const Q_ = P.quiz, q = Q_.qs[Q_.i]; if (Q_.my[Q_.i]) return; Q_.my[Q_.i] = v; if (v === q.a) { Q_.ok++; P.pts += 1; if (Q_.ok === Q_.qs.length) P.pts += 2; sfx.play('pop'); } save(); npQuizPaint(); }
  if (a === 'qn') { P.quiz.i++; save(); npQuizPaint(); if (P.quiz.i >= P.quiz.qs.length && P.quiz.ok === P.quiz.qs.length) sfx.play('fanfare'); }
  if (a === 'qx') { closeModal(); rerender(); }
});
