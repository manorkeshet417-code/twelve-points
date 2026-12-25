// ===== בחירת הנציג/ה: חדר הבחירה (פנימית) והערב של הגמר הארצי =====
const selHash = (s, n) => hashStr(String(s)) % n;
const selMy = () => S.edition.my;
const starBar = v => { const n = clamp(Math.round(v / 10) / 2, .5, 5); return `<span class="sl-stars" role="img" aria-label="${n} / 5"><i style="width:${n * 20}%"></i></span>`; };
const selLang = l => (LMAP[l] || LMAP.en).n;
function selPlay(x) { if (!SND.on) { setSound(true); renderTop(route().p); } playSong({ ...x, song: x.song || x.artist }, { force: true }); }

// ---------- בחירה פנימית ----------
const SEL_TRAITS = {
  steady: ['🧊', _t("לא מתרגש/ת מכלום"), _t("ההופעה בשידור תהיה יציבה."), { exec: 4 }],
  nervous: ['😰', _t("מתרגש/ת מאוד"), _t("הקול יפה, אבל הידיים רועדות מול קהל."), { exec: -4 }],
  magnet: ['🧲', _t("המצלמה אוהבת אותו/ה"), _t("הקהל בבית זוכר/ת את הפנים אחרי שנייה."), { star: 5 }],
  belter: ['🎯', _t("תו גבוה מושלם"), _t("השופטים הפסיקו לכתוב והקשיבו."), { vocal: 4 }],
  dancer: ['🕺', _t("זז/ה מעולה"), _t("שר/ה ורוקד/ת בלי לאבד אוויר."), { exec: 3 }],
  tired: ['🥱', _t("ההופעה קצת שטוחה"), _t("שר/ה נכון, אבל חסר ניצוץ."), { star: -4 }],
  original: ['🦄', _t("אף אחד לא נשמע ככה"), _t("קול שמזהים מיד."), { song: 3 }],
  diva: ['👑', _t("אופי חזק"), _t("סוחף/ת על הבמה, ומתווכח/ת על כל פרט."), { star: 4, exec: -2 }],
};
const SEL_AUD = 4, SEL_TEST = 3;
function selCand(c, x) { x = x || genCandidate(c); return { ...x, tr: pick(Object.keys(SEL_TRAITS)), lo: ri(5, 17) }; }
function selSong(c, o = {}) { const lang = o.lang || pick(['en', 'en', 'native', 'mixed']); return { song: o.song || genSongTitle(c, lang), genre: o.genre || pickGenre(c), lang, q: Math.round(rnd(34, 80)), off: ri(-9, 9), w: o.own ? _t("הרעיון שלכם") : personName(chance(.7) ? c : pick(COUNTRIES.filter(x => !x.ebu)).c) }; }
function selState() {
  const my = selMy(), c = S.player;
  if (!my.sel) my.sel = { c: my.candidates.map(x => selCand(c, x)).concat([selCand(c), selCand(c)]), s: Array.from({ length: 5 }, () => selSong(c)), aud: 0, tests: [], a: null, sg: null, view: null, tab: 'a' };
  return my.sel;
}
const selFinal = (a, s) => { const f = SEL_TRAITS[a.tr][3]; return { vocal: clamp(a.vocal + (f.vocal || 0), 0, 99), star: clamp(a.star + (f.star || 0), 0, 99), songQ: clamp(s.q + (a.best === s.genre ? 6 : 0) + (f.song || 0), 0, 99), exec: clamp(12 + (f.exec || 0), 0, 25) }; };
function selTest(i, j) {
  const Z = selState(), a = Z.c[i], s = Z.s[j]; if (Z.tests.length >= SEL_TEST || Z.tests.some(t => t.a === i && t.s === j)) return;
  const e = { c: S.player, artist: a.artist, song: s.song, genre: s.genre, lang: s.lang, staging: 'led', ...selFinal(a, s) };
  const n = v => Math.round(clamp((v - 38) * 1.9 + gauss() * 5, 5, 98)), J = n(juryAppeal(e)), T = n(teleAppeal(e));
  const say = a.best !== s.genre ? nf(_t("\"{g} זה לא המקום הטבעי של {a}.\""), { g: GMAP[s.genre].n, a: a.artist }) : s.q < 52 ? _t("\"הזמר/ת מצוין/ת. את השיר כבר שכחתי.\"") : T > J + 12 ? _t("\"שרתי את הפזמון כל הדרך הביתה!\"") : J > T + 12 ? _t("\"מרשים מאוד, אבל לא הייתי שולח/ת הודעה.\"") : J + T > 120 ? _t("\"זהו. תפסיקו לחפש.\"") : _t("\"נחמד. צריך עוד משהו קטן.\"");
  Z.tests.push({ a: i, s: j, J, T, say });
}
function selCandHTML(x, i, Z) {
  const rng = v => { const lo = clamp(v - x.lo, 0, 99), hi = clamp(lo + 22, 0, 99); return [lo, hi]; }, bar = (n, v) => { const [lo, hi] = x.seen ? [0, v] : rng(v); return `<div class="bar"><span>${n}</span><i class="${x.seen ? '' : 'fog'}" style="--v:${hi}%;--lo:${lo}%"></i><em dir="ltr">${x.seen ? v : `${lo}–${hi}`}</em></div>`; };
  const t = SEL_TRAITS[x.tr];
  return `<article class="sl-card ${Z.a === i ? 'on' : ''}"><b>${esc(x.artist)}</b><small>${_t("גיל")} ${x.age} · ${_t("חזק/ה ב")}${GMAP[x.best].n}</small>${bar(_t("קול"), x.vocal)}${bar(_t("כוכבות"), x.star)}
    <p class="sl-note">${x.seen ? `${t[0]} <b>${t[1]}.</b> ${t[2]}` : _t("עוד לא היה אודישן, אז המספרים הם רק הערכה.")}</p>
    <div class="sl-btns">${x.seen ? `<button class="btn ghost sm" data-sel="watch" data-v="${i}">🎪 ${_t("לראות שוב")}</button>` : `<button class="btn ghost sm" data-sel="aud" data-v="${i}" ${Z.aud >= SEL_AUD ? 'disabled' : ''}>🎙️ ${_t("לאודישן")}</button>`}<button class="btn sm ${Z.a === i ? 'primary' : ''}" data-sel="a" data-v="${i}" aria-pressed="${Z.a === i}">${Z.a === i ? _t("נבחר/ה ✓") : _t("לבחור")}</button></div></article>`;
}
function selSongHTML(x, i, Z) {
  const a = Z.c[Z.a], fit = a && a.best === x.genre;
  return `<article class="sl-card ${Z.sg === i ? 'on' : ''}"><b><bdi>"${esc(x.song)}"</bdi></b><small>${GMAP[x.genre].n} · ${selLang(x.lang)}</small><small>✍️ ${esc(x.w)}</small>
    <p class="sl-note">${x.heard ? `${starBar(x.q + x.off)} ${_t("לפי צוות המוזיקה")}` : _t("תשמעו את הדמו כדי לדעת מה צוות המוזיקה חושב.")}${fit ? `<br>⭐ ${nf(_t("בול הסגנון של {a}"), { a: esc(a.artist) })}` : ''}</p>
    <div class="sl-btns"><button class="btn ghost sm" data-sel="hear" data-v="${i}">🎧 ${_t("לשמוע דמו")}</button><button class="btn sm ${Z.sg === i ? 'primary' : ''}" data-sel="s" data-v="${i}" aria-pressed="${Z.sg === i}">${Z.sg === i ? _t("נבחר ✓") : _t("לבחור")}</button></div></article>`;
}
function selInternalHTML() {
  const my = selMy(); if (my.selFast) return `<p><button class="btn ghost sm" data-sel="slow">◂ ${_t("לחדר הבחירה המלא")}</button></p>${internalForm()}`;
  const Z = selState(), a = Z.c[Z.a], s = Z.s[Z.sg], T = Z.tab, v = Z.view != null ? Z.c[Z.view] : null;
  const tabs = [['a', '🎤', _t("אמנים"), a ? a.artist : ''], ['s', '🎵', _t("שירים"), s ? s.song : ''], ['t', '🧪', _t("מבחן קהל"), Z.tests.length ? `${Z.tests.length}/${SEL_TEST}` : ''], ['f', '✨', _t("חשיפה"), '']];
  let body = '';
  if (T === 'a') body = `${v ? `<div class="sl-aud">${st3Host({ c: S.player, artist: v.artist, song: '', genre: v.best, staging: 'minimal' }, { k: 'aud', arena: { sh: 'round', sc: 'wall', sd: 'none', hl: 'dark', co: '#19e3ff' }, energy: .2 })}<p><b>${esc(v.artist)}</b> · ${SEL_TRAITS[v.tr][0]} ${SEL_TRAITS[v.tr][1]}. ${SEL_TRAITS[v.tr][2]}</p></div>` : ''}
    <p class="muted">${nf(_t("אפשר להזמין {n} אמנים לאודישן. נשארו {l}. באודישן רואים את המספרים האמיתיים ומה קורה על הבמה."), { n: SEL_AUD, l: SEL_AUD - Z.aud })}</p>
    <div class="sl-grid">${Z.c.map((x, i) => Z.gone && Z.gone.includes(x.artist) ? '' : selCandHTML(x, i, Z)).join('')}</div>
    <div class="sl-add"><label for="slName">${_t("יש לכם מישהו אחר בראש?")}</label><div class="with-dice"><input id="slName" class="input" maxlength="40" placeholder="${_t("שם האמן/הלהקה")}"><button class="btn" data-sel="addA" ${Z.ownA >= 3 ? 'disabled' : ''}>${_t("להוסיף")}</button></div>${Z.call ? '' : `<button class="btn ghost sm" data-sel="call">📢 ${_t("קול קורא: עוד 3 מועמדים")}</button>`}</div>`;
  if (T === 's') body = `<p class="muted">${_t("אלה השירים שהגיעו ממחנה הכתיבה. גם צוות המוזיקה טועה לפעמים.")}</p><div class="sl-grid">${Z.s.map((x, i) => selSongHTML(x, i, Z)).join('')}</div>
    <div class="sl-add"><label for="slSong">${_t("שיר משלכם")}</label><div class="sl-own"><input id="slSong" class="input" maxlength="40" placeholder="${_t("שם השיר")}"><select id="slG" class="input" aria-label="${_t("ז'אנר")}">${genreOpts(a ? a.best : 'pop')}</select><select id="slL" class="input" aria-label="${_t("שפה")}">${langOpts('en')}</select><button class="btn" data-sel="addS" ${Z.ownS >= 3 ? 'disabled' : ''}>${_t("להוסיף")}</button></div>${Z.camp ? '' : `<button class="btn ghost sm" data-sel="camp">🏕️ ${_t("עוד מחנה כתיבה: 3 שירים חדשים")}</button>`}</div>`;
  if (T === 't') body = `<p class="muted">${nf(_t("100 אנשים שומעים את השילוב שבחרתם ואומרים מה הם חושבים. יש {n} מבחנים, וזו רק הערכה."), { n: SEL_TEST })}</p>
    <div class="sl-combo"><span>🎤 ${a ? esc(a.artist) : _t("עוד לא נבחר אמן")}</span><span>🎵 ${s ? `<bdi>"${esc(s.song)}"</bdi>` : _t("עוד לא נבחר שיר")}</span><button class="btn primary" data-sel="test" ${a && s && Z.tests.length < SEL_TEST && !Z.tests.some(t => t.a === Z.a && t.s === Z.sg) ? '' : 'disabled'}>🧪 ${_t("לבדוק את השילוב")}</button></div>
    ${Z.tests.map((t, i) => `<div class="sl-test ${t.a === Z.a && t.s === Z.sg ? 'on' : ''}"><div><b>${esc(Z.c[t.a].artist)}</b> · <bdi>"${esc(Z.s[t.s].song)}"</bdi><p>${esc(t.say)}</p></div><div class="sl-meters"><div class="bar"><span>${_t("קהל")}</span><i style="--v:${t.T}%"></i><em>${t.T}</em></div><div class="bar"><span>${_t("שופטים")}</span><i style="--v:${t.J}%"></i><em>${t.J}</em></div></div><button class="btn ghost sm" data-sel="use" data-v="${i}">${_t("לבחור")}</button></div>`).join('')}`;
  if (T === 'f') body = a && s ? `<div class="sl-combo"><span>🎤 ${esc(a.artist)}</span><span>🎵 <bdi>"${esc(s.song)}"</bdi> · ${GMAP[s.genre].n} · ${selLang(s.lang)}</span></div><div class="form-grid"><div class="field"><label for="staging">${_t("קונספט במה")}</label><select id="staging" class="input">${stageOpts('led')}</select></div></div><input type="hidden" id="genre" value="${s.genre}"><input type="hidden" id="lang" value="${s.lang}"><input type="hidden" id="songName" value="${esc(s.song)}"><input type="hidden" id="artistName" value="${esc(a.artist)}">${typeof songExtraFields === 'function' ? songExtraFields() : ''}<button class="btn primary big" data-sel="reveal">${_t("לחשוף את הנציג/ה ▸")}</button>` : `<p>${_t("קודם צריך לבחור אמן ושיר.")}</p><button class="btn primary" data-sel="tab" data-v="${a ? 's' : 'a'}">${a ? _t("לבחור שיר") : _t("לבחור אמן")}</button>`;
  return `<section class="card sl"><div class="card-head"><h2>🔒 ${_t("חדר הבחירה")}</h2><button class="btn ghost sm" data-sel="fast">⚡ ${_t("טופס מהיר")}</button></div>
    <div class="sl-tabs" role="tablist">${tabs.map(([k, ic, n, sub]) => `<button role="tab" aria-selected="${k === T}" class="${k === T ? 'on' : ''}" data-sel="tab" data-v="${k}"><span>${ic} ${n}</span><small>${esc(sub) || '&nbsp;'}</small></button>`).join('')}</div>${body}</section>`;
}
function selReveal() {
  const my = selMy(), Z = selState(), a = Z.c[Z.a], s = Z.s[Z.sg]; if (!a || !s || S.edition.entries[S.player]) return; const F = selFinal(a, s);
  stopSong(); playerSetInternal({ cand: { ...a, vocal: F.vocal, star: F.star }, artist: a.artist, song: s.song, genre: s.genre, lang: s.lang, staging: $('#staging').value, songQ: F.songQ, exec: F.exec, extras: typeof songExtraValues === 'function' ? songExtraValues() : null });
  Z.gone = (Z.gone || []).concat(a.artist); Z.a = Z.sg = Z.view = null; Z.tests = []; Z.tab = 'a'; save(); toast(_t("הנציג נחשף! 🎉"), 'big');
}

