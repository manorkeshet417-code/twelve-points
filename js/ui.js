// ===== ממשק: ניתוב, עמודים, טפסים =====
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function flag(c, cls = '') {
  if (!c) return `<span class="flag flag-x ${cls}">🌐</span>`;
  if (CMAP[c] && CMAP[c].custom && typeof customFlag === 'function') return customFlag(c, cls);
  if (c.length === 2) return `<img class="flag ${cls}" src="https://flagcdn.com/w160/${c}.png" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;flag flag-x ${cls}&quot;>${c.toUpperCase()}</span>'">`;
  return `<span class="flag flag-x ${cls}">${esc(c.toUpperCase())}</span>`;
}
function cchip(c) { return `<span class="cchip" data-cty="${c}">${flag(c)}${esc(cname(c))}</span>`; }
function toast(msg, type = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + type; t.innerHTML = msg;
  const box = $('#toasts'); box.appendChild(t);
  // לא יותר מ-4 הודעות על המסך – הישנות נעלמות
  while (box.children.length > 4) box.firstElementChild.remove();
  setTimeout(() => t.classList.add('out'), 3200);
  setTimeout(() => t.remove(), 3800);
}
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="modal-card">${html}</div>`; m.classList.remove('hidden'); }
function closeModal() { $('#modal').classList.add('hidden'); $('#modal').innerHTML = ''; }

let setupState = { pick: null, mode: 'random', q: '' };
let newsFilter = { cat: 'all', q: '', limit: 30, country: '', sort: 'new', tag: '', year: 0, unread: false };
let partTab = 'part';
let lastRouteKey = '';

const ROUTES = [
  ['dash', _t("לוח בקרה"), '🏠'], ['delegation', _t("המשלחת שלי"), '🎤'], ['promo', _t("קידום"), '🚀'], ['home', _t("בבית"), '🏛️'], ['hosting', _t("אירוח"), '🏟️'],
  ['participants', _t("משתתפות"), '🌍'], ['news', _t("חדשות"), '📰'], ['contest', _t("התחרות"), '✨'], ['results', _t("תוצאות"), '📊'], ['history', _t("היסטוריה"), '🏆'],
];

function route() { const h = location.hash.replace('#', '') || 'dash'; const [p, a] = h.split('/'); return { p, a }; }
function go(p) { location.hash = p; }

function boot() {
  load();
  if (typeof loadCustom === 'function') loadCustom();
  window.addEventListener('hashchange', render);
  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  render();
}

function render() {
  stopShowTimers && stopShowTimers();
  if (!S) { $('#topbar').innerHTML = ''; $('#app').innerHTML = renderSetup(); return; }
  const r = route();
  renderTop(r.p);
  const pages = { home: typeof renderHome === 'function' ? renderHome : renderDash, ebu: typeof renderEbu === 'function' ? renderEbu : renderDash, spin: typeof renderSpinPage === 'function' ? renderSpinPage : renderDash, spinlive: typeof renderSpinLive === 'function' ? renderSpinLive : renderDash, results: renderResults, history: renderHistory2, country: renderCountry, promo: renderPromo, dash: renderDash, delegation: renderDelegation, hosting: renderHosting, participants: renderParticipants, news: renderNews, contest: renderContest };
  const key = r.p + '/' + (r.a || '');
  $('#app').innerHTML = `<div class="page page-${r.p} ${key !== lastRouteKey ? 'anim' : ''}">${(pages[r.p] || renderDash)(r.a)}</div>`;
  lastRouteKey = key;
  if (r.p === 'contest') afterShowRender(); else if (typeof stopSong === 'function') stopSong();
  if (typeof checkAch === 'function') checkAch();
  if (typeof applyHostTheme === 'function') applyHostTheme(r.p);
  if (typeof updateSongMeter === 'function') updateSongMeter();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function rerender() { const y = window.scrollY; render(); window.scrollTo({ top: y, behavior: 'instant' }); }

function renderTop(p) {
  const E = S.edition, me = S.player;
  const unread = S.news.filter(n => !S.readNews[n.id] && n.year === E.year).length;
  const tasks = getTasks().length;
  $('#topbar').innerHTML = `
    <div class="tb-inner">
      <a class="logo" href="#dash"><span class="logo-heart">♥</span><span><b>${IS_EN ? 'TWELVE POINTS' : 'SONG CONTEST'}</b><small>${esc(E.hostCity || cname(E.host))} ${E.year}</small></span></a>
      <nav>${(typeof navRoutes === 'function' ? navRoutes() : ROUTES).map(([id, n, ic]) => `<a href="#${id}" class="${p === id ? 'on' : ''}"><span class="ni">${ic}</span>${n}${id === 'news' && unread ? `<em class="badge">${unread > 99 ? '99+' : unread}</em>` : ''}${id === 'dash' && tasks ? `<em class="badge hot">${tasks}</em>` : ''}</a>`).join('')}</nav>
      <div class="tb-right">
        <div class="weekpill">${E.week > 0 ? `<b>${E.week}</b> ${_t("שבועות לגמר")}` : `<b>${_t("שבוע התחרות")}</b>`}</div>
        <div class="me">${flag(me)}<span>${esc(cname(me))}</span></div>
        ${typeof roleBtnHTML === 'function' ? roleBtnHTML() : ''}
        <button class="icon-btn" data-act="sound" title="${_t("סאונד")}">${SND.on ? '🔊' : '🔇'}</button>
        <button class="icon-btn" data-act="help" title="${_t("איך משחקים")}">?</button>
        <button class="icon-btn lang-btn" data-act="lang" data-v="${IS_EN ? 'he' : 'en'}" title="${IS_EN ? 'עברית' : 'English'}">${IS_EN ? 'עב' : 'EN'}</button>
        <button class="icon-btn" data-act="menu" title="${_t("הגדרות")}">⚙</button>
      </div>
    </div>`;
}

// ---------- מסך פתיחה ----------
function renderSetup() {
  const qv = setupState.q.trim();
  const list = COUNTRIES.filter(c => !qv || c.n.includes(qv)).sort((a, b) => a.n.localeCompare(b.n, LOCALE));
  return `
  <section class="setup">
    <div class="setup-hero">
      <div class="eyebrow glow">${_t("סימולטור תחרות שירים")}</div>
      <div class="lang-seg seg">${langButtons()}</div>
      <h1>${IS_EN ? 'Twelve <span class="grad">Points</span>' : `${_t("מארחים")} <span class="grad">${_t("אירוויזיון")}</span>`}</h1>
      <p>${_t("בחר מדינה, נהל משלחת, ארח את התחרות, הצבע בחצאי הגמר ובגמר הגדול – ו-")}${COUNTRIES.length} ${_t("מדינות מכל העולם מתחרות מולך.")}</p>
    </div>
    <div class="card setup-card">
      <div class="setup-row">
        <div class="field grow"><label>${_t("איזו מדינה אתה מייצג?")}</label><input id="setupSearch" class="input" placeholder="${_t("חפש מדינה…")}" value="${esc(setupState.q)}"></div>
        <div class="field"><label>${_t("מי ניצחה בשנה שעברה (ולכן מארחת)?")}</label>
          <div class="seg">${[['random', _t("אקראי")], ['me', _t("המדינה שלי")], ['notme', _t("לא אני")]].map(([v, n]) => `<button class="${setupState.mode === v ? 'on' : ''}" data-act="setupMode" data-v="${v}">${n}</button>`).join('')}</div>
        </div>
      </div>
      ${typeof setupRoleHTML === 'function' ? setupRoleHTML() : ''}
      ${setupState.role === 'ebu' ? '' : (typeof setupCustomHTML === 'function' ? setupCustomHTML() : '')}
      <div class="country-grid" ${setupState.role === 'ebu' ? 'hidden' : ''}>${list.map(c => `<button class="cpick ${setupState.pick === c.c ? 'on' : ''}" data-act="setupPick" data-c="${c.c}">${flag(c.c)}<span>${esc(c.n)}</span></button>`).join('') || `<p class="muted">${_t("לא נמצאו מדינות")}</p>`}</div>
      <div class="setup-foot">
        <div>${setupState.role === 'ebu' ? _t("🇪🇺 אתה ה-EBU") : setupState.pick ? `${_t("נבחרה:")} ${cchip(setupState.pick)}` : `<span class="muted">${_t("בחר מדינה כדי להתחיל")}</span>`}</div>
        <button class="btn primary big" data-act="start" ${setupState.pick || setupState.role === 'ebu' ? '' : 'disabled'}>${_t("יאללה, מתחילים ▸")}</button>
      </div>
    </div>
  </section>`;
}

// ---------- לוח בקרה ----------
function milestones() {
  const E = S.edition, my = E.my, me = S.player, m = [];
  if (E.host === me && E.transferredFrom !== me) m.push([44, _t("מועד אחרון: עיר מארחת"), !!E.hostCity]);
  if (E.plan[me].decision !== 'no') m.push([30, _t("מועד אחרון: אישור השתתפות"), E.plan[me].decision !== 'pending']);
  if (E.plan[me].decision !== 'no') m.push([26, _t("מועד אחרון: שיטת בחירה"), !!my.method]);
  m.push([22, _t("הגרלת חצאי הגמר"), !!E.semis]);
  if (my.method && my.method !== 'internal') m.push([my.nfWeek, `${_t("הגמר הארצי:")} ${my.nfName}`, !!my.nfResult]);
  m.push([6, _t("מועד אחרון להגשת שירים"), E.week < 6]);
  m.push([2, _t("חזרות בעיר המארחת"), E.week < 2]);
  m.push([0, _t("שבוע התחרות: חצאי גמר + גמר"), !!E.results.final]);
  return m.sort((a, b) => b[0] - a[0]);
}
function renderDash() {
  const E = S.edition, me = S.player, my = E.my, e = E.entries[me];
  const tasks = getTasks(), parts = participants();
  const prog = Math.round((48 - E.week) / 48 * 100);
  const latest = S.news.filter(n => n.year === E.year).slice(0, 6);
  const st = statusOf(me);
  if (E.cancelled && typeof cancelBanner === 'function') return cancelBanner();
  return `
  <section class="hero card">
    <div class="hero-main">
      <div class="eyebrow">${_t("מהדורה")} ${E.num} · ${esc(E.hostCity ? E.hostCity + ', ' : '')}${esc(cname(E.host))}</div>
      <h1>${E.week > 0 ? `<span class="count">${E.week}</span> ${_t("שבועות לגמר הגדול")}` : _t("שבוע האירוויזיון כאן! 🎉")}</h1>
      <div class="muted">${_t("היום:")} ${fmtDate(weekDate(E.week))} ${_t("· הגמר:")} ${fmtDate(finalDate(E.year))}</div>
      <div class="progress"><span style="width:${prog}%"></span></div>
      <div class="hero-actions">
        ${E.week > 0 ? `<button class="btn primary big" data-act="advance">${_t("עבור לשבוע הבא ◂")}</button>
        <button class="btn ghost" data-act="advanceNext">${_t("דלג לאירוע הבא ⏩")}</button>` : `<button class="btn primary big" data-act="goto" data-p="contest">${_t("לתחרות ✨")}</button>`}
      </div>
    </div>
    <div class="hero-side">
      <div class="big-flag">${flag(me, 'xl')}</div>
      <div class="hs-name">${esc(cname(me))}</div>
      <div class="chips">
        ${E.big5.includes(me) ? '<span class="tag gold">Big 5</span>' : ''}${E.host === me ? `<span class="tag pink">${_t("מארחת")}</span>` : ''}
        ${(typeof isEbu === 'function' && isEbu()) ? `<span class="tag gold">${_t("מנהל התחרות")}</span><span class="tag">⚡ ${authority()} ${_t("סמכות")}</span>` : `<span class="tag ${E.plan[me].decision === 'no' ? 'red' : E.plan[me].decision === 'pending' ? 'dim' : ''}">${E.plan[me].decision === 'pending' ? _t("טרם אישרה השתתפות") : E.plan[me].decision === 'no' ? _t("פרשה השנה") : st === 'debut' ? _t("הופעת בכורה") : st === 'return' ? _t("חוזרת") : _t("משתתפת")}</span>`}
      </div>
    </div>
  </section>

  <div class="grid g3">
    <section class="card">
      <h3>${_t("📋 משימות")}</h3>
      ${tasks.length ? tasks.map(t => `<div class="task ${E.week <= t.deadline ? 'due' : ''}">
          <div><b>${esc(t.title)}</b><small>${t.deadline > 0 ? `${_t("עד שבוע")} ${t.deadline} ${_t("לגמר (")}${fmtDate(weekDate(t.deadline))})${E.week <= t.deadline ? ` · <em>${_t("חובה עכשיו!")}</em>` : ''}` : _t("עכשיו")}</small></div>
          <button class="btn sm" data-act="goto" data-p="${t.page}">${_t("לביצוע")}</button></div>`).join('') : `<p class="muted">${_t("אין משימות פתוחות. אפשר להתקדם בזמן.")}</p>`}
    </section>
    ${(typeof isEbu === 'function' && isEbu()) ? `<section class="card"><h3>${_t("⭐ ה-EBU בשבוע הזה")}</h3>${ebuWeekBrief()}<button class="btn ghost sm" data-act="goto" data-p="ebu">${_t("למטה ה-EBU ◂")}</button></section>` : `<section class="card">
      <h3>${_t("🎤 הנציג שלי")}</h3>
      ${E.plan[me].decision === 'pending' ? `<p class="muted">${_t("עוד לא אישרת השתתפות – כרגע אתה לא בתחרות.")}</p>` : E.plan[me].decision === 'no' ? `<p class="muted">${_t("פרשת השנה. צופה מהצד.")}</p>` : e ? entryCard(e) : `<p class="muted">${my.method ? (my.method === 'internal' ? _t("בחירה פנימית – עוד לא נבחר אמן.") : `${_t("גמר ארצי \"")}${esc(my.nfName)}${_t("\" בשבוע")} ${my.nfWeek} ${_t("לגמר.")}`) : _t("עוד לא נבחרה שיטת בחירה.")}</p>`}
      <button class="btn ghost sm" data-act="goto" data-p="delegation">${_t("למשלחת ◂")}</button>
    </section>`}
    <section class="card">
      <h3>${_t("🏟️ המארחת")}</h3>
      <div class="host-mini">${flag(E.host, 'lg')}<div><b>${esc(cname(E.host))}</b><div>${E.hostCity ? `${esc(E.hostCity)} · ${esc(E.venue)}` : `<span class="muted">${_t("העיר עוד לא נבחרה")}</span>`}</div>${E.slogan ? `<div class="slogan">"${esc(E.slogan)}"</div>` : ''}</div></div>
      <div class="stats">
        <div><b>${parts.length}</b><small>${_t("אישרו השתתפות")}</small></div>
        <div><b>${parts.filter(c => E.plan[c].kind === 'debut').length}</b><small>${_t("בכורה")}</small></div>
        <div><b>${parts.filter(c => E.plan[c].kind === 'return').length}</b><small>${_t("חוזרות")}</small></div>
        <div><b>${Object.keys(E.plan).filter(c => E.plan[c].kind === 'withdraw' && E.plan[c].announced).length}</b><small>${_t("פרשו")}</small></div>
      </div>
    </section>
  </div>

  ${typeof momentumCard === 'function' ? momentumCard() : ''}
  ${typeof incidentCardHTML === 'function' && !S.edition.cancelled ? incidentCardHTML() : ''}
  ${typeof ebuDashHTML === 'function' ? ebuDashHTML() : ''}
  ${typeof dashExtras === 'function' ? dashExtras() : ''}
  <div class="grid g2">
    <section class="card">
      <div class="card-head"><h3>${_t("📰 חדשות אחרונות")}</h3><a href="#news" class="link">${_t("לכל החדשות ◂")}</a></div>
      <div class="news-mini">${latest.map(newsRow).join('') || `<p class="muted">${_t("אין עדיין חדשות")}</p>`}</div>
    </section>
    <section class="card">
      <h3>${_t("🗓️ ציר הזמן")}</h3>
      <ol class="timeline">${milestones().map(([w, n, done]) => `<li class="${done ? 'done' : E.week === w ? 'now' : E.week < w ? 'past' : ''}"><span class="tw">${w === 0 ? _t("שבוע 0") : `${_t("שבוע")} ${w}`}</span><span>${esc(n)}</span>${done ? '<i>✓</i>' : ''}</li>`).join('')}</ol>
    </section>
  </div>`;
}
function entryCard(e) {
  return `<div class="entry">
    ${flag(e.c, 'lg')}
    <div class="entry-info">
      <div class="artist">${esc(e.artist)}</div>
      <div class="song">${e.song ? `"${esc(e.song)}"` : `<span class="muted">${_t("השיר עוד לא נבחר")}</span>`}</div>
      ${e.genre ? `<div class="chips"><span class="tag">${GMAP[e.genre].n}</span><span class="tag">${LMAP[e.lang].n}</span><span class="tag">${SMAP[e.staging].n}</span>${typeof songChips === 'function' ? songChips(e) : ''}</div>` : ''}
    </div></div>`;
}
function newsRow(n) {
  const cat = NEWS_CATS[n.cat];
  return `<a class="nrow ${S.readNews[n.id] ? '' : 'unread'}" href="#news/${n.id}">
    <span class="nflag">${n.c ? flag(n.c) : `<span class="flag flag-x">${cat.icon}</span>`}</span>
    <span class="nt"><b>${esc(n.title)}</b><small>${cat.icon} ${cat.n} · ${n.week > 0 ? `${_t("שבוע")} ${n.week}` : _t("שבוע התחרות")}${n.mine ? ` · <em>${_t("המשלחת שלך")}</em>` : ''}</small></span></a>`;
}

// ---------- המשלחת ----------
function genreOpts(sel) { return GENRES.map(g => `<option value="${g.id}" ${g.id === sel ? 'selected' : ''}>${g.n}</option>`).join(''); }
function langOpts(sel) { return LANGS.map(g => `<option value="${g.id}" ${g.id === sel ? 'selected' : ''}>${g.n}</option>`).join(''); }
function stageOpts(sel) { return STAGINGS.map(g => `<option value="${g.id}" ${g.id === sel ? 'selected' : ''}>${g.n}</option>`).join(''); }
let pickedCand = null;

function renderDelegation() {
  const E = S.edition, me = S.player, my = E.my, e = E.entries[me];
  let body = '';
  const dec = E.plan[me].decision;
  if (dec === 'pending') {
    const k = E.plan[me].kind;
    body = `
    <section class="card decide">
      <h2>${_t("🌍 האם")} ${esc(cname(me))} ${_t("משתתפת ב")}${E.year}?</h2>
      <p class="muted">${_t("עד שתאשר,")} ${esc(cname(me))} <b>${_t("לא משתתפת")}</b>${_t(". המועד האחרון: שבוע 30 לגמר (")}${fmtDate(weekDate(30))}).</p>
      <p>${k === 'debut' ? _t("✨ אם תאשר – זו תהיה הופעת הבכורה של המדינה!") : k === 'return' ? _t("🔁 אם תאשר – זו תהיה חזרה לתחרות.") : `${_t("השתתפת בשנה שעברה (")}${esc(lastResult(me))}).`}</p>
      <div class="method-grid">
        <button class="method yes" data-act="confirmPart"><span class="mi">✅</span><b>${_t("אני משתתף!")}</b><small>${esc(broadcaster(me))} ${_t("תאשר רשמית, ותתפרסם כתבה.")}</small></button>
        <button class="method no" data-act="withdrawAsk"><span class="mi">🚪</span><b>${_t("אני פורש השנה")}</b><small>${_t("לא תופיע ולא תצביע. אפשר לחזור בשנה הבאה.")}</small></button>
      </div>
      ${typeof stageCardHTML === 'function' ? stageCardHTML() : ''}
    </section>`;
  } else if (dec === 'no') {
    body = `<section class="card decide"><h2>🚪 ${esc(cname(me))} ${_t("פרשה מ")}${E.year}</h2><p class="muted">${_t("השנה אתה צופה מהצד: אפשר לעקוב אחרי החדשות והמופעים, אבל בלי להופיע ובלי להצביע. במהדורה הבאה תוכל לחזור.")}</p></section>`;
  } else if (!my.method) {
    const weeks = []; for (let w = Math.min(28, E.week - 2); w >= 8; w--) weeks.push(w);
    body = `
    <section class="card">
      <h2>${_t("איך נבחר את הנציג?")}</h2>
      <p class="muted">${_t("מועד אחרון: שבוע 36 לגמר. אחרי הבחירה אי אפשר לשנות.")}</p>
      <div class="method-grid">
        <button class="method" data-act="methodTab" data-v="internal"><span class="mi">🔒</span><b>${_t("בחירה פנימית")}</b><small>${_t("אתה בוחר את האמן, השיר, הז'אנר, השפה והבמה.")}</small></button>
        <button class="method" data-act="methodTab" data-v="nf"><span class="mi">📺</span><b>${_t("גמר ארצי")}</b><small>${_t("הקהל והשופטים בוחרים. אתה נותן לגמר שם.")}</small></button>
      </div>
      <div id="nfForm" class="nf-form hidden">
        <h3>${_t("הגדרת הגמר הארצי")}</h3>
        <div class="form-grid">
          <div class="field"><label>${_t("שם הגמר הארצי (באנגלית בלבד)")}</label><div class="with-dice"><input id="nfName" class="input" dir="ltr" placeholder="e.g. Melodi Grand Prix"><button class="icon-btn" data-act="diceNf" title="${_t("שם אקראי")}">🎲</button></div></div>
          <div class="field"><label>${_t("מה הגמר קובע?")}</label>
            <div class="seg" id="nfTypeSeg"><button class="on" data-act="nfType" data-v="nf1">${_t("אמן + שיר")}</button><button data-act="nfType" data-v="nf2">${_t("רק אמן")}</button></div></div>
          <div class="field"><label>${_t("מתי? (שבועות לפני הגמר)")}</label><select id="nfWeek" class="input">${weeks.map(w => `<option value="${w}" ${w === 16 ? 'selected' : ''}>${_t("שבוע")} ${w} – ${fmtDate(weekDate(w))}</option>`).join('')}</select></div>
          <div class="field"><label>${_t("מספר מתמודדים")}</label><select id="nfSize" class="input">${[6, 7, 8, 9, 10, 11, 12].map(n => `<option ${n === 8 ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        </div>
        <button class="btn primary" data-act="saveNf">${_t("הכרז על הגמר הארצי")}</button>
      </div>
      <div id="intConfirm" class="hidden"><button class="btn primary" data-act="saveInternal">${_t("כן, בחירה פנימית")}</button></div>
    </section>`;
  } else if (my.method === 'internal' && !e) {
    body = internalForm();
  } else if (my.method !== 'internal' && !my.nfResult) {
    const ready = E.week <= my.nfWeek;
    body = `
    <section class="card">
      <div class="card-head"><h2>📺 ${esc(my.nfName)}</h2><span class="tag">${my.method === 'nf1' ? _t("אמן + שיר") : _t("רק אמן")}</span></div>
      <p class="muted">${_t("הגמר ייערך בשבוע")} ${my.nfWeek} ${_t("לגמר (")}${fmtDate(weekDate(my.nfWeek))}). ${ready ? '' : `${_t("עוד")} ${E.week - my.nfWeek} ${_t("שבועות.")}`}</p>
      <div class="lineup">${my.lineup.map((x, i) => `<div class="lu"><span class="num">${i + 1}</span><div><b>${esc(x.artist)}</b>${my.method === 'nf1' ? `<small>"${esc(x.song)}" · ${GMAP[x.genre].n}</small>` : `<small>${_t("קול")} ${Math.round(x.vocal)} ${_t("· כוכבות")} ${Math.round(x.star)}</small>`}</div></div>`).join('')}</div>
      <button class="btn primary big" data-act="runNf" ${ready ? '' : 'disabled'}>${ready ? _t("התחל את הגמר הארצי ▸") : `${_t("זמין בשבוע")} ${my.nfWeek}`}</button>
    </section>`;
  } else if (my.method === 'nf2' && e && !e.song) {
    body = nfResultTable() + songForm(e);
  } else if (e) {
    body = `
    <section class="card">
      <h2>${_t("הנציג של")} ${esc(cname(me))}</h2>
      ${entryCard(e)}
      <div class="form-grid" style="margin-top:16px">
        <div class="field"><label>${_t("קונספט במה (אפשר לשנות עד ההופעה)")}</label><select id="stagingLive" class="input" ${E.week === 0 ? 'disabled' : ''}>${stageOpts(e.staging)}</select></div>
        <div class="field"><label>${_t("שיטת בחירה")}</label><div class="input ro">${methodText(e.method)}${e.nfName ? ` · ${esc(e.nfName)}` : ''}</div></div>
      </div>
    </section>
    ${my.nfResult ? nfResultTable() : ''}`;
  }
  const wd = dec === 'yes' && canWithdraw() ? `<section class="card danger-zone"><h3>${_t("🚪 פרישה מהתחרות")}</h3><p class="muted">${_t("אפשר לפרוש עד הגרלת חצאי הגמר (שבוע 22). פרישה אחרי אישור תהיה כותרת גדולה בחדשות.")}</p><button class="btn danger sm" data-act="withdrawAsk">${_t("אני רוצה לפרוש")}</button></section>` : (dec === 'yes' && E.host === me ? `<p class="muted small-note">${_t("כמדינה מארחת אי אפשר לפרוש – אפשר להעביר את האירוח בעמוד \"אירוח\".")}</p>` : '');
  return `<div class="page-title"><h1>${_t("🎤 המשלחת של")} ${esc(cname(me))}</h1></div>${typeof delegEventsHTML === 'function' ? delegEventsHTML() : ''}${body}${wd}`;
}
function internalForm() {
  const me = S.player, my = S.edition.my;
  return `
  <section class="card">
    <h2>${_t("🔒 בחירה פנימית")}</h2>
    <p class="muted">${_t("בחר אמן מהמועמדים (או כתוב שם משלך), ואז החלט על השיר.")}</p>
    <h3>${_t("מועמדים")}</h3>
    <div class="cand-grid">${my.candidates.map((c, i) => `
      <button class="cand ${pickedCand === i ? 'on' : ''}" data-act="pickCand" data-i="${i}">
        <b>${esc(c.artist)}</b><small>${_t("גיל")} ${c.age} ${_t("· חזק ב")}${GMAP[c.best].n}</small>
        <div class="bar"><span>${_t("קול")}</span><i style="--v:${c.vocal}%"></i><em>${c.vocal}</em></div>
        <div class="bar"><span>${_t("כוכבות")}</span><i style="--v:${c.star}%"></i><em>${c.star}</em></div>
      </button>`).join('')}</div>
    <div class="form-grid">
      <div class="field"><label>${_t("שם האמן/הלהקה")}</label><input id="artistName" class="input" placeholder="${_t("אמן שבחרת / שם משלך")}" value="${pickedCand != null ? esc(my.candidates[pickedCand].artist) : ''}"></div>
      <div class="field"><label>${_t("שם השיר")}</label><div class="with-dice"><input id="songName" class="input" placeholder="${_t("שם השיר")}"><button class="icon-btn" data-act="diceSong" title="${_t("שם אקראי")}">🎲</button></div></div>
      <div class="field"><label>${_t("ז'אנר")}</label><select id="genre" class="input">${genreOpts(pickedCand != null ? my.candidates[pickedCand].best : 'pop')}</select></div>
      <div class="field"><label>${_t("שפה")}</label><select id="lang" class="input">${langOpts('en')}</select></div>
      <div class="field"><label>${_t("קונספט במה")}</label><select id="staging" class="input">${stageOpts('led')}</select></div>
    </div>
    ${typeof songExtraFields === 'function' ? songExtraFields() : ''}
    <p class="hint">${_t("💡 טיפ: הטרנד של השנה")} ${S.edition.week <= 40 ? `${_t("הוא")} <b>${GMAP[S.edition.trend].n}</b>` : _t("ייחשף בשבוע 40")}${_t(". אמן שחזק בז'אנר שבחרת מקבל בונוס.")}</p>
    <button class="btn primary big" data-act="submitInternal">${_t("חשוף את הנציג ▸")}</button>
  </section>`;
}
function songForm(e) {
  const my = S.edition.my, cand = my.lineup.find(x => x.artist === e.artist);
  return `
  <section class="card">
    <h2>${_t("🎵 שיר ל-")}${esc(e.artist)}</h2>
    <p class="muted">${_t("הגמר הארצי בחר אמן. עכשיו בחר את השיר (עד שבוע 6).")}</p>
    <div class="form-grid">
      <div class="field"><label>${_t("שם השיר")}</label><div class="with-dice"><input id="songName" class="input" placeholder="${_t("שם השיר")}"><button class="icon-btn" data-act="diceSong">🎲</button></div></div>
      <div class="field"><label>${_t("ז'אנר")}</label><select id="genre" class="input">${genreOpts(cand ? cand.genre : 'pop')}</select></div>
      <div class="field"><label>${_t("שפה")}</label><select id="lang" class="input">${langOpts('en')}</select></div>
      <div class="field"><label>${_t("קונספט במה")}</label><select id="staging" class="input">${stageOpts('led')}</select></div>
    </div>
    ${typeof songExtraFields === 'function' ? songExtraFields() : ''}
    <button class="btn primary big" data-act="submitSong">${_t("חשוף את השיר ▸")}</button>
  </section>`;
}
function nfResultTable() {
  const my = S.edition.my;
  if (!my.nfResult) return '';
  return `<section class="card"><h3>${_t("תוצאות \"")}${esc(my.nfName)}"</h3>
    <table class="tbl"><thead><tr><th>#</th><th>${_t("אמן")}</th>${my.method === 'nf1' ? `<th>${_t("שיר")}</th>` : ''}<th>${_t("שופטים")}</th><th>${_t("קהל")}</th><th>${_t("סה\"כ")}</th></tr></thead><tbody>
    ${my.nfResult.map((r, i) => { const x = my.lineup[r.i]; return `<tr class="${i === 0 ? 'win' : ''}"><td>${i + 1}</td><td>${esc(x.artist)}</td>${my.method === 'nf1' ? `<td>"${esc(x.song)}"</td>` : ''}<td>${r.jury}</td><td>${r.tele} <small class="muted">(${r.pct.toFixed(1)}%)</small></td><td><b>${r.total}</b></td></tr>`; }).join('')}
    </tbody></table></section>`;
}

