// ===== TwelveWorld: אתר המעריצים שבתוך המשחק – סיכויים, סקר, הטופ שלי, שירים, לוח, תוצאות, מדינות, הצבעות, שיאים =====

const FW_NAME = 'TwelveWorld';
const fwState = { songs: 'all', year: null, sort: 'pts', vote: null, cq: '' };
function fw() { const F = S.fw = S.fw || {}; F.votes = F.votes || {}; F.vy = F.vy || []; F.hist = F.hist || []; return F; }
function fwEd() { const E = S.edition; return E.fw = E.fw || { top: [], touched: false, fav: null, scored: false }; }

// ---------- מה כבר נחשף (בלי ספוילרים) ----------
const finalKnown = () => { const E = S.edition; return !!(E.results && E.results.final && E.show && E.show.phase === 'final_done'); };
function semiKnown(n) {
  const E = S.edition, R = E.results && E.results['sf' + n], d = E.show && E.show['sf' + n]; if (!R) return false;
  return E.show.phase !== `sf${n}_res` || d.reveal >= d.revealOrder.length;
}
function fwOut(c) { const R = S.edition.results || {}; return [1, 2].some(n => semiKnown(n) && R['sf' + n].ranking.includes(c) && !R['sf' + n].qualifiers.includes(c)); }

// ---------- שוק הסיכויים: זז קצת בכל שבוע במקום לקפוץ באקראי ----------
const mkKnown = e => !!(e.revealedSong && e.song && e.genre);
function mkTarget(e) {
  if (!mkKnown(e)) return 46 + e.star * .15;
  const reg = e.c === S.player && S.edition.my && S.edition.my.boost ? Object.values(S.edition.my.boost.regions || {}).reduce((a, b) => a + b, 0) * .25 : 0;
  return (juryAppeal(e) + teleAppeal(e)) / 2 + reg;
}
function mkUpdate() {
  const E = S.edition, w = E.week, M = E.mk = E.mk || { w: null, m: {} }, step = M.w !== w;
  const list = Object.values(E.entries).filter(e => e.revealedArtist && E.plan[e.c] && E.plan[e.c].decision === 'yes');
  const on = new Set(list.map(e => e.c)); Object.keys(M.m).forEach(c => { if (!on.has(c)) delete M.m[c]; });
  list.forEach(e => {
    const t = mkTarget(e), k = mkKnown(e); let m = M.m[e.c];
    if (!m) m = M.m[e.c] = { s: t * .65 + 19 + gauss() * 3, k, h: [] };
    else if (k && !m.k) { m.s = m.s * .35 + t * .65 + gauss() * 2; m.k = true; }
    else if (step) m.s = m.s * .75 + t * .25 + gauss() * 1.3;
  });
  const T = 4.8 + w * .12, top = Math.max(...list.map(e => M.m[e.c].s), 0);
  const ws = list.map(e => ({ c: e.c, x: Math.exp((M.m[e.c].s - top) / T) })), rest = Math.max(0, participants(true).length - list.length) * Math.exp((52 - top) / T), sum = ws.reduce((a, o) => a + o.x, 0) + rest || 1; // rest = מי שעוד לא חשפו אמן
  ws.sort((a, b) => b.x - a.x).forEach((o, i) => {
    const h = M.m[o.c].h, p = [w, +(100 * o.x / sum).toFixed(1), i + 1];
    if (h.length && h[h.length - 1][0] === w) h[h.length - 1] = p; else h.push(p);
  });
  M.w = w;
  E.odds = ws.map(o => { const ch = o.x / sum, od = Math.min(501, Math.max(1.05, .93 / ch)); return { c: o.c, odds: od < 10 ? +od.toFixed(2) : od < 50 ? +od.toFixed(1) : Math.round(od), chance: Math.round(ch * 100) }; });
  return E.odds;
}
computeOdds = mkUpdate;
{ const _pw = processWeek; processWeek = function (w) { _pw(w); if (!S.edition.cancelled) mkUpdate(); }; }

// שורות לתצוגה: בלי מי שכבר הודחה, עם שינוי מהשבוע שעבר וסיכוי לעלות לגמר
function fwOdds() {
  const E = S.edition; if (!E.mk) mkUpdate();
  const M = E.mk.m, R = E.results || {};
  let rows = E.odds.filter(o => M[o.c] && !fwOut(o.c)).map(o => { const h = M[o.c].h, now = h[h.length - 1], prev = h[h.length - 2]; return { c: o.c, odds: o.odds, ch: now[1], d: prev ? prev[2] - now[2] : null, h }; });
  if (finalKnown()) { const w = fwYears()[0].winner; rows.forEach(r => r.ch = r.c === w ? 100 : 0); rows.sort((a, b) => b.ch - a.ch); }
  else if (semiKnown(1) || semiKnown(2)) { const s = rows.reduce((a, r) => a + r.ch, 0) || 1; rows.forEach(r => r.ch = +(r.ch / s * 100).toFixed(1)); }
  if (E.semis) [1, 2].forEach(n => {
    const g = rows.filter(r => E.semis[n].includes(r.c)); if (semiKnown(n)) { g.forEach(r => r.q = 100); return; }
    const v = g.map(r => M[r.c].s).sort((a, b) => b - a); if (v.length <= 10) { g.forEach(r => r.q = 99); return; }
    const th = (v[9] + v[10]) / 2; g.forEach(r => r.q = clamp(Math.round(100 / (1 + Math.exp(-(M[r.c].s - th) / 5))), 1, 99));
  });
  rows.forEach(r => { r.auto = E.autoQ.includes(r.c); });
  return rows;
}

