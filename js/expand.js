// ===== כתבות אמיתיות: כל כתבה מקבלת רק פסקאות שנבנות מהנתונים של המשחק =====
// בזמן שהכתבה נכתבת שומרים "צילום מצב" (n.sn): מקום בהימורים, חצי גמר, פופולריות וכו'.
// כשקוראים את הכתבה – כל פסקה נוספת נבנית מהצילום הזה ומהכתבות הקודמות, לא מטקסט קבוע.
function seededRng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const NOTE = text => ({ t: 'note', text });
const PULL = (text, who) => ({ t: 'pull', text, who });
const _expCache = {};

// ---------- צילום מצב בזמן הכתיבה ----------
const spinKeyOf = tags => typeof SPIN_KEYS !== 'undefined' ? SPIN_KEYS.find(k => SPIN[k] && (tags || []).includes(SPIN[k].tag)) : null;
function newsSnap(cat, c, tags) {
  const E = S.edition; if (!E) return null;
  const s = { np: participants().length, fav: E.odds && E.odds[0] ? E.odds[0].c : null };
  if (c && CMAP[c]) {
    const r = oddsRank(c); if (r) { s.r = r; s.ch = E.odds[r - 1].chance; }
    if (E.semis) s.semi = E.semis[1].includes(c) ? 1 : E.semis[2].includes(c) ? 2 : (E.autoQ || []).includes(c) ? 'F' : null;
    const e = E.entries[c]; if (e && e.revealedArtist) s.a = e.artist; if (e && e.revealedSong && e.song) { s.s = e.song; s.g = e.genre; }
    s.in = E.plan[c] ? E.plan[c].decision : null;
  }
  const k = cat === 'spin' ? spinKeyOf(tags) : null;
  if (k && spinAll()[k]) {
    const a = spinAll()[k], X = spinEd()[k];
    s.k = k; s.pop = spinPop(k); s.pt = typeof popTrend === 'function' ? popTrend(k) : 0; s.why = a.popWhy && a.popWhy[0] ? a.popWhy[0].why : null;
    s.nm = spinMembers(k).length; s.sw = spinWhen(k);
    if (X) { s.st = X.status; s.host = X.host || null; s.city = X.prep && X.prep.city || null; }
  }
  return s;
}

function expandArticle(n) {
  if (!n || !n.body) return [];
  const key = n.id + ':' + n.year;
  if (_expCache[key]) return _expCache[key];
  const R = Math.random; Math.random = seededRng(n.id * 7919 + n.year * 31 + 17);
  let out;
  try { out = buildLong(n); } catch (e) { console.warn('expand', e); out = n.body; } finally { Math.random = R; }
  _expCache[key] = out;
  return out;
}

const isSadNews = n => typeof voiceLean === 'function' && voiceLean(n)[0] === 'neg';
function buildLong(n) {
  const body = n.body.filter(Boolean);
  const tail = [], main = body.slice();
  while (main.length && typeof main[main.length - 1] === 'object' && ['social', 'poll'].includes(main[main.length - 1].t)) tail.unshift(main.pop());
  if (n.own) return body; // כתבה שהשחקן כתב – בדיוק כמו שהוא כתב
  const c = n.c && CMAP[n.c] ? n.c : null, sn = n.sn || {};
  const k = n.cat === 'spin' ? (sn.k || spinKeyOf(n.tags)) : null;
  const parts = [...dateline(n, main)];
  if (n.cat === 'opinion') return [...parts, ...tail];
  if (k && SPIN[k]) {
    parts.push(...spinWhySection(n, k, sn));
    if (c) parts.push(...spinCountrySection(n, k, c));
    parts.push(...storySection(n, c, k));
    parts.push(...spinNextSection(n, k, sn));
  } else {
    // כתבות של ה-EBU / האירוח / השידור לא עוסקות במדינה כמתחרה – אין להן נתוני הימורים שלה
    const cc = c && !['ebu', 'host', 'show'].includes(n.cat) ? c : null;
    if (cc) parts.push(...whySection(n, cc, sn));
    else parts.push(...editionSection(n, sn));
    if (cc) parts.push(...backgroundSection(n, cc));
    parts.push(...storySection(n, cc, null));
    if (cc) parts.push(...numbersSection(n, cc, sn));
    parts.push(...nextSection(n, cc, sn));
  }
  return [...parts, ...tail];
}

