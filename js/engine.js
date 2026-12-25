// ===== מנוע המשחק: מצב, ציר זמן, בוטים, חדשות, הצבעות =====
const SAVE_KEY = 'songcontest.v1';
let S = null;

// ---------- כלים ----------
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const cname = c => (CMAP[c] ? CMAP[c].n : c);
const PTS = [12, 10, 8, 7, 6, 5, 4, 3, 2, 1];
// ---------- חוקי ההצבעה (משתנים לאורך המשחק) ----------
const RULE_DEFAULTS = { split: 'equal', semiJury: false, row: true, autoQ: 'big5', fair: false, pts: 'classic' };
function rules() { if (!S) return { ...RULE_DEFAULTS }; S.rules = Object.assign({}, RULE_DEFAULTS, S.rules || {}); return S.rules; }
function ptsTable(type, semi) {
  const r = rules(), base = r.pts === 'top5' ? [12, 10, 8, 6, 4] : PTS;
  if (!semi && ((r.split === 'tele' && type === 'jury') || (r.split === 'jury' && type === 'tele'))) return base.map(x => Math.max(1, Math.round(x * .6)));
  return base;
}
function autoQFor(big5, host) { return rules().autoQ === 'host' ? [host] : [...new Set([...big5, host])]; }

function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { console.warn(e); } }
function load() { try { S = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { S = null; } return S; }
function resetGame() { localStorage.removeItem(SAVE_KEY); S = null; }

// ---------- תאריכים ----------
function finalDate(year) {
  const d = new Date(year, 4, 10);
  d.setDate(10 + ((6 - d.getDay() + 7) % 7)); // שבת שבין 10 ל-16 במאי
  const sh = (typeof S !== 'undefined' && S && S.finalShift && S.finalShift[year]) || 0;
  if (sh) d.setDate(d.getDate() + 7 * sh);
  return d;
}
function weekDate(w, year) { const d = finalDate(year || S.edition.year); d.setDate(d.getDate() - 7 * w); return d; }
function fmtDate(d) { return d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }); }

// ---------- שמות ----------
function poolOf(c) { return NAME_POOLS[REGION_POOL[CMAP[c] ? CMAP[c].r : 'W'] || 'west']; }
function personName(c) { const p = poolOf(c); return `${pick(p.f)} ${pick(p.l)}`; }
function genArtist(c) {
  const E = S && S.edition; const used = E ? new Set(E.usedNames || []) : new Set();
  let name = '';
  for (let i = 0; i < 12; i++) {
    const r = Math.random(), p = poolOf(c);
    if (r < .45) name = `${pick(p.f)} ${pick(p.l)}`;
    else if (r < .72) name = pick(STAGE_NAMES);
    else if (r < .88) name = `${pick(BAND_ADJ)} ${pick(BAND_NOUN)}`;
    else name = `${pick(p.f)} & The ${pick(BAND_NOUN)}`;
    if (!used.has(name)) break;
  }
  if (E) { E.usedNames = E.usedNames || []; E.usedNames.push(name); }
  return name;
}
function genSongTitle(c, lang) {
  const key = REGION_POOL[CMAP[c] ? CMAP[c].r : 'W'] || 'west';
  if (lang !== 'en' && chance(.6)) {
    const w = pick(NATIVE_WORDS[key]);
    return pick([w, `${w} ${pick(NATIVE_WORDS[key])}`, `${w} (${pick(SONG_NOUN)})`, `${pick(SONG_ADJ)} ${w}`]);
  }
  const r = Math.random();
  if (r < .3) return `${pick(SONG_ADJ)} ${pick(SONG_NOUN)}`;
  if (r < .5) return pick(SONG_NOUN);
  if (r < .62) return `${pick(SONG_NOUN)} of ${pick(SONG_NOUN)}`;
  if (r < .74) return `Into the ${pick(SONG_NOUN)}`;
  if (r < .86) return `${pick(SONG_VERB)} Me`;
  if (r < .93) return `${pick(SONG_NOUN)}${pick(['!', '', ''])} ${pick(['Baby', 'Tonight', 'Forever', 'Again', 'Now'])}`;
  return `La La ${pick(SONG_NOUN)}`;
}
function genNfName(c, year) { return pick(NF_PATTERNS)(cname(c), year); }
function broadcaster(c) { return (c === S.player && S.bcast && S.bcast.name) ? S.bcast.name : `${_t("רשות השידור של")} ${cname(c)}`; }