// ---------- סקר האוהדים ----------
function fwPoll() {
  const E = S.edition, me = fwEd();
  const L = Object.values(E.entries).filter(e => mkKnown(e) && E.plan[e.c] && E.plan[e.c].decision === 'yes');
  if (!L.length) return { rows: [], n: 0 };
  const a = L.map(e => ({ c: e.c, s: teleAppeal(e) + seeded(hashStr(`${E.year}${e.c}${Math.floor(E.week / 3)}`))() * 9 })), top = Math.max(...a.map(x => x.s));
  const sum = a.reduce((q, x) => q + (x.x = Math.exp((x.s - top) / 7)), 0), n = 900 + (48 - E.week) * 410 + L.length * 37;
  const rows = a.map(x => ({ c: x.c, v: Math.round(n * x.x / sum) + (me.fav === x.c ? 1 : 0) }));
  const tot = rows.reduce((q, x) => q + x.v, 0) || 1; rows.forEach(x => x.p = +(100 * x.v / tot).toFixed(1));
  return { rows: rows.sort((x, y) => y.v - x.v), n: tot };
}

// ---------- הטופ שלי (10 הראשונות = הניחוש) ----------
function fwTop() {
  const E = S.edition, T = fwEd(), ok = Object.values(E.entries).filter(e => mkKnown(e) && E.plan[e.c] && E.plan[e.c].decision === 'yes').map(e => e.c);
  T.top = T.top.filter(c => ok.includes(c)); ok.forEach(c => { if (!T.top.includes(c)) T.top.push(c); });
  return T.top;
}
const fwLocked = () => !!(S.edition.results && S.edition.results.final);
function fwMove(c, how) {
  if (fwLocked()) return; const T = fwTop(), i = T.indexOf(c); if (i < 0) return;
  const to = how === 'up' ? i - 1 : how === 'down' ? i + 1 : 0; if (to < 0 || to >= T.length) return;
  T.splice(i, 1); T.splice(to, 0, c); fwEd().touched = true; save();
}
function fwScoreOf(top, order) {
  const real = order.slice(0, 10), g = top.slice(0, 10); let pts = 0, exact = 0, inTop = 0;
  g.forEach((c, i) => { const r = real.indexOf(c); if (r === i) { pts += 10; exact++; } else if (r >= 0) { pts += 5; inTop++; } });
  const win = g[0] === order[0]; if (win) pts += 20;
  return { pts, exact, inTop, win };
}
function fwCheckScore() {
  const E = S && S.edition; if (!E || !finalKnown()) return; const T = fwEd(); if (T.scored || !T.touched) return;
  T.scored = true; const y = fwYears()[0], r = fwScoreOf(T.top, y.top.map(t => t.c)); T.res = r;
  fw().hist.push({ year: E.year, ...r }); const xp = Math.round(r.pts / 2); save();
  if (xp && typeof addXP === 'function') addXP(xp, `${_t("🔮 הניחוש שלי ב-")}${FW_NAME}`);
  toast(`🔮 ${_t("הניחוש שלך קיבל")} ${r.pts} ${_t("נקודות מתוך 120")}`, 'big');
}

// ---------- ארכיון: כל השנים, כולל השנה אם הסתיימה ----------
function fwYears() {
  const E = S.edition, H = S.history.slice().reverse();
  if (finalKnown() && !H.some(h => h.year === E.year)) {
    const F = E.results.final, tot = c => F.jury[c] + F.tele[c], o = E.show.final.order.slice().sort((a, b) => tot(b) - tot(a) || F.tele[b] - F.tele[a]), P = participants(true), e = E.entries[o[0]];
    H.unshift({ year: E.year, num: E.num, host: E.host, hostCity: E.hostCity, winner: o[0], artist: e.artist, song: e.song, points: tot(o[0]), top: o.map(c => ({ c, pts: tot(c), jury: F.jury[c], tele: F.tele[c] })), participants: P,
      entries: Object.fromEntries(P.filter(c => E.entries[c]).map(c => [c, [E.entries[c].artist, E.entries[c].song, E.entries[c].genre]])), semi: Object.fromEntries(P.map(c => [c, semiPlace(c)]).filter(x => x[1])) });
  }
  return H;
}

