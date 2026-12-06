// ===== עוד הרבה כתבות על התחרויות הנוספות: לאורך כל העונה, לפני ואחרי כל תחרות =====
// כל כתבה מופיעה פעם אחת בעונה, בשבוע מסוים ביחס לשבוע התחרות (d = כמה שבועות לפני; שלילי = אחרי)

const SN_STAGE = [_t("מסך LED באורך 40 מטר"), _t("במה עגולה באמצע הקהל"), _t("מפל מים אמיתי מאחורי הזמרים"), _t("רצפה שמשנה צבע לפי השיר"), _t("במה בצורת כוכב ענק"), _t("גשר שעובר מעל הקהל"), _t("במה שעולה ויורדת מהרצפה")];
const SN_CITY = [_t("דגלים של כל המדינות על כל גשר"), _t("כפר אוהדים ענק בכיכר המרכזית"), _t("אוטובוסים צבועים בצבעי התחרות"), _t("מסכי ענק בכל הפארקים"), _t("הופעות רחוב כל ערב")];
const SN_OPINION = [
  [p => p < 40, X => `${_t("האם")} ${X} ${_t("עוד רלוונטי?")}`, [_t("הקהל מתעייף מהפורמט. צריך משהו חדש."), _t("בלי רעיונות חדשים, התחרות הזו תיעלם בעוד כמה שנים."), _t("ה-EBU צריך להחליט: להשקיע או לסגור.")]],
  [p => p >= 70, X => `${X} ${_t("צריך להיות גדול יותר")}`, [_t("הקהל מבקש עוד. למה לא שני ערבים?"), _t("זו כבר לא \"תחרות קטנה\". הגיע הזמן לבמה גדולה."), _t("עוד מדינות רוצות להצטרף. תנו להן.")]],
  [() => true, X => `${_t("שופטים או קהל? הוויכוח הגדול סביב")} ${X}`, [_t("השופטים מבינים במוזיקה, אבל הקהל הוא זה שצופה."), _t("כל שנה אותו ויכוח – ואין תשובה נכונה."), _t("אני בעד חצי-חצי. ככה אף אחד לא מרגיש שגנבו לו.")]],
  [() => true, X => `${_t("מה הסוד של שיר מנצח")} ${heP(_t("ב"), X)}?`, [_t("פזמון שנכנס לראש אחרי שמיעה אחת."), _t("הבמה חשובה כמו השיר."), _t("אמת. הקהל מרגיש מי אמיתי.")]],
];
const snWorth = c => c === S.player || c === ALWAYS_IN || (S.follow && S.follow[c]);
const snMine = cs => isEbu() || cs.some(c => c && c === S.player);

function spinNewsWeek(w) {
  SPIN_KEYS.forEach(k => {
    if (!spinIsOpen(k)) return;
    const X = spinEd()[k]; if (!X) return;
    const sw = X.show || spinWhen(k), d = w - sw; X.nw = X.nw || {};
    const once = (id, from, to, fn) => { if (!X.nw[id] && d <= from && d >= to) { X.nw[id] = 1; try { fn(); } catch (e) { console.warn('spinNews', id, e); } } };
    const pre = X.status === 'set';
    if (pre && X.host) {
      once('city', 11, 9, () => snCity(k, X, sw, d));
      once('tickets', 9, 7, () => snTickets(k, X));
      once('opinion', 8, 6, () => { if (chance(.75)) snOpinion(k); });
      once('stage', 6, 5, () => snStage(k, X));
      once('retro', 5, 4, () => snRetro(k));
      once('spot', 4, 3, () => snSpotlight(k, X));
    }
    if (pre && X.subs) {
      once('lineup', 2, 2, () => snLineup(k, X));
      once('clip', 1, 1, () => snClip(k, X));
    }
    if (X.status === 'done' && X.top && X.top.length) {
      once('ratings', -1, -3, () => snRatings(k, X));
      once('home', -2, -4, () => snHomecoming(k, X));
      once('where', -4, -8, () => { if (chance(.7)) snWhereNow(k); });
      once('lessons', -6, -10, () => snLessons(k, X));
    }
  });
}