// ---------- פתיחה עם שם המקום ----------
function placeOf(n, c) {
  if (n.cat === 'ebu' || (n.cat === 'spin' && !c)) return _t("ז'נבה");
  if (n.cat === 'host' || n.cat === 'show') return S.edition.hostCity || CMAP[S.edition.host].cap;
  return c ? CMAP[c].cap : (S.edition.hostCity || _t("ז'נבה"));
}
function dateline(n, main) {
  const c = n.c && CMAP[n.c] ? n.c : null, out = main.slice();
  const i = out.findIndex(b => typeof b === 'string' && b.length > 20);
  if (i >= 0) out[i] = `${placeOf(n, c)} | ${out[i]}`;
  return out;
}

// מה היה המצב של המדינה בכתבה הקודמת עליה (כדי לכתוב "עלתה/ירדה")
function prevSnap(n, c, field) {
  const p = S.news.find(x => x.id < n.id && x.year === n.year && x.c === c && x.sn && x.sn[field] != null);
  return p ? { v: p.sn[field], w: p.week } : null;
}
const weeksAgo = d => d <= 0 ? _t("מוקדם יותר השבוע") : d === 1 ? _t("לפני שבוע") : `${_t("לפני")} ${d} ${_t("שבועות")}`;
const friendsOf = c => c === ALWAYS_IN ? ilFriendSet().slice() : [...new Set(FRIEND_GROUPS.filter(g => g.includes(c)).flat())].filter(x => x !== c && CMAP[x]);

// ---------- למה זה חשוב: מדינה באירוויזיון הגדול ----------
function whySection(n, c, sn) {
  const E = S.edition, name = cname(c), out = [];
  if (sn.r) {
    const was = prevSnap(n, c, 'r');
    let t = `${_t("בטבלת ההימורים")} ${name} ${_t("נמצאת במקום")} ${sn.r}${sn.ch ? `${_t(", עם")} ${sn.ch}${_t("% סיכוי לנצח לפי המהמרים")}` : ''}.`;
    if (was && was.v !== sn.r) t += ` ${weeksAgo(was.w - n.week)} ${_t("היא הייתה במקום")} ${was.v} – ${was.v > sn.r ? `${_t("עלייה של")} ${was.v - sn.r}` : `${_t("ירידה של")} ${sn.r - was.v}`} ${_t("מקומות.")}`;
    else if (was) t += ` ${_t("המקום לא השתנה מאז הכתבה הקודמת עליה.")}`;
    if (sn.fav && sn.fav !== c) t += ` ${_t("הפייבוריטית כרגע:")} ${cname(sn.fav)}.`;
    else if (sn.fav === c) t += _t(" זה אומר שהיא הפייבוריטית של השנה.");
    out.push(t);
  }
  if (sn.s && sn.g && GMAP[sn.g]) out.push(`"${sn.s}"${sn.a ? ` ${_t("של")} ${sn.a}` : ''} ${_t("הוא")} ${GMAP[sn.g].n}${sn.g === E.trend ? _t(" – בדיוק הסגנון שהכי מצליח השנה") : ''}.`);
  if (sn.semi === 'F') out.push(`${name} ${_t("לא צריכה לעבור חצי גמר – היא עולה ישר לגמר הגדול.")}`);
  else if (sn.semi) {
    const mates = (E.semis && E.semis[sn.semi] || []).filter(x => x !== c);
    const fr = friendsOf(c).filter(x => mates.includes(x));
    out.push(`${name} ${_t("תופיע בחצי הגמר ה")}${sn.semi === 1 ? _t("ראשון") : _t("שני")}${_t(", מול עוד")} ${mates.length} ${_t("מדינות.")}${fr.length ? ` ${_t("גם")} ${fr.slice(0, 3).map(cname).join(', ')} ${fr.length === 1 ? _t("שם – והיא נוטה") : _t("שם – והן נוטות")} ${_t("לתת לה נקודות.")}` : _t(" אין לה שם \"חברות\" שבדרך כלל מצביעות לה.")}`);
  } else if (sn.in === 'yes') {
    const fr = friendsOf(c).filter(x => participants(true).includes(x));
    if (fr.length) out.push(`${_t("השנה משתתפות גם")} ${fr.slice(0, 4).map(cname).join(', ')} ${_t("– מדינות שבדרך כלל מצביעות ל")}${name}.`);
  }
  return out.length ? [H(pick([_t("מה זה אומר"), _t("התמונה הגדולה"), _t("למה זה חשוב")])), ...out] : [];
}
// ---------- כתבה בלי מדינה: מצב התחרות באותו שבוע ----------
function editionSection(n, sn) {
  if (!['ebu', 'host', 'show', 'odds', 'analysis', 'general', 'part', 'rumor'].includes(n.cat)) return [];
  if (n.year !== S.edition.year) return [];
  const E = S.edition, out = [];
  if (sn.np) out.push(`${_t("באותו שבוע אישרו השתתפות")} ${sn.np} ${_t("מדינות")}${E.hostCity ? `${_t(", והתחרות תתקיים ב")}${E.hostCity}` : ` ${_t("ב")}${cname(E.host)}`}.`);
  if (sn.fav) out.push(`${_t("הפייבוריטית בהימורים:")} ${cname(sn.fav)}.`);
  return out.length > 0 && Math.random() < .8 ? [H(_t("איפה אנחנו עומדים")), ...out] : [];
}