// ---------- ערכים לשירים ----------
function pickGenre(c) {
  const r = CMAP[c] ? CMAP[c].r : 'W';
  if ((r === 'BK' || r === 'CA' || r === 'E' || r === 'AF' || r === 'SA') && chance(.3)) return 'ethno';
  if (r === 'N' && chance(.2)) return pick(['schlager', 'metal']);
  if (r === 'MED' && chance(.25)) return pick(['ballad', 'opera']);
  return pick(GENRES).id;
}
function genEntry(c, opts = {}) {
  const st = STRENGTH[c] != null ? STRENGTH[c] : (CORE.has(c) ? .5 : .4);
  const lang = opts.lang || (chance(.62) ? 'en' : chance(.5) ? 'native' : 'mixed');
  const ent = {
    c,
    artist: opts.artist || genArtist(c),
    song: opts.song || genSongTitle(c, lang),
    genre: opts.genre || pickGenre(c),
    lang,
    staging: opts.staging || pick(STAGINGS).id,
    songQ: opts.songQ != null ? opts.songQ : clamp(36 + st * 10 + rnd(0, 46), 15, 99),
    vocal: opts.vocal != null ? opts.vocal : clamp(rnd(45, 95), 0, 99),
    star: opts.star != null ? opts.star : clamp(rnd(25, 95), 0, 99),
    exec: opts.exec != null ? opts.exec : rnd(0, 25),
    method: opts.method || 'internal',
    nfName: opts.nfName || null,
    revealedArtist: false, revealedSong: false,
  };
  if (typeof rollExtras === 'function') rollExtras(ent, opts);
  return ent;
}
function stageQ(e) { return SMAP[e.staging].s + e.exec - 10; }
function juryAppeal(e) {
  return .5 * e.songQ + .35 * e.vocal + .15 * stageQ(e) + GMAP[e.genre].j + LMAP[e.lang].j + SMAP[e.staging].j + (e.genre === S.edition.trend ? 4 : 0) + promoBoost(e).j + (typeof songFx === 'function' ? songFx(e).j : 0);
}
function teleAppeal(e) {
  return .4 * e.songQ + .25 * e.star + .25 * stageQ(e) + .1 * e.vocal + GMAP[e.genre].t + LMAP[e.lang].t + SMAP[e.staging].t + (e.genre === S.edition.trend ? 8 : 0) + promoBoost(e).t + (typeof songFx === 'function' ? songFx(e).t : 0) + (typeof hostHomeBoost === 'function' ? hostHomeBoost(e) : 0);
}
// ישראל תמיד עם לפחות 2 חברות בכל תחרות: קודם החברות הקבועות, ואם חסר – "חברות של השנה" מתוך המשתתפות
Object.defineProperty(globalThis, 'IL_FRIENDS', { get: () => ALWAYS_IN === 'il' ? ['cy', 'cz', 'us', 'ca'] : [...new Set(FRIEND_GROUPS.filter(g => g.includes(ALWAYS_IN)).flat())].filter(x => x !== ALWAYS_IN && CMAP[x]).slice(0, 4) });
function ilPickFriends(ps, keep) {
  const fr = IL_FRIENDS.filter(c => ps.includes(c));
  const extra = (keep || []).filter(c => ps.includes(c) && !fr.includes(c));
  const out = [...fr, ...extra];
  if (out.length < 2) shuffle(ps.filter(c => c !== ALWAYS_IN && !out.includes(c))).slice(0, 2 - out.length).forEach(c => out.push(c));
  return out;
}
function ilFriendSet() {
  const E = S.edition; if (!E) return IL_FRIENDS;
  if (E.ilFrW !== E.week || !E.ilFr) {
    const ps = participants(true).concat(S.player && E.plan[S.player] && E.plan[S.player].decision === 'yes' ? [S.player] : []);
    E.ilFr = ilPickFriends([...new Set(ps)], E.ilFr); E.ilFrW = E.week;
  }
  return E.ilFr;
}
function bias(v, e) {
  if (!v || v === 'row' || !CMAP[v] || !CMAP[e]) return 0;
  let b = CMAP[v].r === CMAP[e].r ? 7 : 0;
  if (v === ALWAYS_IN || e === ALWAYS_IN) { if (ilFriendSet().includes(v === ALWAYS_IN ? e : v)) b += 13; }
  else for (const g of FRIEND_GROUPS) if (g.includes(v) && g.includes(e)) { b += 13; break; }
  if (typeof relBias === 'function') b += relBias(v, e);
  if (typeof warBias === 'function') b += warBias(v, e);
  return b;
}

// ---------- משחק חדש ----------
// מהדורת 2027 תמיד בבורגס, בולגריה (כי בולגריה ניצחה ב-2026) – אי אפשר להעביר אותה
const FIXED_HOST = { year: 2027, c: 'bg', city: _t("בורגס") };
const hostFixed = () => !!(S && S.edition && S.edition.fixedHost);
function newGame(player) {
  S = { v: 1, player, history: [], news: [], newsSeq: 0, ever: [], lastYear: [], counts: {}, readNews: {} };
  const year = FIXED_HOST.year;
  // היסטוריה בדויה של השנים הקודמות
  for (const x of COUNTRIES) {
    const c = x.c;
    let everP = CORE.has(c) ? (CORE_SMALL.has(c) ? .6 : 1) : .07;
    if (c === FIXED_HOST.c) everP = 1;
    if (!chance(everP)) continue;
    S.ever.push(c);
    S.counts[c] = CORE.has(c) ? ri(8, 60) : ri(1, 4);
    let lastP = CORE.has(c) ? (CORE_SMALL.has(c) ? .35 : .88) : .45;
    if (c === FIXED_HOST.c) lastP = 1;
    if (chance(lastP)) S.lastYear.push(c);
  }
  if (S.lastYear.length < 12) S.lastYear = S.ever.slice(0, 30);
  // תוצאות הגמר הקודם
  const ranked = shuffle(S.lastYear)
    .map(c => ({ c, s: (STRENGTH[c] != null ? STRENGTH[c] : .45) * 12 + rnd(0, 100) }))
    .sort((a, b) => b.s - a.s).map(o => o.c).slice(0, 26);
  const fi = ranked.indexOf(FIXED_HOST.c); if (fi >= 0) ranked.splice(fi, 1); else if (ranked.length > 25) ranked.pop();
  ranked.unshift(FIXED_HOST.c);
  const winner = ranked[0];
  const prevHost = pick(S.lastYear.filter(c => c !== winner)) || winner;
  let pts = ri(480, 640);
  const top = ranked.map((c, i) => { const p = Math.max(0, Math.round(pts * Math.pow(.86, i) - ri(0, 20))); return { c, pts: i === 0 ? pts : p }; });
  S.history.push({
    year: year - 1, num: 70, host: prevHost, hostCity: CMAP[prevHost].cities[0],
    winner, artist: genArtist(winner), song: genSongTitle(winner, 'en'), points: pts, top, participants: S.lastYear.slice(), fake: true,
  });
  startEdition(year, 71, winner, ranked.slice(0, 5));
  save();
}