// גמר ארצי – מופע עם חשיפה
function runNfShow() {
  const my = S.edition.my;
  const rows = playerRunNF();
  const byJury = rows.slice().sort((a, b) => a.jury - b.jury);
  let step = 0;
  const draw = () => {
    const revealedTele = new Set(byJury.slice(0, Math.max(0, step - 1)).map(r => r.i));
    const juryShown = step >= 1;
    const list = rows.map(r => ({ ...r, cur: (juryShown ? r.jury : 0) + (revealedTele.has(r.i) ? r.tele : 0) })).sort((a, b) => b.cur - a.cur);
    const done = step > byJury.length;
    modal(`
      <h2>📺 ${esc(my.nfName)}</h2>
      <p class="muted">${step === 0 ? _t("כל המתמודדים הופיעו. מתחילים בניקוד השופטים…") : done ? _t("🏆 יש לנו זוכה!") : _t("חושפים את הצבעת הקהל, מהמקום האחרון אצל השופטים ועד הראשון…")}</p>
      <div class="nf-board">${list.map((r, i) => { const x = my.lineup[r.i]; return `<div class="nfb ${done && i === 0 ? 'win' : ''} ${revealedTele.has(r.i) && byJury[step - 2] && byJury[step - 2].i === r.i ? 'flash' : ''}"><span class="num">${i + 1}</span><b>${esc(x.artist)}</b>${my.method === 'nf1' ? `<small>"${esc(x.song)}"</small>` : ''}<span class="pts">${r.cur}</span></div>`; }).join('')}</div>
      <div class="modal-actions">${done ? `<button class="btn primary" data-act="nfClose">${_t("מעולה! ▸")}</button>` : `<button class="btn primary" data-act="nfStep">${step === 0 ? _t("ניקוד השופטים") : _t("החשף את הבא")}</button><button class="btn ghost" data-act="nfAll">${_t("דלג לתוצאות")}</button>`}</div>`);
  };
  window._nf = { next: () => { step++; draw(); }, all: () => { step = byJury.length + 1; draw(); } };
  draw();
}