// ---------- לפני התחרות ----------
function snCity(k, X, sw, d) {
  const D = SPIN[k], R = X.prep || {}, city = R.city || (CMAP[X.host] && CMAP[X.host].cap) || cname(X.host), fans = ri(5, 40);
  addNews('spin', X.host, `🏙️ ${city} ${_t("מתכוננת")} ${heP(_t("ל"), D.n)}`, `${_t("עוד")} ${d} ${_t("שבועות – והעיר כבר בצבעי התחרות.")}`,
    [`${city} ${_t("מתחילה להתלבש")} ${heP(_t("ל"), D.n)}: ${pick(SN_CITY)}.`, `${_t("העירייה מעריכה שיגיעו")} ${fans} ${_t("אלף אוהדים מכל העולם.")}`,
      FACTS(_t("מה מחכה בעיר"), [[_t("עיר"), city], [_t("מדינה"), cname(X.host)], [_t("תאריך"), wkDate(sw)], [_t("אוהדים צפויים"), `${fans} ${_t("אלף")}`], [_t("מלונות"), pick([_t("כמעט מלאים"), _t("עדיין יש מקום"), _t("המחירים קפצו פי 2")])]]),
      Q(`${personName(X.host)}${_t(", ראש/ת העיר")}`, pick([_t("נקבל את כולם בזרועות פתוחות."), _t("זה הכבוד הכי גדול שהעיר קיבלה."), _t("אנחנו מוכנים. שיבואו.")])), social('hype', 2, { c: X.host })],
    { mine: snMine([X.host]), tags: [D.tag, _t("עיר מארחת")] });
}
function snTickets(k, X) {
  const D = SPIN[k], p = spinPop(k), hot = p >= 55 || chance(.25), mins = ri(4, 55);
  addNews('spin', X.host, hot ? `🎟️ ${D.n}${_t(": הכרטיסים אזלו תוך")} ${mins} ${_t("דקות")}` : `🎟️ ${D.n}${_t(": מכירת הכרטיסים איטית")}`, hot ? _t("האוהדים זועמים על האתר שקרס.") : _t("עדיין אפשר לקנות כרטיסים לכל הערבים."),
    [hot ? `${_t("ביקוש עצום: כל הכרטיסים")} ${heP(_t("ל"), D.n)} ${_t("נמכרו תוך")} ${mins} ${_t("דקות. האתר קרס פעמיים.")}` : `${_t("המכירה")} ${heP(_t("ל"), D.n)} ${_t("התחילה לאט.")} ${pick([_t("המחירים גבוהים מדי"), _t("הקהל מחכה לראות את רשימת השירים"), _t("התאריך לא נוח")])}${_t(", אומרים בענף.")}`,
      FACTS(_t("הכרטיסים"), [[_t("מחיר זול"), `€${ri(20, 60)}`], [_t("מחיר יקר"), `€${ri(150, 400)}`], [_t("נמכרו"), hot ? '100%' : `${ri(35, 70)}%`]]),
      social(hot ? 'mix' : 'neg', 3)], { mine: isEbu(), tags: [D.tag, _t("כרטיסים")] });
  spinPopAdd(k, hot ? 2 : -1, hot ? _t("🎟️ הכרטיסים אזלו") : _t("🎟️ מכירת כרטיסים איטית"));
}
function snOpinion(k) {
  const D = SPIN[k], p = spinPop(k), o = pick(SN_OPINION.filter(x => x[0](p))), who = pick(JOURNALISTS);
  addNews('spin', null, `${_t("✍️ טור דעה:")} ${o[1](D.n)}`, `${who} ${_t("כותב/ת על העתיד של")} ${D.n}.`,
    [`${D.n} ${_t("נמצא עכשיו ברמת פופולריות של")} ${p} ${_t("מתוך 100.")} ${p >= 60 ? _t("זה הרבה.") : p >= 40 ? _t("זה לא רע, אבל גם לא מספיק.") : _t("זה מעט מדי.")}`, ...shuffle(o[2]).slice(0, 2), PULL(pick(o[2]), who), social('mix', 3)],
    { mine: isEbu(), author: who, desk: _t("טור דעה"), tags: [D.tag, _t("טור דעה")] });
}
function snStage(k, X) {
  const D = SPIN[k], R = X.prep || {}, f = pick(SN_STAGE), venue = typeof spinVenueName === 'function' ? spinVenueName(X) : '';
  addNews('spin', X.host, `${_t("🏗️ הבמה של")} ${D.n} ${_t("נחשפה:")} ${f}`, `${venue ? `${_t("ב")}${venue}` : `${_t("ב")}${cname(X.host)}`} ${_t("כבר עובדים מסביב לשעון.")}`,
    [`${_t("הצוות הטכני חשף היום את הבמה של")} ${D.n} ${S.edition.year}${_t(". הכוכב שלה:")} ${f}.`, `${ri(80, 300)} ${_t("עובדים בונים את הבמה.")} ${pick([_t("זה לוקח שלושה שבועות"), _t("יש עוד הרבה עבודה"), _t("הכל לפי לוח הזמנים")])}.`,
      R.slogan ? `${_t("הבמה מעוצבת סביב הסלוגן \"")}${R.slogan}".` : '', Q(`${personName(X.host)}${_t(", מעצב/ת הבמה")}`, pick([_t("רצינו שכל זמר ירגיש כמו כוכב."), _t("זה הדבר הכי גדול שבנינו."), _t("חכו לראות את התאורה.")])), social('hype', 2)].filter(Boolean),
    { mine: isEbu(), tags: [D.tag, _t("במה")] });
}
function snRetro(k) {
  const D = SPIN[k], eds = (spinAll()[k] || { eds: [] }).eds; if (!eds.length) return;
  const e = pick(eds), ago = S.edition.year - e.year;
  addNews('spin', e.winner, `${_t("📼 נוסטלגיה:")} ${e.year} ${_t("– כש")}${cname(e.winner)} ${_t("ניצחה")} ${heP(_t("ב"), D.n)}`, `${e.artist} ${_t("עם \"")}${e.song}"${ago > 0 ? `${_t(", לפני")} ${ago === 1 ? _t("שנה") : `${ago} ${_t("שנים")}`}` : ''}.`,
    [`${_t("ב-")}${e.year}, ${heP(_t("ב"), D.n)} ${_t("שהתקיים ב")}${e.city || cname(e.host)}, ${e.artist} ${_t("מ")}${cname(e.winner)} ${_t("לקח/ה את הגביע עם")} ${e.pts} ${_t("נקודות.")}`,
      e.podium && e.podium.length >= 3 ? FACTS(_t("הפודיום"), e.podium.map((c, i) => [['🥇', '🥈', '🥉'][i], cname(c)])) : '', `${e.viewers} ${_t("מיליון צפו באותו ערב.")}`,
      `${_t("השיר \"")}${e.song}" ${pick([_t("עדיין מושמע ברדיו"), _t("הפך לשיר של כל מסיבה"), _t("נשכח מהר, אבל האוהדים זוכרים"), _t("נחשב עד היום לאחד הטובים בתחרות")])}.`, social('hype', 2, { c: e.winner })].filter(Boolean),
    { mine: snMine([e.winner]), tags: [D.tag, _t("נוסטלגיה")] });
}
function snSpotlight(k, X) {
  const D = SPIN[k], m = spinMembers(k), eds = (spinAll()[k] || { eds: [] }).eds;
  const c = m.find(snWorth) || pick(m.filter(x => x !== X.host)) || X.host; if (!c) return;
  const wins = eds.filter(e => e.winner === c).length, pods = eds.filter(e => (e.podium || []).includes(c)).length;
  addNews('spin', c, `${_t("🔎 במוקד:")} ${cname(c)} ${heP(_t("ב"), D.n)}`, wins ? `${_t("כבר ניצחה")} ${wins === 1 ? _t("פעם אחת") : `${wins} ${_t("פעמים")}`}${_t(". תעשה את זה שוב?")}` : pods ? _t("כבר עלתה לפודיום. השנה זה הזמן?") : _t("עדיין מחכה לרגע הגדול."),
    [`${cname(c)} ${_t("היא אחת מתוך")} ${m.length} ${_t("המדינות")} ${heP(_t("ב"), D.n)} ${_t("השנה.")}`,
      FACTS(`${cname(c)} ${heP(_t("ב"), D.n)}`, [[_t("ניצחונות"), String(wins)], [_t("פודיומים"), String(pods)], [_t("מהדורות שהתקיימו"), String(eds.length)], [_t("השדרן"), broadcaster(c)]]),
      `${broadcaster(c)} ${pick([_t("מתייחסת לתחרות ברצינות"), _t("שולחת השנה אמן צעיר"), _t("מקווה להפתיע"), _t("רוצה סוף סוף לנצח")])}.`, Q(director(c), pick([_t("באנו לעשות היסטוריה."), _t("התחרות הזו חשובה לנו מאוד."), _t("אנחנו לא באים רק להשתתף.")])), social('hype', 2, { c })],
    { mine: snMine([c]), tags: [D.tag, _t("במוקד")] });
}
function snLineup(k, X) {
  const D = SPIN[k], ok = X.subs.filter(s => s.st !== 'no'); if (ok.length < 3) return;
  const fans = ok.map(s => [cname(s.c), Math.max(1, Math.round(s.q + gauss() * 12)), s.c]).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const tot = fans.reduce((n, r) => n + r[1], 0);
  addNews('spin', null, `🎶 ${D.n} ${S.edition.year}${_t(": כל")} ${ok.length} ${_t("השירים")}`, `${_t("הרשימה המלאה – ומי האהובה על האוהדים.")}`,
    [`${_t("זו הרשימה הסופית של")} ${D.n} ${_t("השנה.")}`, H(_t("כל המשתתפים")), LIST(ok.map(s => `${cname(s.c)} – ${s.artist}, "${s.song}"`)),
      H(_t("סקר האוהדים")), POLL(_t("מי השיר הכי טוב עד עכשיו?"), fans.map(r => [r[0], Math.round(r[1] / tot * 100), r[2]]), null), social('mix', 3)],
    { mine: snMine(ok.map(s => s.c)), list: ok.map(s => s.c), tags: [D.tag, _t("שירים")] });
}
function snClip(k, X) {
  const D = SPIN[k], ok = X.subs.filter(s => s.st !== 'no'); if (!ok.length) return;
  const s = ok.find(z => snWorth(z.c)) || ok.slice().sort((a, b) => b.q - a.q)[0], views = (s.q * ri(8, 30) / 1000).toFixed(1);
  addNews('spin', s.c, `${_t("🎬 הקליפ של")} ${cname(s.c)} ${heP(_t("ל"), D.n)} ${_t("יצא –")} ${views} ${_t("מיליון צפיות")}`, `${s.artist} – "${s.song}".`,
    [`${s.artist} ${_t("פרסם/ה את הקליפ ל\"")}${s.song}${_t("\", השיר של")} ${cname(s.c)} ${heP(_t("ב"), D.n)}.`, `${_t("בתוך יומיים:")} ${views} ${_t("מיליון צפיות.")} ${pick([_t("הקליפ צולם במקום אחד, בצילום אחד ארוך"), _t("יש בו יותר מ-50 רקדנים"), _t("הוא צולם על הר מושלג"), _t("הוא נראה כמו סרט קולנוע")])}.`,
      social('hype', 3, { c: s.c, a: s.artist, s: s.song })], { mine: snMine([s.c]), tags: [D.tag, _t("קליפ")] });
}