// המדינה שתמיד משתתפת (ברירת מחדל: ישראל) – באירוויזיון הגדול ובעוד 4 תחרויות. השחקן יכול לבחור מדינה אחרת.
Object.defineProperty(globalThis, 'ALWAYS_IN', { get: () => (S && S.alwaysIn && CMAP[S.alwaysIn]) ? S.alwaysIn : 'il' });
const aiName = () => cname(ALWAYS_IN);
function setAlwaysIn(c) {
  if (!c || !CMAP[c] || c === ALWAYS_IN) return '';
  S.alwaysIn = c; S.ilSpin = [];
  if (S.edition) { S.edition.ilFr = null; if (S.edition.plan[c] && S.edition.plan[c].decision !== 'yes' && S.edition.week > 30 && c !== S.player) S.edition.plan[c] = makeBotPlan(c, true, S.lastYear.includes(c) ? 'continue' : S.ever.includes(c) ? 'return' : 'debut', ri(30, Math.min(47, S.edition.week))); }
  if (typeof SPIN_KEYS !== 'undefined') SPIN_KEYS.forEach(k => { if (spinAll()[k]) spinMembers(k); });
  save(); return `✅ ${cname(c)} ${_t("תמיד תשתתף – באירוויזיון הגדול ובעוד 4 תחרויות")}`;
}
function alwaysInPickHTML() {
  const list = COUNTRIES.slice().sort((a, b) => cname(a.c).localeCompare(cname(b.c), LOCALE));
  return `<select class="input sm" id="alwaysInSel">${list.map(x => `<option value="${x.c}" ${x.c === ALWAYS_IN ? 'selected' : ''}>${esc(cname(x.c))}</option>`).join('')}</select><button class="btn sm" data-act="alwaysIn">${_t("קבע")}</button>`;
}
function startEdition(year, num, host, big5) {
  const player = S.player;
  const E = S.edition = {
    year, num, host, origHost: host, hostCity: null, venue: null, slogan: null, transferredFrom: null,
    hostCityWeek: host === player ? null : ri(43, 45), hostBidWeek: host === player ? null : 47,
    week: 48, big5: big5.slice(), trend: pick(GENRES).id, plan: {}, entries: {}, semis: null, show: null,
    usedNames: [], odds: [], my: null, results: {},
  };
  if (year === FIXED_HOST.year && host === FIXED_HOST.c) {
    E.fixedHost = true;
    if (host !== player) { E.hostCityWeek = E.hostBidWeek = null; E.hostCity = FIXED_HOST.city; E.venue = `${pick(VENUE_SUFFIX)} ${E.hostCity}`; E.slogan = pick(SLOGANS); }
  }
  E.autoQ = autoQFor(big5, host);
  for (const x of COUNTRIES) {
    const c = x.c;
    if (c === player) continue;
    const was = S.lastYear.includes(c), ever = S.ever.includes(c);
    const forced = E.autoQ.includes(c);
    let p;
    if (forced) p = 1;
    else if (c === ALWAYS_IN) p = 1; // המדינה הקבועה תמיד מבקשת להשתתף
    else if (x.custom) p = .92;
    else if (CORE.has(c)) p = CORE_SMALL.has(c) ? (was ? .75 : ever ? .3 : .2) : (was ? .92 : ever ? .5 : .5);
    else p = was ? .62 : ever ? .15 : .035;
    const yes = chance(p);
    const kind = yes ? (was ? 'continue' : ever ? 'return' : 'debut') : (was ? 'withdraw' : 'none');
    E.plan[c] = makeBotPlan(c, yes, kind, ri(31, 47));
  }
  // ישראל משתתפת → לפחות 2 מהחברות שלה גם (אם אפשר)
  if (player === ALWAYS_IN || (E.plan[ALWAYS_IN] && E.plan[ALWAYS_IN].decision === 'yes')) {
    const bots = IL_FRIENDS.filter(c => c !== player && E.plan[c] && CMAP[c]), yes = bots.filter(c => E.plan[c].decision === 'yes');
    bots.filter(c => !yes.includes(c)).slice(0, Math.max(0, 2 - yes.length - (IL_FRIENDS.includes(player) ? 1 : 0))).forEach(c => {
      const kind = S.lastYear.includes(c) ? 'continue' : S.ever.includes(c) ? 'return' : 'debut';
      E.plan[c] = makeBotPlan(c, true, kind, ri(31, 47));
    });
  }
  // השחקן
  if (typeof assignTalks === 'function') assignTalks();
  const pk = S.lastYear.includes(player) ? 'continue' : S.ever.includes(player) ? 'return' : 'debut';
  // השחקן לא משתתף עד שהוא מאשר (המארחת מאושרת אוטומטית)
  const hostMe = host === player, lockIn = hostMe; // מי שמשחק את ישראל מחליט בעצמו – אפשר גם לפרוש
  E.plan[player] = { decision: lockIn ? 'yes' : 'pending', kind: pk, announceWeek: lockIn ? 48 : null, announced: lockIn, isPlayer: true };
  E.controversyWeeks = [ri(20, 28), ri(9, 16)];
  E.my = {
    method: null, nfName: null, nfType: null, nfWeek: null, nfSize: 8, lineup: null, nfResult: null,
    candidates: Array.from({ length: 6 }, () => genCandidate(player)),
  };
  // חדשות פתיחה
  if (typeof ensurePromo === 'function') ensurePromo();
  if (typeof rollCancel === 'function') rollCancel();
  if (E.fixedHost) E.cancelWeek = null;
  if (typeof ebuStart === 'function') ebuStart();
  newsEditionStart();
  if (E.fixedHost && E.hostCity) newsHostCity();
  if (lockIn) newsPlayerConfirm(hostMe);
  save();
}

