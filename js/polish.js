// ===== שיפורים לכל המשחק: חיפוש מהיר (Ctrl+K), סיכום שבועי בלוח הבקרה, כפתור "למעלה", כותרת חלון חיה =====

// ---------- 🔎 חיפוש מהיר ----------
let _qs = { q: '', i: 0, items: [] };
function qsItems(q) {
  const t = q.trim(), out = [], has = s => !t || String(s).includes(t);
  const RT = typeof navRoutes === 'function' ? navRoutes() : ROUTES;
  RT.forEach(([id, n, ic], i) => { if (has(n)) out.push({ ic, t: n, sub: `${_t("עמוד · מקש")} ${i + 1}`, go: id }); });
  if (typeof SPIN_KEYS !== 'undefined' && has(_t("תחרויות נוספות"))) out.push({ ic: '🌐', t: _t("תחרויות נוספות"), sub: _t("עמוד"), go: 'spin' });
  if (S.edition.week > 0 && has(_t("שבוע הבא"))) out.push({ ic: '⏭️', t: _t("לעבור לשבוע הבא"), sub: _t("פעולה · מקש N"), act: () => doAdvance(false) });
  if (has(_t("לכתוב כתבה"))) out.push({ ic: '✍️', t: _t("לכתוב כתבה"), sub: _t("פעולה"), go: 'news/write' });
  if (t) {
    COUNTRIES.filter(x => cname(x.c).includes(t)).slice(0, 6).forEach(x => {
      const r = oddsRank(x.c), pl = S.edition.plan[x.c];
      out.push({ flag: x.c, t: cname(x.c), sub: `${_t("מדינה")}${r ? ` ${_t("· מקום")} ${r} ${_t("בהימורים")}` : ''}${pl && pl.decision === 'no' ? _t(" · לא משתתפת") : ''}`, go: 'country/' + x.c });
    });
    Object.entries(S.edition.entries || {}).filter(([, e]) => (e.revealedArtist && e.artist && e.artist.includes(t)) || (e.revealedSong && e.song && e.song.includes(t))).slice(0, 4)
      .forEach(([c, e]) => out.push({ flag: c, t: `${e.revealedArtist ? e.artist : ''}${e.revealedSong && e.song ? ` – "${e.song}"` : ''}`, sub: `${_t("אמן/שיר ·")} ${cname(c)}`, go: 'country/' + c }));
    S.news.filter(n => n.title.includes(t)).slice(0, 6).forEach(n => out.push({ ic: NEWS_CATS[n.cat] ? NEWS_CATS[n.cat].icon : '📰', t: n.title, sub: `${_t("כתבה ·")} ${n.year}${S.readNews[n.id] ? '' : ' · 🆕'}`, go: 'news/' + n.id }));
  }
  return out.slice(0, 14);
}
function qsOpen() {
  if (!S) return;
  _qs = { q: '', i: 0, items: qsItems('') };
  modal(`<div class="qs"><input id="qsIn" class="input" placeholder="${_t("🔎 לחפש מדינה, אמן, שיר, כתבה או עמוד…")}" autocomplete="off"><div id="qsList" class="qs-list">${qsListHTML()}</div>
    <div class="qs-foot muted"><span><kbd>↑</kbd><kbd>↓</kbd> ${_t("לבחור")}</span><span><kbd>Enter</kbd> ${_t("לפתוח")}</span><span><kbd>Esc</kbd> ${_t("לסגור")}</span><span><kbd>Ctrl</kbd>+<kbd>K</kbd> ${_t("או")} <kbd>/</kbd> ${_t("לחיפוש")}</span><span><kbd>N</kbd> ${_t("שבוע הבא")}</span><span><kbd>1</kbd>–<kbd>9</kbd> ${_t("עמודים")}</span></div></div>`);
  $('#modal').classList.add('qs-modal');
  setTimeout(() => { const i = $('#qsIn'); if (i) i.focus(); }, 0);
}
function qsListHTML() {
  if (!_qs.items.length) return `<p class="muted qs-empty">${_t("לא נמצא כלום 🤷")}</p>`;
  return _qs.items.map((x, i) => `<button class="qs-item ${i === _qs.i ? 'on' : ''}" data-act="qsGo" data-v="${i}">${x.flag ? flag(x.flag) : `<span class="qs-ic">${x.ic}</span>`}<span class="qs-t">${esc(x.t)}</span><small class="muted">${esc(x.sub)}</small></button>`).join('');
}
function qsPick(i) {
  const x = _qs.items[i]; if (!x) return;
  closeModal(); $('#modal').classList.remove('qs-modal');
  if (x.act) x.act(); else go(x.go);
}
document.addEventListener('input', e => {
  if (e.target.id !== 'qsIn') return;
  _qs.q = e.target.value; _qs.items = qsItems(_qs.q); _qs.i = 0; $('#qsList').innerHTML = qsListHTML();
});
document.addEventListener('keydown', e => {
  if (!S) return;
  const inQs = e.target && e.target.id === 'qsIn';
  if (inQs) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = _qs.items.length; if (!n) return; _qs.i = (_qs.i + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; $('#qsList').innerHTML = qsListHTML(); const on = $('.qs-item.on'); if (on) on.scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter') { e.preventDefault(); qsPick(_qs.i); }
    else if (e.key === 'Escape') { closeModal(); $('#modal').classList.remove('qs-modal'); }
    return;
  }
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K' || e.key === _t("ל"))) { e.preventDefault(); qsOpen(); }
  else if (e.key === '/' && !typing && $('#modal').classList.contains('hidden') && route().p !== 'contest') { e.preventDefault(); qsOpen(); }
});