// ---------- רקע אמיתי מההיסטוריה של המשחק ----------
function backgroundSection(n, c) {
  const name = cname(c), H_ = S.history.filter(h => h.year < n.year), cnt = H_.filter(h => (h.participants || []).includes(c)).length, w = H_.filter(h => h.winner === c);
  if (!H_.length) return [];
  const res = H_.filter(h => (h.participants || []).includes(c)).slice(-4).map(h => { const i = h.top.findIndex(t => t.c === c); return `${h.year}: ${i >= 0 ? `${_t("מקום")} ${i + 1} ${_t("בגמר")}` : _t("לא עלתה לגמר")}`; });
  const best = H_.map(h => ({ y: h.year, i: h.top.findIndex(t => t.c === c) })).filter(x => x.i >= 0).sort((a, b) => a.i - b.i || b.y - a.y)[0];
  const out = [];
  out.push(cnt ? `${_t("מאז שהתחלנו לעקוב,")} ${name} ${_t("השתתפה")} ${cnt === 1 ? _t("פעם אחת") : `${cnt} ${_t("פעמים")}`}${w.length ? ` ${_t("וניצחה")} ${w.length === 1 ? `${_t("פעם אחת (")}${w[0].year}${_t(", עם \"")}${w[0].song}")` : `${w.length} ${_t("פעמים")}`}` : _t(" ועדיין לא ניצחה")}.` : `${name} ${_t("לא השתתפה באף אחת מ-")}${H_.length} ${_t("המהדורות האחרונות.")}`);
  if (best) out.push(`${_t("התוצאה הכי טובה שלה: מקום")} ${best.i + 1} ${_t("ב-")}${best.y}.`);
  if (res.length >= 2) out.push(LIST(res));
  return [H(`${name}${_t(": מה היה עד עכשיו")}`), ...out];
}