function genCandidate(c) {
  return { artist: genArtist(c), vocal: Math.round(rnd(50, 94)), star: Math.round(rnd(32, 92)), best: pickGenre(c), age: ri(17, 45) };
}

function makeBotPlan(c, yes, kind, announceWeek) {
  const pl = { decision: yes ? 'yes' : 'no', kind, announceWeek: kind === 'none' ? null : announceWeek, announced: false };
  if (!yes) return pl;
  const top = Math.min(46, announceWeek);
  pl.methodWeek = top >= 34 ? ri(34, top) : top;
  const r = Math.random();
  pl.method = r < .27 ? 'nf1' : r < .45 ? 'nf2' : 'internal';
  if (pl.method !== 'internal') {
    pl.nfWeek = ri(8, Math.max(8, Math.min(28, pl.methodWeek - 3)));
    pl.lineupWeek = Math.min(pl.methodWeek - 1, pl.nfWeek + ri(2, 5));
    if (pl.lineupWeek <= pl.nfWeek) pl.lineupWeek = null;
    pl.artistWeek = pl.nfWeek;
    pl.songWeek = pl.method === 'nf1' ? pl.nfWeek : ri(6, Math.max(6, pl.nfWeek - 1));
  } else {
    pl.artistWeek = ri(8, Math.max(8, Math.min(34, pl.methodWeek)));
    pl.songWeek = Math.max(6, pl.artistWeek - ri(0, 5));
    if (chance(.55) && pl.artistWeek + 2 < pl.methodWeek) pl.rumorWeek = pl.artistWeek + ri(1, Math.min(4, pl.methodWeek - pl.artistWeek - 1));
  }
  if (chance(.45)) pl.videoWeek = Math.max(1, pl.songWeek - ri(1, 3));
  if (chance(.35)) pl.interviewWeek = Math.max(2, pl.songWeek - ri(2, 6));
  if (pl.interviewWeek === pl.videoWeek) pl.interviewWeek = null;
  return pl;
}

// גם המדינות האחרות עובדות קשה: מנגינה, חזרות וקידום – ובכל שנה יש כמה להיטים גדולים
function rivalWork(e) {
  const hit = chance(.13), effort = Math.random();
  e.songQ = clamp(e.songQ + effort * 7 + (hit ? rnd(8, 15) : 0), 0, 99);
  e.exec += effort * 9; if (hit) { e.star = clamp(e.star + rnd(8, 20), 0, 99); e.vocal = clamp(e.vocal + rnd(3, 10), 0, 99); }
  e.camp = +(effort * rnd(1, 5) + (hit ? 2 : 0)).toFixed(1);
}
function ensureBotEntry(c) {
  const E = S.edition, pl = E.plan[c];
  if (E.entries[c]) return E.entries[c];
  if (!pl.nfName && pl.method !== 'internal') pl.nfName = genNfName(c, E.year);
  E.entries[c] = genEntry(c, { method: pl.method, nfName: pl.nfName });
  if (pl.method !== 'internal') E.entries[c].songQ = clamp(E.entries[c].songQ + 4, 0, 99);
  rivalWork(E.entries[c]);
  return E.entries[c];
}

// ---------- מי משתתפת ----------
function participants(all) {
  const E = S.edition;
  return Object.keys(E.plan).filter(c => E.plan[c].decision === 'yes' && (all || E.plan[c].announced));
}
function statusOf(c) {
  const pl = S.edition.plan[c];
  if (!pl) return 'none';
  if (pl.kind === 'none') return 'none';
  if (!pl.announced) return 'pending';
  return pl.kind; // continue / debut / return / withdraw
}