// ---------- 📅 סיכום שבועי ----------
// לפני שמתקדמים שומרים מקומות בהימורים; אחרי – משווים ושומרים סיכום שמוצג בלוח הבקרה
const _doAdvanceOrig = doAdvance;
doAdvance = function (toNext) {
  const E = S.edition, before = { week: E.week, year: E.year, odds: (E.odds || []).map(o => o.c), lastId: S.newsSeq || 0, tasks: getTasks().map(t => t.id) };
  _doAdvanceOrig(toNext);
  try { buildRecap(before); } catch (err) { console.warn('recap', err); }
};
function buildRecap(b) {
  const E = S.edition; if (E.year !== b.year || E.week === b.week) return;
  const me = S.player, now = (E.odds || []).map(o => o.c);
  const fresh = S.news.filter(n => n.id > b.lastId);
  const imp = fresh.slice().sort((x, y) => (y.mine * 3 + y.breaking * 2 + y.big) - (x.mine * 3 + x.breaking * 2 + x.big) || y.views - x.views).slice(0, 4).map(n => n.id);
  const moves = b.odds.length && now.length ? now.slice(0, 25).map((c, i) => ({ c, d: b.odds.indexOf(c) < 0 ? 0 : b.odds.indexOf(c) - i })).filter(m => m.d) : [];
  moves.sort((x, y) => y.d - x.d);
  const myB = b.odds.indexOf(me) + 1, myN = now.indexOf(me) + 1;
  const newTasks = getTasks().filter(t => !b.tasks.includes(t.id)).map(t => t.title);
  S.recap = { from: b.week, to: E.week, year: E.year, n: fresh.length, imp, up: moves.slice(0, 2), down: moves.slice(-2).reverse().filter(m => m.d < 0), myB, myN, newTasks, seen: false };
  save();
  if (route().p === 'dash') rerender();
}
function recapHTML() {
  const R = S.recap, E = S.edition; if (!R || R.year !== E.year || R.to !== E.week) return '';
  const wk = R.from - R.to, me = S.player;
  const mv = (m, up) => `<span class="rc-mv ${up ? 'pos' : 'neg'}">${flag(m.c)} ${esc(cname(m.c))} ${up ? '▲' : '▼'}${Math.abs(m.d)}</span>`;
  const myLine = R.myN ? (R.myB ? (R.myN < R.myB ? `<b class="pos">${_t("עלתה ממקום")} ${R.myB} ${_t("למקום")} ${R.myN} 📈</b>` : R.myN > R.myB ? `<b class="neg">${_t("ירדה ממקום")} ${R.myB} ${_t("למקום")} ${R.myN} 📉</b>` : `${_t("נשארה במקום")} ${R.myN}`) : `${_t("נכנסה להימורים במקום")} ${R.myN}`) : '';
  const news = R.imp.map(id => S.news.find(n => n.id === id)).filter(Boolean);
  return `<section class="card recap">
    <div class="card-head"><h3>${_t("📅 מה קרה")} ${wk > 1 ? `${_t("ב-")}${wk} ${_t("השבועות האחרונים")}` : _t("השבוע")}</h3><button class="btn ghost sm" data-act="recapHide" title="${_t("להסתיר")}">✖</button></div>
    <div class="rc-grid">
      <div class="rc-box"><b>${R.n}</b><small>${_t("כתבות חדשות")}</small></div>
      ${myLine && me && CMAP[me] ? `<div class="rc-box wide">${flag(me)} ${esc(cname(me))} ${_t("בהימורים:")} ${myLine}</div>` : ''}
      ${R.up.length || R.down.length ? `<div class="rc-box wide"><small>${_t("תזוזות בהימורים")}</small><div>${R.up.map(m => mv(m, true)).join('')}${R.down.map(m => mv(m, false)).join('')}</div></div>` : ''}
    </div>
    ${R.newTasks.length ? `<div class="rc-tasks">${_t("🆕 משימה חדשה:")} ${R.newTasks.map(esc).join(' · ')}</div>` : ''}
    ${news.length ? `<div class="rc-news">${news.map(n => `<a href="#news/${n.id}" class="${S.readNews[n.id] ? '' : 'unread'}">${n.c ? flag(n.c) : `<span class="flag flag-x">${NEWS_CATS[n.cat].icon}</span>`}<span>${n.breaking ? '🔴 ' : n.mine ? '⭐ ' : ''}${esc(n.title)}</span></a>`).join('')}</div>` : ''}
  </section>`;
}
const _renderDashOrig = renderDash;
renderDash = function (a) {
  const html = _renderDashOrig(a);
  const rc = recapHTML(); if (!rc) return html;
  const i = html.indexOf('</section>'); // אחרי כרטיס הפתיחה
  return i < 0 ? rc + html : html.slice(0, i + 10) + rc + html.slice(i + 10);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (b.dataset.act === 'recapHide') { S.recap = null; save(); rerender(); }
  else if (b.dataset.act === 'qsGo') qsPick(+b.dataset.v);
  else if (b.dataset.act === 'qsOpen') qsOpen();
});