// ---------- הסיפור עד כה: כתבות קודמות על אותו נושא ----------
function storySection(n, c, k) {
  const same = x => x.id < n.id && x.cat !== 'opinion' && (k ? (x.tags || []).includes(SPIN[k].tag) && (!c || x.c === c || !x.c) : x.cat !== 'spin' && (c ? x.c === c : x.cat === n.cat && x.year === n.year));
  const prev = S.news.filter(same).slice(0, 4);
  if (!prev.length) return [];
  if (prev.length === 1) { const p = prev[0]; return [H(_t("איך הגענו לכאן")), `${p.year !== n.year ? `${_t("ב-")}${p.year}` : weeksAgo(p.week - n.week)} ${_t("דיווחנו: \"")}${p.title}" – ${p.lead}`, LINKS([p.id])]; }
  return [H(c ? `${cname(c)}${_t(": הסיפור עד עכשיו")}` : k ? `${SPIN[k].n}${_t(": הסיפור עד עכשיו")}` : _t("איך הגענו לכאן")),
    LINKS(prev.map(x => x.id))];
}

// ---------- מספרים אמיתיים ----------
function numbersSection(n, c, sn) {
  const items = [];
  if (sn.r) items.push([_t("מקום בהימורים"), `#${sn.r}`]);
  if (sn.ch) items.push([_t("סיכוי לנצח"), `${sn.ch}%`]);
  const cnt = S.history.filter(h => h.year < n.year && (h.participants || []).includes(c)).length;
  if (cnt) items.push([_t("השתתפויות"), String(cnt)]);
  const w = S.history.filter(h => h.year < n.year && h.winner === c).length;
  if (w) items.push([_t("ניצחונות"), String(w)]);
  if (n.week > 0) items.push([_t("שבועות לגמר"), String(n.week)]);
  return items.length >= 3 ? [H(_t("במספרים")), STATS(items.slice(0, 4))] : [];
}

// ---------- מה הלאה: רק מה שקשור לכתבה ----------
function nextSection(n, c, sn) {
  if (n.year !== S.edition.year || n.week <= 0) return [];
  const E = S.edition, w = n.week, nx = [];
  if (c && sn.in == null && w > 30) nx.push(`${_t("עד שבוע 30")} ${cname(c)} ${_t("צריכה להחליט אם היא משתתפת.")}`);
  if (c && sn.in === 'yes' && !sn.a && w > 6) nx.push(`${cname(c)} ${_t("עוד לא חשפה את האמן – זה צריך לקרות עד שבוע 6.")}`);
  if (c && sn.in === 'yes' && !sn.semi && w > 22) nx.push(`${_t("בשבוע 22 נדע באיזה חצי גמר")} ${cname(c)} ${_t("תופיע.")}`);
  if (c && sn.semi && sn.semi !== 'F' && w > 1) nx.push(`${_t("חצי הגמר של")} ${cname(c)} ${_t("יתקיים בשבוע התחרות – ורק 10 מדינות עולות ממנו לגמר.")}`);
  if (!c && n.cat === 'host' && w > 2) nx.push(_t("החזרות על הבמה מתחילות שבועיים לפני הגמר."));
  if (!nx.length) return [];
  nx.push(`${_t("הגמר הגדול:")} ${fmtDate(finalDate(n.year))}${E.hostCity ? ` ${_t("ב")}${E.hostCity}` : ''} ${_t("– עוד")} ${w} ${_t("שבועות.")}`);
  return [H(_t("מה הלאה")), LIST(nx.slice(0, 3))];
}