// ---------- משימות של השחקן ----------
function getTasks() {
  const E = S.edition, my = E.my, me = S.player, t = [];
  if (E.cancelled) return t;
  const entry = E.entries[me];
  const dec = E.plan[me].decision;
  if (E.week > 0 && dec === 'pending') t.push({ id: 'confirm', title: _t("אשר השתתפות בתחרות – או החלט לפרוש"), deadline: 30, page: 'delegation' });
  if (E.week > 0 && dec !== 'yes') {
    if (E.host === me && !E.hostCity) t.push({ id: 'host', title: _t("בחר עיר מארחת או העבר את האירוח למדינה אחרת"), deadline: 44, page: 'hosting' });
  } else if (E.week > 0) {
    if (E.host === me && !E.hostCity) t.push({ id: 'host', title: _t("בחר עיר מארחת או העבר את האירוח למדינה אחרת"), deadline: 44, page: 'hosting' });
    if (!my.method) t.push({ id: 'method', title: _t("בחר איך לבחור את הנציג: בחירה פנימית או גמר ארצי"), deadline: 26, page: 'delegation' });
    if (my.method === 'internal' && !entry) t.push({ id: 'internal', title: _t("בחר אמן ושיר (בחירה פנימית)"), deadline: 6, page: 'delegation' });
    if (my.method && my.method !== 'internal' && !my.nfResult) t.push({ id: 'nf', title: `${_t("ערוך את הגמר הארצי \"")}${my.nfName}"`, deadline: my.nfWeek, from: my.nfWeek, page: 'delegation' });
    if (my.method === 'nf2' && my.nfResult && entry && !entry.song) t.push({ id: 'song', title: _t("בחר שיר לאמן שזכה בגמר הארצי"), deadline: 6, page: 'delegation' });
  } else if (!E.results.final) {
    t.push({ id: 'show', title: _t("שבוע האירוויזיון! עבור להופעות"), deadline: 0, page: 'contest' });
  }
  if (typeof promoTasks === 'function') promoTasks(t);
  if (typeof hostTasks === 'function') hostTasks(t);
  if (typeof worldTasks === 'function') worldTasks(t);
  if (typeof ebuTasksAll === 'function') ebuTasksAll(t);
  return t;
}
function blockers() { const w = S.edition.week; return getTasks().filter(t => t.id !== 'show' && w <= t.deadline); }

// ---------- התקדמות בזמן ----------
function advanceWeek() {
  const E = S.edition;
  if (E.week <= 0 || E.cancelled) return { done: true };
  const b = blockers();
  if (b.length) return { blocked: b };
  const before = S.news.length;
  E.week--;
  processWeek(E.week);
  save();
  return { ok: true, news: S.news.length - before };
}
function advanceToNext() {
  let total = 0, steps = 0, r;
  const E = S.edition;
  while (steps < 60) {
    r = advanceWeek();
    if (!r.ok) break;
    steps++; total += r.news;
    const w = E.week;
    if (typeof funNewCard === 'function' && funNewCard()) break;
    if (w === 0 || w === 22 || getTasks().some(t => t.deadline === w || t.from === w) || (E.host !== S.player && E.hostCityWeek === w)) break;
  }
  return { steps, news: total, blocked: r && r.blocked };
}

function processWeek(w) {
  const E = S.edition;
  if (typeof nwGrowViews === 'function') nwGrowViews();
  // עיר מארחת (בוט)
  if (E.host !== S.player && !E.hostCity) {
    if (E.hostBidWeek === w) newsHostBid();
    if (E.hostCityWeek === w || w <= 40) chooseBotHostCity();
  }
  // החלטות הבוטים
  for (const c of Object.keys(E.plan)) {
    const pl = E.plan[c];
    if (pl.isPlayer) continue;
    if (pl.announceWeek === w && !pl.announced && !(typeof ebuApply === 'function' && ebuApply(c, pl))) { pl.announced = true; newsParticipation(c); if (typeof rumorCheck === 'function') rumorCheck(c); }
    if (pl.decision !== 'yes') continue;
    if (pl.methodWeek === w) { ensureBotEntry(c); newsMethod(c); }
    if (pl.method !== 'internal') {
      if (pl.lineupWeek === w) newsNfLineup(c);
      if (pl.nfWeek === w) newsNfResult(c);
      if (pl.method === 'nf2' && pl.songWeek === w && pl.songWeek !== pl.nfWeek) newsSongReveal(c);
    } else {
      if (pl.rumorWeek === w) newsRumor(c);
      if (pl.artistWeek === w) newsInternalArtist(c, pl.songWeek === w);
      else if (pl.songWeek === w) newsSongReveal(c);
    }
    if (pl.videoWeek === w && w < pl.songWeek) newsVideo(c);
    if (pl.interviewWeek === w && w < pl.artistWeek) newsInterview(c);
  }
  newsHostPrep(w);
  if ([15, 8, 3].includes(w)) newsFanPoll(w);
  if ((E.controversyWeeks || []).includes(w)) newsControversy();
  if (w === 5) newsStats();
  if (w === 1) newsRehearsalReport();
  if (w === 40) newsTrend();
  if (w === 30) newsDeadline();
  if (w === 22) drawSemiAllocation();
  if ([20, 12, 4, 1].includes(w)) newsOdds(w);
  if (w === 6) newsSongDeadline();
  if (w === 2) newsRehearsals();
  if (w === 0) { E.show = { phase: 'sf1_draw' }; newsShowWeek(); }
  if (typeof promoWeek === 'function') promoWeek(w);
  if (typeof hostWeek === 'function') hostWeek(w);
  if (typeof moreWeek === 'function') moreWeek(w);
  if (typeof plusWeek === 'function') plusWeek(w);
  if (typeof worldWeek === 'function' && !S.edition.cancelled) worldWeek(w);
  if (typeof ebuWeekAll === 'function' && !S.edition.cancelled) ebuWeekAll(w);
  const me = S.player, pe = E.entries[me];
  if (w <= 30 && playerIn() && pe && pe.song && pe.genre && typeof expectedRank === 'function') { E.oddsHist = E.oddsHist || []; E.oddsHist.push({ w, ...expectedRank() }); }
  newsWeekly(w);
}