// ---------- מי מצביעה למי (מצטבר לאורך השנים) ----------
function fwAddVotes(year, F) {
  const W = fw(); if (!F || !F.juryVotes || !F.teleVotes || W.vy.includes(year)) return; W.vy.push(year);
  [F.juryVotes, F.teleVotes].forEach(V => Object.keys(V).forEach(a => { if (a === 'row') return; const o = W.votes[a] = W.votes[a] || {}; for (const c in V[a]) o[c] = (o[c] || 0) + V[a][c]; }));
}
function fwVotesSync() { const E = S.edition; if (S.lastResults && S.lastResults.R) fwAddVotes(S.lastResults.year, S.lastResults.R.final); if (finalKnown()) fwAddVotes(E.year, E.results.final); }
{ const _fe = finishEdition; finishEdition = function () { fwVotesSync(); return _fe.apply(this, arguments); }; }

// ---------- לוח אירועים ----------
function fwEvents() {
  const E = S.edition, me = S.player, ev = [], add = (w, ic, t, c, done) => ev.push({ w, ic, t, c, done });
  add(30, '✍️', _t("מועד אחרון לאישור השתתפות")); add(22, '🎱', _t("הגרלת חצאי הגמר")); add(6, '📥', _t("מועד אחרון להגשת שירים")); add(2, '🎬', _t("החזרות מתחילות")); add(0, '🏆', `${_t("חצאי הגמר והגמר הגדול")}${E.hostCity ? ` · ${E.hostCity}` : ''}`, E.host);
  Object.entries(E.plan).forEach(([c, p]) => {
    if (p.isPlayer || p.decision !== 'yes' || !p.announced || E.week > p.methodWeek) return; const e = E.entries[c];
    if (p.method !== 'internal') add(p.nfWeek, '🎤', `${p.nfName || _t("גמר ארצי")}`, c, E.week <= p.nfWeek && e && e.revealedArtist ? `🏆 ${e.artist}` : '');
    if (p.songWeek !== p.nfWeek && E.week <= p.artistWeek) add(p.songWeek, '🎵', _t("חשיפת השיר"), c, E.week <= p.songWeek && e && e.revealedSong ? `"${e.song}"` : '');
  });
  if (E.my && E.my.nfWeek && E.my.nfName) add(E.my.nfWeek, '🎤', E.my.nfName, me, E.my.nfResult && E.entries[me] ? `🏆 ${E.entries[me].artist}` : '');
  if (typeof SPIN_KEYS !== 'undefined') SPIN_KEYS.filter(k => spinIsOpen(k) && spinVis(k)).forEach(k => { const X = spinEd()[k]; add(spinWhen(k), SPIN[k].ic, SPIN[k].n, X && X.host, X && X.status === 'done' && X.top && X.top[0] ? `🏆 ${cname(X.top[0].c)}` : ''); });
  return ev.filter(e => e.w != null).sort((a, b) => b.w - a.w);
}

