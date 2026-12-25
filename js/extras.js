// ===== תוספות: הישגים, פרופיל מדינה, היסטוריה מורחבת, מומנטום, מדריך =====

// ---------- הישגים ----------
const ACHS = [
  { id: 'confirm', i: '✅', n: _t("אנחנו בפנים!"), d: _t("אשר השתתפות באירוויזיון") },
  { id: 'debut', i: '🌱', n: _t("הופעת בכורה"), d: _t("השתתף לראשונה עם המדינה שלך") },
  { id: 'hostcity', i: '🏙️', n: _t("עיר מארחת"), d: _t("בחר עיר ואולם לאירוח") },
  { id: 'transfer', i: '🤝', n: _t("מסירת לפיד"), d: _t("העבר את האירוח למדינה אחרת") },
  { id: 'nf', i: '📺', n: _t("הגמר הארצי"), d: _t("בחר נציג דרך גמר ארצי") },
  { id: 'internal', i: '🎼', n: _t("בחירה פנימית"), d: _t("בחר אמן ושיר בעצמך") },
  { id: 'viral', i: '🔥', n: _t("ויראלי!"), d: _t("קמפיין קידום שהפך לוויראלי") },
  { id: 'perfect', i: '🌟', n: _t("הופעה מושלמת"), d: _t("קבל דירוג \"מושלם\" בהופעת מעריצים") },
  { id: 'tour', i: '✈️', n: _t("סיבוב הופעות"), d: _t("הופע ב-4 מסיבות מעריצים במהדורה אחת") },
  { id: 'spender', i: '💸', n: _t("בלי חשבון"), d: _t("הוצא 80% מתקציב הקידום") },
  { id: 'qual', i: '🎫', n: _t("כרטיס לגמר"), d: _t("עלה מחצי הגמר לגמר הגדול") },
  { id: 'top10', i: '🔟', n: _t("עשירייה הפותחת"), d: _t("סיים בטופ 10 בגמר") },
  { id: 'podium', i: '🥉', n: _t("על הפודיום"), d: _t("סיים בטופ 3 בגמר") },
  { id: 'win', i: '🏆', n: _t("ניצחון!"), d: _t("זכה באירוויזיון") },
  { id: 'double', i: '👑', n: _t("דאבל"), d: _t("זכה פעמיים") },
  { id: 'juryfav', i: '⚖️', n: _t("אהוב השופטים"), d: _t("מקום 1 בהצבעת השופטים בגמר") },
  { id: 'telefav', i: '📱', n: _t("אהוב הקהל"), d: _t("מקום 1 בהצבעת הקהל בגמר") },
  { id: 'nulpoints', i: '🥶', n: _t("אפס קהל"), d: _t("0 נקודות מהקהל בגמר") },
  { id: 'voted', i: '🗳️', n: _t("ה-12 שלי"), d: _t("הצבע 12 נקודות בתוכנית חיה") },
  { id: 'kingmaker', i: '🎯', n: _t("מלך-מלכים"), d: _t("ה-12 שלך בגמר הלכו לזוכה") },
  { id: 'reader', i: '📚', n: _t("תולעת חדשות"), d: _t("קרא 50 כתבות") },
  { id: 'veteran', i: '🎖️', n: _t("ותיק"), d: _t("השלם 3 מהדורות") },
  { id: 'comeback', i: '🔄', n: _t("הקאמבק"), d: _t("חזור לתחרות אחרי שנה בחוץ") },
  { id: 'hostdone', i: '🏟️', n: _t("המארחים"), d: _t("ארח מהדורה שלמה") },
  { id: 'hoststar', i: '🎬', n: _t("מפיק-על"), d: _t("סיים אירוח עם ציון 80 ומעלה") },
  { id: 'diplomat', i: '✉️', n: _t("דיפלומט"), d: _t("מדינה נענתה להזמנה שלך") },
  { id: 'crisis', i: '🧯', n: _t("כיבוי שריפות"), d: _t("טפל במשבר אירוח") },
  { id: 'press', i: '🎙️', n: _t("מול המיקרופונים"), d: _t("השתתף במסיבת עיתונאים") },
  { id: 'rehearse', i: '🎭', n: _t("חזרה מושלמת"), d: _t("קבל חזרה מושלמת על הבמה") },
  { id: 'award', i: '🏅', n: _t("זוכה פרס"), d: _t("זכה באחד מפרסי התחרות") },
  { id: 'rival', i: '⚔️', n: _t("מנצח הדו-קרב"), d: _t("סיים מעל היריבה שלך") },
  { id: 'cancelled', i: '🚫', n: _t("השנה שלא הייתה"), d: _t("חווה מהדורה שבוטלה") },
  { id: 'quitter', i: '🚪', n: _t("פרישה"), d: _t("פרוש מהתחרות") },
  { id: 'stage90', i: '🎤', n: _t("בעלים של הבמה"), d: _t("קבל 90% ומעלה בהופעה חיה") },
  { id: 'hook85', i: '🎹', n: _t("תולעת אוזניים"), d: _t("הלחן מנגינה עם ציון 85 ומעלה") },
  { id: 'oracle', i: '🔮', n: _t("נביא התחרות"), d: _t("נחש נכון לפחות 8 מדינות שעולות לגמר") },
  { id: 'crazy', i: '🤯', n: _t("אמרתי לכם!"), d: _t("הבטח לנצח – ותנצח") },
];
const AMAP = Object.fromEntries(ACHS.map(a => [a.id, a]));

