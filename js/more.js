// ===== עוד: שלבי השתתפות, אפשרויות שיר, תגובות לכתבות, חדשות נוספות, תוספות לאירוח =====

// ---------- שלבי השתתפות ----------
const STAGES = {
  undecided: { n: _t("טרם הוחלט"), ic: '⏳', cls: 'dim' },
  likely: { n: _t("צפויה לאשר השתתפות"), ic: '👍', cls: '' },
  near_withdraw: { n: _t("קרובה לפרישה"), ic: '⚠️', cls: 'red' },
  talks_return: { n: _t("בדיונים אחרונים לחזרה"), ic: '🔁', cls: 'green' },
  talks_debut: { n: _t("בדיונים אחרונים לבכורה"), ic: '✨', cls: 'cyan' },
  failed: { n: _t("השיחות נכשלו"), ic: '💔', cls: 'dim' },
};
function stageTag(st) { const s = STAGES[st]; return s ? `<span class="tag ${s.cls} stg">${s.ic} ${s.n}</span>` : ''; }

function assignTalks() {
  const E = S.edition;
  for (const c of Object.keys(E.plan)) {
    const pl = E.plan[c]; if (pl.isPlayer || pl.announced) continue;
    const was = S.lastYear.includes(c), ever = S.ever.includes(c);
    pl.stage = was ? 'undecided' : null;
    let st = null;
    if (pl.decision === 'yes') {
      if (pl.kind === 'continue') st = chance(.12) ? 'near_withdraw' : chance(.75) ? 'likely' : null;
      else if (pl.kind === 'return') st = 'talks_return';
      else if (pl.kind === 'debut') st = 'talks_debut';
    } else if (pl.kind === 'withdraw') st = chance(.78) ? 'near_withdraw' : chance(.3) ? 'likely' : null;
    else {
      const p = ever ? .1 : CORE.has(c) ? .08 : .015;
      if (chance(p)) { st = ever ? 'talks_return' : 'talks_debut'; pl.failWeek = 0; }
    }
    if (!st) continue;
    pl.talkStage = st;
    pl.talkWeek = pl.announceWeek ? Math.min(47, pl.announceWeek + ri(2, 7)) : ri(31, 45);
    if (pl.failWeek === 0) pl.failWeek = Math.max(23, pl.talkWeek - ri(3, 9));
  }
}
function talkWeek(w) {
  const E = S.edition;
  for (const c of Object.keys(E.plan)) {
    const pl = E.plan[c]; if (pl.isPlayer) continue;
    if (pl.talkWeek === w && !pl.announced && pl.talkStage) { pl.stage = pl.talkStage; newsTalk(c, pl.stage); }
    if (pl.failWeek === w && !pl.announced && pl.stage && pl.stage.startsWith('talks')) { pl.stage = 'failed'; newsTalkFail(c); }
  }
}
function newsTalk(c, st) {
  const n = cname(c), b = broadcaster(c), E = S.edition;
  const T = {
    likely: [`${_t("דיווח:")} ${n} ${_t("צפויה לאשר השתתפות ב")}${edName()}`, `${_t("גורמים ב")}${b} ${_t("מסרו שההחלטה \"כמעט סגורה\".")}`, [`${_t("לפי דיווחים,")} ${b} ${_t("כבר שריינה תקציב להשתתפות.")}`, `${_t("ההודעה הרשמית צפויה בשבועות הקרובים.")}`, social('hype', 2, { c })]],
    near_withdraw: [`⚠️ ${n} ${_t("קרובה לפרישה מהתחרות")}`, `${b} ${_t("שוקלת ברצינות לא להשתתף השנה.")}`, [`${_t("על פי דיווחים מ")}${n}, ${pick(WITHDRAW_REASONS)} ${_t("מעמידים בספק את ההשתתפות.")}`, Q(`${_t("מקור ב")}${b}`, pick([_t("שום דבר עוד לא סגור"), _t("אנחנו בוחנים את כל האפשרויות"), _t("ההחלטה תתקבל בקרוב")])), H(_t("האוהדים בלחץ")), social('neg', 3, { c })]],
    talks_return: [`🔁 ${n} ${_t("בדיונים אחרונים לחזרה לתחרות")}`, `${b} ${_t("מנהלת מגעים מתקדמים עם ה-EBU.")}`, [`${_t("אחרי היעדרות,")} ${n} ${_t("עשויה לחזור ל")}${edName()}.`, `${_t("המגעים עם ה-EBU נמצאים בשלב מתקדם – אבל עוד לא נחתם דבר.")}`, social('hype', 3, { c })]],
    talks_debut: [`✨ ${n} ${_t("בדיונים אחרונים להופעת בכורה!")}`, `${_t("מדינה חדשה עשויה להצטרף לתחרות.")}`, [`${b} ${_t("הגישה בקשה להצטרף לתחרות לראשונה. המגעים בשלב האחרון.")}`, `${_t("אם זה יקרה – זו תהיה הופעת הבכורה של")} ${n} ${_t("באירוויזיון.")}`, H(_t("ברשתות")), social('hype', 3, { c })]],
  }[st];
  if (T) addNews('part', c, T[0], T[1], T[2], { tags: [_t("השתתפות"), _t("דיונים")] });
}
function newsTalkFail(c) {
  addNews('part', c, `${_t("השיחות קרסו:")} ${cname(c)} ${_t("לא תשתתף השנה")}`, `${_t("המגעים בין")} ${broadcaster(c)} ${_t("ל-EBU הסתיימו ללא הסכם.")}`,
    [`${_t("למרות הדיווחים האופטימיים,")} ${cname(c)} ${_t("לא תהיה חלק מ")}${edName()}.`, `${_t("הסיבה:")} ${pick([_t("פערים בדמי ההשתתפות"), _t("בעיות טכניות בשידור"), _t("חוסר תמיכה פוליטית"), _t("מחלוקת על זכויות שידור")])}.`, social('neg', 2, { c })], { tags: [_t("השתתפות")] });
}
// השחקן מצהיר על שלב
function playerStageOpts() {
  const pl = S.edition.plan[S.player];
  const o = [['undecided'], ['likely'], ['near_withdraw']];
  if (pl.kind === 'return') o.push(['talks_return']);
  if (pl.kind === 'debut') o.push(['talks_debut']);
  return o.map(([k]) => k);
}
function playerStage(st) {
  const E = S.edition, me = S.player, pl = E.plan[me];
  pl.stage = st; pl.stageHist = (pl.stageHist || []).concat(st);
  const n = cname(me), b = broadcaster(me);
  const T = {
    undecided: [`${n}${_t(": \"טרם הוחלט\" על ההשתתפות")}`, `${b} ${_t("עדיין לא החליטה.")}`, 'mixed'],
    likely: [`${n} ${_t("רומזת: \"כנראה שניפגש ב")}${hostPlace()}"`, `${b} ${_t("צפויה לאשר בקרוב.")}`, 'hype'],
    near_withdraw: [`${_t("⚠️ דרמה:")} ${n} ${_t("קרובה לפרישה")}`, `${b} ${_t("שוקלת לא להשתתף. האוהדים פתחו עצומה.")}`, 'neg'],
    talks_return: [`${n} ${_t("בדיונים אחרונים לחזרה!")}`, `${b} ${_t("מאשרת: מגעים מתקדמים עם ה-EBU.")}`, 'hype'],
    talks_debut: [`${_t("היסטוריה בהתהוות:")} ${n} ${_t("בדיונים אחרונים לבכורה")}`, `${b} ${_t("רוצה להצטרף לתחרות לראשונה.")}`, 'hype'],
  }[st];
  addNews('part', me, T[0], T[1], [T[1], st === 'near_withdraw' ? `${_t("עצומה של אוהדים שקוראת לא לוותר כבר אספה")} ${ri(8, 90)} ${_t("אלף חתימות.")}` : `${_t("ההחלטה הסופית צריכה להתקבל עד שבוע 30.")}`, social(T[2], 3, { c: me })], { mine: true, tags: [_t("השתתפות"), _t("המשלחת שלך")] });
  save();
}
function afterConfirm(pl) {
  if (pl.stage !== 'near_withdraw') return;
  const E = S.edition; if (typeof ensurePromo === 'function') ensurePromo();
  if (E.my && E.my.boost) E.my.boost.tele += 1.5;
  addNews('part', S.player, `${_t("התהפוכה:")} ${cname(S.player)} ${_t("לא פורשת – והאוהדים חוגגים!")}`, `${_t("אחרי שבועות של חשש, ההחלטה: משתתפים!")}`,
    [`${_t("העצומה עבדה?")} ${broadcaster(S.player)} ${_t("הודיעה שתשתתף למרות הכל.")}`, `${_t("הדרמה רק הגדילה את ההתעניינות – והאוהדים מבטיחים להצביע בהמוניהם.")}`, social('hype', 4, { c: S.player })], { mine: true, big: true, tags: [_t("השתתפות")] });
}
function stageCardHTML() {
  const E = S.edition, pl = E.plan[S.player];
  return `<div class="stage-pick"><h3>${_t("📣 הצהרה לתקשורת (לא מחייבת)")}</h3><p class="muted">${_t("אפשר לעדכן את הציבור איפה עומדים – כל הצהרה הופכת לכתבה. ההחלטה הסופית עדיין למעלה.")}</p>
    <div class="stage-btns">${playerStageOpts().map(k => `<button class="btn sm ${pl.stage === k ? 'primary' : 'ghost'}" data-act="pStage" data-v="${k}">${STAGES[k].ic} ${STAGES[k].n}</button>`).join('')}</div>
    ${pl.stage ? `<p class="muted">${_t("המצב הנוכחי בתקשורת:")} ${stageTag(pl.stage)}</p>` : ''}</div>`;
}