function chooseBotHostCity() {
  const E = S.edition;
  const cities = CMAP[E.host].cities;
  E.hostCity = cities.length > 1 && chance(.45) ? pick(cities.slice(1)) : cities[0];
  if (E.bidCities && E.bidCities.length) E.hostCity = pick(E.bidCities);
  E.venue = `${pick(VENUE_SUFFIX)} ${E.hostCity}`;
  E.slogan = pick(SLOGANS);
  newsHostCity();
}

// ---------- פעולות השחקן ----------
function playerSetHost(city, venue, slogan) {
  const E = S.edition;
  E.hostCity = hostFixed() ? FIXED_HOST.city : city.trim(); E.venue = venue.trim() || `${pick(VENUE_SUFFIX)} ${E.hostCity}`; E.slogan = slogan.trim() || pick(SLOGANS);
  newsHostCity(true); save();
}
function playerTransferHost(to) {
  if (hostFixed()) return;
  const E = S.edition, me = S.player;
  E.transferredFrom = me; E.host = to; E.hostCityWeek = Math.max(1, E.week - 2); E.hostBidWeek = null; E.bidCities = null;
  E.autoQ = autoQFor(E.big5, to);
  const pl = E.plan[to];
  if (!pl || pl.decision !== 'yes') {
    const was = S.lastYear.includes(to), ever = S.ever.includes(to);
    E.plan[to] = makeBotPlan(to, true, was ? 'continue' : ever ? 'return' : 'debut', E.week - 1);
    E.plan[to].announced = true;
  }
  newsTransfer(to); save();
}
function playerConfirm() {
  const E = S.edition, pl = E.plan[S.player];
  pl.decision = 'yes'; pl.announced = true; pl.announceWeek = E.week;
  newsPlayerConfirm(); if (typeof afterConfirm === 'function') afterConfirm(pl); save();
}
function playerWithdraw(reason) {
  const E = S.edition, me = S.player, pl = E.plan[me];
  const wasIn = pl.decision === 'yes';
  pl.decision = 'no'; pl.announced = true; pl.announceWeek = E.week;
  pl.kind = S.lastYear.includes(me) || wasIn ? 'withdraw' : 'none';
  pl.wasConfirmed = wasIn;
  delete E.entries[me];
  E.my.method = null; E.my.lineup = null; E.my.nfResult = null;
  E.my.boost = { tele: 0, jury: 0, regions: {} }; (E.parties || []).forEach(p => { if (!p.done) p.signed = false; });
  newsPlayerWithdraw(reason, wasIn); save();
}
function canWithdraw() { const E = S.edition; return E.week > 22 && E.plan[S.player].decision !== 'no'; }
function playerIn() { return S.edition.plan[S.player].decision === 'yes'; }
function playerSetMethod(method, nf) {
  const E = S.edition, my = E.my, me = S.player;
  my.method = method;
  if (method !== 'internal') {
    my.nfName = nf.name.trim() || genNfName(me, E.year);
    my.nfType = method; my.nfWeek = nf.week; my.nfSize = nf.size; my.nfVote = nf.vote || null;
    my.lineup = Array.from({ length: nf.size }, () => {
      const e = genEntry(me, { method });
      e.songQ = clamp(rnd(35, 92), 0, 99);
      return e;
    });
  }
  newsPlayerMethod();
  if (method !== 'internal' && !nf.defer) newsPlayerLineup();
  save();
}
function playerRunNF() {
  const E = S.edition, my = E.my, me = S.player;
  const L = my.lineup;
  const n = L.length;
  // 5 חבר שופטים + הצבעת קהל
  const pre = typeof nfAutoRows === 'function' ? nfAutoRows() : null; // הערב עצמו: js/selection.js
  const jury = L.map(() => 0);
  for (let k = 0; k < 5; k++) {
    const order = L.map((e, i) => ({ i, s: juryAppeal(e) + gauss() * 8 })).sort((a, b) => b.s - a.s);
    order.forEach((o, r) => { if (r < Math.min(10, n)) jury[o.i] += PTS[r]; });
  }
  const totalJ = jury.reduce((a, b) => a + b, 0);
  const share = L.map(e => Math.exp((teleAppeal(e) + gauss() * 7) / 9));
  const sum = share.reduce((a, b) => a + b, 0);
  const tele = share.map(s => Math.round(totalJ * s / sum));
  const pct = share.map(s => (100 * s / sum));
  const rows = pre || L.map((e, i) => ({ i, jury: jury[i], tele: tele[i], pct: pct[i], total: jury[i] + tele[i] })).sort((a, b) => b.total - a.total || b.tele - a.tele);
  my.nfResult = rows;
  const win = L[rows[0].i];
  const entry = Object.assign({}, win, { method: my.method, nfName: my.nfName, revealedArtist: true, revealedSong: my.method === 'nf1' });
  if (my.method === 'nf2') { entry.song = null; entry.genre = null; entry.songQ = null; }
  E.entries[me] = entry;
  newsPlayerNfResult(rows);
  save();
  return rows;
}
function playerSetSong(o) {
  const E = S.edition, me = S.player, e = E.entries[me];
  e.song = o.song.trim() || genSongTitle(me, o.lang);
  e.genre = o.genre; e.lang = o.lang; e.staging = o.staging;
  if (e.songQ == null) e.songQ = clamp(rnd(40, 90) + (o.best && o.best === o.genre ? 6 : 0), 0, 99);
  if (o.extras && typeof applyExtras === 'function') applyExtras(e, o.extras);
  e.revealedSong = true;
  newsPlayerSong();
  save();
}
function playerSetInternal(o) {
  const E = S.edition, me = S.player;
  const cand = o.cand;
  const e = genEntry(me, {
    artist: o.artist.trim() || (cand ? cand.artist : genArtist(me)), song: o.song.trim() || genSongTitle(me, o.lang),
    genre: o.genre, lang: o.lang, staging: o.staging,
    vocal: cand ? cand.vocal : rnd(45, 85), star: cand ? cand.star : rnd(30, 80),
    songQ: o.songQ != null ? o.songQ : clamp(rnd(38, 90) + (cand && cand.best === o.genre ? 6 : 0), 0, 99), exec: o.exec, method: 'internal', extras: o.extras,
  });
  e.revealedArtist = e.revealedSong = true;
  E.entries[me] = e;
  newsPlayerInternal();
  save();
}
function playerSetStaging(st) { const e = S.edition.entries[S.player]; if (e) { e.staging = st; save(); } }