// ---------- אירוח ----------
function renderHosting() {
  const E = S.edition, me = S.player;
  let body = '';
  if (E.host === me && !E.hostCity) {
    const cities = CMAP[me].cities;
    const others = COUNTRIES.filter(c => c.c !== me).sort((a, b) => a.n.localeCompare(b.n, LOCALE));
    body = `
    <section class="card">
      <h2>🏟️ ${esc(cname(me))} ${_t("מארחת את התחרות!")}</h2>
      <p class="muted">${_t("יש לך עד שבוע 44 לגמר להחליט. בחר עיר מארחת – או העבר את האירוח למדינה אחרת.")}</p>
      <h3>${_t("בחירת עיר")}</h3>
      <div class="city-grid">${cities.map((c, i) => `<button class="city ${i === 0 ? 'on' : ''}" data-act="pickCity" data-v="${esc(c)}">${esc(c)}${i === 0 ? `<small>${_t("בירה")}</small>` : ''}</button>`).join('')}</div>
      <div class="form-grid">
        <div class="field"><label>${_t("או כתוב עיר אחרת")}</label><input id="cityName" class="input" value="${esc(cities[0])}"></div>
        <div class="field"><label>${_t("שם האולם")}</label><input id="venueName" class="input" placeholder="${_t("למשל: ארנה")} ${esc(cities[0])}"></div>
        <div class="field"><label>${_t("סלוגן")}</label><div class="with-dice"><input id="slogan" class="input" placeholder="${esc(pick(SLOGANS))}"><button class="icon-btn" data-act="diceSlogan">🎲</button></div></div>
      </div>
      <button class="btn primary big" data-act="saveHost">${_t("הכרז על העיר המארחת ▸")}</button>
    </section>
    <section class="card">
      <h3>${_t("🔁 העברת האירוח למדינה אחרת")}</h3>
      <p class="muted">${_t("המדינה שתקבל את האירוח תעלה אוטומטית לגמר ותבחר בעצמה את העיר. אתה עדיין משתתף.")}</p>
      <div class="form-grid"><div class="field"><label>${_t("למי להעביר?")}</label><select id="transferTo" class="input">${others.map(c => `<option value="${c.c}">${esc(c.n)}</option>`).join('')}</select></div></div>
      <button class="btn danger" data-act="transfer">${_t("העבר את האירוח")}</button>
    </section>`;
  } else {
    body = `
    <section class="card host-card">
      ${flag(E.host, 'xl')}
      <div>
        <div class="eyebrow">${_t("המארחת של")} ${E.year}${E.transferredFrom ? ` ${_t("· במקום")} ${esc(cname(E.transferredFrom))}` : ''}</div>
        <h2>${esc(cname(E.host))}</h2>
        ${E.hostCity ? `<div class="host-city">${esc(E.hostCity)}</div><div class="muted">${esc(E.venue)}</div><div class="slogan big">"${esc(E.slogan)}"</div>` : `<p class="muted">${E.transferredFrom === me ? `${_t("העברת את האירוח.")} ${esc(cname(E.host))} ${_t("תבחר עיר בקרוב.")}` : _t("העיר המארחת עוד לא הוכרזה.")}</p>`}
        ${E.bidCities && !E.hostCity ? `<p>${_t("ערים מועמדות:")} ${E.bidCities.map(esc).join(', ')}</p>` : ''}
      </div>
    </section>
    ${typeof hostHQ === 'function' && E.hostCity && E.host === me && E.week > 0 ? hostHQ() : ''}
    ${typeof botHostCard === 'function' && E.hostCity && E.host !== me ? botHostCard() : ''}`;
  }
  const prev = S.history.slice(-5).reverse();
  return `<div class="page-title"><h1>${_t("🏟️ אירוח")}</h1></div>${body}
  <section class="card"><h3>${_t("מארחות קודמות")}</h3><div class="hist-mini">${prev.map(h => `<div>${flag(h.host)}<b>${h.year}</b> ${esc(h.hostCity)}</div>`).join('')}</div></section>`;
}