// ---------- אפשרויות שיר ----------
const SONG_THEMES = [
  { id: 'love', n: _t("אהבה"), j: 1, t: 2 }, { id: 'party', n: _t("מסיבה"), j: -2, t: 5 }, { id: 'power', n: _t("העצמה"), j: 2, t: 4 },
  { id: 'heartbreak', n: _t("לב שבור"), j: 4, t: 1 }, { id: 'peace', n: _t("שלום ואחדות"), j: 3, t: 2 }, { id: 'roots', n: _t("שורשים ומולדת"), j: 3, t: 2 },
  { id: 'quirky', n: _t("הומוריסטי ומשוגע"), j: -5, t: 7 }, { id: 'dark', n: _t("אפל ומסתורי"), j: 3, t: 1 }, { id: 'freedom', n: _t("חופש"), j: 1, t: 3 },
];
const TEMPOS = [{ id: 'slow', n: _t("איטי ורגשי"), j: 3, t: -1 }, { id: 'mid', n: _t("בינוני"), j: 1, t: 1 }, { id: 'fast', n: _t("מהיר וקצבי"), j: -1, t: 3 }, { id: 'build', n: _t("בנייה לפיצוץ"), j: 2, t: 3 }];
const WRITERS = [
  { id: 'self', n: _t("האמן כתב בעצמו"), j: 2, t: 1, q: 0 }, { id: 'local', n: _t("כותבים מקומיים"), j: 1, t: 1, q: 2 },
  { id: 'hitfactory', n: _t("מפעל להיטים סקנדינבי"), j: 0, t: 3, q: 6 }, { id: 'legend', n: _t("מלחין אגדי"), j: 4, t: 1, q: 5 }, { id: 'tiktok', n: _t("מפיק ויראלי צעיר"), j: -2, t: 4, q: 3 },
];
const GIMMICKS = [
  { id: 'keychange', n: _t("מודולציה (Key change)"), ic: '🎹', j: -1, t: 3 }, { id: 'highnote', n: _t("צליל גבוה מטורף"), ic: '🎤', j: 2, t: 3, vocal: true },
  { id: 'dancebreak', n: _t("ברייק ריקודים"), ic: '💃', j: -1, t: 3 }, { id: 'acapella', n: _t("פתיחה א-קפלה"), ic: '🎶', j: 3, t: 0, vocal: true },
  { id: 'reveal', n: _t("החלפת תלבושת על הבמה"), ic: '👗', j: -1, t: 3 }, { id: 'instrument', n: _t("סולו כלי מסורתי"), ic: '🪕', j: 2, t: 2 },
  { id: 'wind', n: _t("מכונת רוח"), ic: '🌬️', j: 0, t: 2 }, { id: 'choir', n: _t("מקהלת גוספל"), ic: '🙌', j: 3, t: 1 },
];
const STMAP = Object.fromEntries(SONG_THEMES.map(x => [x.id, x])), TPMAP = Object.fromEntries(TEMPOS.map(x => [x.id, x])),
  WRMAP = Object.fromEntries(WRITERS.map(x => [x.id, x])), GKMAP = Object.fromEntries(GIMMICKS.map(x => [x.id, x]));