// ---------- אחרי התחרות ----------
function snRatings(k, X) {
  const D = SPIN[k], eds = (spinAll()[k] || { eds: [] }).eds, prev = eds[1], v = X.viewers, up = prev ? v >= prev.viewers : null;
  addNews('spin', null, `📺 ${v} ${_t("מיליון צפו")} ${heP(_t("ב"), D.n)}${up == null ? '' : up ? _t(" – שיא חדש?") : _t(" – ירידה")}`, prev ? `${_t("בשנה שעברה:")} ${prev.viewers} ${_t("מיליון.")}` : _t("המהדורה הראשונה – והמספרים כבר כאן."),
    [`${_t("לפי הנתונים,")} ${v} ${_t("מיליון איש צפו")} ${heP(_t("ב"), D.n)} ${S.edition.year}.`, prev ? `${_t("זה")} ${up ? _t("יותר") : _t("פחות")} ${_t("מבשנה שעברה (")}${prev.viewers} ${_t("מיליון).")}` : '',
      FACTS(_t("הצפייה"), [[_t("צופים"), `${v} ${_t("מיליון")}`], [_t("השנה שעברה"), prev ? `${prev.viewers} ${_t("מיליון")}` : '–'], [_t("שיא כל הזמנים"), `${Math.max(...eds.map(e => e.viewers))} ${_t("מיליון")}`], [_t("המדינה עם הכי הרבה צופים"), cname(pick(X.top.slice(0, 5)).c)]]),
      social(up === false ? 'neg' : 'hype', 2)].filter(Boolean), { mine: isEbu(), tags: [D.tag, _t("רייטינג")] });
}
function snHomecoming(k, X) {
  const D = SPIN[k], w = X.top[0], city = (CMAP[w.c] && CMAP[w.c].cap) || cname(w.c), n = ri(3, 60);
  addNews('spin', w.c, `🎉 ${n} ${_t("אלף איש קיבלו את")} ${w.artist} ${_t("ב")}${city}`, `${cname(w.c)} ${_t("חוגגת את הניצחון")} ${heP(_t("ב"), D.n)}.`,
    [`${w.artist} ${_t("נחת/ה ב")}${city} ${_t("– ו-")}${n} ${_t("אלף אוהדים חיכו בשדה התעופה ובכיכר המרכזית.")}`, `"${w.song}" ${pick([_t("במקום הראשון בכל תחנות הרדיו"), _t("מושמע בכל בית קפה בעיר"), _t("הגיע לטופ 10 העולמי בסטרימינג")])}.`,
      Q(w.artist, pick([_t("אני עדיין לא מאמין/ה שזה קרה."), _t("הניצחון הזה של כל המדינה."), _t("תודה לכל מי שהצביע!")])), `${_t("בשנה הבאה,")} ${cname(w.c)} ${pick([_t("רוצה לארח את התחרות"), _t("תהיה הזוכה שכולם ירצו לנצח"), _t("תצטרך להגן על התואר")])}.`, social('hype', 3, { c: w.c, a: w.artist, s: w.song })],
    { mine: snMine([w.c]), tags: [D.tag, _t("זוכה")] });
}
function snWhereNow(k) {
  const D = SPIN[k], eds = (spinAll()[k] || { eds: [] }).eds; if (eds.length < 2) return;
  const e = pick(eds.slice(1));
  addNews('spin', e.winner, `${_t("🕰️ איפה הם היום?")} ${e.artist}${_t(", הזוכה של")} ${e.year}`, `${_t("מה קרה לזוכה של")} ${D.n} ${_t("מ")}${cname(e.winner)}?`,
    [`${_t("ב-")}${e.year} ${e.artist} ${_t("ניצח/ה")} ${heP(_t("ב"), D.n)} ${_t("עם \"")}${e.song}".`, pick([`${_t("היום")} ${e.artist} ${_t("ממלא/ת אולמות בכל")} ${cname(e.winner)}.`, `${e.artist} ${_t("הפך/ה לשופט/ת בתוכנית ריאליטי.")}`, `${e.artist} ${_t("עזב/ה את המוזיקה ופתח/ה מסעדה.")}`, `${e.artist} ${_t("עובד/ת על אלבום שלישי.")}`, `${e.artist} ${_t("ניסה/תה להגיע לאירוויזיון הגדול – ונכשל/ה בגמר הארצי.")}`]),
      Q(e.artist, pick([_t("הניצחון ההוא שינה לי את החיים."), _t("אני עדיין מקבל/ת הודעות מאוהדים כל יום."), _t("הייתי חוזר/ת לבמה הזו מחר בבוקר.")])), social('hype', 2, { c: e.winner })],
    { mine: snMine([e.winner]), tags: [D.tag, _t("איפה הם היום")] });
}
function snLessons(k, X) {
  const D = SPIN[k], t = X.top, w = t[0], L = X.live, jWin = L && L.useJ && L.useT ? t.slice().sort((a, b) => b.jury - a.jury)[0] : null, tWin = jWin ? t.slice().sort((a, b) => b.tele - a.tele)[0] : null;
  const surprise = t.slice(0, 3).find(x => x.q < 60), flop = t.slice().sort((a, b) => b.q - a.q).find(x => t.indexOf(x) >= 8);
  addNews('spin', null, `🧠 ${D.n} ${S.edition.year}${_t(": מה למדנו")}`, `${pick([_t("חמישה דברים"), _t("כמה מסקנות"), _t("מה עבד ומה לא")])} ${_t("אחרי התחרות.")}`,
    [H(_t("מה למדנו")), LIST([
      `${cname(w.c)} ${_t("ניצחה עם")} ${w.pts} ${_t("נקודות")}${t[1] ? ` – ${w.pts - t[1].pts} ${_t("יותר מ")}${cname(t[1].c)}` : ''}.`,
      jWin && jWin.c !== tWin.c ? `${_t("השופטים בחרו ב")}${cname(jWin.c)}${_t(", הקהל ב")}${cname(tWin.c)}${_t(". הוויכוח ממשיך.")}` : _t("השופטים והקהל הסכימו הפעם."),
      surprise ? `${_t("הפתעה:")} ${cname(surprise.c)} ${_t("הגיעה לפודיום למרות שאף אחד לא האמין.")}` : _t("הפייבוריטים עמדו בציפיות."),
      flop ? `${_t("אכזבה:")} ${cname(flop.c)} ${_t("הייתה חזקה בחזרות וסיימה רק במקום")} ${t.indexOf(flop) + 1}.` : _t("אף פייבוריט לא קרס."),
      `${_t("הפופולריות של התחרות עכשיו:")} ${spinPop(k)} ${_t("מתוך 100.")}`]), social('mix', 3)],
    { mine: isEbu(), tags: [D.tag, _t("ניתוח")] });
}