// ---------- תחרויות נוספות ----------
function spinWhySection(n, k, sn) {
  const D = SPIN[k], a = spinAll()[k], eds = (a && a.eds || []).filter(e => e.year < n.year || (e.year === n.year && sn.st === 'done')), out = [];
  if (sn.pop != null) out.push(`${_t("הפופולריות של")} ${D.n} ${_t("עמדה באותו שבוע על")} ${sn.pop} ${_t("מתוך 100")}${sn.pt ? ` (${sn.pt > 0 ? _t("עלייה") : _t("ירידה")} ${_t("של")} ${Math.abs(sn.pt)} ${_t("בחודש האחרון)")}` : ''}${sn.why ? `${_t(". השינוי האחרון:")} ${sn.why.replace(/^[^\p{L}\d"]+/u, '')}` : ''}.`);
  if (eds.length) {
    const wc = {}; eds.forEach(e => wc[e.winner] = (wc[e.winner] || 0) + 1);
    const top = Object.entries(wc).sort((x, y) => y[1] - x[1])[0], last = eds[0];
    out.push(`${_t("עד עכשיו התקיימו")} ${eds.length === 1 ? _t("מהדורה אחת") : `${eds.length} ${_t("מהדורות")}`}. ${last.year === n.year ? _t("הזוכה השנה") : _t("הזוכה האחרונה")}: ${cname(last.winner)} (${last.artist}, "${last.song}")${top && top[1] > 1 ? `${_t(". הכי הרבה ניצחונות:")} ${cname(top[0])} ${_t("עם")} ${top[1]}` : ''}.`);
  } else out.push(`${_t("זו")} ${sn.st === 'done' ? _t("הייתה") : _t("תהיה")} ${_t("המהדורה הראשונה של")} ${D.n} ${_t("מאז שהיא נפתחה.")}`);
  if (sn.nm) out.push(`${sn.nm} ${_t("מדינות חברות בתחרות")}${sn.host ? `${_t(", והשנה היא")} ${sn.st === 'done' ? _t("התקיימה") : _t("מתקיימת")} ${_t("ב")}${sn.city ? `${sn.city}, ` : ''}${cname(sn.host)}` : ''}.`);
  return [H(pick([_t("התמונה הגדולה"), `${D.n} ${_t("בנתונים")}`, _t("למה זה חשוב")])), ...out];
}
function spinCountrySection(n, k, c) {
  const D = SPIN[k], eds = (spinAll()[k] || { eds: [] }).eds.filter(e => e.year < n.year);
  if (!eds.length) return [];
  const w = eds.filter(e => e.winner === c), pod = eds.filter(e => (e.podium || []).includes(c)), hosted = eds.filter(e => e.host === c);
  const t = [`${_t("ב-")}${eds.length} ${_t("המהדורות הקודמות,")} ${cname(c)} ${w.length ? `${_t("ניצחה")} ${w.length === 1 ? `${_t("פעם אחת (")}${w[0].year})` : `${w.length} ${_t("פעמים")}`}` : pod.length ? `${_t("עלתה לפודיום")} ${pod.length === 1 ? _t("פעם אחת") : `${pod.length} ${_t("פעמים")}`}${_t(", אבל עוד לא ניצחה")}` : _t("עוד לא עלתה לפודיום")}${hosted.length ? `${_t(", ואירחה")} ${hosted.length === 1 ? _t("פעם אחת") : `${hosted.length} ${_t("פעמים")}`}` : ''}.`];
  return [H(`${cname(c)} ${heP(_t("ב"), D.n)}`), ...t];
}
function spinNextSection(n, k, sn) {
  if (n.year !== S.edition.year || !sn.sw || sn.st === 'done') return [];
  const d = n.week - sn.sw; if (d <= 0) return [];
  const nx = [];
  if (sn.st === 'bids') nx.push(_t("בקרוב ה-EBU יבחר מי מארחת."));
  if (d > 3 && sn.st === 'set') nx.push(`${_t("ההגשות של השירים ייפתחו")} ${d - 3 <= 1 ? _t("בשבוע הבא") : `${_t("בעוד")} ${d - 3} ${_t("שבועות")}`}.`);
  nx.push(`${_t("התחרות עצמה:")} ${wkDate(sn.sw)} ${_t("– עוד")} ${d === 1 ? _t("שבוע") : `${d} ${_t("שבועות")}`}.`);
  return [H(_t("מה הלאה")), LIST(nx)];
}