function rollExtras(e, opts = {}) {
  const x = opts.extras;
  e.theme = x && x.theme || pick(SONG_THEMES).id;
  e.tempo = x && x.tempo || (e.genre === 'ballad' || e.genre === 'opera' ? 'slow' : pick(TEMPOS).id);
  e.writer = x && x.writer || pick(WRITERS).id;
  e.gimmicks = x && x.gimmicks ? x.gimmicks.slice(0, 3) : shuffle(GIMMICKS).slice(0, ri(0, 2)).map(g => g.id);
  if (x && WRMAP[e.writer]) e.songQ = clamp(e.songQ + WRMAP[e.writer].q, 0, 99);
}
function applyExtras(e, x) { rollExtras(e, { extras: x }); }
function songFx(e) {
  if (!e || !e.theme) return { j: 0, t: 0 };
  let j = 0, t = 0;
  for (const o of [STMAP[e.theme], TPMAP[e.tempo], WRMAP[e.writer]]) if (o) { j += o.j; t += o.t; }
  for (const g of (e.gimmicks || []).map(id => GKMAP[id]).filter(Boolean)) {
    const k = g.vocal ? (e.vocal - 65) / 15 : 1; j += g.j * k; t += g.t * (g.vocal ? Math.max(.3, k) : 1);
  }
  if ((e.gimmicks || []).length >= 3) j -= 2; // יותר מדי גימיקים
  return { j, t };
}
function songChips(e) {
  if (!e || !e.theme) return '';
  return [STMAP[e.theme] && `💬 ${STMAP[e.theme].n}`, TPMAP[e.tempo] && `🥁 ${TPMAP[e.tempo].n}`, WRMAP[e.writer] && `✍️ ${WRMAP[e.writer].n}`,
    ...(e.gimmicks || []).map(id => GKMAP[id] && `${GKMAP[id].ic} ${GKMAP[id].n}`)].filter(Boolean).map(t => `<span class="tag dim2">${esc(t)}</span>`).join('');
}
function songExtraFields() {
  const sel = (id, arr, def) => `<select id="${id}" class="input">${arr.map(o => `<option value="${o.id}" ${o.id === def ? 'selected' : ''}>${o.n}${o.q ? ` (+${o.q} ${_t("איכות)")}` : ''}</option>`).join('')}</select>`;
  return `<div class="song-extra">
    <h3>${_t("🎼 פרטי השיר")}</h3>
    <div class="form-grid">
      <div class="field"><label>${_t("נושא השיר")}</label>${sel('sTheme', SONG_THEMES, 'love')}</div>
      <div class="field"><label>${_t("קצב")}</label>${sel('sTempo', TEMPOS, 'mid')}</div>
      <div class="field"><label>${_t("מי כתב?")}</label>${sel('sWriter', WRITERS, 'local')}</div>
    </div>
    <label class="lbl">${_t("רגעים מיוחדים בהופעה (עד 3 – יותר מדי זה מוגזם לשופטים)")}</label>
    <div class="gim-grid">${GIMMICKS.map(g => `<label class="gim"><input type="checkbox" value="${g.id}" class="gimCb"><span>${g.ic} ${g.n}${g.vocal ? ` <small>${_t("(תלוי בקול)")}</small>` : ''}</span></label>`).join('')}</div>
    <div class="song-meter" id="songMeter"></div>
    <button class="btn ghost sm" data-act="demoSong">${_t("🎧 שמע דמו")}</button>
  </div>`;
}
function songExtraValues() {
  const v = id => { const el = $('#' + id); return el ? el.value : null; };
  return { theme: v('sTheme'), tempo: v('sTempo'), writer: v('sWriter'), gimmicks: $$('.gimCb:checked').map(x => x.value).slice(0, 3) };
}
function updateSongMeter() {
  const el = $('#songMeter'); if (!el) return;
  const x = songExtraValues(), g = $('#genre') ? $('#genre').value : 'pop', l = $('#lang') ? $('#lang').value : 'en', st = $('#staging') ? $('#staging').value : 'led';
  const fake = { theme: x.theme, tempo: x.tempo, writer: x.writer, gimmicks: x.gimmicks, vocal: 70 };
  const f = songFx(fake);
  const jury = f.j + GMAP[g].j + LMAP[l].j + SMAP[st].j + (g === S.edition.trend && S.edition.week <= 40 ? 4 : 0);
  const tele = f.t + GMAP[g].t + LMAP[l].t + SMAP[st].t + (g === S.edition.trend && S.edition.week <= 40 ? 8 : 0);
  const bar = (n, v, max) => `<div class="sm-row"><span>${n}</span><i><b style="width:${clamp(50 + v * 100 / max, 4, 100)}%"></b></i><em>${v > 0 ? '+' : ''}${Math.round(v)}</em></div>`;
  el.innerHTML = `<div class="fb-title">${_t("📊 הערכת המומחים")}</div>${bar(_t("⚖️ שופטים"), jury, 30)}${bar(_t("📱 קהל"), tele, 30)}${$$('.gimCb:checked').length > 3 ? `<small class="neg">${_t("בחרת יותר מ-3 רגעים – רק 3 ייכנסו")}</small>` : ''}`;
}
document.addEventListener('change', ev => { if (ev.target.closest && ev.target.closest('.song-extra, .form-grid') && $('#songMeter')) updateSongMeter(); });