// ---------- משתתפות ----------
function renderParticipants() {
  const E = S.edition;
  const ann = c => E.plan[c] && E.plan[c].announced;
  const parts = participants();
  const tabs = {
    part: [_t("משתתפות"), parts],
    debut: [_t("הופעות בכורה"), parts.filter(c => E.plan[c].kind === 'debut')],
    return: [_t("חזרות"), parts.filter(c => E.plan[c].kind === 'return')],
    withdraw: [_t("פרישות"), Object.keys(E.plan).filter(c => E.plan[c].kind === 'withdraw' && ann(c))],
    pending: [_t("טרם אישרו"), S.lastYear.filter(c => !ann(c))],
    talks: [_t("בדיונים ושמועות"), Object.keys(E.plan).filter(c => !ann(c) && E.plan[c].stage && E.plan[c].stage !== 'undecided')],
    all: [_t("כל המדינות"), COUNTRIES.map(c => c.c)],
  };
  const [title, list] = tabs[partTab];
  const tag = c => {
    const pl = E.plan[c], s = [];
    if (E.host === c) s.push(`<span class="tag pink">${_t("מארחת")}</span>`);
    if (E.big5.includes(c)) s.push('<span class="tag gold">Big 5</span>');
    if (!pl || !pl.announced) s.push(pl && pl.stage && typeof stageTag === 'function' ? stageTag(pl.stage) : S.lastYear.includes(c) ? `<span class="tag dim">${_t("טרם אישרה")}</span>` : '');
    else if (pl.kind === 'debut') s.push(`<span class="tag cyan">${_t("בכורה")}</span>`);
    else if (pl.kind === 'return') s.push(`<span class="tag green">${_t("חוזרת")}</span>`);
    else if (pl.kind === 'withdraw') s.push(`<span class="tag red">${_t("פרשה")}</span>`);
    else if (pl.decision === 'yes') s.push(`<span class="tag">${_t("משתתפת")}</span>`);
    return s.join('');
  };
  return `
  <div class="page-title"><h1>${_t("🌍 משתתפות")} ${E.year}</h1><p class="muted">${_t("כל מדינות העולם יכולות להשתתף – כולל מדינות שאינן חברות באו\"ם.")}</p></div>
  <div class="tabs">${Object.entries(tabs).map(([k, [n, l]]) => `<button class="${partTab === k ? 'on' : ''}" data-act="partTab" data-v="${k}">${n}<em>${l.length}</em></button>`).join('')}</div>
  ${partTab === 'all' ? `<input id="allSearch" class="input" placeholder="${_t("חפש מדינה…")}" style="margin-bottom:14px">` : ''}
  <section class="card">
    <h3>${title}</h3>
    ${list.length ? `<div class="pgrid">${list.slice().sort((a, b) => cname(a).localeCompare(cname(b), LOCALE)).map(c => `
      <div class="pcard clickable" data-cty="${c}" data-name="${esc(cname(c))}">${flag(c, 'lg')}<div><b>${esc(cname(c))}</b><small>${S.counts[c] ? `${S.counts[c]} ${_t("השתתפויות")}` : _t("מעולם לא השתתפה")} · ${REGION_NAMES[CMAP[c].r]}</small><div class="chips">${tag(c)}</div></div></div>`).join('')}</div>` : `<p class="muted">${_t("אין כרגע מדינות ברשימה הזו.")}</p>`}
  </section>
  <section class="card"><h3>${_t("⭐ Big 5 + מארחת – עולות ישירות לגמר")}</h3><div class="chips">${E.autoQ.map(cchip).join('')}</div></section>`;
}