// ---------- הגרלת חצאי הגמר ----------
function drawSemiAllocation() {
  const E = S.edition;
  const parts = participants(true);
  const pool = parts.filter(c => !E.autoQ.includes(c));
  // סל לפי אזור כדי לפזר שכנות
  const sorted = shuffle(pool).sort((a, b) => (CMAP[a].r > CMAP[b].r ? 1 : CMAP[a].r < CMAP[b].r ? -1 : 0));
  const s1 = [], s2 = [];
  let flip = chance(.5);
  for (const c of sorted) { (flip ? s1 : s2).push(c); flip = !flip; }
  const voteIn = {};
  shuffle(E.autoQ.filter(c => parts.includes(c))).forEach((c, i) => voteIn[c] = i % 2 ? 2 : 1);
  E.semis = { 1: s1, 2: s2, voteIn };
  newsAllocation();
}
function playerSemi() {
  const E = S.edition, me = S.player;
  if (!E.semis || !playerIn()) return null;
  if (E.semis[1].includes(me)) return 1;
  if (E.semis[2].includes(me)) return 2;
  return E.semis.voteIn[me] || 1;
}

// ---------- סימולציית הצבעות ----------
function rankFor(voter, cands, type, live) {
  const E = S.edition;
  return cands.filter(c => c !== voter).map(c => {
    const e = E.entries[c];
    const base = type === 'jury' ? juryAppeal(e) : teleAppeal(e);
    let b = bias(voter, c) * (type === 'jury' ? .45 : 1) * (rules().fair ? .5 : 1);
    if (type === 'tele' && c === S.player && E.my && E.my.boost && CMAP[voter]) b += E.my.boost.regions[CMAP[voter].r] || 0;
    return { c, s: base + (live[c] || 0) + b + gauss() * (type === 'jury' ? 9 : 11) };
  }).sort((a, b) => b.s - a.s).map(o => o.c);
}
function pointsFrom(voter, cands, type, live, playerPick, semi) {
  let order = rankFor(voter, cands, type, live);
  if (playerPick && voter === S.player && type === 'tele') order = [playerPick, ...order.filter(c => c !== playerPick)];
  const out = {}, T = ptsTable(type, semi);
  order.slice(0, T.length).forEach((c, i) => out[c] = T[i]);
  return out;
}
function liveFactors(cands) { const o = {}; cands.forEach(c => o[c] = gauss() * 8.5); return o; }