// ---------- תגובות וריאקציות לכתבות ----------
const REACTS = ['👍', '❤️', '😮', '😢', '😡', '😂'];
function articleExtras(n) {
  const r = seeded(hashStr('n' + n.id + n.title));
  const P = arr => arr[Math.floor(r() * arr.length)];
  S.react = S.react || {};
  const mine = S.react[n.id];
  const counts = REACTS.map((e, i) => Math.floor(r() * (n.views || 1000) / (i ? 60 : 25)) + (mine === e ? 1 : 0));
  const moods = typeof voiceLean === 'function' ? voiceLean(n) : ['pos', 'pos', 'mid', 'neg'], used = new Set();
  const nc = 3 + Math.floor(r() * 5);
  const pools = Object.values(NAME_POOLS);
  const e = n.c && S.edition.entries[n.c];
  const ownL = n.own && typeof nwReaderLines === 'function' ? nwReaderLines(n, P) : [];
  const comments = Array.from({ length: Math.max(nc, Math.min(ownL.length, 7)) }, (_, i) => {
    const pool = P(pools), m = P(moods);
    const text = ownL[i] || voiceLine(n, m, { a: e && e.artist, s: e && e.song }, used, P);
    return { who: `${P(pool.f)} ${P(pool.l).slice(0, 1)}.`, text, likes: Math.floor(r() * 400), ago: 1 + Math.floor(r() * 47), reply: r() < .25 };
  }).sort((a, b) => b.likes - a.likes);
  return `<div class="reacts">${REACTS.map((em, i) => `<button class="react ${mine === em ? 'on' : ''}" data-act="react" data-v="${n.id}" data-e="${em}">${em}<small>${counts[i]}</small></button>`).join('')}
    <button class="react share" data-act="shareNews" data-v="${n.id}">${_t("🔗 שתף")}</button></div>
  <div class="comments"><h3>${_t("💬 תגובות (")}${comments.length})</h3>
    ${comments.map(c => `<div class="cmt ${c.reply ? 'reply' : ''}"><span class="avatar">${esc(c.who.slice(0, 1))}</span><div><b dir="ltr">${esc(c.who)}</b><small> ${_t("· לפני")} ${c.ago} ${_t("שעות")}</small><p>${esc(c.text)}</p><small class="lk">👍 ${c.likes}</small></div></div>`).join('')}
  </div>`;
}