// ---------- חדשות ----------
function blockText(b) {
  if (typeof b === 'string') return b;
  if (!b) return '';
  if (b.t === 'quote') return b.text; if (b.t === 'h') return b.text;
  if (b.t === 'list') return b.items.join(' ');
  if (b.t === 'social') return b.posts.map(p => p.text).join(' ');
  return '';
}
function readMins(n) { const w = [n.lead, ...n.body.map(blockText)].join(' ').split(/\s+/).length; return Math.max(1, Math.round(w / 180)) + (typeof expandArticle === 'function' ? 2 : 0); }
function fmtViews(v) { return v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1) + 'K' : v; }
function renderBlock(b) {
  if (typeof b === 'string') return b ? `<p>${esc(b)}</p>` : '';
  switch (b.t) {
    case 'h': return `<h3 class="art-h">${esc(b.text)}</h3>`;
    case 'quote': return `<blockquote><p>${esc(b.text)}</p><cite>— ${esc(b.who)}</cite></blockquote>`;
    case 'list': return `<ul class="art-list">${b.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
    case 'facts': return `<div class="factbox"><div class="fb-title">📌 ${esc(b.title)}</div>${b.rows.map(([k, v]) => `<div class="fb-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>`;
    case 'stats': return `<div class="art-stats">${b.items.map(([k, v]) => `<div><b>${esc(v)}</b><small>${esc(k)}</small></div>`).join('')}</div>`;
    case 'poll': {
      const max = Math.max(1, ...b.rows.map(r => r[1]));
      const sum = b.rows.reduce((a, r) => a + r[1], 0);
      return `<div class="pollbox"><div class="fb-title">📊 ${esc(b.title)}</div>${b.rows.map((r, i) => `<div class="poll-row ${r[2] === S.player ? 'me' : ''}"><span class="pl">${r[2] ? flag(r[2]) : ''}${esc(r[0])}</span><span class="pbar"><i style="width:${Math.round(100 * r[1] / max)}%;animation-delay:${i * 60}ms"></i></span><b>${b.votes ? Math.round(100 * r[1] / sum) + '%' : r[1]}</b></div>`).join('')}${b.votes ? `<small class="muted">${b.votes.toLocaleString(LOCALE)} ${_t("הצביעו")}</small>` : ''}</div>`;
    }
    case 'social': return `<div class="socialbox">${b.posts.map(p => `<div class="post ${p.mood || ''}"><div class="avatar">${esc(p.user.slice(1, 3).toUpperCase())}</div><div><b dir="ltr">${esc(p.user)}</b><p>${esc(p.text)}</p><small>♥ ${fmtViews(p.likes)} · 🔁 ${fmtViews(Math.round(p.likes / ri(3, 9)))}</small></div></div>`).join('')}</div>`;
    case 'note': return `<div class="art-note">ℹ️ ${esc(b.text)}</div>`;
    case 'pull': return `<figure class="pullq"><p>${esc(b.text)}</p><figcaption>${esc(b.who || '')}</figcaption></figure>`;
    case 'links': return `<div class="linkbox">${b.ids.map(id => S.news.find(n => n.id === id)).filter(Boolean).map(n => `<a href="#news/${n.id}">${n.c ? flag(n.c) : `<span class="flag flag-x">${NEWS_CATS[n.cat].icon}</span>`}<span>${esc(n.title)}</span><em>${NEWS_CATS[n.cat].n}</em></a>`).join('')}</div>`;
  }
  return '';
}
function newsFlag(n, cls) { return n.c ? flag(n.c, cls) : `<span class="flag flag-x ${cls}">${NEWS_CATS[n.cat].icon}</span>`; }
function filteredNews() {
  const qv = newsFilter.q.trim();
  const fol = S.follow || {}, sav = S.saved || {};
  let list = S.news.filter(n => newsFilter.cat === 'all' || (newsFilter.cat === 'mine' ? n.mine : newsFilter.cat === 'breaking' ? n.breaking : newsFilter.cat === 'saved' ? sav[n.id] : newsFilter.cat === 'follow' ? ((n.c && fol[n.c]) || (n.list || []).some(c => fol[c])) : n.cat === newsFilter.cat));
  if (newsFilter.tag) list = list.filter(n => (n.tags || []).includes(newsFilter.tag));
  if (newsFilter.year) list = list.filter(n => n.year === newsFilter.year);
  if (newsFilter.unread) list = list.filter(n => !S.readNews[n.id]);
  if (newsFilter.country) list = list.filter(n => n.c === newsFilter.country || (n.list && n.list.includes(newsFilter.country)));
  if (qv) list = list.filter(n => (n.title + n.lead + (n.c ? cname(n.c) : '') + n.body.map(blockText).join(' ')).includes(qv));
  if (newsFilter.sort === 'views') list = list.slice().sort((a, b) => b.views - a.views);
  return list;
}
function renderNews(id) {
  if (id && typeof renderWrite === 'function' && (id === 'write' || /^edit-/.test(id))) return renderWrite(id);
  if (id) return renderArticle(+id);
  const E = S.edition;
  const list = filteredNews();
  const count = c => S.news.filter(n => c === 'mine' ? n.mine : c === 'breaking' ? n.breaking : n.cat === c).length;
  const shown = list.slice(0, newsFilter.limit);
  const plain = !newsFilter.q.trim() && !newsFilter.country && newsFilter.sort === 'new';
  const feat = plain ? shown.find(n => n.big) : null;
  const ticker = S.news.filter(n => n.breaking || n.big).slice(0, 10);
  const mostRead = S.news.filter(n => n.year === E.year).slice().sort((a, b) => b.views - a.views).slice(0, 6);
  const mentions = {}; S.news.filter(n => n.year === E.year && n.week <= E.week + 4).forEach(n => { if (n.c) mentions[n.c] = (mentions[n.c] || 0) + 1; });
  const hot = Object.entries(mentions).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const countries = [...new Set(S.news.map(n => n.c).filter(Boolean))].sort((a, b) => cname(a).localeCompare(cname(b), LOCALE));
  // קיבוץ לפי שבוע
  let lastWeek = null, grid = '';
  for (const n of shown.filter(n => n !== feat)) {
    if (newsFilter.sort === 'new' && (n.week !== lastWeek)) { grid += `<div class="week-sep"><span>${n.week > 0 ? `${n.week} ${_t("שבועות לגמר")}` : _t("שבוע התחרות")} · ${fmtDate(weekDate(n.week, n.year))}</span></div>`; lastWeek = n.week; }
    grid += `<a class="ncard ${S.readNews[n.id] ? '' : 'unread'} ${n.mine ? 'mine' : ''} ${n.big ? 'bigc' : ''}" href="#news/${n.id}">
      <div class="ncard-top cat-${n.cat}">${newsFlag(n, 'lg')}<span class="ncat">${NEWS_CATS[n.cat].icon} ${NEWS_CATS[n.cat].n}</span>${n.breaking ? `<span class="brk">${_t("מבזק")}</span>` : ''}</div>
      <div class="ncard-body"><b>${esc(n.title)}</b><p>${esc(n.lead)}</p>
      <small><span>✍️ ${esc(n.author || _t("המערכת"))}</span><span>⏱ ${readMins(n)} ${_t("דק'")}</span><span>👁 ${fmtViews(n.views || 0)}</span></small></div></a>`;
  }
  return `
  ${ticker.length ? `<div class="ticker"><span class="tk-label">${_t("🔴 מבזקים")}</span><div class="tk-track"><div class="tk-move">${[...ticker, ...ticker].map(n => `<a href="#news/${n.id}">${n.c ? flag(n.c) : ''} ${esc(n.title)}</a>`).join('<i>•</i>')}</div></div></div>` : ''}
  <div class="page-title"><h1>${_t("📰 חדשות התחרות")}</h1>
    <div class="news-tools">
      <input id="newsSearch" class="input" placeholder="${_t("חיפוש בכל הכתבות…")}" value="${esc(newsFilter.q)}">
      <select id="newsCountry" class="input sel"><option value="">${_t("כל המדינות")}</option>${countries.map(c => `<option value="${c}" ${newsFilter.country === c ? 'selected' : ''}>${esc(cname(c))}</option>`).join('')}</select>
      <select id="newsSort" class="input sel"><option value="new" ${newsFilter.sort === 'new' ? 'selected' : ''}>${_t("החדשות ביותר")}</option><option value="views" ${newsFilter.sort === 'views' ? 'selected' : ''}>${_t("הכי נקראות")}</option></select>
      ${newsYearsHTML()}
      <label class="chk news-unread"><input type="checkbox" id="newsUnread" ${newsFilter.unread ? 'checked' : ''}> ${_t("רק מה שלא קראתי")} <em>${S.news.filter(n => !S.readNews[n.id]).length}</em></label>
      <button class="btn ghost sm" data-act="markRead">${_t("סמן הכל כנקרא")}</button>
      <a class="btn primary sm" href="#news/write">${_t("✍️ לכתוב כתבה")}</a></div></div>
  ${newsActiveHTML()}
  <div class="tabs wrap">
    <button class="${newsFilter.cat === 'all' ? 'on' : ''}" data-act="newsCat" data-v="all">${_t("הכל")}<em>${S.news.length}</em></button>
    <button class="${newsFilter.cat === 'mine' ? 'on' : ''}" data-act="newsCat" data-v="mine">${_t("⭐ המשלחת שלי")}<em>${count('mine')}</em></button>
    <button class="${newsFilter.cat === 'breaking' ? 'on' : ''}" data-act="newsCat" data-v="breaking">${_t("🔴 מבזקים")}<em>${count('breaking')}</em></button>
    <button class="${newsFilter.cat === 'saved' ? 'on' : ''}" data-act="newsCat" data-v="saved">${_t("🔖 שמורות")}<em>${Object.keys(S.saved || {}).length}</em></button>
    ${Object.keys(S.follow || {}).length ? `<button class="${newsFilter.cat === 'follow' ? 'on' : ''}" data-act="newsCat" data-v="follow">${_t("👀 מדינות שאני עוקב")}<em>${S.news.filter(n => (n.c && S.follow[n.c]) || (n.list || []).some(c => S.follow[c])).length}</em></button>` : ''}
    ${Object.entries(NEWS_CATS).map(([k, c]) => `<button class="${newsFilter.cat === k ? 'on' : ''}" data-act="newsCat" data-v="${k}">${c.icon} ${c.n}<em>${count(k)}</em></button>`).join('')}
  </div>
  <div class="news-layout">
    <div class="news-main">
      ${feat ? `<a class="feature card cat-${feat.cat}" href="#news/${feat.id}">
        <div class="feat-flag">${newsFlag(feat, 'hero')}</div>
        <div><div class="eyebrow">${feat.breaking ? _t("🔴 מבזק · ") : ''}${NEWS_CATS[feat.cat].icon} ${NEWS_CATS[feat.cat].n} · ${feat.week > 0 ? `${feat.week} ${_t("שבועות לגמר")}` : _t("שבוע התחרות")}</div><h2>${esc(feat.title)}</h2><p>${esc(feat.lead)}</p>
        <div class="byline sm"><span class="avatar">${esc((feat.author || _t("מ")).slice(0, 1))}</span>${esc(feat.author || '')} · ⏱ ${readMins(feat)} ${_t("דק' קריאה")}</div></div></a>` : ''}
      <div class="news-grid">${grid || `<p class="muted">${_t("אין כתבות שמתאימות לחיפוש.")}</p>`}</div>
      ${list.length > newsFilter.limit ? `<div class="center"><button class="btn ghost" data-act="moreNews">${_t("טען עוד (")}${list.length - newsFilter.limit})</button></div>` : ''}
    </div>
    <aside class="news-side">
      <section class="card"><h3>${_t("🔥 הכי נקראות")}</h3><ol class="mostread">${mostRead.map((n, i) => `<li><a href="#news/${n.id}"><span class="mr-n">${i + 1}</span><span>${esc(n.title)}<small>👁 ${fmtViews(n.views)}</small></span></a></li>`).join('')}</ol></section>
      ${hot.length ? `<section class="card"><h3>${_t("📣 מדינות שמדברים עליהן")}</h3><div class="chips">${hot.map(([c, k]) => `<button class="cchip clickable" data-act="newsCountry" data-v="${c}">${flag(c)}${esc(cname(c))} <em>${k}</em></button>`).join('')}</div></section>` : ''}
      ${newsFollowSideHTML()}${newsTagsSideHTML()}
      ${typeof nextWeekHTML === 'function' ? nextWeekHTML() + columnsSideHTML() : ''}
      <section class="card"><h3>${_t("📅 עכשיו")}</h3><p class="muted">${E.week > 0 ? `${E.week} ${_t("שבועות לגמר ב")}${esc(E.hostCity || cname(E.host))}` : _t("שבוע התחרות!")}</p><p class="muted">${participants().length} ${_t("מדינות אישרו ·")} ${Object.values(E.entries).filter(x => x.revealedSong).length} ${_t("שירים נחשפו")}</p></section>
    </aside>
  </div>`;
}
function renderArticle(id) {
  const n = S.news.find(x => x.id === id);
  if (!n) return `<p>${_t("הכתבה לא נמצאה")}</p>`;
  if (!S.readNews[id]) { S.readNews[id] = 1; n.views = (n.views || 0) + 1; save(); }
  const idx = S.news.indexOf(n), newer = S.news[idx - 1], older = S.news[idx + 1];
  const related = S.news.filter(x => x.id !== id && ((n.c && (x.c === n.c || (x.list && x.list.includes(n.c)))) || x.cat === n.cat)).slice(0, 5);
  const more = n.c ? S.news.filter(x => x.id !== id && x.c === n.c).length : 0;
  return `
  <div class="art-layout">
  <article class="article card font-${S.newsFont || 0}">
    <div class="art-banner cat-${n.cat}">
      <a href="#news" class="link back">${_t("◂ חזרה לחדשות")}</a>
      ${n.breaking ? `<span class="brk">${_t("🔴 מבזק")}</span>` : ''}
      <div class="art-head">
        ${newsFlag(n, 'xl')}
        <div><div class="eyebrow">${NEWS_CATS[n.cat].icon} ${NEWS_CATS[n.cat].n}${n.mine ? _t(" · ⭐ המשלחת שלך") : ''}</div>
        <h1>${esc(n.title)}</h1></div>
      </div>
    </div>
    <div class="byline"><span class="avatar">${esc((n.author || _t("מ")).slice(0, 1))}</span><div><b>${esc(n.author || _t("מערכת החדשות"))}</b><small>${esc(n.desk || _t("מערכת החדשות"))} · ${fmtDate(weekDate(n.week, n.year))} · ${n.week > 0 ? `${n.week} ${_t("שבועות לגמר")}` : _t("שבוע התחרות")}</small></div>
      <div class="bl-stats"><span>⏱ ${readMins(n)} ${_t("דק' קריאה")}</span><span>👁 ${fmtViews(n.views || 0)} ${_t("צפיות")}</span></div></div>
    ${artToolsHTML(n)}
    <p class="lead">${esc(n.lead)}</p>
    ${tldrHTML(n)}
    <div class="art-body">${(typeof expandArticle === 'function' ? expandArticle(n) : n.body).map(renderBlock).join('')}</div>
    ${n.list ? `<div class="chips art-chips">${n.list.map(cchip).join('')}</div>` : ''}
    ${n.tags && n.tags.length ? `<div class="chips art-tags">${n.tags.map(t => `<button class="tag clickable" data-act="newsTag" data-v="${esc(t)}">#${esc(t)}</button>`).join('')}</div>` : ''}
    ${typeof readerPoll === 'function' ? readerPoll(n) : ''}
    ${typeof articleExtras === 'function' ? articleExtras(n) : ''}
    <div class="art-nav">${older ? `<a href="#news/${older.id}" class="card mini"><small>${_t("◂ הכתבה הקודמת")}</small><b>${esc(older.title)}</b></a>` : '<span></span>'}${newer ? `<a href="#news/${newer.id}" class="card mini left"><small>${_t("הכתבה הבאה ▸")}</small><b>${esc(newer.title)}</b></a>` : '<span></span>'}</div>
  </article>
  <aside class="news-side">
    ${n.c ? `<section class="card side-country">${flag(n.c, 'xl')}<h3>${esc(cname(n.c))}</h3>${followBtn(n.c)}${renderBlock(countryFacts(n.c))}${more ? `<button class="btn ghost sm" data-act="newsCountry" data-v="${n.c}">${_t("כל")} ${more + 1} ${_t("הכתבות על")} ${esc(cname(n.c))}</button>` : ''}</section>` : ''}
    ${related.length ? `<section class="card"><h3>${_t("כתבות קשורות")}</h3><div class="news-mini">${related.map(newsRow).join('')}</div></section>` : ''}
  </aside>
  </div>`;
}

// ---------- היסטוריה ----------
function renderHistory() {
  const H = S.history.slice().reverse();
  return `<div class="page-title"><h1>${_t("🏆 היסטוריה")}</h1></div>
  ${H.map(h => `<section class="card hist">
    <div class="hist-head">${flag(h.winner, 'xl')}<div><div class="eyebrow">${h.year} · ${esc(h.hostCity)}, ${esc(cname(h.host))}</div><h2>${esc(cname(h.winner))}</h2><div>${esc(h.artist)} – "${esc(h.song)}" · <b>${h.points}</b> ${_t("נקודות")}</div>
    ${h.my ? `<div class="muted">${_t("אתה (")}${esc(cname(S.player))}): ${esc(h.my.artist)} – ${h.myPlace ? `${_t("מקום")} ${h.myPlace} ${_t("בגמר")}` : h.mySemiPlace ? `${_t("מקום")} ${h.mySemiPlace.place} ${_t("בחצי גמר")} ${h.mySemiPlace.semi}` : ''}</div>` : ''}</div></div>
    <div class="hist-top">${h.top.slice(0, 10).map((t, i) => `<span>${i + 1}. ${flag(t.c)} ${esc(cname(t.c))} <b>${t.pts}</b></span>`).join('')}</div>
  </section>`).join('')}`;
}

// ---------- אירועים ----------
function onInput(ev) {
  const id = ev.target.id;
  if (id === 'setupSearch') { setupState.q = ev.target.value; const pos = ev.target.selectionStart; $('#app').innerHTML = renderSetup(); const i = $('#setupSearch'); i.focus(); i.setSelectionRange(pos, pos); }
  if (id === 'newsSearch') { newsFilter.q = ev.target.value; const pos = ev.target.selectionStart; render(); const i = $('#newsSearch'); i.focus(); i.setSelectionRange(pos, pos); }
  if (id === 'allSearch') { const v = ev.target.value.trim(); $$('.pcard').forEach(p => p.style.display = !v || p.dataset.name.includes(v) ? '' : 'none'); }
}
function onChange(ev) {
  if (ev.target.id === 'newsCountry') { newsFilter.country = ev.target.value; newsFilter.limit = 30; render(); return; }
  if (ev.target.id === 'newsSort') { newsFilter.sort = ev.target.value; render(); return; }
  if (ev.target.id === 'newsYear') { newsFilter.year = +ev.target.value; newsFilter.limit = 30; render(); return; }
  if (ev.target.id === 'newsUnread') { newsFilter.unread = ev.target.checked; newsFilter.limit = 30; render(); return; }
  if (ev.target.id === 'stagingLive') { playerSetStaging(ev.target.value); toast(_t("קונספט הבמה עודכן")); }
}
function onClick(ev) {
  const b = ev.target.closest('[data-act]');
  const cty = ev.target.closest('[data-cty]');
  if (cty && !b && S) { go('country/' + cty.dataset.cty); return; }
  if (!b) { if (ev.target.id === 'modal' && !$('#modal .locked')) closeModal(); return; }
  const a = b.dataset.act, v = b.dataset.v;
  const E = S && S.edition;
  switch (a) {
    case 'setupPick': setupState.pick = b.dataset.c; $('#app').innerHTML = renderSetup(); break;
    case 'setupMode': setupState.mode = v; $('#app').innerHTML = renderSetup(); break;
    case 'start': { const eb = setupState.role === 'ebu'; newGame(eb ? 'eu' : setupState.pick, eb ? 'random' : setupState.mode); location.hash = 'dash'; render(); toast(eb ? _t("ברוך הבא ל-EBU! אתה מנהל את התחרות 🇪🇺") : `${_t("ברוך הבא! אתה מייצג את")} ${esc(cname(S.player))}`); } if (typeof showTutorial === 'function') showTutorial(0); break;
    case 'goto': go(b.dataset.p); break;
    case 'advance': doAdvance(false); break;
    case 'advanceNext': doAdvance(true); break;
    case 'menu': if (typeof menuHTML === 'function') { modal(menuHTML()); break; } modal(`<h2>${_t("⚙ הגדרות")}</h2><p class="muted">${_t("המשחק נשמר אוטומטית בדפדפן.")}</p><div class="modal-actions"><button class="btn danger" data-act="resetAsk">${_t("משחק חדש (מחיקת השמירה)")}</button><button class="btn ghost" data-act="close">${_t("סגור")}</button></div>`); break;
    case 'resetAsk': modal(`<h2>${_t("להתחיל מחדש?")}</h2><p>${_t("כל ההתקדמות, החדשות וההיסטוריה יימחקו. אי אפשר לבטל.")}</p><div class="modal-actions"><button class="btn danger" data-act="reset">${_t("כן, מחק והתחל מחדש")}</button><button class="btn ghost" data-act="close">${_t("ביטול")}</button></div>`); break;
    case 'reset': resetGame(); setupState = { pick: null, mode: 'random', q: '' }; closeModal(); location.hash = ''; render(); break;
    case 'close': closeModal(); break;
    // משלחת
    case 'methodTab': $$('.method').forEach(x => x.classList.toggle('on', x === b)); $('#nfForm').classList.toggle('hidden', v !== 'nf'); $('#intConfirm').classList.toggle('hidden', v !== 'internal'); break;
    case 'nfType': $$('#nfTypeSeg button').forEach(x => x.classList.toggle('on', x === b)); break;
    case 'diceNf': $('#nfName').value = genNfName(S.player, E.year); break;
    case 'saveNf': {
      const type = $('#nfTypeSeg .on').dataset.v;
      const nfn = $('#nfName').value.trim();
      if (nfn && !/^[A-Za-z0-9 '&!?.,:\-]+$/.test(nfn)) { toast(_t("שם הגמר הארצי חייב להיות באנגלית (אותיות לועזיות בלבד)"), 'err'); $('#nfName').focus(); return; }
      if (nfn && !/[A-Za-z]/.test(nfn)) { toast(_t("השם חייב לכלול לפחות אות אחת באנגלית"), 'err'); return; }
      playerSetMethod(type, { name: $('#nfName').value, week: +$('#nfWeek').value, size: +$('#nfSize').value });
      toast(_t("הגמר הארצי הוכרז! 📺")); rerender(); break;
    }
    case 'saveInternal': playerSetMethod('internal'); toast(_t("בחירה פנימית – עכשיו בחר אמן ושיר")); rerender(); break;
    case 'pickCand': pickedCand = +b.dataset.i; rerender(); break;
    case 'diceSong': $('#songName').value = genSongTitle(S.player, $('#lang') ? $('#lang').value : 'en'); break;
    case 'submitInternal': {
      const cand = pickedCand != null ? E.my.candidates[pickedCand] : null;
      const name = $('#artistName').value.trim();
      if (!name && !cand) { toast(_t("כתוב שם אמן או בחר מועמד"), 'err'); return; }
      playerSetInternal({ cand: cand && (!name || name === cand.artist) ? cand : null, artist: name, song: $('#songName').value, genre: $('#genre').value, lang: $('#lang').value, staging: $('#staging').value, extras: typeof songExtraValues === 'function' ? songExtraValues() : null });
      toast(_t("הנציג נחשף! 🎉")); rerender(); break;
    }
    case 'submitSong': {
      const e = E.entries[S.player], cand = E.my.lineup.find(x => x.artist === e.artist);
      playerSetSong({ song: $('#songName').value, genre: $('#genre').value, lang: $('#lang').value, staging: $('#staging').value, best: cand && cand.genre, extras: typeof songExtraValues === 'function' ? songExtraValues() : null });
      toast(_t("השיר נחשף! 🎵")); rerender(); break;
    }
    case 'runNf': runNfShow(); break;
    case 'confirmPart': playerConfirm(); toast(`✅ ${esc(cname(S.player))} ${_t("משתתפת! עכשיו בחר שיטת בחירה")}`, 'big'); rerender(); break;
    case 'withdrawAsk': modal(`<h2>${_t("🚪 לפרוש מ")}${E.year}?</h2><p>${esc(cname(S.player))} ${_t("לא תופיע ולא תצביע השנה.")} ${E.plan[S.player].decision === 'yes' ? _t("כל מה שבחרת (שיטה, אמן, שיר) יימחק.") : ''} ${_t("אי אפשר לבטל עד המהדורה הבאה.")}</p>
      <div class="field"><label>${_t("הסיבה הרשמית (תופיע בחדשות)")}</label><select id="wdReason" class="input">${WITHDRAW_REASONS.map(r => `<option>${r}</option>`).join('')}<option>${_t("החלטה אמנותית")}</option></select></div>
      <div class="modal-actions"><button class="btn danger" data-act="withdrawYes">${_t("כן, לפרוש")}</button><button class="btn ghost" data-act="close">${_t("ביטול")}</button></div>`); break;
    case 'withdrawYes': playerWithdraw($('#wdReason').value); closeModal(); toast(`${esc(cname(S.player))} ${_t("פרשה מהתחרות")}`); rerender(); break;
    case 'nfStep': window._nf.next(); break;
    case 'nfAll': window._nf.all(); break;
    case 'nfClose': closeModal(); rerender(); break;
    // אירוח
    case 'pickCity': $$('.city').forEach(x => x.classList.toggle('on', x === b)); $('#cityName').value = v; break;
    case 'diceSlogan': $('#slogan').value = pick(SLOGANS); break;
    case 'saveHost': {
      const city = $('#cityName').value.trim();
      if (!city) { toast(_t("כתוב שם עיר"), 'err'); return; }
      playerSetHost(city, $('#venueName').value, $('#slogan').value); toast(`${esc(city)} ${_t("תארח את התחרות! 🏟️")}`); rerender(); break;
    }
    case 'transfer': {
      const to = $('#transferTo').value;
      modal(`<h2>${_t("להעביר את האירוח ל")}${esc(cname(to))}?</h2><p>${esc(cname(to))} ${_t("תהיה המארחת ותעלה ישירות לגמר. אי אפשר לבטל.")}</p><div class="modal-actions"><button class="btn danger" data-act="transferYes" data-v="${to}">${_t("כן, העבר")}</button><button class="btn ghost" data-act="close">${_t("ביטול")}</button></div>`);
      break;
    }
    case 'transferYes': playerTransferHost(v); closeModal(); toast(`${_t("האירוח הועבר ל")}${esc(cname(v))}`); rerender(); break;
    // משתתפות / חדשות
    case 'partTab': partTab = v; rerender(); break;
    case 'newsCat': newsFilter.cat = v; newsFilter.limit = 30; rerender(); break;
    case 'newsCountry': newsFilter.country = v; newsFilter.cat = 'all'; newsFilter.limit = 30; if (route().p === 'news' && !route().a) rerender(); else go('news'); break;
    case 'moreNews': newsFilter.limit += 30; rerender(); break;
    case 'newsTag': newsFilter.tag = v; newsFilter.cat = 'all'; newsFilter.limit = 30; if (route().p === 'news' && !route().a) rerender(); else go('news'); break;
    case 'newsClear': if (v === 'all') { Object.assign(newsFilter, { cat: 'all', q: '', country: '', tag: '', year: 0, unread: false }); } else newsFilter[v] = v === 'year' ? 0 : v === 'unread' ? false : ''; newsFilter.limit = 30; rerender(); break;
    case 'newsSave': S.saved = S.saved || {}; if (S.saved[v]) delete S.saved[v]; else S.saved[v] = 1; save(); toast(S.saved[v] ? _t("🔖 נשמרה – תמצא אותה בלשונית \"שמורות\"") : _t("הוסרה מהשמורות")); rerender(); break;
    case 'newsFollow': S.follow = S.follow || {}; if (S.follow[v]) delete S.follow[v]; else S.follow[v] = 1; save(); toast(S.follow[v] ? `${_t("👀 עכשיו אתה עוקב אחרי")} ${cname(v)}` : `${_t("הפסקת לעקוב אחרי")} ${cname(v)}`); rerender(); break;
    case 'newsFont': S.newsFont = Math.max(-1, Math.min(2, (S.newsFont || 0) + (+v))); save(); rerender(); break;
    case 'newsSpeak': newsSpeak(+v); break;
    case 'markRead': S.news.forEach(n => S.readNews[n.id] = 1); save(); rerender(); break;
    case 'nextAfterCancel': nextAfterCancel(); go('dash'); render(); toast(`${_t("מהדורת")} ${S.edition.year} ${_t("התחילה!")}`, 'big'); break;
    default: if (typeof onWriteAction === 'function' && onWriteAction(a, b)) break; if (typeof onEbuAction === 'function' && onEbuAction(a, b)) break; if (typeof onWorldAction === 'function' && onWorldAction(a, b)) break; if (typeof onPlusAction === 'function' && onPlusAction(a, b)) break; if (typeof onMoreAction === 'function' && onMoreAction(a, b)) break; if (typeof onHostAction === 'function' && onHostAction(a, b)) break; if (typeof onExtraAction === 'function' && onExtraAction(a, b)) break; if (typeof onPromoAction === 'function' && onPromoAction(a, b)) break; if (typeof onShowAction === 'function') onShowAction(a, b);
  }
}

function doAdvance(toNext) {
  const r = toNext ? advanceToNext() : advanceWeek();
  if (S.edition.cancelled) { rerender(); toast(_t("🚫 המהדורה בוטלה"), 'err'); return; }
  if (r.blocked && (!toNext || !r.steps)) {
    modal(`<h2>${_t("⛔ אי אפשר להתקדם עדיין")}</h2><p>${_t("יש משימה שהמועד האחרון שלה הגיע:")}</p>${r.blocked.map(t => `<div class="task due"><div><b>${esc(t.title)}</b></div><button class="btn sm" data-act="gotoClose" data-p="${t.page}">${_t("לביצוע")}</button></div>`).join('')}<div class="modal-actions"><button class="btn ghost" data-act="close">${_t("סגור")}</button></div>`);
    return;
  }
  const n = toNext ? r.news : r.news;
  rerender();
  if (S.edition.week === 0) toast(_t("🎉 הגיע שבוע האירוויזיון! עבור לעמוד \"התחרות\""), 'big');
  else toast(`${toNext ? `${_t("התקדמת")} ${r.steps} ${_t("שבועות.")} ` : ''}${_t("שבוע")} ${S.edition.week} ${_t("לגמר ·")} ${n} ${_t("כתבות חדשות")}`);
  if (typeof weekAlerts === 'function') weekAlerts();
}
document.addEventListener('click', ev => { const b = ev.target.closest('[data-act="gotoClose"]'); if (b) { closeModal(); go(b.dataset.p); } });