// ---------- הגמר הארצי ----------
const NF_FMT = { one: ['🌟', _t("ערב אחד"), _t("כולם מופיעים, ומי שמוביל בסוף מנצח.")], duel: ['⚔️', _t("ערב אחד + סופר-גמר"), _t("שלושת הראשונים עולים להצבעה נוספת.")], semis: ['🎪', _t("שני חצאי גמר וגמר"), _t("שלושה עולים מכל חצי, ועוד אחד בהזדמנות שנייה. צריך לפחות 10 מתמודדים.")] };
const NF_VOTE = { mix: ['⚖️', _t("חצי שופטים, חצי קהל")], tele: ['📱', _t("רק הקהל")], jury: ['🎓', _t("רק שופטים")], three: ['🌍', _t("שופטים, קהל ושופטים מחו\"ל")] };
const NF_COL = ['#ff2e88', '#19e3ff', '#ffcc33', '#8b3dff', '#2ee6a0', '#ff7a18'];
const nfPoolEntry = (c, m) => { const e = genEntry(c, { method: m }); e.songQ = clamp(rnd(32, 86), 0, 99); e.off = ri(-10, 10); return e; };
function nfState() {
  const my = selMy();
  if (!my.nf) my.nf = { fmt: 'one', vote: 'mix', pub: true, pool: null, live: null }; // שמירה ישנה
  return my.nf;
}
const nfGenreOf = x => x.genre || 'pop';
const nfSongLine = (x, m) => m === 'nf1' ? `<bdi>"${esc(x.song)}"</bdi> · ${GMAP[nfGenreOf(x)].n}` : `${_t("חזק/ה ב")}${GMAP[nfGenreOf(x)].n}`;
function nfSetupHTML(weeks) {
  const opt = (k, D, d) => `<div class="sl-opts" data-grp="${k}">${Object.entries(D).map(([id, o]) => `<button type="button" class="sl-opt ${id === d ? 'on' : ''}" aria-pressed="${id === d}" data-sel="opt" data-v="${id}"><b>${o[0]} ${o[1]}</b>${o[2] ? `<small>${o[2]}</small>` : ''}</button>`).join('')}</div>`;
  return `<div id="nfForm" class="nf-form hidden"><h3>${_t("הגדרת הגמר הארצי")}</h3><div class="form-grid">
      <div class="field"><label for="nfName">${_t("שם הגמר הארצי (באנגלית בלבד)")}</label><div class="with-dice"><input id="nfName" class="input" dir="ltr" placeholder="e.g. Star Night"><button class="icon-btn" data-act="diceNf" title="${_t("שם אקראי")}">🎲</button></div></div>
      <div class="field"><label for="nfWeek">${_t("מתי? (שבועות לפני הגמר)")}</label><select id="nfWeek" class="input">${weeks.map(w => `<option value="${w}" ${w === 16 ? 'selected' : ''}>${_t("שבוע")} ${w} – ${fmtDate(weekDate(w))}</option>`).join('')}</select></div>
      <div class="field"><label for="nfSize">${_t("מספר מתמודדים")}</label><select id="nfSize" class="input">${[6, 7, 8, 9, 10, 11, 12, 14, 16].map(n => `<option ${n === 8 ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
    <h4>${_t("מה הגמר קובע?")}</h4>${opt('type', { nf1: ['🎵', _t("אמן + שיר")], nf2: ['🎤', _t("רק אמן"), _t("את השיר בוחרים אחר כך.")] }, 'nf1')}
    <h4>${_t("מבנה")}</h4>${opt('fmt', NF_FMT, 'duel')}<h4>${_t("מי מצביע?")}</h4>${opt('vote', NF_VOTE, 'mix')}
    <button class="btn primary big" data-sel="nfSave" style="margin-top:18px">${_t("הכרז על הגמר הארצי")}</button></div>`;
}
function nfSave() {
  const name = $('#nfName').value.trim(), V = k => document.querySelector(`#nfForm [data-grp=${k}] .on`).dataset.v; let size = +$('#nfSize').value, fmt = V('fmt');
  if (name && (!/^[A-Za-z0-9 '&!?.,:\-]+$/.test(name) || !/[A-Za-z]/.test(name))) { toast(_t("שם הגמר הארצי חייב להיות באנגלית (אותיות לועזיות בלבד)"), 'err'); $('#nfName').focus(); return false; }
  if (fmt === 'semis' && size < 10) { size = 10; toast(_t("לחצאי גמר צריך לפחות 10 מתמודדים, אז הגדלנו ל-10.")); }
  const type = V('type'); playerSetMethod(type, { name, week: +$('#nfWeek').value, size, defer: true, vote: NF_VOTE[V('vote')][1] }); const my = selMy(), c = S.player;
  my.lineup.forEach(e => { e.songQ = clamp(rnd(32, 86), 0, 99); e.off = ri(-10, 10); });
  my.nf = { fmt, vote: V('vote'), pub: false, live: null, pool: my.lineup.concat(Array.from({ length: 6 }, () => nfPoolEntry(c, type))), on: my.lineup.map((_, i) => i) }; save(); return true;
}
function nfPublish() { const my = selMy(), N = nfState(); if (N.pub) return; if (N.pool && N.on.length === my.nfSize) my.lineup = N.on.map(i => N.pool[i]); N.pub = true; N.pool = N.on = null; newsPlayerLineup(); save(); }
// הימורי האוהדים: משתנים קצת בכל שבוע
function nfOdds() { const my = selMy(), w = S.edition.week, s = my.lineup.map(e => Math.exp((teleAppeal(nfFull(e)) + (selHash(e.artist + w, 100) - 50) / 7) / 9)), t = s.reduce((a, b) => a + b, 0); return s.map(x => 100 * x / t); }
const nfFull = e => ({ ...e, genre: nfGenreOf(e), songQ: e.songQ == null ? 60 : e.songQ });
function nfRoomHTML() {
  const E = S.edition, my = selMy(), N = nfState(), ready = E.week <= my.nfWeek, m = my.method;
  if (N.live) return nfLiveHTML();
  const head = `<div class="card-head"><h2>📺 ${esc(my.nfName)}</h2><span class="chips"><span class="tag">${m === 'nf1' ? _t("אמן + שיר") : _t("רק אמן")}</span><span class="tag">${NF_FMT[N.fmt][1]}</span><span class="tag">${NF_VOTE[N.vote][1]}</span></span></div>
    <p class="muted">${_t("הגמר ייערך בשבוע")} ${my.nfWeek} ${_t("לגמר (")}${fmtDate(weekDate(my.nfWeek))}). ${ready ? '' : `${_t("עוד")} ${E.week - my.nfWeek} ${_t("שבועות.")}`}</p>`;
  if (!N.pub) {
    const full = N.on.length === my.nfSize;
    return `<section class="card sl">${head}<h3>${_t("מי ייכנס לתוכנית?")}</h3><p class="muted">${nf(_t("הגיעו {n} הצעות. בוחרים {k}. הכוכבים הם ההערכה של ועדת ההאזנה, והיא לא תמיד צודקת. התוכנית מלאה? קודם מוציאים מישהו."), { n: N.pool.length, k: my.nfSize })}</p>
      <div class="sl-grid">${N.pool.map((x, i) => { const on = N.on.includes(i); return `<article class="sl-card ${on ? 'on' : ''}"><b>${esc(x.artist)}</b><small>${nfSongLine(x, m)}</small><small>${starBar((m === 'nf1' ? x.songQ : (x.vocal + x.star) / 2) + x.off)}</small><div class="sl-btns"><button class="btn ghost sm" data-sel="nfHear" data-v="${i}" aria-label="${_t("לשמוע דמו")}">🎧</button><button class="btn sm ${on ? 'primary' : ''}" data-sel="nfOn" data-v="${i}" aria-pressed="${on}" ${!on && full ? 'disabled' : ''}>${on ? _t("בתוכנית ✓") : _t("להכניס")}</button></div></article>`; }).join('')}</div>
      <div class="sl-add"><label for="slSong">${_t("להזמין מתמודד/ת משלכם")}</label><div class="sl-own"><input id="slName" class="input" maxlength="40" placeholder="${_t("שם האמן/הלהקה")}">${m === 'nf1' ? `<input id="slSong" class="input" maxlength="40" placeholder="${_t("שם השיר")}">` : ''}<select id="slG" class="input" aria-label="${_t("ז'אנר")}">${genreOpts('pop')}</select><button class="btn" data-sel="nfAdd" ${N.own >= 3 ? 'disabled' : ''}>${_t("להוסיף")}</button></div></div>
      <div class="sl-foot"><b>${N.on.length}/${my.nfSize}</b><button class="btn primary big" data-sel="nfPub" ${full ? '' : 'disabled'}>${_t("לפרסם את רשימת המתמודדים")}</button></div></section>`;
  }
  const O = nfOdds(), half = Math.ceil(my.lineup.length / 2);
  return `<section class="card sl">${head}<div class="card-head"><h3>${_t("סדר ההופעה")}</h3><button class="btn ghost sm" data-sel="nfMix">🎲 ${_t("סדר אקראי")}</button></div>
    <p class="muted">${_t("החצים משנים את הסדר. מי שמופיע/ה בסוף נזכר/ת קצת יותר. האחוזים הם הניחוש של האוהדים השבוע.")}</p>
    <ol class="sl-order">${my.lineup.map((x, i) => `${N.fmt === 'semis' && (i === 0 || i === half) ? `<li class="sl-sep">${i ? _t("חצי גמר 2") : _t("חצי גמר 1")}</li>` : ''}<li><span class="num">${i + 1}</span><div><b>${esc(x.artist)}</b><small>${nfSongLine(x, m)}</small></div><em dir="ltr">${O[i].toFixed(0)}%</em><button class="icon-btn" data-sel="nfUp" data-v="${i}" aria-label="${_t("למעלה")}" ${i ? '' : 'disabled'}>▲</button><button class="icon-btn" data-sel="nfDn" data-v="${i}" aria-label="${_t("למטה")}" ${i < my.lineup.length - 1 ? '' : 'disabled'}>▼</button></li>`).join('')}</ol>
    <button class="btn primary big" data-sel="nfStart" ${ready ? '' : 'disabled'}>${ready ? `🔴 ${_t("לעלות לשידור!")}` : `${_t("זמין בשבוע")} ${my.nfWeek}`}</button></section>`;
}
// ---------- החישוב ----------
const nfPhases = f => f === 'semis' ? ['p1', 'q1', 'p2', 'q2', 'perf', 'vote', 'jury', 'tele', 'win'] : f === 'duel' ? ['perf', 'vote', 'jury', 'tele', 'duel', 'win'] : ['perf', 'vote', 'jury', 'tele', 'win'];
function nfBegin() {
  const my = selMy(), N = nfState(), n = my.lineup.length; nfPublish(); if (N.fmt === 'semis' && n < 8) N.fmt = 'one';
  const half = Math.ceil(n / 2), all = my.lineup.map((_, i) => i);
  N.live = { ph: nfPhases(N.fmt)[0], i: 0, step: 0, lf: all.map(() => +(gauss() * 6).toFixed(1)), sf: N.fmt === 'semis' ? [all.slice(0, half), all.slice(half)] : null, fin: N.fmt === 'semis' ? null : all, q: [], col: NF_COL[selHash(my.nfName, NF_COL.length)] };
  if (N.live.sf) N.live.sf.forEach((L, k) => { L.sort((a, b) => a - b); const sc = L.map((i, p) => [i, nfAppeal(i, 'mix') + p / L.length * 2 + gauss() * 5]).sort((a, b) => b[1] - a[1]); N.live.q[k] = { up: sc.slice(0, 3).map(x => x[0]), next: sc.slice(3).map(x => x[0]), best: sc[3] }; });
  if (N.live.sf) { const [a, b] = N.live.q.map(x => x.best); N.live.wild = a[1] > b[1] ? a[0] : b[0]; N.live.fin = shuffle([...N.live.q[0].up, ...N.live.q[1].up, N.live.wild]); }
  save();
}
function nfAppeal(i, how) { const e = nfFull(selMy().lineup[i]), l = nfState().live.lf[i], j = juryAppeal(e) + l * .7, t = teleAppeal(e) + l; return how === 'jury' ? j : how === 'tele' ? t : (j + t) / 2; }
function nfCount() { // סופר את הקולות של הגמר, פעם אחת
  const my = selMy(), N = nfState(), L = N.live, F = L.fin, n = F.length, useJ = N.vote !== 'tele', useT = N.vote !== 'jury'; if (L.J) return;
  const cities = ((CMAP[S.player] || {}).cities || []).slice(0, 5), pro = [_t("הזמרים"), _t("המפיקים"), _t("הרדיו"), _t("הכותבים"), _t("המבקרים")], names = Array.from({ length: 5 }, (_, i) => cities[i] || pro[i]);
  const mk = (nm, i, c) => { const o = F.map((x, p) => [x, nfAppeal(x, 'jury') + p / n * 1.5 + gauss() * (c ? 9 : 7)]).sort((a, b) => b[1] - a[1]).map(x => x[0]); if (!i && !c && L.my != null) { o.splice(o.indexOf(L.my), 1); o.unshift(L.my); } return { n: nm, c: c || null, o: o.slice(0, 10) }; };
  L.J = useJ ? names.map((x, i) => mk(x, i)) : [];
  if (N.vote === 'three') L.J.push(...shuffle(participants(true).filter(c => c !== S.player && CMAP[c])).slice(0, 5).map((c, i) => mk(cname(c), i, c)));
  const per = PTS.slice(0, Math.min(10, n)).reduce((a, b) => a + b, 0), tot = 5 * per * (N.vote === 'tele' ? 2 : 1);
  const sh = F.map((x, p) => Math.exp((nfAppeal(x, 'tele') + p / n * 2 + gauss() * 6) / 12)), sum = sh.reduce((a, b) => a + b, 0);
  L.T = {}; F.forEach((x, k) => L.T[x] = useT ? { p: Math.round(tot * sh[k] / sum), pct: 100 * sh[k] / sum } : { p: 0, pct: 0 });
  const jp = nfJ(L, L.J.length), rows = F.map(i => ({ i, jury: jp[i], tele: L.T[i].p, pct: L.T[i].pct, total: jp[i] + L.T[i].p })).sort((a, b) => b.total - a.total || b.tele - a.tele || b.jury - a.jury);
  if (N.fmt === 'duel') { const t3 = rows.slice(0, 3), s = t3.map(r => Math.exp((nfAppeal(r.i, useT ? 'tele' : 'jury') + gauss() * 6) / 9)), q = s.reduce((a, b) => a + b, 0); L.D = {}; t3.forEach((r, k) => L.D[r.i] = +(100 * s[k] / q).toFixed(1)); t3.sort((a, b) => L.D[b.i] - L.D[a.i]); rows.splice(0, 3, ...t3); }
  L.rows = rows;
}
const nfJ = (L, k) => { const o = {}; L.fin.forEach(i => o[i] = 0); L.J.slice(0, k).forEach(j => j.o.forEach((x, r) => o[x] += PTS[r])); return o; };
// גם מי שמדלג על הערב מקבל תוצאות לפי אותם חוקים
function nfAutoRows() { const my = selMy(); if (!my.lineup) return null; const N = nfState(); if (!N.live) nfBegin(); nfCount(); N.D = N.live.D || null; const r = N.live.rows; if (!nfOnAir) N.live = null; return r; }
let nfOnAir = false;
// ---------- הערב ----------
const NF_SAY = {
  hi: [_t("הקהל קם על הרגליים!"), _t("זה היה הרגע של הערב."), _t("ההפקה ביקשה מהקהל להירגע. זה לא עזר."), _t("השופטים מחליפים מבטים וחיוכים.")],
  mid: [_t("הופעה נקייה, בלי טעויות."), _t("מחיאות כפיים חמות מהאולם."), _t("השיר נכנס לראש כבר בפזמון הראשון."), _t("הופעה טובה, אבל המתחרים חזקים.")],
  lo: [_t("הכניסה לפזמון התפספסה קצת."), _t("המיקרופון השתהה בשנייה הראשונה."), _t("רואים שהלחץ השפיע."), _t("הקול נשבר קצת בגשר.")],
};
const nfPerfList = L => L.ph === 'p1' ? L.sf[0] : L.ph === 'p2' ? L.sf[1] : L.fin;
const nfWinEntry = () => { const my = selMy(); return my.lineup[my.nfResult[0].i]; };
function nfStageOf(x, k, o = {}) { const L = nfState().live, h = hashStr(selMy().nfName || 'nf'), at = (a, n) => a[(h >>> n) % a.length]; const e = selMy().method === 'nf2' ? { ...nfFull(x), song: '' } : nfFull(x), look = st3Auto(nfFull(x)); if (o.win && !look.fx.includes('confetti')) look.fx.push('confetti'); return st3Host(e, { k, look, energy: clamp(.55 + (o.lf || 0) / 14, .15, 1), arena: { sh: at(['round', 'hex', 'rect', 'star'], 3), sc: at(['curved', 'wall', 'curved'], 7), sd: at(['none', 'towers', 'none', 'fire'], 11), hl: 'dark', co: L.col } }); }
function nfBoard(rows, flash, cut) { const my = selMy(); return `<div class="nf-board">${rows.map((r, i) => { const x = my.lineup[r.i]; return `<div class="nfb ${r.i === flash ? 'flash' : ''} ${cut && i < cut ? 'win' : ''}"><span class="num">${i + 1}</span><b>${esc(x.artist)}</b>${my.method === 'nf1' ? `<small>"${esc(x.song)}"</small>` : ''}${r.add ? `<span class="tag cyan">+${r.add}</span>` : ''}<span class="pts">${r.v}</span></div>`; }).join('')}</div>`; }
function nfLiveHTML() {
  const my = selMy(), N = nfState(), L = N.live, m = my.method, P = nfPhases(N.fmt).filter(p => !(p === 'jury' && N.vote === 'tele') && !(p === 'tele' && N.vote === 'jury'));
  const NM = { p1: _t("חצי גמר 1"), q1: _t("העולים 1"), p2: _t("חצי גמר 2"), q2: _t("העולים 2"), perf: _t("ההופעות"), vote: _t("ההצבעה שלך"), jury: _t("השופטים"), tele: _t("הקהל"), duel: _t("סופר-גמר"), win: _t("הזוכה") };
  const top = `<div class="sl-live"><span class="sl-dot">● ${_t("שידור חי")}</span><b>${esc(my.nfName)}</b></div><div class="live-steps">${P.map((p, i) => `<span class="${p === L.ph ? 'on' : i < P.indexOf(L.ph) ? 'past' : ''}">${NM[p]}</span>`).join('')}</div>`;
  const btn = (a, t, g) => `<button class="btn ${g ? 'ghost' : 'primary big'}" data-sel="${a}">${t}</button>`; let b = '';
  if (['p1', 'p2', 'perf'].includes(L.ph)) {
    const O = nfPerfList(L), i = O[L.i], x = my.lineup[i], v = L.lf[i], say = NF_SAY[v > 4 ? 'hi' : v < -4 ? 'lo' : 'mid'], last = L.i >= O.length - 1;
    b = `${nfStageOf(x, 'nf' + L.ph, { lf: v })}<div class="sl-btns mid">${btn('nfNext', last ? _t("סיום ההופעות ▸") : _t("להופעה הבאה ▸"))}${btn('nfPlay', `🎵 ${_t("לשמוע")}`, 1)}${last ? '' : btn('nfSkip', _t("דלג לסוף ⏭"), 1)}</div>
      <div class="sl-act"><span class="num">${L.i + 1}/${O.length}</span><div><h2>${esc(x.artist)}</h2><p>${nfSongLine(x, m)}</p></div></div><div class="crowd"><span>${_t("תגובת הקהל באולם")}</span><div class="cbar"><i style="--v:${clamp(Math.round(55 + v * 3.4), 8, 99)}%"></i></div></div><p class="sl-say">🎙️ ${say[selHash(x.artist + L.ph, say.length)]}</p>`;
  }
  if (L.ph === 'q1' || L.ph === 'q2') {
    const Q = L.q[L.ph === 'q1' ? 0 : 1], w = L.ph === 'q2' ? L.wild : null, li = (i, c, t) => `<div class="nfb ${c}"><b>${esc(my.lineup[i].artist)}</b>${m === 'nf1' ? `<small>"${esc(my.lineup[i].song)}"</small>` : ''}<span class="tag">${t}</span></div>`;
    b = `<h2>${_t("מי עולה לגמר?")}</h2><div class="nf-board">${Q.up.map(i => li(i, 'win', _t("בגמר!"))).join('')}${w != null && !Q.next.includes(w) ? li(w, 'flash', _t("הזדמנות שנייה")) : ''}${Q.next.map(i => i === w ? li(i, 'flash', _t("הזדמנות שנייה")) : li(i, 'out', L.ph === 'q1' && i === Q.next[0] ? _t("מחכה להזדמנות שנייה") : _t("הדרך נגמרת כאן"))).join('')}</div><div class="sl-btns mid">${btn('nfNext', L.ph === 'q1' ? _t("לחצי הגמר השני ▸") : _t("לגמר ▸"))}</div>`;
  }
  if (L.ph === 'vote') b = `<h2>🗳️ ${_t("למי ההצבעה שלך?")}</h2><p class="muted">${N.vote === 'tele' ? _t("ההודעה שלך היא קול אחד מתוך אלפים, אז היא לא תכריע.") : _t("יש לך כיסא בצוות השופטים הראשון. מי שתבחרו יקבל 12 נקודות מהצוות הזה.")}</p><div class="vote-grid">${L.fin.map(i => `<button class="vcard ${L.my === i ? 'on' : ''}" data-sel="nfMy" data-v="${i}" aria-pressed="${L.my === i}"><b>${esc(my.lineup[i].artist)}</b><small>${nfSongLine(my.lineup[i], m)}</small></button>`).join('')}</div><div class="sl-btns mid">${btn('nfNext', L.my != null ? _t("לשלוח ▸") : _t("להמשיך בלי להצביע ▸"))}</div>`;
  if (L.ph === 'jury') {
    const k = L.step, now = nfJ(L, k), j = L.J[k - 1], rows = L.fin.map(i => ({ i, v: now[i], add: j && j.o.includes(i) ? PTS[j.o.indexOf(i)] : 0 })).sort((a, b) => b.v - a.v), end = k >= L.J.length;
    b = `<h2>🎓 ${j ? `${j.c ? flag(j.c) + ' ' : ''}${nf(_t("השופטים: {n}"), { n: esc(j.n) })}` : _t("קוראים לשופטים")}</h2><p class="muted">${j ? nf(_t("12 הנקודות הולכות אל {a}!"), { a: `<b>${esc(my.lineup[j.o[0]].artist)}</b>` }) : nf(_t("{n} צוותים מחכים על הקו."), { n: L.J.length })}</p>${nfBoard(rows, j && j.o[0])}<div class="sl-btns mid">${btn('nfNext', end ? (N.vote === 'jury' ? _t("להמשיך ▸") : _t("להצבעת הקהל ▸")) : _t("הצוות הבא ▸"))}${end ? '' : btn('nfSkip', _t("דלג לסוף ⏭"), 1)}</div>`;
  }
  if (L.ph === 'tele') {
    const J = nfJ(L, L.J.length), O = nfTeleOrder(L, J), k = L.step, open = O.slice(0, k), cur = open[k - 1], rows = L.fin.map(i => ({ i, v: J[i] + (open.includes(i) ? L.T[i].p : 0), add: i === cur ? L.T[i].p : 0 })).sort((a, b) => b.v - a.v), end = k >= O.length, nx = O[k];
    b = `<h2>📱 ${cur != null ? nf(_t("{a} מקבל/ת {p} נקודות מהקהל"), { a: esc(my.lineup[cur].artist), p: L.T[cur].p }) : _t("הקווים נסגרו")}</h2><p class="muted">${end ? (N.fmt === 'duel' ? _t("שלושת הראשונים עולים לסופר-גמר!") : _t("כל הקולות נספרו.")) : nf(_t("עכשיו מחכה: {a}"), { a: `<b>${esc(my.lineup[nx].artist)}</b>` })}</p>${nfBoard(rows, cur, end && N.fmt === 'duel' ? 3 : 0)}<div class="sl-btns mid">${btn('nfNext', end ? (N.fmt === 'duel' ? _t("לסופר-גמר ▸") : _t("ויש זוכה! ▸")) : _t("לחשוף ▸"))}${end ? '' : btn('nfSkip', _t("דלג לסוף ⏭"), 1)}</div>`;
  }
  if (L.ph === 'duel') {
    const t = Object.keys(L.D).map(Number).sort((a, b) => a - b), k = L.step, low = t.slice().sort((a, b) => L.D[a] - L.D[b]);
    b = `<h2>⚔️ ${k === 0 ? _t("שלושה נשארו. ההצבעה נפתחה מחדש!") : k === 1 ? nf(_t("{a} במקום השלישי"), { a: esc(my.lineup[low[0]].artist) }) : _t("הרגע האחרון…")}</h2><div class="sl-duel">${t.map(i => `<div class="${k > 0 && i === low[0] ? 'out' : ''}"><b>${esc(my.lineup[i].artist)}</b><small>${nfSongLine(my.lineup[i], m)}</small><div class="hf-bar"><i style="width:${k > 0 && i === low[0] ? L.D[i] : 0}%"></i></div><em dir="ltr">${k > 0 && i === low[0] ? L.D[i] + '%' : '?'}</em></div>`).join('')}</div><div class="sl-btns mid">${btn('nfNext', k === 0 ? _t("מי במקום השלישי? ▸") : _t("לגלות מי ניצח ▸"))}</div>`;
  }
  if (L.ph === 'win') { const x = nfWinEntry(), r = my.nfResult; b = `${nfStageOf(x, 'nfwin', { win: 1, lf: 6 })}<div class="sl-winner"><div class="eyebrow">🏆 ${_t("הזוכה")} · ${esc(my.nfName)}</div><h2>${esc(x.artist)}</h2><p>${nfSongLine(x, m)}</p><p>${L.D ? nf(_t("{p}% בסופר-גמר, מול {b}% של {a}."), { p: L.D[r[0].i], b: L.D[r[1].i], a: esc(my.lineup[r[1].i].artist) }) : nf(_t("{p} נקודות, {d} יותר מ{a}."), { p: r[0].total, d: r[0].total - r[1].total, a: esc(my.lineup[r[1].i].artist) })}</p></div><div class="sl-btns mid">${btn('nfEnd', m === 'nf2' ? _t("לבחור שיר ▸") : _t("לדרך! ▸"))}${btn('nfPlay', `🎵 ${_t("לשמוע")}`, 1)}</div>`; }
  return `<section class="card sl sl-show">${top}${b}</section>`;
}
const nfTeleOrder = (L, J) => L.J.length ? L.fin.slice().sort((a, b) => J[a] - J[b] || a - b) : L.fin.slice().sort((a, b) => L.T[a].p - L.T[b].p);
function nfCommit() { const my = selMy(), N = nfState(), L = N.live; if (!my.nfResult) { nfOnAir = true; try { playerRunNF(); newsNfNight(); } finally { nfOnAir = false; } } L.ph = 'win'; }
function nfGo(p) { // לשלב הבא (מדלג על שלבים שלא קיימים בשיטת ההצבעה הזו)
  const N = nfState(), L = N.live, P = nfPhases(N.fmt); let k = P.indexOf(L.ph) + 1; if (P[k] === 'jury' || P[k] === 'tele') nfCount();
  if (P[k] === 'jury' && N.vote === 'tele') k++; if (P[k] === 'tele' && N.vote === 'jury') k++;
  L.i = L.step = 0; if (P[k] === 'win') nfCommit(); else L.ph = P[k]; save();
}
function nfNext(skip) {
  const L = nfState().live, my = selMy(); if (!L) return;
  if (['p1', 'p2', 'perf'].includes(L.ph)) { const n = nfPerfList(L).length; if (skip) L.i = n - 1; else if (L.i < n - 1) L.i++; else nfGo(); }
  else if (L.ph === 'jury' || L.ph === 'tele') { const n = L.ph === 'jury' ? L.J.length : L.fin.length; if (skip) L.step = n; else if (L.step < n) L.step++; else nfGo(); }
  else if (L.ph === 'duel' && L.step < 1) L.step++;
  else if (L.ph !== 'win') nfGo();
  save();
}
function newsNfNight() {
  const my = selMy(), N = nfState(), L = N.live, R = my.nfResult, me = S.player, A = i => my.lineup[i].artist, bj = R.slice().sort((a, b) => b.jury - a.jury)[0], bt = R.slice().sort((a, b) => b.tele - a.tele)[0], hot = L.fin.slice().sort((a, b) => L.lf[b] - L.lf[a])[0];
  addNews('select', me, nf(_t("מאחורי הקלעים של {n}"), { n: my.nfName }), nf(_t("מה קרה בערב שבו {a} ניצח/ה."), { a: A(R[0].i) }), [
    N.vote === 'mix' || N.vote === 'three' ? (bj.i === bt.i ? nf(_t("השופטים והקהל הסכימו: {a} במקום הראשון אצל שניהם."), { a: A(bj.i) }) : nf(_t("השופטים העדיפו את {a}, והקהל בחר ב{b}."), { a: A(bj.i), b: A(bt.i) })) : N.vote === 'tele' ? _t("הפעם רק הקהל בבית החליט.") : _t("הפעם רק השופטים החליטו."),
    nf(_t("התגובה הכי חזקה באולם הייתה ל{a}."), { a: A(hot) }), ...(L.D ? [nf(_t("בסופר-גמר: {l}."), { l: Object.keys(L.D).map(Number).sort((a, b) => L.D[b] - L.D[a]).map(i => `${A(i)} ${L.D[i]}%`).join(', ') })] : []), ...(L.wild != null ? [nf(_t("{a} הגיע/ה לגמר דרך ההזדמנות השנייה."), { a: A(L.wild) })] : []),
    Q(A(R[1].i), _t("הייתי קרוב/ה. אני גאה במה שעשינו הערב.")), social('mix', 3, { c: me, a: A(R[0].i) })], { mine: true, tags: [_t("המשלחת שלך"), _t("גמר ארצי")] });
}
// ---------- לחיצות ----------
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-sel]'); if (!b || b.disabled || !S || !S.edition) return; const a = b.dataset.sel, v = b.dataset.v, n = +v; let music = null, up = false, paint = true;
  if (a === 'opt') { b.parentNode.querySelectorAll('.sl-opt').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); return; }
  mbRun(() => {
    const my = selMy(); if (!my) return; const c = S.player, val = id => { const i = $(id); return i ? i.value.trim() : ''; };
    if (a.startsWith('nf')) {
      if (a === 'nfSave') { if (nfSave()) { toast(_t("הגמר הארצי הוכרז! 📺")); up = true; } else paint = false; return; }
      if (!my.method || my.method === 'internal') return; const N = nfState(), L = my.lineup;
      if (a === 'nfOn' && N.on) N.on = N.on.includes(n) ? N.on.filter(x => x !== n) : N.on.length < my.nfSize ? N.on.concat(n) : N.on;
      if (a === 'nfHear') { music = N.pool[n]; paint = false; }
      if (a === 'nfAdd') { const ar = val('#slName'); if (!ar) { toast(_t("כתוב שם אמן או בחר מועמד"), 'err'); paint = false; return; } const e = nfPoolEntry(c, my.method); e.artist = ar; e.song = val('#slSong') || e.song; e.genre = $('#slG').value; N.pool.push(e); N.own = (N.own || 0) + 1; if (N.on.length >= my.nfSize) N.on.pop(); N.on.push(N.pool.length - 1); toast(nf(_t("{a} בתוכנית!"), { a: esc(ar) })); }
      if (a === 'nfPub') { nfPublish(); toast(_t("הרשימה פורסמה! 📰")); up = true; }
      if ((a === 'nfUp' || a === 'nfDn') && !N.live) { const j = n + (a === 'nfUp' ? -1 : 1); if (L[j]) [L[n], L[j]] = [L[j], L[n]]; }
      if (a === 'nfMix' && !N.live) my.lineup = shuffle(L.slice());
      if (a === 'nfStart' && S.edition.week <= my.nfWeek && !N.live) { nfBegin(); up = true; }
      if (a === 'nfMy' && N.live) N.live.my = N.live.my === n ? null : n;
      if (a === 'nfNext' || a === 'nfSkip') { nfNext(a === 'nfSkip'); up = true; }
      if (a === 'nfEnd' && N.live) { N.live = null; up = true; }
      const V = N.live; if (V && (a === 'nfPlay' || (SND.on && (a === 'nfNext' || a === 'nfSkip' || a === 'nfStart')))) music = V.ph === 'win' ? nfWinEntry() : ['p1', 'p2', 'perf'].includes(V.ph) ? L[nfPerfList(V)[V.i]] : null; if (a === 'nfPlay') paint = false;
      save(); return;
    }
    if (a === 'fast' || a === 'slow') { my.selFast = a === 'fast'; save(); return; }
    const Z = selState();
    if (a === 'tab') { Z.tab = v; Z.view = null; }
    if (a === 'aud' && Z.aud < SEL_AUD && !Z.c[n].seen) { Z.aud++; Z.c[n].seen = true; } if (a === 'aud' || a === 'watch') { Z.view = n; up = true; music = { c, artist: Z.c[n].artist, song: Z.c[n].artist, genre: Z.c[n].best }; }
    if (a === 'a') { Z.a = Z.a === n ? null : n; if (Z.a != null && Z.sg == null) { Z.tab = 's'; Z.view = null; up = true; } }
    if (a === 's') { Z.sg = Z.sg === n ? null : n; if (Z.sg != null && Z.a != null) { Z.tab = 't'; up = true; } }
    if (a === 'hear') { Z.s[n].heard = true; const ar = Z.c[Z.a]; music = { c, artist: ar ? ar.artist : '', song: Z.s[n].song, genre: Z.s[n].genre }; }
    if (a === 'addA') { const x = val('#slName'); if (!x) { paint = false; $('#slName').focus(); return; } if ((Z.ownA || 0) >= 3) return; const k = selCand(c); k.artist = x; Z.c.push(k); Z.ownA = (Z.ownA || 0) + 1; Z.a = Z.c.length - 1; }
    if (a === 'addS') { const x = val('#slSong'); if (!x) { paint = false; $('#slSong').focus(); return; } if ((Z.ownS || 0) >= 3) return; Z.s.push(selSong(c, { song: x, genre: $('#slG').value, lang: $('#slL').value, own: 1 })); Z.ownS = (Z.ownS || 0) + 1; Z.sg = Z.s.length - 1; }
    if (a === 'call' && !Z.call) { Z.call = 1; Z.c.push(selCand(c), selCand(c), selCand(c)); }
    if (a === 'camp' && !Z.camp) { Z.camp = 1; Z.s.push(selSong(c), selSong(c), selSong(c)); }
    if (a === 'test' && Z.a != null && Z.sg != null) selTest(Z.a, Z.sg);
    if (a === 'use') { Z.a = Z.tests[n].a; Z.sg = Z.tests[n].s; Z.tab = 'f'; up = true; }
    if (a === 'reveal') { selReveal(); up = true; }
    save();
  });
  if (paint) { const y = scrollY; rerender(); scrollTo(0, up ? 0 : y); if (up) { const t = document.querySelector('.sl'), h = document.querySelector('header'); if (t) scrollTo(0, Math.max(0, t.getBoundingClientRect().top + scrollY - (h ? h.offsetHeight : 0) - 10)); } }
  if (music) selPlay(music);
});
// ---------- חיבורים ----------
{
  const _m = playerSetMethod;
  playerSetMethod = function () { const my = S.edition.my; delete my.nf; const r = _m.apply(this, arguments); return r; };
}