// ---------- כפתור "למעלה" + כותרת חלון ----------
(function () {
  const up = document.createElement('button'); up.id = 'toTop'; up.className = 'btn primary'; up.title = _t("חזרה למעלה"); up.textContent = '▲';
  up.onclick = () => scrollTo({ top: 0, behavior: 'smooth' }); document.body.appendChild(up);
  addEventListener('scroll', () => up.classList.toggle('show', scrollY > 900), { passive: true });
})();
const _renderTopOrig = renderTop;
renderTop = function (p) {
  _renderTopOrig(p);
  const r = document.querySelector('#topbar .tb-right');
  if (r && !r.querySelector('[data-act="qsOpen"]')) r.insertAdjacentHTML('afterbegin', `<button class="icon-btn" data-act="qsOpen" title="${_t("חיפוש (Ctrl+K)")}">🔎</button>`);
  const E = S.edition, un = S.news.filter(n => !S.readNews[n.id] && n.year === E.year).length;
  document.title = `${un ? `(${un}) ` : ''}${E.week > 0 ? `${E.week} ${_t("שבועות")}` : _t("שבוע התחרות")} · ${cname(S.player)} ${_t("– סימולטור אירוויזיון")}`;
};
const _closeModalOrig = closeModal;
closeModal = function () { _closeModalOrig(); $('#modal').classList.remove('qs-modal'); };