// ---------- עוד חדשות ----------
function newsPowerRank(w) {
  const E = S.edition;
  const list = participants(true).map(c => E.entries[c]).filter(e => e && e.song && e.revealedSong !== false && e.genre);
  if (list.length < 8) return;
  const sc = e => (juryAppeal(e) + teleAppeal(e)) / 2 + gauss() * 3;
  const top = list.map(e => ({ e, s: sc(e) })).sort((a, b) => b.s - a.s).slice(0, 10);
  const prev = E.lastPower || [];
  const arrow = (c, i) => { const p = prev.indexOf(c); return p < 0 ? '🆕' : p > i ? `▲${p - i}` : p < i ? `▼${i - p}` : '='; };
  addNews('analysis', top[0].e.c, `${_t("דירוג הכוח (")}${w} ${_t("שבועות לגמר):")} ${cname(top[0].e.c)} ${_t("במקום הראשון")}`, `${_t("העורכים שלנו מדרגים את 10 השירים החזקים של")} ${edName()}.`,
    [`${_t("כמו בכל כמה שבועות – הדירוג שלנו, לפי השמעות, ביקורות והתרשמות מהקליפים.")}`,
      LIST(top.map((x, i) => `${i + 1}. ${cname(x.e.c)} – ${x.e.artist}, "${x.e.song}" (${arrow(x.e.c, i)})`)),
      top.some(x => x.e.c === S.player) ? `${cname(S.player)} ${_t("נמצאת בדירוג – במקום")} ${top.findIndex(x => x.e.c === S.player) + 1}.` : (playerIn() ? `${cname(S.player)} ${_t("מחוץ לעשירייה הפעם.")}` : ''),
      H(_t("מה הקוראים אומרים")), social('mix', 3)].filter(Boolean), { list: top.map(x => x.e.c), tags: [_t("דירוג כוח")], desk: _t("דסק הניתוח") });
  E.lastPower = top.map(x => x.e.c);
}
function newsSpotlight() {
  const E = S.edition, cands = participants().filter(c => c !== S.player && !(E.spot || []).includes(c));
  if (!cands.length) return;
  const c = pick(cands), e = E.entries[c], f = countryFacts(c);
  E.spot = (E.spot || []).concat(c);
  addNews('analysis', c, `${_t("במוקד:")} ${cname(c)} ${_t("– כל מה שצריך לדעת")}`, `${_t("פרופיל מלא של המשלחת לקראת")} ${edName()}.`,
    [`${_t("הכירו את")} ${cname(c)}: ${S.counts[c] ? `${S.counts[c]} ${_t("השתתפויות עד היום")}` : _t("מדינה חדשה לגמרי בתחרות")}.`, f,
      e && e.revealedArtist ? `${_t("השנה מייצג/ת:")} ${e.artist}${e.revealedSong && e.song ? ` ${_t("עם \"")}${e.song}"` : ''}.` : _t("הנציג עוד לא נחשף."),
      e && e.theme && e.revealedSong ? `${_t("על השיר:")} ${STMAP[e.theme] ? STMAP[e.theme].n : ''}, ${TPMAP[e.tempo] ? TPMAP[e.tempo].n : ''}${_t(", נכתב על ידי")} ${WRMAP[e.writer] ? WRMAP[e.writer].n : ''}.` : '',
      H(_t("ההיסטוריה")), `${_t("תוצאה בשנה שעברה:")} ${lastResult(c)}.`, social('mix', 2, { c })].filter(Boolean), { tags: [_t("במוקד")], desk: _t("דסק המשלחות") });
}
function newsGimmick() {
  const E = S.edition, es = participants(true).map(c => E.entries[c]).filter(e => e && e.revealedSong && e.gimmicks && e.gimmicks.length);
  if (es.length < 3) return;
  const g = pick(GIMMICKS), with_ = es.filter(e => e.gimmicks.includes(g.id));
  addNews('songs', null, `${g.ic} ${_t("מגמת השנה:")} ${g.n}`, `${with_.length} ${_t("משלחות כבר הכריזו על \"")}${g.n}${_t("\" בהופעה.")}`,
    [`${_t("כל שנה יש גימיק שכולם רוצים – והשנה זה")} ${g.n}.`, with_.length ? LIST(with_.map(e => `${cname(e.c)} – ${e.artist}`)) : _t("בינתיים אף אחד לא העז."), social('mixed', 3)], { list: with_.map(e => e.c), tags: [_t("טרנדים")] });
}