function computeSemi(n, playerPick) {
  const E = S.edition, sh = E.show;
  const performers = sh['sf' + n].order;
  const R = rules();
  const voters = [...performers, ...Object.keys(E.semis.voteIn).filter(c => E.semis.voteIn[c] === n), ...(R.row ? ['row'] : [])];
  const live = sh['sf' + n].live;
  const totals = {}; performers.forEach(c => totals[c] = 0);
  const votes = {}, juryVotes = {};
  for (const v of voters) {
    const p = pointsFrom(v, performers, 'tele', live, playerPick, true);
    votes[v] = p;
    for (const c in p) totals[c] += p[c];
    if (R.semiJury && v !== 'row') { const pj = pointsFrom(v, performers, 'jury', live, null, true); juryVotes[v] = pj; for (const c in pj) totals[c] += pj[c]; }
  }
  const ranking = performers.slice().sort((a, b) => totals[b] - totals[a] || Math.random() - .5);
  const q = Math.min(10, ranking.length);
  return { totals, ranking, qualifiers: ranking.slice(0, q), votes, juryVotes };
}

function computeFinal(playerPick) {
  const E = S.edition, sh = E.show;
  const performers = sh.final.order;
  const voters = participants(true);
  const live = sh.final.live;
  const jury = {}, tele = {}, juryVotes = {}, teleVotes = {};
  performers.forEach(c => { jury[c] = 0; tele[c] = 0; });
  for (const v of voters) {
    const pj = pointsFrom(v, performers, 'jury', live);
    juryVotes[v] = pj;
    for (const c in pj) jury[c] += pj[c];
    const pt = pointsFrom(v, performers, 'tele', live, playerPick);
    teleVotes[v] = pt;
    for (const c in pt) tele[c] += pt[c];
  }
  if (rules().row) {
    const prow = pointsFrom('row', performers, 'tele', live);
    for (const c in prow) tele[c] += prow[c];
    teleVotes.row = prow;
  }
  return { jury, tele, juryVotes, teleVotes, juryOrder: shuffle(voters) };
}

// ---------- סיום מהדורה ----------
function finishEdition() {
  const E = S.edition, F = E.results.final;
  const order = E.show.final.order.slice().sort((a, b) => (F.jury[b] + F.tele[b]) - (F.jury[a] + F.tele[a]) || F.tele[b] - F.tele[a]);
  const winner = order[0], we = E.entries[winner];
  const parts = participants(true);
  const hostMe = E.host === S.player && E.hostOps && E.hostOps.host === E.host;
  if (hostMe && typeof newsHostReview === 'function') newsHostReview();
  S.history.push({
    year: E.year, num: E.num, host: E.host, hostCity: E.hostCity, winner, artist: we.artist, song: we.song,
    points: F.jury[winner] + F.tele[winner], top: order.map(c => ({ c, pts: F.jury[c] + F.tele[c], jury: F.jury[c], tele: F.tele[c] })),
    participants: parts, my: E.entries[S.player] ? { artist: E.entries[S.player].artist, song: E.entries[S.player].song } : null,
    myPlace: order.indexOf(S.player) + 1 || null, mySemiPlace: semiPlace(S.player),
    myVote: E.show.final && E.show.final.myVote || null, hostTransferredFrom: E.transferredFrom || null,
    entries: Object.fromEntries(parts.filter(c => E.entries[c]).map(c => [c, [E.entries[c].artist, E.entries[c].song, E.entries[c].genre]])),
    hostScore: hostMe ? hostScore() : null, awards: E.awards || null, rivalWon: E.rival ? !!E.rivalWon : null,
    semi: Object.fromEntries(parts.map(c => [c, semiPlace(c)]).filter(x => x[1])),
  });
  S.lastResults = { year: E.year, R: E.results };
  S.lastYear = parts;
  for (const c of parts) { if (!S.ever.includes(c)) S.ever.push(c); S.counts[c] = (S.counts[c] || 0) + 1; }
  // לשמור רק חדשות של שתי המהדורות האחרונות
  S.news = S.news.filter(n => n.year >= E.year);
  startEdition(E.year + 1, E.num + 1, winner, order.slice(0, 5));
  save();
}
function semiPlace(c) {
  const R = S.edition.results;
  for (const n of [1, 2]) { const r = R['sf' + n]; if (r && r.ranking.includes(c)) return { semi: n, place: r.ranking.indexOf(c) + 1, q: r.qualifiers.includes(c) }; }
  return null;
}

// ---------- יחסי הימורים ----------
function computeOdds() {
  const E = S.edition;
  const list = Object.values(E.entries).filter(e => e.revealedArtist && E.plan[e.c] && E.plan[e.c].decision === 'yes').map(e => {
    const known = e.revealedSong && e.genre;
    const s = known ? (juryAppeal(e) + teleAppeal(e)) / 2 + gauss() * 4 : 50 + e.star * .15 + gauss() * 6;
    return { c: e.c, s };
  }).sort((a, b) => b.s - a.s);
  E.odds = list.map((o, i) => ({ c: o.c, odds: +(2.5 + i * 1.6 + Math.pow(i, 1.7) * .9).toFixed(1), chance: 0 }));
  const inv = E.odds.map(o => 1 / o.odds), sum = inv.reduce((a, b) => a + b, 0);
  E.odds.forEach((o, i) => o.chance = Math.round(100 * inv[i] / sum));
  return E.odds;
}