function achConds() {
  const E = S.edition, me = S.player, my = E && E.my, H = S.history, mine = H.filter(h => h.my);
  const pl = E && E.plan[me];
  const parties = E && E.parties ? E.parties.filter(p => p.result) : [];
  const finals = H.filter(h => h.top && h.top.some(t => t.c === me));
  const finRank = (h, k) => h.top.slice().sort((a, b) => b[k] - a[k]).findIndex(t => t.c === me) + 1;
  return {
    confirm: pl && pl.decision === 'yes' && E.host !== me,
    debut: pl && pl.decision === 'yes' && pl.kind === 'debut',
    hostcity: E && E.host === me && E.hostCity,
    transfer: E && E.transferredFrom === me,
    nf: my && my.method && my.method !== 'internal' && my.nfResult,
    internal: my && my.method === 'internal' && E.entries[me] && E.entries[me].song,
    viral: my && my.promo && my.promo.viral,
    perfect: parties.some(p => p.result.rating === 'perfect'),
    tour: parties.length >= 4,
    spender: my && my.budget != null && typeof PROMO_BUDGET !== 'undefined' && my.budget <= PROMO_BUDGET * .2,
    qual: H.some(h => h.mySemiPlace && h.mySemiPlace.q) || (E && semiPlace(me) && semiPlace(me).q),
    top10: H.some(h => h.myPlace && h.myPlace <= 10),
    podium: H.some(h => h.myPlace && h.myPlace <= 3),
    win: H.some(h => h.winner === me),
    double: H.filter(h => h.winner === me).length >= 2,
    juryfav: finals.some(h => finRank(h, 'jury') === 1),
    telefav: finals.some(h => finRank(h, 'tele') === 1),
    nulpoints: finals.some(h => h.top.find(t => t.c === me).tele === 0),
    voted: H.some(h => h.myVote) || (E && E.show && ['sf1', 'sf2', 'final'].some(k => E.show[k] && E.show[k].myVote)),
    kingmaker: H.some(h => h.myVote && h.myVote === h.winner),
    reader: Object.keys(S.readNews || {}).length >= 50,
    veteran: mine.length >= 3,
    comeback: pl && pl.decision === 'yes' && pl.kind === 'return' && S.counts[me] > 0,
    hostdone: H.some(h => h.hostScore != null),
    hoststar: H.some(h => h.hostScore >= 80),
    diplomat: E && E.hostOps && Object.values(E.hostOps.invited || {}).includes('yes'),
    crisis: E && E.hostOps && (E.hostOps.crises || []).some(c => c.done && !c.bad),
    press: E && (E.press || []).length > 0,
    rehearse: E && E.reh && Object.values(E.reh).some(r => r.res === 'great'),
    award: H.some(h => h.awards && Object.values(h.awards).includes(me)),
    rival: H.some(h => h.rivalWon) || (E && E.rivalWon),
    cancelled: (S.cancelled || []).length > 0 || (E && E.cancelled),
    stage90: S.fun && S.fun.stage >= 90, hook85: S.fun && S.fun.hook >= 85, oracle: S.fun && S.fun.oracle >= 8, crazy: S.fun && S.fun.crazy,
    quitter: pl && pl.decision === 'no' && pl.announced,
  };
}
let achBusy = false;
function checkAch() {
  if (!S || !S.edition || achBusy) return;
  S.ach = S.ach || {};
  let conds; try { conds = achConds(); } catch (e) { return; }
  const fresh = ACHS.filter(a => !S.ach[a.id] && conds[a.id]);
  if (!fresh.length) return;
  fresh.forEach(a => S.ach[a.id] = S.edition.year);
  save();
  fresh.forEach((a, i) => setTimeout(() => {
    toast(`<div class="ach-toast"><span>${a.i}</span><div><small>${_t("הישג חדש!")}</small><b>${esc(a.n)}</b></div></div>`, 'ach');
    if (typeof sfx !== 'undefined') sfx.play('good');
  }, 400 + i * 900));
}
function achGrid() {
  S.ach = S.ach || {};
  const got = ACHS.filter(a => S.ach[a.id]).length;
  return `<section class="card">
    <div class="card-head"><h3>${_t("🏅 הישגים")}</h3><span class="muted">${got} ${_t("מתוך")} ${ACHS.length}</span></div>
    <div class="pb ach-pb"><span style="width:${Math.round(100 * got / ACHS.length)}%"></span></div>
    <div class="ach-grid">${ACHS.map(a => `<div class="ach ${S.ach[a.id] ? 'on' : ''}" title="${esc(a.d)}"><span class="ai">${S.ach[a.id] ? a.i : '🔒'}</span><b>${esc(a.n)}</b><small>${esc(a.d)}${S.ach[a.id] ? ` · ${S.ach[a.id]}` : ''}</small></div>`).join('')}</div>
  </section>`;
}