// ---------- רכיבים קטנים ----------
const fwC = c => `<span class="fw-c" data-cty="${c}">${flag(c)}<b>${esc(cname(c))}</b></span>`;
const fwMe = c => c === S.player || (S.dual && c === S.dual) ? 'mine' : '';
const fwTrend = d => d == null ? `<i class="fw-tr new">${_t("חדש")}</i>` : d > 0 ? `<i class="fw-tr up">▲${d}</i>` : d < 0 ? `<i class="fw-tr down">▼${-d}</i>` : '<i class="fw-tr">–</i>';
const fwBar = (p, max) => `<span class="fw-bar"><i style="width:${Math.max(1, Math.round(100 * p / (max || 100)))}%"></i></span>`;
const fwBox = (t, body, link, ln) => `<section class="fw-box"><h3>${t}${link ? `<a href="#fans/${link}">${ln || _t("הכול ◂")}</a>` : ''}</h3>${body}</section>`;
const fwEmpty = t => `<p class="fw-empty">${t}</p>`;
const fwSongOf = c => { const e = S.edition.entries[c]; return !e || !e.revealedArtist ? '' : `<bdi>${esc(e.artist)}${e.revealedSong && e.song ? ` – "${esc(e.song)}"` : ''}</bdi>`; };
const fwDate = w => { const d = weekDate(w); return d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' }); };
const fwEvRow = e => `<li class="${e.w > S.edition.week ? 'past' : e.w === S.edition.week ? 'now' : ''}"><time>${e.w === 0 ? fmtDate(finalDate(S.edition.year)) : fwDate(e.w)}</time><span>${e.ic}</span><div>${e.c ? fwC(e.c) : ''}<span>${esc(e.t)}</span>${e.done ? `<small>${esc(e.done)}</small>` : ''}</div></li>`;

// ---------- עמודי האתר ----------
const FW_TABS = [['', _t("ראשי")], ['odds', _t("סיכויים")], ['poll', _t("סקר")], ['mytop', _t("הטופ שלי")], ['songs', _t("שירים")], ['calendar', _t("לוח אירועים")], ['results', _t("תוצאות")], ['countries', _t("מדינות")], ['votes', _t("מי מצביעה למי")], ['records', _t("שיאים")]];
const FW_PAGES = {
  '': () => {
    const E = S.edition, od = fwOdds().slice(0, 8), po = fwPoll(), Y = fwYears()[0], nx = fwEvents().filter(e => e.w <= E.week && !e.done).slice(0, 6);
    const nw = S.news.filter(n => n.year === E.year && n.cat !== 'spin').slice(0, 7), lead = nw.find(n => n.c) || nw[0], P = participants();
    return `<div class="fw-stats"><div><b>${P.length}</b><small>${_t("מדינות אישרו")}</small></div><div><b>${Object.values(E.entries).filter(mkKnown).length}</b><small>${_t("שירים יצאו")}</small></div><div><b>${E.week || '🔴'}</b><small>${E.week ? _t("שבועות לגמר") : _t("שבוע התחרות")}</small></div><div><b>${esc(E.hostCity || '?')}</b><small>${esc(cname(E.host))}</small></div></div>
    <div class="fw-cols"><div>
      ${lead ? `<a class="fw-lead" href="#news/${lead.id}">${lead.c ? flag(lead.c, 'xl') : `<span class="fw-ic">${(NEWS_CATS[lead.cat] || {}).icon || '📰'}</span>`}<div><h2>${esc(lead.title)}</h2><p>${esc(lead.lead)}</p></div></a>` : ''}
      ${fwBox(_t("חדשות"), `<div class="fw-news">${nw.filter(n => n !== lead).map(n => `<a href="#news/${n.id}">${n.c ? flag(n.c) : `<span>${(NEWS_CATS[n.cat] || {}).icon || '📰'}</span>`}<span>${esc(n.title)}</span></a>`).join('') || fwEmpty(_t("אין עדיין חדשות"))}</div>`)}
      ${fwBox(_t("האירועים הבאים"), nx.length ? `<ul class="fw-ev">${nx.map(fwEvRow).join('')}</ul>` : fwEmpty(_t("אין אירועים קרובים.")), 'calendar')}
    </div><div>
      ${fwBox(_t("מי תנצח?"), od.length ? `<table class="fw-t">${od.map((r, i) => `<tr class="${fwMe(r.c)}"><td>${i + 1}</td><td>${fwC(r.c)}</td><td>${fwTrend(r.d)}</td><td class="n">${r.ch}%</td></tr>`).join('')}</table>` : fwEmpty(_t("הטבלה תיפתח כשיוכרז האמן הראשון.")), 'odds')}
      ${fwBox(_t("סקר האוהדים"), po.rows.length ? `<table class="fw-t">${po.rows.slice(0, 5).map((r, i) => `<tr class="${fwMe(r.c)}"><td>${i + 1}</td><td>${fwC(r.c)}</td><td class="n">${r.p}%</td></tr>`).join('')}</table>` : fwEmpty(_t("הסקר ייפתח כשיצא השיר הראשון.")), 'poll', _t("להצביע ◂"))}
      ${Y ? fwBox(_t("הזוכה האחרונה"), `<div class="fw-win" data-cty="${Y.winner}">${flag(Y.winner, 'xl')}<div><b>${esc(cname(Y.winner))} ${Y.year}</b><span><bdi>${esc(Y.artist)} – "${esc(Y.song)}"</bdi></span><small>${Y.points} ${_t("נקודות")}</small></div></div>`, 'results') : ''}
    </div></div>`;
  },
  odds: () => {
    const E = S.edition, R = fwOdds(), max = R[0] ? R[0].ch : 1;
    if (!R.length) return fwEmpty(_t("הטבלה תיפתח כשיוכרז האמן הראשון."));
    const up = R.filter(r => r.d > 0).sort((a, b) => b.d - a.d)[0], dn = R.filter(r => r.d < 0).sort((a, b) => a.d - b.d)[0];
    return `<p class="fw-intro">${_t("הסיכוי של כל מדינה לנצח. הטבלה מתעדכנת בכל שבוע לפי השיר, הביצוע והקידום.")}</p>
    ${up || dn ? `<div class="fw-movers">${up ? `<span>${_t("העולה של השבוע")} ${fwC(up.c)} ${fwTrend(up.d)}</span>` : ''}${dn ? `<span>${_t("היורדת של השבוע")} ${fwC(dn.c)} ${fwTrend(dn.d)}</span>` : ''}</div>` : ''}
    <div class="fw-scroll"><table class="fw-t big"><thead><tr><th>#</th><th>${_t("מדינה")}</th><th>${_t("שינוי")}</th><th>${_t("סיכוי לנצח")}</th><th class="n">${_t("יחס")}</th>${E.semis ? `<th class="n">${_t("לעלות לגמר")}</th>` : ''}<th>${_t("מגמה")}</th></tr></thead><tbody>
    ${R.map((r, i) => `<tr class="${fwMe(r.c)}"><td>${i + 1}</td><td>${fwC(r.c)}<small>${fwSongOf(r.c)}</small></td><td>${fwTrend(r.d)}</td><td class="w">${fwBar(r.ch, max)}<b>${r.ch}%</b></td><td class="n">${r.odds}</td>${E.semis ? `<td class="n">${r.auto ? _t("ישר לגמר") : r.q != null ? r.q + '%' : '–'}</td>` : ''}<td>${r.h.length > 1 ? sparkSVG(r.h.slice(-16).map(x => x[1]), { w: 90, h: 26 }) : ''}</td></tr>`).join('')}</tbody></table></div>`;
  },
  poll: () => {
    const P = fwPoll(), me = fwEd(), open = !fwLocked(); if (!P.rows.length) return fwEmpty(_t("הסקר ייפתח כשיצא השיר הראשון."));
    return `<p class="fw-intro">${_t("מי השיר האהוב עליך השנה? אפשר להחליף הצבעה עד הגמר.")} <b>${P.n.toLocaleString(LOCALE)}</b> ${_t("הצבעות")}</p>
    <div class="fw-poll">${P.rows.map((r, i) => `<div class="fw-pr ${me.fav === r.c ? 'on' : ''}"><span>${i + 1}</span><div>${fwC(r.c)}<small>${fwSongOf(r.c)}</small></div>${fwBar(r.p, P.rows[0].p)}<b>${r.p}%</b>${open ? `<button data-fw="fav" data-c="${r.c}" aria-label="${_t("להצביע ל")}${esc(cname(r.c))}">${me.fav === r.c ? _t("✔ הצבעת") : _t("להצביע")}</button>` : ''}</div>`).join('')}</div>`;
  },
  mytop: () => {
    const T = fwTop(), me = fwEd(), lock = fwLocked(), H = fw().hist, real = finalKnown() ? fwYears()[0].top.map(t => t.c) : null;
    if (!T.length) return fwEmpty(_t("הטופ ייפתח כשיצא השיר הראשון."));
    return `<p class="fw-intro">${_t("סדר/י את השירים מהאהוב ביותר. עשר הראשונות הן גם הניחוש שלך לגמר: מקום מדויק = 10 נקודות, בתוך העשירייה = 5, והזוכה הנכונה = עוד 20.")}</p>
    ${me.res ? `<div class="fw-score"><b>${me.res.pts}</b><span>${_t("נקודות מתוך 120")}<small>${me.res.exact} ${_t("מקומות מדויקים")} · ${me.res.inTop} ${_t("בתוך העשירייה")}${me.res.win ? ` · ${_t("ניחשת את הזוכה! 🏆")}` : ''}</small></span></div>` : lock ? `<p class="fw-note">${_t("🔒 הניחוש ננעל – הגמר כבר הוכרע.")}</p>` : ''}
    <div class="fw-row"><button data-fw="copy">${_t("📋 להעתיק את הטופ שלי")}</button>${lock ? '' : `<button data-fw="auto">${_t("📈 לסדר לפי הסיכויים")}</button>`}</div>
    <ol class="fw-top">${T.map((c, i) => `<li class="${i < 10 ? 'ten' : ''} ${fwMe(c)}"><span class="p">${i + 1}</span><div>${fwC(c)}<small>${fwSongOf(c)}</small></div>${real ? `<em>${real.includes(c) ? `${_t("בגמר: מקום")} ${real.indexOf(c) + 1}` : _t("לא בגמר")}</em>` : ''}${lock ? '' : `<span class="mv"><button data-fw="first" data-c="${c}" ${i ? '' : 'disabled'} aria-label="${_t("למקום הראשון")}">⤒</button><button data-fw="up" data-c="${c}" ${i ? '' : 'disabled'} aria-label="${_t("למעלה")}">▲</button><button data-fw="down" data-c="${c}" ${i < T.length - 1 ? '' : 'disabled'} aria-label="${_t("למטה")}">▼</button></span>`}</li>`).join('')}</ol>
    ${H.length ? fwBox(_t("הניחושים שלי בכל השנים"), `<table class="fw-t">${H.slice().reverse().map(h => `<tr><td>${h.year}</td><td>${h.exact} ${_t("מקומות מדויקים")}${h.win ? ' · 🏆' : ''}</td><td class="n">${h.pts}</td></tr>`).join('')}</table>`) : ''}`;
  },
  songs: () => {
    const E = S.edition, f = fwState.songs, sem = E.semis, F = [['all', _t("הכול")], ['out', _t("שירים שיצאו")], ...(sem ? [['1', _t("חצי גמר 1")], ['2', _t("חצי גמר 2")]] : []), ['auto', _t("ישר לגמר")]];
    const L = participants().filter(c => f === 'all' || (f === 'out' ? E.entries[c] && mkKnown(E.entries[c]) : f === 'auto' ? E.autoQ.includes(c) : sem && sem[f].includes(c))).sort((a, b) => cname(a).localeCompare(cname(b), LOCALE));
    return `<div class="fw-row">${F.map(([v, n]) => `<button class="${f === v ? 'on' : ''}" data-fw="songs" data-v="${v}">${n}</button>`).join('')}</div>
    <div class="fw-grid">${L.map(c => { const e = E.entries[c], k = e && mkKnown(e), kind = E.plan[c].kind; return `<div class="fw-song ${fwMe(c)}" data-cty="${c}">${flag(c, 'lg')}<div><b>${esc(cname(c))}</b>${kind === 'debut' ? `<i>${_t("בכורה")}</i>` : kind === 'return' ? `<i>${_t("חוזרת")}</i>` : ''}<span>${e && e.revealedArtist ? esc(e.artist) : _t("האמן עוד לא נבחר")}</span><small>${k ? `<bdi>"${esc(e.song)}"</bdi> · ${esc(GMAP[e.genre].n)} · ${esc(LMAP[e.lang].n)}` : _t("השיר עוד לא יצא")}</small></div></div>`; }).join('') || fwEmpty(_t("אין כאן מדינות עדיין."))}</div>`;
  },
  calendar: () => {
    const E = S.edition, ev = fwEvents(), nx = ev.filter(e => e.w <= E.week), old = ev.filter(e => e.w > E.week).reverse();
    return `<p class="fw-intro">${_t("גמרים ארציים, חשיפות שירים ותחרויות נוספות. אירועים מתווספים כשהמדינות מודיעות עליהם.")}</p>${fwBox(_t("מה הלאה"), nx.length ? `<ul class="fw-ev">${nx.map(fwEvRow).join('')}</ul>` : fwEmpty(_t("אין אירועים קרובים.")))}${old.length ? fwBox(_t("מה כבר היה"), `<ul class="fw-ev">${old.map(fwEvRow).join('')}</ul>`) : ''}`;
  },
  results: () => {
    const Y = fwYears(); if (!Y.length) return fwEmpty(_t("עוד אין תוצאות.")); const y = Y.find(h => h.year === fwState.year) || Y[0], ent = y.entries || {};
    const jt = y.top.some(t => t.jury != null), out = Object.entries(y.semi || {}).filter(([, s]) => !s.q).sort((a, b) => a[1].semi - b[1].semi || a[1].place - b[1].place);
    const song = c => ent[c] ? `<bdi>${esc(ent[c][0])} – "${esc(ent[c][1])}"</bdi>` : c === y.winner ? `<bdi>${esc(y.artist)} – "${esc(y.song)}"</bdi>` : '';
    return `<div class="fw-row">${Y.map(h => `<button class="${h === y ? 'on' : ''}" data-fw="year" data-v="${h.year}">${h.year}</button>`).join('')}</div>
    <h2>${y.hostCity ? `${esc(y.hostCity)} ` : ''}${y.year}</h2><p class="fw-intro">${_t("מארחת:")} ${fwC(y.host)} · ${(y.participants || []).length} ${_t("מדינות")}</p>
    <div class="fw-scroll"><table class="fw-t big"><thead><tr><th>#</th><th>${_t("מדינה")}</th><th class="n">${_t("נקודות")}</th>${jt ? `<th class="n">${_t("שופטים")}</th><th class="n">${_t("קהל")}</th>` : ''}</tr></thead><tbody>${y.top.map((t, i) => `<tr class="${i ? '' : 'first'} ${fwMe(t.c)}"><td>${i + 1}</td><td>${fwC(t.c)}<small>${song(t.c)}</small></td><td class="n"><b>${t.pts}</b></td>${jt ? `<td class="n">${t.jury}</td><td class="n">${t.tele}</td>` : ''}</tr>`).join('')}</tbody></table></div>
    ${out.length ? fwBox(_t("לא עלו לגמר"), `<table class="fw-t">${out.map(([c, s]) => `<tr class="${fwMe(c)}"><td>${fwC(c)}<small>${song(c)}</small></td><td class="n">${_t("חצי גמר")} ${s.semi} · ${_t("מקום")} ${s.place}</td></tr>`).join('')}</table>`) : ''}`;
  },
  countries: () => {
    const Y = fwYears(), A = {}, g = c => A[c] = A[c] || { c, apps: 0, wins: 0, pod: 0, fin: 0, pts: 0, sum: 0, best: 99, last: 0 };
    Y.forEach(h => { (h.participants || []).forEach(c => g(c).apps++); h.top.forEach((t, i) => { const a = g(t.c); a.fin++; a.pts += t.pts; a.sum += i + 1; a.best = Math.min(a.best, i + 1); if (i < 3) a.pod++; if (!i) { a.wins++; a.last = Math.max(a.last, h.year); } }); });
    const k = fwState.sort, val = a => k === 'avg' ? (a.fin ? -a.sum / a.fin : -99) : k === 'best' ? -a.best : a[k], cols = [['apps', _t("השתתפויות")], ['fin', _t("גמרים")], ['wins', _t("ניצחונות")], ['pod', _t("פודיומים")], ['best', _t("הכי טוב")], ['avg', _t("ממוצע")], ['pts', _t("נקודות")]];
    const L = Object.values(A).sort((a, b) => val(b) - val(a) || b.pts - a.pts);
    return `<p class="fw-intro">${_t("כל המדינות בכל השנים של המשחק. לחיצה על כותרת ממיינת, לחיצה על מדינה פותחת את הפרופיל שלה.")}</p><div class="fw-scroll"><table class="fw-t big"><thead><tr><th>#</th><th>${_t("מדינה")}</th>${cols.map(([v, n]) => `<th class="n"><button class="${k === v ? 'on' : ''}" data-fw="sort" data-v="${v}">${n}</button></th>`).join('')}</tr></thead><tbody>
    ${L.map((a, i) => `<tr class="${fwMe(a.c)}"><td>${i + 1}</td><td>${fwC(a.c)}${a.last ? `<small>${_t("ניצחון אחרון:")} ${a.last}</small>` : ''}</td><td class="n">${a.apps}</td><td class="n">${a.fin}</td><td class="n">${a.wins || '–'}</td><td class="n">${a.pod || '–'}</td><td class="n">${a.fin ? a.best : '–'}</td><td class="n">${a.fin ? (a.sum / a.fin).toFixed(1) : '–'}</td><td class="n">${a.pts}</td></tr>`).join('')}</tbody></table></div>`;
  },
  votes: () => {
    fwVotesSync(); const V = fw().votes, all = Object.keys(V).sort((a, b) => cname(a).localeCompare(cname(b), LOCALE)); if (!all.length) return fwEmpty(_t("הנתונים יופיעו אחרי הגמר הראשון שלך."));
    const sel = V[fwState.vote] ? fwState.vote : V[S.player] ? S.player : all[0], gave = Object.entries(V[sel]).sort((a, b) => b[1] - a[1]).slice(0, 10), got = all.map(a => [a, V[a][sel] || 0]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const pairs = []; all.forEach((a, i) => all.slice(i + 1).forEach(b => { const x = V[a][b] || 0, y = V[b][a] || 0; if (x && y) pairs.push([a, b, Math.min(x, y), x + y]); })); pairs.sort((a, b) => b[2] - a[2] || b[3] - a[3]);
    const tb = L => L.length ? `<table class="fw-t">${L.map(([c, n], i) => `<tr class="${fwMe(c)}"><td>${i + 1}</td><td>${fwC(c)}</td><td class="w">${fwBar(n, L[0][1])}<b>${n}</b></td></tr>`).join('')}</table>` : fwEmpty(_t("אין נקודות."));
    return `<p class="fw-intro">${_t("כל הנקודות מהגמרים, שופטים וקהל יחד.")} ${_t("שנים בנתונים:")} ${fw().vy.length}</p><div class="fw-row"><label>${_t("מדינה")} <select data-fwsel="vote">${all.map(c => `<option value="${c}" ${c === sel ? 'selected' : ''}>${esc(cname(c))}</option>`).join('')}</select></label></div>
    <div class="fw-cols even">${fwBox(`${esc(cname(sel))} – ${_t("למי היא נותנת")}`, tb(gave))}${fwBox(`${esc(cname(sel))} – ${_t("ממי היא מקבלת")}`, tb(got))}</div>
    ${pairs.length ? fwBox(_t("החברות הכי טובות"), `<table class="fw-t">${pairs.slice(0, 10).map(([a, b, , s], i) => `<tr><td>${i + 1}</td><td>${fwC(a)} ⇄ ${fwC(b)}</td><td class="n">${s}</td></tr>`).join('')}</table>`) : ''}`;
  },
  records: () => {
    const Y = fwYears(), R = []; if (!Y.length) return fwEmpty(_t("עוד אין תוצאות."));
    const best = (f, dir = 1) => Y.map(h => [h, f(h)]).filter(x => x[1] != null).sort((a, b) => dir * (b[1] - a[1]))[0], add = (t, x, c, v) => { if (x) R.push([t, x[0].year, c(x[0]), v(x)]); }, win = h => h.winner, pts = _t("נקודות");
    const mar = h => h.top[1] ? h.top[0].pts - h.top[1].pts : null;
    add(_t("הניקוד הגבוה ביותר"), best(h => h.points), win, x => `${x[1]} ${pts}`); add(_t("הזוכה עם הניקוד הנמוך ביותר"), best(h => h.points, -1), win, x => `${x[1]} ${pts}`);
    add(_t("הניצחון הכי גדול"), best(mar), win, x => `+${x[1]}`); add(_t("הניצחון הכי צמוד"), best(mar, -1), win, x => `+${x[1]}`); add(_t("הכי הרבה משתתפות"), best(h => (h.participants || []).length || null), h => h.host, x => `${x[1]} ${_t("מדינות")}`);
    const J = Y.filter(h => h.top[0] && h.top[0].jury != null), jw = J.filter(h => h.top.slice().sort((a, b) => b.jury - a.jury)[0].c === h.winner).length, tw = J.filter(h => h.top.slice().sort((a, b) => b.tele - a.tele)[0].c === h.winner).length;
    const nul = Y.flatMap(h => h.top.filter(t => !t.pts).map(t => [h.year, t.c])), hw = Y.filter(h => h.host === h.winner), gen = {}; Y.forEach(h => { const e = h.entries && h.entries[h.winner]; if (e && GMAP[e[2]]) gen[e[2]] = (gen[e[2]] || 0) + 1; });
    return `<div class="fw-scroll"><table class="fw-t big"><tbody>${R.map(([t, y, c, v]) => `<tr><td>${t}</td><td>${fwC(c)}<small>${y}</small></td><td class="n"><b>${v}</b></td></tr>`).join('')}</tbody></table></div>
    <div class="fw-cols even">${fwBox(_t("מי צדק?"), J.length ? `<p>${_t("השופטים בחרו בזוכה:")} <b>${jw}/${J.length}</b></p><p>${_t("הקהל בחר בזוכה:")} <b>${tw}/${J.length}</b></p>` : fwEmpty(_t("הנתונים יופיעו אחרי הגמר הראשון שלך.")))}
    ${fwBox(_t("הסגנונות המנצחים"), Object.keys(gen).length ? `<table class="fw-t">${Object.entries(gen).sort((a, b) => b[1] - a[1]).map(([x, n]) => `<tr><td>${esc(GMAP[x].n)}</td><td class="n">${n}</td></tr>`).join('')}</table>` : fwEmpty(_t("הנתונים יופיעו אחרי הגמר הראשון שלך.")))}
    ${fwBox(_t("אפס נקודות בגמר"), nul.length ? nul.map(([y, c]) => `<p>${fwC(c)} ${y}</p>`).join('') : fwEmpty(_t("עוד אף מדינה לא סיימה עם אפס.")))}
    ${fwBox(_t("ניצחו בבית"), hw.length ? hw.map(h => `<p>${fwC(h.winner)} ${h.year}</p>`).join('') : fwEmpty(_t("אף מארחת לא ניצחה בבית עדיין.")))}</div>`;
  },
};
function renderFans(tab) {
  const t = FW_PAGES[tab] ? tab : '', E = S.edition;
  return `<div class="fw"><header class="fw-head"><a class="fw-logo" href="#fans"><span>12</span>${FW_NAME}</a><small>${_t("אתר המעריצים של התחרות")} · ${E.year}</small></header>
    <div class="fw-nav" role="navigation">${FW_TABS.map(([v, n]) => `<a class="${v === t ? 'on' : ''}" href="#fans${v ? '/' + v : ''}">${n}</a>`).join('')}</div>
    <div class="fw-body">${t ? `<h1>${FW_TABS.find(x => x[0] === t)[1]}</h1>` : ''}${E.cancelled ? `<p class="fw-note">${_t("🚫 המהדורה של השנה בוטלה.")}</p>` : ''}${FW_PAGES[t]()}</div></div>`;
}
ROUTES.splice(ROUTES.findIndex(r => r[0] === 'news') + 1, 0, ['fans', FW_NAME, '💫']);

// ---------- פעולות ----------
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-fw]'); if (!b || !S || b.disabled) return; ev.preventDefault(); ev.stopPropagation();
  const a = b.dataset.fw, c = b.dataset.c, v = b.dataset.v;
  if (a === 'fav') { fwEd().fav = c; save(); sfx.play('good'); }
  else if (a === 'up' || a === 'down' || a === 'first') { fwMove(c, a); sfx.play('click'); }
  else if (a === 'auto') { const o = fwOdds().map(r => r.c), T = fwEd(); T.top = fwTop().slice().sort((x, y) => (o.indexOf(x) + 1 || 99) - (o.indexOf(y) + 1 || 99)); T.touched = true; save(); }
  else if (a === 'copy') {
    const txt = `${_t("הטופ שלי")} ${S.edition.year}\n` + fwTop().slice(0, 10).map((x, i) => `${i + 1}. ${cname(x)} – ${S.edition.entries[x].artist}, "${S.edition.entries[x].song}"`).join('\n');
    const p = navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject(); p.then(() => toast(_t("📋 הטופ הועתק")), () => modal(`<h3>${_t("הטופ שלי")}</h3><textarea class="input" rows="12" readonly>${esc(txt)}</textarea><button class="btn" data-act="close">${_t("סגור")}</button>`)); return;
  }
  else if (a === 'songs') fwState.songs = v; else if (a === 'year') fwState.year = +v; else if (a === 'sort') fwState.sort = v;
  rerender();
  // הפוקוס נשאר על אותו כפתור אחרי הציור מחדש
  const nb = [...document.querySelectorAll('[data-fw]')].find(x => x.dataset.fw === a && x.dataset.c === c && x.dataset.v === v); if (nb) nb.focus({ preventScroll: true });
}, true);
document.addEventListener('change', ev => { if (ev.target.dataset && ev.target.dataset.fwsel === 'vote') { fwState.vote = ev.target.value; rerender(); } });

// ---------- חיבורים לכל המשחק ----------
{
  // כפתור "שבוע הבא" בסרגל העליון, בכל עמוד, והעמוד הפעיל תמיד נראה בתפריט
  const _rt = renderTop;
  renderTop = function (p) {
    _rt.apply(this, arguments);
    const E = S.edition, pill = $('#topbar .weekpill');
    if (pill) pill.insertAdjacentHTML('afterend', E.cancelled ? '' : E.week > 0 ? `<button class="btn primary sm wk-next" data-act="advance" title="${_t("עבור לשבוע הבא ◂")} (N)">${_t("לשבוע הבא")} ${IS_EN ? '▸' : '◂'}</button>` : route().p !== 'contest' ? `<a class="btn primary sm wk-next" href="#contest">${_t("לתחרות ✨")}</a>` : '');
    const nav = $('#topbar nav'), on = nav && nav.querySelector('a.on');
    if (on) { const n = nav.getBoundingClientRect(), r = on.getBoundingClientRect(); nav.scrollLeft += r.left + r.width / 2 - n.left - n.width / 2; }
  };
  const _r = render; render = function () { const x = _r.apply(this, arguments); fwCheckScore(); return x; };
}