// ---------- תוספות לאירוח ----------
if (typeof HOST_ACTIONS !== 'undefined') HOST_ACTIONS.push(
  { id: 'merch', icon: '🛍️', n: _t("קו מרצ'נדייז רשמי"), d: _t("חולצות, כובעים ובובות של הקמע"), cost: -M(2), fx: { fans: 2 }, max: 1 },
  { id: 'tvrights', icon: '📡', n: _t("מכירת זכויות שידור מורחבות"), d: _t("כסף גדול, קצת פחות יוקרה"), cost: -M(6), fx: { prestige: -3 }, max: 1 },
  { id: 'mascot', icon: '🦊', n: _t("קמע רשמי לתחרות"), d: _t("דמות חמודה שמופיעה בכל מקום"), cost: M(.8), fx: { fans: 6, tourism: 2 }, max: 1 },
  { id: 'cityparty', icon: '🎆', n: _t("מסיבת רחוב ענקית בעיר"), d: _t("הופעות חינם לכל התושבים"), cost: M(1.8), fx: { tourism: 8, fans: 5 }, max: 1 },
  { id: 'legends', icon: '🌟', n: _t("ערב אגדות אירוויזיון"), d: _t("זוכים לשעבר באירוע מיוחד"), cost: M(2.2), fx: { prestige: 7, fans: 5 }, max: 1 },
);
const DELEG_REQ = [
  { id: 'rehearsal', n: _t("מבקשת זמן חזרות נוסף"), cost: M(.3) }, { id: 'pyro', n: _t("מבקשת אישור לפירוטכניקה מיוחדת"), cost: M(.5) },
  { id: 'hotel', n: _t("מבקשת מלון קרוב יותר לאולם"), cost: M(.2) }, { id: 'press', n: _t("מבקשת מסיבת עיתונאים מורחבת"), cost: M(.2) },
  { id: 'ledscreen', n: _t("מבקשת תוכן LED מיוחד"), cost: M(.4) }, { id: 'language', n: _t("מבקשת תרגום לשפה שלה בשידור"), cost: M(.1) },
];
function hostRequestsWeek(w) {
  const E = S.edition; if (!isHostMe() || w < 3 || w > 26) return;
  const H = ensureHost(); H.requests = H.requests || [];
  if (chance(.28)) {
    const c = pick(participants().filter(x => x !== S.player)); if (!c) return;
    const r = pick(DELEG_REQ);
    H.requests.push({ c, id: r.id, week: w, status: 'open' });
  }
  H.requests.forEach(q => { if (q.status === 'open' && q.week - w >= 3) { q.status = 'expired'; addRel(q.c, -2); } });
}
function addRel(c, v) { const E = S.edition; E.rel = E.rel || {}; E.rel[c] = clamp((E.rel[c] || 0) + v, -10, 10); }
function relBias(voter, target) { const E = S.edition; return target === S.player && E && E.rel && E.rel[voter] ? E.rel[voter] : 0; }
function hostRequestsHTML() {
  const H = ensureHost(), open = (H.requests || []).filter(q => q.status === 'open');
  const rel = Object.entries(S.edition.rel || {}).filter(([, v]) => v).sort((a, b) => b[1] - a[1]);
  if (!open.length && !rel.length) return '';
  return `<section class="card">
    <h3>${_t("📨 בקשות מהמשלחות")}</h3>
    <p class="muted">${_t("מדינות שתעזור להן יזכרו את זה... גם כשיחלקו נקודות. בקשה שלא נענית תוך 3 שבועות – נעלבים.")}</p>
    ${open.map((q, i) => { const r = DELEG_REQ.find(x => x.id === q.id); return `<div class="hact"><span>${flag(q.c)}</span><div><b>${esc(cname(q.c))} ${esc(r.n)}</b><small>${_t("עלות")} ${money(r.cost)} ${_t("· יחסים +3")}</small></div>
      <button class="btn sm primary" data-act="reqYes" data-v="${H.requests.indexOf(q)}" ${H.budget < r.cost ? 'disabled' : ''}>${_t("לאשר")}</button><button class="btn sm ghost" data-act="reqNo" data-v="${H.requests.indexOf(q)}">${_t("לסרב")}</button></div>`; }).join('') || `<p class="muted">${_t("אין בקשות פתוחות כרגע.")}</p>`}
    ${rel.length ? `<div class="rel-list">${rel.map(([c, v]) => `<span class="cchip" data-cty="${c}">${flag(c)}${esc(cname(c))} <b class="${v > 0 ? 'pos' : 'neg'}">${v > 0 ? '+' : ''}${v}</b></span>`).join('')}</div>` : ''}
  </section>`;
}
// סדר הופעות שקובעים המפיקים (רק כשאתה המארחת)
function producerOrderCard(k, ph) {
  const E = S.edition; if (!ph.endsWith('_draw') || E.host !== S.player) return '';
  const d = E.show[k]; if (!d || d.order.length) return '';
  return `<section class="card host-show"><span class="hs-ic">🎬</span><div style="flex:1"><div class="eyebrow">${_t("זכות המארחת")}</div><h3>${_t("המפיקים יכולים לקבוע את סדר ההופעות")}</h3><p class="muted">${_t("במקום הגרלה: ההפקה מסדרת את השירים כך שיהיה גיוון – בלדה אחרי שיר קצבי, ולהיטים בסוף.")}</p></div><button class="btn primary" data-act="producerOrder">${_t("🎬 המפיקים יקבעו")}</button></section>`;
}
function producerOrder() {
  const E = S.edition, k = keyOf(E.show.phase), d = E.show[k];
  const all = d.pot.slice(), me = S.player;
  const score = c => { const e = E.entries[c]; return e ? (juryAppeal(e) + teleAppeal(e)) / 2 : 0; };
  const fast = all.filter(c => E.entries[c] && !['ballad', 'opera', 'indie'].includes(E.entries[c].genre)).sort((a, b) => score(a) - score(b));
  const slow = all.filter(c => !fast.includes(c)).sort((a, b) => score(a) - score(b));
  const order = [];
  while (fast.length || slow.length) { if (fast.length) order.push(fast.shift()); if (fast.length) order.push(fast.shift()); if (slow.length) order.push(slow.shift()); }
  d.order = order; d.pot = []; d.producer = true; save();
}

