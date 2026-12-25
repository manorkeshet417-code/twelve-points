// ===== הבמה: עיצוב ההופעה שלך ועיצוב הבמה של התחרות =====
const ST3_MAX = 12;
// [id, אייקון, שם, נקודות במה]
const ST3_ACT = {
  bg: { ic: '🖥️', n: _t("מה רואים על המסך"), o: [['none', '⬛', _t("צבע חלק"), 0], ['waves', '〰️', _t("גלי אור"), 1], ['space', '🌌', _t("מסע בחלל"), 1], ['fire', '🔥', _t("להבות"), 1], ['ocean', '🌊', _t("ים וירח"), 1], ['hearts', '💗', _t("לבבות"), 1], ['neon', '🌆', _t("שקיעת ניאון"), 1], ['aurora', '✨', _t("זוהר צפוני"), 1], ['kaleido', '🔷', _t("קליידוסקופ"), 1], ['city', '🏙️', _t("עיר בלילה"), 1], ['eq', '🎚️', _t("מד קול"), 1]] },
  li: { ic: '💡', n: _t("תאורה"), o: [['soft', '🕯️', _t("רכה"), 0], ['sweep', '🔦', _t("מטיילת"), 1], ['cross', '❌', _t("מצטלבת"), 1], ['fan', '🪭', _t("מניפה"), 2], ['pulse', '💓', _t("לפי הקצב"), 1], ['laser', '⚡', _t("לייזרים"), 3]] },
  fx: { ic: '🎆', n: _t("אפקטים"), multi: 3, o: [['pyro', '🔥', _t("עמודי אש"), 3], ['sparks', '🎇', _t("מזרקות ניצוצות"), 2], ['fireworks', '🎆', _t("זיקוקים"), 3], ['confetti', '🎊', _t("קונפטי"), 1], ['smoke', '🌫️', _t("עשן נמוך"), 1], ['glitter', '✨', _t("נצנצים"), 1], ['bubbles', '🫧', _t("בועות"), 1], ['hearts', '💕', _t("לבבות עפים"), 1], ['snow', '❄️', _t("שלג"), 1], ['rain', '🌧️', _t("וילון מים"), 2]] },
  pr: { ic: '🪩', n: _t("תפאורה"), multi: 3, o: [['stairs', '🪜', _t("מדרגות זוהרות"), 2], ['lift', '⏫', _t("במה מתרוממת"), 2], ['piano', '🎹', _t("פסנתר כנף"), 1], ['ring', '⭕', _t("טבעות ניאון"), 1], ['heart', '❤️', _t("לב ענק"), 2], ['star', '⭐', _t("כוכב ענק"), 2], ['moon', '🌙', _t("ירח וכוכבים"), 2], ['disco', '🪩', _t("כדור דיסקו"), 2], ['cage', '🔳', _t("כלוב אור"), 2]] },
  dn: { ic: '💃', n: _t("רקדנים"), o: [[0, '🧍', _t("ללא"), 0], [2, '👯', '2', 1], [4, '💃', '4', 2], [6, '🕺', '6', 3]] },
  mv: { ic: '🎤', n: _t("איך זזים"), o: [['calm', '🌙', _t("רגוע"), 0], ['power', '🦅', _t("דרמטי"), 0], ['dance', '💃', _t("ריקוד"), 0], ['rock', '🤘', _t("קפיצות רוק"), 0]] },
  of: { ic: '👗', n: _t("תלבושת"), o: [['suit', '🤵', _t("חליפה"), 0], ['dress', '👗', _t("שמלה"), 0], ['sparkle', '💎', _t("נוצצת"), 1], ['cape', '🦸', _t("גלימה"), 1], ['wings', '🪽', _t("כנפי אור"), 2]] },
  hs: { ic: '💇', n: _t("שיער"), o: [[0, '👤', _t("קצר"), 0], [1, '👩', _t("ארוך"), 0], [2, '🎀', _t("קוקו"), 0], [3, '🦱', _t("אפרו"), 0]] },
  fl: { ic: '🔲', n: _t("אורות ברצפה"), o: [['none', '⬛', _t("ללא"), 0], ['rings', '🎯', _t("טבעות"), 0], ['grid', '🏁', _t("ריבועים"), 0], ['rays', '☀️', _t("קרניים"), 0]] },
  tx: { ic: '🔤', n: _t("כיתוב על המסך"), o: [['song', '🎵', _t("שם השיר"), 0], ['country', '🌍', _t("שם המדינה"), 0], ['none', '🚫', _t("ללא"), 0]] },
};
const ST3_COL = { c1: _t("צבע ראשון"), c2: _t("צבע שני"), top: _t("בגד"), hair: _t("צבע שיער"), skin: _t("צבע עור") };
const ST3_PAL = [['#ff2e88', '#19e3ff'], ['#8b3dff', '#ff2e88'], ['#ffcc33', '#ff5470'], ['#19e3ff', '#2ee6a0'], ['#ff7a18', '#ffcc33'], ['#5b8cff', '#d6e4ff'], ['#ff3b3b', '#7a1fff'], ['#2ee6a0', '#ffe66d'], ['#ff9ad5', '#fff0b3'], ['#e8ecff', '#6a7bff']];
const ST3_ARENA = {
  sh: { ic: '🏗️', n: _t("צורת הבמה"), o: [['rect', '⬛', _t("קלאסית")], ['round', '⚪', _t("עגולה")], ['runway', '🛤️', _t("עם מסלול לקהל")], ['star', '⭐', _t("כוכב")], ['heart', '❤️', _t("לב")], ['hex', '⬡', _t("משושה")]] },
  sc: { ic: '🖥️', n: _t("צורת המסך"), o: [['wall', '▬', _t("קיר ענק")], ['curved', '◡', _t("קשת עוטפת")], ['panels', '▥', _t("עמודי מסך")], ['cube', '🧊', _t("קובייה מהתקרה")], ['circle', '⚪', _t("עיגול")], ['portal', '🚪', _t("שער")]] },
  sd: { ic: '🎡', n: _t("בצדדים"), o: [['none', '⬛', _t("ללא")], ['water', '🌊', _t("מפלי מים")], ['fire', '🔥', _t("עמודי אש")], ['towers', '🗼', _t("מגדלי מסך")]] },
  hl: { ic: '🏟️', n: _t("האולם"), o: [['dark', '🌑', _t("אולם חשוך")], ['sky', '🌌', _t("שמי לילה")], ['sunset', '🌇', _t("שקיעה")]] },
};
const ST3_HOSTMAP = { cube: { sh: 'rect', sc: 'cube' }, round: { sh: 'round', sc: 'circle' }, water: { sh: 'rect', sc: 'curved', sd: 'water' }, runway: { sh: 'runway', sc: 'wall', sd: 'towers' }, simple: { sh: 'hex', sc: 'panels' } };
// מה מתאים לאיזה סגנון
const ST3_FIT = {
  pop: { bg: ['hearts', 'kaleido', 'waves', 'neon'], li: ['fan', 'pulse', 'sweep'], fx: ['confetti', 'glitter', 'bubbles', 'sparks'], mv: ['dance'], dn: 1 },
  ballad: { bg: ['ocean', 'aurora', 'space'], li: ['soft', 'cross'], fx: ['smoke', 'snow', 'rain', 'glitter'], mv: ['calm', 'power'], dn: 0 },
  rock: { bg: ['fire', 'city', 'eq'], li: ['cross', 'fan', 'pulse'], fx: ['pyro', 'sparks', 'smoke'], mv: ['rock'], dn: 0 },
  edm: { bg: ['kaleido', 'eq', 'space', 'neon'], li: ['laser', 'pulse', 'fan'], fx: ['confetti', 'sparks', 'smoke', 'fireworks'], mv: ['dance'], dn: 1 },
  ethno: { bg: ['fire', 'aurora', 'waves'], li: ['sweep', 'cross'], fx: ['smoke', 'pyro', 'glitter'], mv: ['dance', 'power'], dn: 1 },
  rap: { bg: ['city', 'eq', 'neon'], li: ['pulse', 'sweep', 'laser'], fx: ['smoke', 'sparks', 'pyro'], mv: ['dance', 'rock'], dn: 1 },
  metal: { bg: ['fire', 'eq', 'space'], li: ['cross', 'laser', 'pulse'], fx: ['pyro', 'smoke', 'sparks'], mv: ['rock'], dn: 0 },
  schlager: { bg: ['hearts', 'waves', 'neon'], li: ['fan', 'sweep'], fx: ['confetti', 'glitter', 'hearts', 'sparks'], mv: ['dance'], dn: 1 },
  rnb: { bg: ['neon', 'waves', 'city'], li: ['soft', 'sweep'], fx: ['smoke', 'glitter', 'rain'], mv: ['calm', 'dance'], dn: 1 },
  indie: { bg: ['aurora', 'ocean', 'waves', 'none'], li: ['soft', 'sweep'], fx: ['bubbles', 'snow', 'smoke', 'glitter'], mv: ['calm'], dn: 0 },
  opera: { bg: ['space', 'aurora', 'ocean'], li: ['cross', 'soft', 'fan'], fx: ['smoke', 'sparks', 'fireworks', 'snow'], mv: ['power'], dn: 0 },
  disco: { bg: ['kaleido', 'neon', 'eq'], li: ['fan', 'pulse', 'sweep'], fx: ['glitter', 'confetti', 'bubbles'], mv: ['dance'], dn: 1 },
};
const st3Fit = g => ST3_FIT[g] || ST3_FIT.pop;
const st3Pts = L => Object.entries(ST3_ACT).reduce((s, [k, A]) => s + A.o.filter(o => A.multi ? (L[k] || []).includes(o[0]) : L[k] === o[0]).reduce((x, o) => x + (o[3] || 0), 0), 0);
// מראה קבוע לכל שיר, גם של המחשב
function st3Auto(e) {
  const h = hashStr((e.artist || '') + (e.c || '') + (e.song || '')), at = (a, n) => a[(h >>> n) % a.length], g = e.genre && ST3_FIT[e.genre] ? e.genre : at(Object.keys(ST3_FIT), 3), F = st3Fit(g), p = at(ST3_PAL, 5), s = e.staging;
  const ha = hashStr((e.artist || '') + (e.c || '')), aa = (a, n) => a[(ha >>> n) % a.length];
  const L = { bg: at(F.bg, 2), li: at(F.li, 7), fx: [at(F.fx, 9)], pr: [], dn: F.dn ? at([0, 2, 4], 11) : 0, mv: at(F.mv, 13), of: at(['suit', 'dress', 'sparkle', 'cape', 'dress', 'suit'], 15), hs: (ha >>> 15) % 3, fl: at(['rings', 'grid', 'rays', 'none'], 17), tx: 'song', c1: p[0], c2: p[1], top: aa(['#f4f1ff', '#ff2e88', '#19191f', '#ffcc33', '#8b3dff', '#e02847'], 11), hair: aa(['#1d1524', '#4a2c1c', '#8c5a2b', '#d9a441', '#b3372f', '#3ab6c9', '#e05fa8'], 6), skin: aa(['#f6cfae', '#e8b088', '#c98a5e', '#9a6240', '#6f4429'], 2) };
  if (s === 'pyro' && !L.fx.includes('pyro')) L.fx.unshift('pyro'); if (s === 'dancers') L.dn = at([4, 6], 4); if (s === 'props') L.pr = [at(['stairs', 'heart', 'star', 'moon', 'disco', 'cage', 'piano'], 6)]; if (s === 'light') L.li = at(['laser', 'fan', 'cross'], 8); if (s === 'led') L.pr = at([[], ['ring'], ['lift']], 6); if (s === 'minimal') { L.dn = 0; L.fx = [at(['smoke', 'snow', 'glitter'], 9)]; L.li = 'soft'; }
  if (g === 'ballad' && h % 3 === 0 && !L.pr.length) L.pr = ['piano'];
  return L;
}
const st3Mine = () => { const E = S.edition; return E.my ? E.entries[S.player] || { c: S.player, artist: '', song: '', genre: 'pop' } : null; };
function st3Look(e) { const E = S.edition; return e.st3 || (E.my && e.c === S.player && E.my.st3) || st3Auto(e); }
function st3Score(L, e) {
  const F = st3Fit(e.genre), tips = []; let v = 34;
  if (F.bg.includes(L.bg)) v += 14; else tips.push(_t("מסך שמתאים יותר לסגנון של השיר"));
  if (F.li.includes(L.li)) v += 12; else tips.push(_t("תאורה אחרת"));
  const f = L.fx.filter(x => F.fx.includes(x)).length; v += Math.min(2, f) * 9; if (!f) tips.push(_t("אפקט שמתאים לשיר"));
  if (F.mv.includes(L.mv)) v += 10; else tips.push(_t("תנועה אחרת על הבמה"));
  if (F.dn ? L.dn > 0 : L.dn === 0) v += 7; else tips.push(F.dn ? _t("כמה רקדנים") : _t("פחות רקדנים. השיר הזה אישי"));
  if (L.pr.length) v += 5; else tips.push(_t("תפאורה אחת לפחות"));
  if (L.fx.length > 2 && L.pr.length > 2) { v -= 10; tips.unshift(_t("פחות דברים בבת אחת. העין לא יודעת לאן להסתכל")); }
  return { v: clamp(v, 0, 100), tips };
}
const st3Bonus = e => { if (!e || !e.st3) return 0; return clamp(Math.round((st3Score(e.st3, e).v - 45) / 18), 0, 3); };
// ---------- הבמה של התחרות ----------
function st3Arena() {
  const E = S.edition; let ch = null, col = null; try { ch = hostChoice('stage'); col = hostChoice('color'); } catch (e) { }
  const base = { sh: 'rect', sc: 'wall', sd: 'none', hl: 'dark', co: (col && col.id) || '#ff2e88', ...(ST3_HOSTMAP[ch && ch.id] || {}) };
  return E.arena3 && E.arena3.h === E.host ? { ...base, ...E.arena3 } : base;
}
const st3CanArena = () => { const E = S.edition; return !E.cancelled && E.week > 0 && (isEbu() || E.host === mbMe()); };
const st3CanAct = () => { const E = S.edition; return !E.cancelled && E.week > 0 && mbMe() !== 'eu' && S.edition.plan[mbMe()] && S.edition.plan[mbMe()].decision !== 'no'; };
function st3Scene(e, o = {}) {
  const L = o.look || st3Look(e); let bpm = 116; try { bpm = 60 / songSpec(e).step / 4; } catch (x) { }
  const top = ST3.hex(L.top);
  return { key: (e.c || '') + '|' + (e.artist || '') + '|' + (e.song || '') + (o.k || ''), act: L, arena: o.arena || st3Arena(), bpm: bpm > 130 ? bpm / 2 : bpm, seed: hashStr((e.song || '') + e.c) % 8, energy: o.energy, fixed: o.fixed, cam: o.cam, zoom: o.zoom, onCam: st3CamUI,
    hero: { skin: ST3.hex(L.skin), hair: ST3.hex(L.hair), hs: L.hs, top, bot: L.of === 'cape' ? ST3.hex(L.c1) : top.map(x => x * .45 + .02) }, t1: L.tx === 'country' || !e.song ? cname(e.c) : e.song, t2: L.tx === 'country' || !e.song ? e.artist || '' : e.artist || '', label: `${_t("הבמה בתלת ממד")}: ${cname(e.c)}` };
}
const ST3_CAMS = [['auto', '🎬', _t("במאי")], ['front', '📺', _t("מלפנים")], ['close', '🎤', _t("קרוב")], ['crowd', '🙌', _t("מהקהל")], ['top', '🚁', _t("מלמעלה")], ['side', '↔️', _t("מהצד")], ['back', '🌟', _t("מהבמה")]];
function st3CamUI(k) { document.querySelectorAll('[data-st3=cam]').forEach(b => { const on = b.dataset.v === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
let st3Next = null;
// המקום של הבמה בתוך הדף. ציור הדף מחבר אליו את הבמה
function st3Host(e, o = {}) {
  if (!e || !ST3.ok) return ''; st3Next = { e, o };
  return `<div class="st3 ${o.cls || ''}"><div class="st3-in" data-st3host="1"></div><div class="st3-cams" dir="${IS_EN ? 'ltr' : 'rtl'}">${ST3_CAMS.map(([k, ic, n]) => `<button data-st3="cam" data-v="${k}" title="${n}" aria-label="${n}">${ic}<span>${n}</span></button>`).join('')}</div><button class="st3-full" data-st3="full" title="${_t("מסך מלא")}" aria-label="${_t("מסך מלא")}">⛶</button></div>`;
}
function st3Mount() { const el = document.querySelector('#app [data-st3host]'); if (!el || !st3Next || !S) return; const tb = document.querySelector('header'); if (tb) document.documentElement.style.setProperty('--st3top', tb.offsetHeight + 'px'); ST3.mount(el, st3Scene(st3Next.e, st3Next.o)); }
// ---------- העמוד ----------
const st3UI = { tab: 'act', sec: 'bg' };
const st3Chip = (k, o, on, off, multi) => `<button class="st3-chip ${on ? 'on' : ''}" data-st3="set" data-k="${k}" data-v="${o[0]}" aria-pressed="${on}" ${off ? 'disabled' : ''}><i>${o[1]}</i><b>${o[2]}</b>${o[3] ? `<small>${o[3]} ⚡</small>` : ''}</button>`;
const st3ColIn = (k, v) => `<label class="st3-col"><input type="color" data-st3c="${k}" value="${v}"><span>${k === 'co' ? _t("צבע הבמה") : ST3_COL[k]}</span></label>`;
function st3Panel() {
  const tab = st3UI.tab;
  if (tab === 'arena') {
    const A = st3Arena(), can = st3CanArena(), E = S.edition;
    return `<p class="muted">${can ? _t("כאן מעצבים את הבמה שכל המדינות יופיעו עליה.") : nf(_t("הבמה של {c}. רק המארחת וה-EBU יכולים לשנות אותה, אבל אפשר להסתכל מכל כיוון."), { c: esc(cname(E.host)) })}</p>
      ${Object.entries(ST3_ARENA).map(([k, G]) => `<h4>${G.ic} ${G.n}</h4><div class="st3-chips">${G.o.map(o => st3Chip(k, o, A[k] === o[0], !can)).join('')}</div>`).join('')}
      ${can ? `<div class="st3-cols">${st3ColIn('co', A.co)}</div><div class="row-btns"><button class="btn ghost sm" data-st3="rndArena">🎲 ${_t("הפתעה")}</button><button class="btn ghost sm" data-st3="resetArena">↩️ ${_t("לבמה הרגילה")}</button></div>` : ''}`;
  }
  return mbRun(() => {
    const e = st3Mine(), can = st3CanAct(), L = st3Look(e), used = st3Pts(L), left = ST3_MAX - used, R = st3Score(L, e), sec = ST3_ACT[st3UI.sec] ? st3UI.sec : 'bg', G = ST3_ACT[sec], my = S.edition.my;
    return `<div class="st3-top"><div class="st3-pts"><small>⚡ ${_t("נקודות במה")}</small><b><bdi dir="ltr">${used}/${ST3_MAX}</bdi></b><div class="hf-bar"><i style="width:${Math.min(100, used / ST3_MAX * 100)}%"></i></div></div>
        <div class="st3-pts"><small>🎯 ${_t("כמה זה מתאים לשיר")}</small><b><bdi dir="ltr">${e.song ? R.v + '/100' : '–'}</bdi></b><div class="hf-bar"><i style="width:${e.song ? R.v : 0}%"></i></div></div></div>
      <p class="muted">${!e.genre || !e.song ? _t("עוד אין לך שיר. אפשר כבר לעצב, והעיצוב יחכה לשיר.") : R.tips.length ? `💡 ${_t("מה יכול לעזור")}: ${R.tips.slice(0, 2).join(' · ')}` : `🔥 ${_t("העיצוב יושב בול על השיר!")}`}</p>
      ${can ? '' : `<p class="muted">🔒 ${S.edition.week <= 0 ? _t("שבוע התחרות התחיל, והעיצוב כבר סגור.") : _t("כדי לעצב צריך להשתתף בתחרות.")}</p>`}
      <div class="st3-secs" role="tablist">${Object.entries(ST3_ACT).map(([k, X]) => `<button role="tab" class="${k === sec ? 'on' : ''}" aria-selected="${k === sec}" data-st3="sec" data-v="${k}">${X.ic} ${X.n}</button>`).join('')}<button role="tab" class="${st3UI.sec === 'col' ? 'on' : ''}" data-st3="sec" data-v="col">🎨 ${_t("צבעים")}</button></div>
      ${st3UI.sec === 'col' ? `<div class="st3-pals">${ST3_PAL.map((p, i) => `<button data-st3="pal" data-v="${i}" ${can ? '' : 'disabled'} class="${L.c1 === p[0] && L.c2 === p[1] ? 'on' : ''}" style="background:linear-gradient(120deg,${p[0]} 50%,${p[1]} 50%)" aria-label="${_t("צבעים")} ${i + 1}"></button>`).join('')}</div>${can ? `<div class="st3-cols">${Object.keys(ST3_COL).map(k => st3ColIn(k, L[k])).join('')}</div>` : ''}`
        : `${G.multi ? `<p class="muted">${nf(_t("אפשר לבחור עד {n}."), { n: G.multi })}</p>` : ''}<div class="st3-chips">${G.o.map(o => { const on = G.multi ? L[sec].includes(o[0]) : L[sec] === o[0], cur = G.multi ? 0 : (G.o.find(x => x[0] === L[sec]) || [])[3] || 0; return st3Chip(sec, o, on, !can || (!on && ((o[3] || 0) - cur > left || (G.multi && L[sec].length >= G.multi)))); }).join('')}</div>`}
      ${can ? `<div class="row-btns"><button class="btn ghost sm" data-st3="rnd">🎲 ${_t("הפתעה")}</button><button class="btn ghost sm" data-st3="fit">🎯 ${_t("שיתאים לשיר")}</button><button class="btn ghost sm" data-st3="reset">↩️ ${_t("מהתחלה")}</button>${my.st3 && e.song && !my.st3news ? `<button class="btn primary sm" data-st3="news">📰 ${_t("לחשוף לתקשורת")}</button>` : ''}</div>` : ''}
      ${my.st3 && e.song ? `<p class="muted">${_t("העיצוב נשמר לבד.")} ${st3Bonus(e) ? nf(_t("הוא מוסיף {n} נקודות לציון הבמה שלך."), { n: st3Bonus(e) }) : _t("בינתיים הוא לא מוסיף לציון. כשהוא יתאים יותר לשיר, הוא יוסיף.")}</p>` : ''}`;
  });
}
function renderStage3() {
  const E = S.edition, act = mbMe() !== 'eu' && E.plan[mbMe()] && E.plan[mbMe()].decision !== 'no'; if (!act) st3UI.tab = 'arena';
  if (!ST3.ok) return `<div class="page-title"><h1>🎪 ${_t("הבמה")}</h1></div><section class="card"><p>${_t("הדפדפן הזה לא מצליח להציג תלת ממד. נסו דפדפן אחר או מכשיר אחר.")}</p></section>`;
  let e = act ? mbRun(() => ({ ...st3Mine(), st3: st3Look(st3Mine()) })) : null;
  if (!e) { const L = participants().map(c => E.entries[c]).filter(x => x && x.song && x.revealedSong); e = L[0] || { c: E.host, artist: cname(E.host), song: '', genre: 'pop', staging: 'led' }; }
  st3UI.e = e;
  return `<div class="page-title"><h1>🎪 ${_t("הבמה")}</h1><p class="muted">${_t("גוררים כדי להסתובב, ומקרבים עם שתי אצבעות או עם הגלגלת.")}</p></div>
    <div class="st3-page"><div class="st3-view">${st3Host(e, { zoom: 1, cls: 'big' })}<div class="row-btns st3-tools"><button class="btn sm" data-st3="play">🎵 ${_t("להשמיע את השיר")}</button><button class="btn sm" data-st3="photo">📸 ${_t("לשמור תמונה")}</button></div></div>
    <section class="card st3-panel">${act ? `<div class="seg"><button class="${st3UI.tab === 'act' ? 'on' : ''}" data-st3="tab" data-v="act">🎤 ${_t("ההופעה שלי")}</button><button class="${st3UI.tab === 'arena' ? 'on' : ''}" data-st3="tab" data-v="arena">🏟️ ${_t("הבמה של התחרות")}</button></div>` : ''}<div id="st3Panel">${st3Panel()}</div></section></div>`;
}
function st3Paint() { // מעדכן את הבמה והלוח בלי לצייר את כל הדף מחדש
  const p = $('#st3Panel'); if (!p) return; const s = p.querySelector('.st3-secs'), x = s ? s.scrollLeft : 0; p.innerHTML = st3Panel(); const s2 = p.querySelector('.st3-secs'); if (s2) s2.scrollLeft = x;
  document.querySelectorAll('.st3-panel>.seg button').forEach(b => b.classList.toggle('on', b.dataset.v === st3UI.tab)); st3Scenery();
}
function st3Scenery() { if (mbMe() !== 'eu' && st3Next && st3Next.e.c === mbMe()) st3Next.e = mbRun(() => ({ ...st3Mine(), st3: st3Look(st3Mine()) })); st3Mount(); }
function st3Edit(fn) { if (!st3CanAct()) return; mbRun(() => { const E = S.edition, e = st3Mine(), L = JSON.parse(JSON.stringify(st3Look(e))); fn(L, e); if (st3Pts(L) > ST3_MAX) return; E.my.st3 = L; if (E.entries[S.player]) E.entries[S.player].st3 = L; save(); }); }
function st3EditArena(fn) { if (!st3CanArena()) return; const A = st3Arena(); fn(A); S.edition.arena3 = { ...A, h: S.edition.host }; save(); }
function st3Trim(L) { while (st3Pts(L) > ST3_MAX) { if (L.fx.length > 1) L.fx.pop(); else if (L.pr.length) L.pr.pop(); else if (L.dn) L.dn -= 2; else L.of = 'suit'; } }
function st3Random(L, F) {
  const P = k => pick(ST3_ACT[k].o)[0], pal = pick(ST3_PAL); L.c1 = pal[0]; L.c2 = pal[1]; L.fl = P('fl'); L.pr = shuffle(ST3_ACT.pr.o.map(o => o[0])).slice(0, ri(1, 2));
  L.bg = F ? pick(F.bg) : P('bg'); L.li = F ? pick(F.li) : P('li'); L.fx = F ? shuffle(F.fx.slice()).slice(0, 2) : shuffle(ST3_ACT.fx.o.map(o => o[0])).slice(0, ri(1, 2)); L.mv = F ? pick(F.mv) : P('mv'); L.dn = F ? (F.dn ? pick([2, 4]) : 0) : P('dn'); if (!F) { L.of = P('of'); L.top = pick(['#f4f1ff', '#ff2e88', '#19191f', '#ffcc33', '#8b3dff', '#e02847', '#19e3ff']); }
  while (F && st3Pts(L) > ST3_MAX && L.pr.length > 1) L.pr.pop(); if (F && st3Pts(L) > ST3_MAX) L.of = 'suit'; if (F && st3Pts(L) > ST3_MAX && L.dn > 2) L.dn = 2; if (F && st3Pts(L) > ST3_MAX) L.pr = ['ring']; st3Trim(L);
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-st3]'); if (!b || b.disabled) return; const a = b.dataset.st3, v = b.dataset.v, k = b.dataset.k;
  if (a === 'cam') return ST3.setCam(v);
  if (a === 'full') { const w = b.closest('.st3'), off = () => { w.classList.remove('max'); document.body.classList.remove('st3-lock'); }; if (document.fullscreenElement) return document.exitFullscreen(); if (w.classList.contains('max')) return off(); if (w.requestFullscreen) w.requestFullscreen().catch(() => { w.classList.add('max'); document.body.classList.add('st3-lock'); }); else { w.classList.add('max'); document.body.classList.add('st3-lock'); } return; }
  if (!S) return;
  if (a === 'photo') { const u = ST3.photo(); if (!u) return; const l = document.createElement('a'); l.href = u; l.download = 'twelve-points-stage.png'; l.click(); toast(_t("📸 התמונה נשמרה")); return; }
  if (a === 'play') { if (!SND.on) { setSound(true); renderTop(route().p); } if (SND.song) return stopSong(); playSong(st3UI.e && st3UI.e.song ? st3UI.e : { c: mbMe(), song: 'demo', genre: 'pop', artist: '' }, { force: true }); return; }
  if (a === 'tab') { st3UI.tab = v; if (v === 'arena' && ST3.cam === 'auto') ST3.setCam('front'); return st3Paint(); }
  if (a === 'sec') { st3UI.sec = v; return st3Paint(); }
  if (a === 'set') {
    if (ST3_ARENA[k]) st3EditArena(A => { A[k] = v; });
    else st3Edit(L => { const G = ST3_ACT[k], id = G.o.find(o => String(o[0]) === v)[0]; if (G.multi) L[k] = L[k].includes(id) ? L[k].filter(x => x !== id) : L[k].concat(id).slice(-G.multi); else L[k] = id; });
  }
  if (a === 'pal') st3Edit(L => { [L.c1, L.c2] = ST3_PAL[+v]; });
  if (a === 'rnd') st3Edit(L => st3Random(L)); if (a === 'fit') st3Edit((L, e) => st3Random(L, st3Fit(e.genre)));
  if (a === 'reset' && st3CanAct()) mbRun(() => { const E = S.edition; delete E.my.st3; if (E.entries[S.player]) delete E.entries[S.player].st3; save(); });
  if (a === 'rndArena') st3EditArena(A => { for (const x in ST3_ARENA) A[x] = pick(ST3_ARENA[x].o)[0]; A.co = pick(ST3_PAL)[ri(0, 1)]; }); if (a === 'resetArena' && st3CanArena()) { delete S.edition.arena3; save(); }
  if (a === 'news') mbRun(() => { const E = S.edition, me = S.player, e = st3Mine(), L = E.my.st3; if (!L || !e.song || E.my.st3news) return; E.my.st3news = 1; natSupport(2); const nm = (g, x) => (ST3_ACT[g].o.find(o => o[0] === x) || [])[2];
    addNews('songs', me, nf(_t("{c} חושפת את הבמה של \"{s}\""), { c: cname(me), s: e.song }), nf(_t("על המסך: {b}. בתאורה: {l}."), { b: nm('bg', L.bg), l: nm('li', L.li) }), [...(L.fx.length ? [nf(_t("האפקטים שאושרו: {f}."), { f: L.fx.map(x => nm('fx', x)).join(', ') })] : []), ...(L.pr.length ? [nf(_t("ועל הבמה עצמה: {p}."), { p: L.pr.map(x => nm('pr', x)).join(', ') })] : []), Q(e.artist, _t("חלמתי על הבמה הזאת. עכשיו צריך רק לזכור את המילים.")), social('hype', 3, { c: me, a: e.artist })], { mine: true, big: true, tags: [_t("המשלחת שלך")] }); save(); toast(_t("📰 הכתבה התפרסמה")); });
  st3Paint();
});
document.addEventListener('input', ev => { const k = ev.target.dataset && ev.target.dataset.st3c; if (!k || !S) return; const v = ev.target.value; if (k === 'co') st3EditArena(A => { A.co = v; }); else st3Edit(L => { L[k] = v; }); st3Scenery(); });
document.addEventListener('fullscreenchange', () => window.dispatchEvent(new Event('resize')));
// ---------- חיבורים ----------
{
  const _r = render, _pv = perfView, _fx = stageFx, _sq = stageQ, _ss = stgStart, _pi = playerSetInternal, _hq = hostHQ;
  ROUTES.splice(ROUTES.findIndex(r => r[0] === 'hosting') + 1, 0, ['stage', _t("הבמה"), '🎪']);
  render = function () { st3Next = null; document.body.classList.remove('st3-lock'); const r = _r.apply(this, arguments); st3Mount(); return r; };
  stageQ = function (e) { return _sq(e) + st3Bonus(e); };
  stageFx = function (e) { return ST3.ok ? '' : _fx(e); };
  perfView = function (k) { const h = _pv.apply(this, arguments); if (!ST3.ok) return h; const d = S.edition.show[k], c = d.order[d.perf]; return h.replace('stagecard perf', 'stagecard perf has3').replace('<div class="perf-num">', () => st3Host(S.edition.entries[c], { energy: .35 + crowd(c, d.live) / 110 }) + '<div class="perf-num">'); };
  // במשחק ההופעה: הבמה מאחורי התווים
  stgStart = async function () { const r = _ss.apply(this, arguments); const s = stg, el = document.querySelector('#stgScene'); if (el && s && ST3.ok) { const d = document.createElement('div'); d.className = 'st3-bg'; el.prepend(d); ST3.mount(d, st3Scene(s.e, { fixed: true, k: 'game', energy: 1, cam: 'game' })); } return r; };
  playerSetInternal = function () { const r = _pi.apply(this, arguments), E = S.edition, e = E.entries[S.player]; if (e && E.my.st3) { e.st3 = E.my.st3; save(); } return r; };
  // השיר נבחר בדרך אחרת (קדם לאומי למשל)? העיצוב עובר אליו
  const _aw = advanceWeek; advanceWeek = function () { const r = _aw.apply(this, arguments); if (S && S.edition && mbMe() !== 'eu') mbRun(() => { const E = S.edition, e = E.entries[S.player]; if (e && E.my && E.my.st3 && !e.st3) { e.st3 = E.my.st3; save(); } }); return r; };
  hostHQ = function () { return _hq.apply(this, arguments) + `<section class="card"><div class="card-head"><h3>🎪 ${_t("הבמה בתלת ממד")}</h3><a class="btn sm primary" href="#stage" data-st3go="arena">${_t("לעצב את הבמה")}</a></div></section>`; };
  document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-st3go]'); if (b) st3UI.tab = b.dataset.st3go; });
}
// לכל תחרות נוספת במה משלה
function st3SpinArena(k) { const h = hashStr('arena' + k + S.edition.year), at = (a, n) => a[(h >>> n) % a.length][0]; return { sh: at(ST3_ARENA.sh.o, 3), sc: at(ST3_ARENA.sc.o, 7), sd: at(ST3_ARENA.sd.o, 11), hl: at(ST3_ARENA.hl.o, 14), co: ST3_PAL[(h >>> 5) % ST3_PAL.length][0] }; }