// ---------- גרפים קטנים ----------
function sparkSVG(vals, { w = 320, h = 80, invert = false, max = null, min = null } = {}) {
  if (vals.length < 2) return '';
  const hi = max != null ? max : Math.max(...vals), lo = min != null ? min : Math.min(...vals), span = hi - lo || 1;
  const pts = vals.map((v, i) => [i * (w - 12) / (vals.length - 1) + 6, invert ? 6 + (v - lo) / span * (h - 12) : h - 6 - (v - lo) / span * (h - 12)]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const last = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    <defs><linearGradient id="spg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--pink)" stop-opacity=".45"/><stop offset="1" stop-color="var(--pink)" stop-opacity="0"/></linearGradient></defs>
    <path d="${d} L${last[0]} ${h} L${pts[0][0]} ${h} Z" fill="url(#spg)"/>
    <path d="${d}" fill="none" stroke="var(--pink)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    <circle cx="${last[0]}" cy="${last[1]}" r="4" fill="#fff"/>
  </svg>`;
}

// ---------- מומנטום בלוח הבקרה ----------
function momentumCard() {
  const E = S.edition, me = S.player;
  if (!playerIn() || !E.entries[me] || !E.entries[me].song) return '';
  const hist = (E.oddsHist || []).slice(-20);
  const now = typeof expectedRank === 'function' ? expectedRank() : null;
  if (!now || !now.rank) return '';
  const prev = hist.length >= 2 ? hist[hist.length - 2].rank : null;
  const delta = prev ? prev - now.rank : 0;
  const mood = now.rank === 1 ? _t("פייבוריטית מוחלטת 🔥") : now.rank <= 3 ? _t("בצמרת ההימורים") : now.rank <= 10 ? _t("בתוך העשירייה") : now.rank <= 20 ? _t("באמצע הטבלה") : _t("אאוטסיידרית");
  return `<section class="card momentum">
    <div class="card-head"><h3>${_t("📈 המומנטום שלך")}</h3><span class="muted">${_t("לפי ניתוח המהמרים")}</span></div>
    <div class="mom-row">
      <div class="mom-big"><small>${_t("מקום צפוי")}</small><b>${now.rank}</b><span>${_t("מתוך")} ${now.n}</span></div>
      <div class="mom-chart">${hist.length >= 2 ? sparkSVG(hist.map(x => x.rank), { invert: true, min: 1 }) : `<p class="muted">${_t("הגרף יתמלא שבוע אחרי שבוע ככל שתתקדם.")}</p>`}</div>
      <div class="mom-side"><b>${esc(mood)}</b>${delta ? `<span class="${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '▲' : '▼'} ${Math.abs(delta)} ${_t("מקומות השבוע")}</span>` : `<span class="muted">${_t("ללא שינוי")}</span>`}
      <button class="btn sm" data-act="goto" data-p="promo">${_t("🚀 לשפר סיכויים")}</button></div>
    </div>
  </section>`;
}

// ---------- פרופיל מדינה ----------
function countryStats(c) {
  const H = S.history;
  const rows = H.filter(h => (h.participants || []).includes(c)).map(h => {
    const fi = h.top.findIndex(t => t.c === c);
    const sp = h.semi && h.semi[c];
    return { h, final: fi >= 0 ? fi + 1 : null, pts: fi >= 0 ? h.top[fi].pts : null, semi: sp, entry: h.entries && h.entries[c] };
  });
  const wins = H.filter(h => h.winner === c).length;
  const finals = rows.filter(r => r.final);
  return {
    rows, wins, apps: rows.length, finals: finals.length,
    best: finals.length ? Math.min(...finals.map(r => r.final)) : null,
    avg: finals.length ? (finals.reduce((a, r) => a + r.final, 0) / finals.length).toFixed(1) : null,
    hosted: H.filter(h => h.host === c).length,
    pts: finals.reduce((a, r) => a + r.pts, 0),
  };
}
function renderCountry(c) {
  if (!c || !CMAP[c]) return `<div class="empty">${_t("מדינה לא נמצאה")}</div>`;
  const E = S.edition, me = S.player, info = CMAP[c], st = countryStats(c), e = E.entries[c], pl = E.plan[c];
  const status = c === me ? (playerIn() ? _t("משתתפת (אתה!)") : pl && pl.decision === 'no' ? _t("פרשה") : _t("טרם אישרה")) :
    E.host === c ? _t("משתתפת כמארחת") : !pl || !pl.announced ? (pl && pl.stage && typeof STAGES !== 'undefined' && STAGES[pl.stage] ? STAGES[pl.stage].ic + ' ' + STAGES[pl.stage].n : _t("טרם הודיעה")) : pl.decision === 'yes' ? ({ continue: _t("ממשיכה להשתתף"), debut: _t("הופעת בכורה!"), return: _t("חוזרת לתחרות") }[pl.kind] || _t("משתתפת")) : _t("לא משתתפת");
  const big5 = E.big5.includes(c), host = E.host === c;
  const news = S.news.filter(n => n.c === c).slice(0, 8);
  const odds = (E.odds || []).findIndex(o => (o.c || o) === c);
  const friends = (typeof FRIEND_GROUPS !== 'undefined' ? FRIEND_GROUPS : []).filter(g => g.includes(c)).flat().filter(x => x !== c && CMAP[x]);
  return `<div class="country-hero">
    ${flag(c, 'hero')}
    <div><div class="eyebrow">${esc(REGION_NAMES[info.r] || '')} ${_t("· בירה:")} ${esc(info.cap || '')}</div><h1>${esc(info.n)}</h1>
      <div class="tags">${host ? `<span class="tag gold">${_t("🏟️ המארחת")}</span>` : ''}${big5 ? `<span class="tag pink">${_t("⭐ ביג 5")}</span>` : ''}${c === me ? `<span class="tag cyan">${_t("🎮 המדינה שלך")}</span>` : ''}<span class="tag">${esc(status)}</span></div></div>
  </div>
  <div class="stats-row">
    <div class="stat"><small>${_t("השתתפויות")}</small><b>${(S.counts[c] || 0) + (pl && pl.decision === 'yes' ? 1 : 0)}</b></div>
    <div class="stat"><small>${_t("ניצחונות")}</small><b>${st.wins}</b></div>
    <div class="stat"><small>${_t("גמרים")}</small><b>${st.finals}</b></div>
    <div class="stat"><small>${_t("מקום הכי טוב")}</small><b>${st.best || '—'}</b></div>
    <div class="stat"><small>${_t("ממוצע בגמר")}</small><b>${st.avg || '—'}</b></div>
    <div class="stat"><small>${_t("אירחה")}</small><b>${st.hosted + (host ? 1 : 0)}</b></div>
  </div>
  <div class="grid g2">
    <section class="card">
      <h3>${_t("🎤 השנה (")}${E.year})</h3>
      ${e && e.song ? `<div class="entry-mini"><b>${esc(e.artist)}</b> – "${esc(e.song)}"<div class="muted">${esc((GMAP[e.genre] || {}).n || e.genre || '')}${e.lang && LMAP[e.lang] ? ' · ' + esc(LMAP[e.lang].n) : ''}</div></div>` : `<p class="muted">${pl && pl.decision === 'yes' ? _t("הנציג עדיין לא נבחר.") : _t("אין נציג השנה.")}</p>`}
      ${odds >= 0 ? `<p>${_t("מקום")} ${odds + 1} ${_t("ביחסי ההימורים")}</p>` : ''}
      ${c !== me && playerIn() ? `<p class="muted">${friends.length ? `${_t("שכנות מצביעות:")} ${friends.slice(0, 6).map(cchip).join(' ')}` : ''}</p>` : ''}
    </section>
    <section class="card">
      <h3>${_t("📰 חדשות על")} ${esc(info.n)}</h3>
      ${news.length ? `<div class="news-mini">${news.map(newsRow).join('')}</div>` : `<p class="muted">${_t("אין עדיין חדשות.")}</p>`}
      <button class="btn ghost sm" data-act="newsOfCountry" data-v="${c}">${_t("לכל החדשות ←")}</button>
    </section>
  </div>
  <section class="card">
    <h3>${_t("📜 היסטוריה בתחרות")}</h3>
    ${st.rows.length ? `${st.rows.length >= 2 && st.finals >= 2 ? `<div class="hist-chart">${sparkSVG(st.rows.map(r => r.final || 30), { invert: true, min: 1, h: 90 })}<small class="muted">${_t("מקום בגמר לאורך השנים (למעלה = טוב יותר)")}</small></div>` : ''}
    <table class="tbl"><thead><tr><th>${_t("שנה")}</th><th>${_t("נציג")}</th><th>${_t("חצי גמר")}</th><th>${_t("גמר")}</th><th>${_t("נק׳")}</th></tr></thead><tbody>
    ${st.rows.slice().reverse().map(r => `<tr class="${r.final === 1 ? 'win' : ''}"><td>${r.h.year}</td><td>${r.entry ? `${esc(r.entry[0])} – "${esc(r.entry[1])}"` : '—'}</td><td>${r.semi ? `${r.semi.place} ${_t("(חצי")} ${r.semi.semi})${r.semi.q ? ' ✓' : ''}` : r.final ? _t("עלייה ישירה") : '—'}</td><td>${r.final ? (r.final === 1 ? '🏆 1' : r.final) : '—'}</td><td>${r.pts != null ? r.pts : '—'}</td></tr>`).join('')}
    </tbody></table>` : `<p class="muted">${_t("עדיין אין היסטוריה – סיים מהדורה כדי לראות תוצאות.")}</p>`}
  </section>`;
}

// ---------- היסטוריה מורחבת ----------
function renderHistory2() {
  const H = S.history, me = S.player;
  const wins = {}; H.forEach(h => wins[h.winner] = (wins[h.winner] || 0) + 1);
  const board = Object.entries(wins).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const mine = H.filter(h => h.my);
  const places = mine.map(h => h.myPlace).filter(Boolean);
  const bestH = H.slice().sort((a, b) => b.points - a.points)[0];
  const career = `<section class="card career">
    <div class="card-head"><h3>${_t("🎮 הקריירה שלך –")} ${esc(cname(me))}</h3></div>
    <div class="stats-row">
      <div class="stat"><small>${_t("מהדורות")}</small><b>${mine.length}</b></div>
      <div class="stat"><small>${_t("ניצחונות")}</small><b>${wins[me] || 0}</b></div>
      <div class="stat"><small>${_t("מקום הכי טוב")}</small><b>${places.length ? Math.min(...places) : '—'}</b></div>
      <div class="stat"><small>${_t("ממוצע בגמר")}</small><b>${places.length ? (places.reduce((a, b) => a + b, 0) / places.length).toFixed(1) : '—'}</b></div>
      <div class="stat"><small>${_t("הגיע לגמר")}</small><b>${places.length}/${mine.length}</b></div>
    </div>
    ${places.length >= 2 ? `<div class="hist-chart">${sparkSVG(mine.map(h => h.myPlace || 30), { invert: true, min: 1, h: 90 })}</div>` : ''}
  </section>`;
  const records = H.length ? `<div class="grid g2">
    <section class="card"><h3>${_t("🥇 טבלת הזכיות")}</h3>
      <div class="wins-board">${board.map(([c, n], i) => `<div class="wb-row" data-cty="${c}"><span class="wb-i">${i + 1}</span>${flag(c)}<b>${esc(cname(c))}</b><i style="width:${Math.round(100 * n / board[0][1])}%"></i><span class="wb-n">${n}</span></div>`).join('')}</div>
    </section>
    <section class="card"><h3>${_t("📊 שיאים")}</h3>
      <ul class="rec-list">
        ${bestH ? `<li>${_t("🔝 הניקוד הגבוה ביותר:")} ${cchip(bestH.winner)} <b>${bestH.points}</b> ${_t("נק׳ (")}${bestH.year})</li>` : ''}
        <li>${_t("🌍 מספר מדינות שהשתתפו אי פעם:")} <b>${S.ever.length}</b></li>
        <li>${_t("📈 ממוצע משתתפות במהדורה:")} <b>${(H.reduce((a, h) => a + (h.participants || []).length, 0) / H.length).toFixed(1)}</b></li>
        ${(() => { const hosts = {}; H.forEach(h => hosts[h.host] = (hosts[h.host] || 0) + 1); const t = Object.entries(hosts).sort((a, b) => b[1] - a[1])[0]; return t ? `<li>${_t("🏟️ אירחה הכי הרבה:")} ${cchip(t[0])} <b>${t[1]}</b></li>` : ''; })()}
      </ul>
    </section>
  </div>` : '';
  return `<div class="page-title"><h1>${_t("🏆 היסטוריה")}</h1><p class="muted">${_t("לחץ על מדינה כדי לראות את הפרופיל שלה")}</p></div>
  ${career}${records}${achGrid()}
  ${(S.cancelled || []).length ? `<section class="card"><h3>${_t("🚫 מהדורות שבוטלו")}</h3><div class="hact-list">${S.cancelled.slice().reverse().map(x => `<div class="hact"><span>${flag(x.host)}</span><div><b>${x.year} · ${esc(x.hostCity || cname(x.host))}</b><small>${_t("בוטלה")} ${x.week} ${_t("שבועות לפני הגמר –")} ${esc(x.reason)}${x.my ? ` ${_t("· הנציג שלך היה")} ${esc(x.my.artist)}` : ''}</small></div></div>`).join('')}</div></section>` : ''}
  ${H.slice().reverse().map(h => `<section class="card hist">
    <div class="hist-head">${flag(h.winner, 'xl')}<div><div class="eyebrow">${h.year} · ${esc(h.hostCity || '')}, ${esc(cname(h.host))}</div><h2 data-cty="${h.winner}" class="clickable">${esc(cname(h.winner))}</h2><div>${esc(h.artist)} – "${esc(h.song)}" · <b>${h.points}</b> ${_t("נקודות")}</div>
    ${h.my ? `<div class="muted">${_t("אתה (")}${esc(cname(me))}): ${esc(h.my.artist)} – ${h.myPlace ? `${_t("מקום")} ${h.myPlace} ${_t("בגמר")}` : h.mySemiPlace ? `${_t("מקום")} ${h.mySemiPlace.place} ${_t("בחצי גמר")} ${h.mySemiPlace.semi}` : ''}</div>` : ''}</div></div>
    <div class="hist-top">${h.top.slice(0, 10).map((t, i) => `<span data-cty="${t.c}" class="${t.c === me ? 'me' : ''}">${i + 1}. ${flag(t.c)} ${esc(cname(t.c))} <b>${t.pts}</b></span>`).join('')}</div>
  </section>`).join('') || `<section class="card"><p class="muted">${_t("עדיין לא הסתיימה אף מהדורה. אחרי הגמר הראשון יופיעו כאן התוצאות.")}</p></section>`}`;
}

// ---------- מדריך ----------
const TUT = [
  ['🎤', _t("ברוך הבא לאירוויזיון!"), _t("אתה ראש המשלחת של המדינה שלך. התחרות מתחילה 48 שבועות לפני הגמר – ואתה מחליט מתי להתקדם בזמן עם הכפתור \"שבוע הבא\".")],
  ['✅', _t("קודם כל – לאשר השתתפות"), _t("עד שלא תאשר, המדינה שלך לא משתתפת. אפשר גם לפרוש (עד שבוע 22). את זה עושים בעמוד \"המשלחת שלי\".")],
  ['📺', _t("לבחור שיר"), _t("בחירה פנימית – אתה בוחר אמן, שיר, ז׳אנר ושם. או גמר ארצי עם שם באנגלית – הציבור בוחר בשבילך.")],
  ['🚀', _t("להגדיל את הסיכויים"), _t("בעמוד \"קידום\": קליפים, טיקטוק, רדיו, מאמן קולי, ומסיבות מעריצים ברחבי אירופה. כל אחד מעלה את הסיכוי לנצח – אבל התקציב מוגבל!")],
  ['📰', _t("לעקוב אחרי החדשות"), _t("כל החלטה – שלך ושל המדינות האחרות – הופכת לכתבה. לחץ על שם של מדינה כדי לראות את הפרופיל שלה.")],
  ['🏟️', _t("אם אתה המארחת"), _t("בעמוד \"אירוח\" יש מטה הפקה: במה, מנחים, מופע ביניים, כרטיסים, משברים והזמנת מדינות. בסוף מקבלים ציון אירוח!")],
  ['✨', _t("ערב התחרות"), _t("הגרלת סדר הופעה, חצאי גמר, ו-30 שניות לתת 12 נקודות. בגמר – קודם השופטים, ואז הקהל. קיצורים: N = שבוע הבא, 1-8 = מעבר בין עמודים, רווח = הבא בתוכנית. בהצלחה! 🏆")],
];
function showTutorial(i = 0) {
  const t = TUT[i];
  modal(`<div class="tut">
    <div class="tut-ico">${t[0]}</div><h2>${esc(t[1])}</h2><p>${esc(t[2])}</p>
    <div class="tut-dots">${TUT.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="modal-actions">
      ${i < TUT.length - 1 ? `<button class="btn primary" data-act="tut" data-v="${i + 1}">${_t("הבא ←")}</button><button class="btn ghost" data-act="tutEnd">${_t("דלג")}</button>` : `<button class="btn primary" data-act="tutEnd">${_t("יאללה, מתחילים! 🚀")}</button>`}
      ${i > 0 ? `<button class="btn ghost" data-act="tut" data-v="${i - 1}">${_t("→ הקודם")}</button>` : ''}
    </div></div>`);
}

function onExtraAction(a, b) {
  switch (a) {
    case 'sound': setSound(!SND.on); if (SND.on) sfx.play('good'); renderTop(route().p); toast(SND.on ? _t("🔊 הסאונד הופעל") : _t("🔇 הסאונד כובה")); if (SND.on && route().p === 'contest') afterShowRender(); return true;
    case 'help': showTutorial(0); return true;
    case 'tut': showTutorial(+b.dataset.v); return true;
    case 'tutEnd': S.tutDone = 1; save(); closeModal(); return true;
    case 'newsOfCountry': newsFilter.country = b.dataset.v; newsFilter.cat = 'all'; newsFilter.limit = 30; go('news'); return true;
  }
  return false;
}