// ---------- וו לשבוע ----------
function moreWeek(w) {
  talkWeek(w);
  if ([24, 16, 10, 4].includes(w)) newsPowerRank(w);
  if (w <= 36 && w >= 3 && w % 3 === 0) newsSpotlight();
  if (w === 13) newsGimmick();
  hostRequestsWeek(w);
}

function onMoreAction(a, b) {
  const E = S.edition;
  switch (a) {
    case 'pStage': playerStage(b.dataset.v); toast(`${_t("📣 ההצהרה פורסמה:")} ${STAGES[b.dataset.v].n}`); rerender(); return true;
    case 'react': { S.react = S.react || {}; const id = +b.dataset.v; S.react[id] = S.react[id] === b.dataset.e ? null : b.dataset.e; save(); sfx.play('pop'); rerender(); return true; }
    case 'shareNews': { const n = S.news.find(x => x.id === +b.dataset.v); try { navigator.clipboard.writeText(`${n.title} – ${location.origin}${location.pathname}#news/${n.id}`); } catch (e) { } toast(_t("🔗 הקישור הועתק")); return true; }
    case 'demoSong': {
      const g = $('#genre') ? $('#genre').value : 'pop', s = ($('#songName') && $('#songName').value) || 'demo';
      if (!SND.on) { toast(_t("הסאונד כבוי – הפעל אותו בכפתור 🔇 למעלה")); return true; }
      stopSong(); playSong({ c: S.player, song: s + '|' + g, genre: g }); toast(_t("🎧 מתנגן דמו… (8 שניות)")); setTimeout(stopSong, 8000); return true;
    }
    case 'reqYes': case 'reqNo': {
      const H = ensureHost(), q = H.requests[+b.dataset.v], r = DELEG_REQ.find(x => x.id === q.id);
      if (a === 'reqYes') { if (H.budget < r.cost) return true; H.budget -= r.cost; q.status = 'yes'; addRel(q.c, 3); applyFx({ prestige: 1 }); toast(`🤝 ${esc(cname(q.c))} ${_t("מודה לך!")}`); }
      else { q.status = 'no'; addRel(q.c, -2); toast(`${esc(cname(q.c))} ${_t("מאוכזבת")}`); }
      save(); rerender(); return true;
    }
    case 'producerOrder': producerOrder(); sfx.play('good'); toast(_t("🎬 המפיקים קבעו את סדר ההופעות")); rerender(); return true;
  }
  return false;
}
