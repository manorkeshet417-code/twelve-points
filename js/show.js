// ===== שבוע התחרות: הגרלות, הופעות, הצבעה, חשיפת נקודות =====
let showTimers = [];
function stopShowTimers() { showTimers.forEach(t => { clearInterval(t); clearTimeout(t); }); showTimers = []; }

const PHASES = [
  ['sf1_draw', _t("הגרלה")], ['sf1_perf', _t("חצי גמר 1")], ['sf1_vote', _t("הצבעה")], ['sf1_res', _t("העולות")],
  ['sf2_draw', _t("הגרלה")], ['sf2_perf', _t("חצי גמר 2")], ['sf2_vote', _t("הצבעה")], ['sf2_res', _t("העולות")],
  ['final_draw', _t("הגרלה")], ['final_perf', _t("הגמר הגדול")], ['final_vote', _t("הצבעה")], ['final_jury', _t("שופטים")], ['final_tele', _t("קהל")], ['final_done', _t("זוכה")],
];
const keyOf = ph => ph.split('_')[0];      // sf1 / sf2 / final
const showName = k => k === 'sf1' ? _t("חצי גמר 1") : k === 'sf2' ? _t("חצי גמר 2") : _t("הגמר הגדול");

function performersFor(k) {
  const E = S.edition;
  if (k === 'sf1') return E.semis[1].slice();
  if (k === 'sf2') return E.semis[2].slice();
  const parts = participants(true);
  return [...E.autoQ.filter(c => parts.includes(c)), ...E.results.sf1.qualifiers, ...E.results.sf2.qualifiers];
}
function canVote(k) { if (!playerIn()) return false; return k === 'final' ? true : playerSemi() === +k.slice(2); }

// ---------- עמוד התחרות ----------
function renderContest() {
  const E = S.edition;
  const head = `<div class="page-title"><h1>✨ ${E.hostCity ? esc(E.hostCity) : esc(cname(E.host))} ${E.year}</h1><p class="muted">${E.venue ? esc(E.venue) + ' · ' : ''}${E.slogan ? `"${esc(E.slogan)}"` : ''}</p></div>`;
  if (E.cancelled && typeof cancelBanner === 'function') return head + cancelBanner();
  if (E.week > 0) {
    return head + `
      ${E.semis ? allocationCard() : `<section class="card"><h3>${_t("🎲 הגרלת חצאי הגמר")}</h3><p class="muted">${_t("ההגרלה תתקיים בשבוע 22 לגמר (")}${fmtDate(weekDate(22))}${_t("). שם ייקבע לאיזה חצי גמר כל מדינה משובצת – ובאיזה חצי גמר מותר לך להצביע.")}</p></section>`}
      ${oddsCard()}
      <section class="card"><h3>${_t("📅 שבוע התחרות")}</h3><p class="muted">${_t("בשבוע 0: הגרלת סדר הופעות ← חצי גמר 1 ← הגרלה ← חצי גמר 2 ← הגרלה ← הגמר הגדול. אחרי כל מופע – 30 שניות להצביע ולתת 12 נקודות.")}</p></section>`;
  }
  const sh = E.show;
  const idx = PHASES.findIndex(p => p[0] === sh.phase);
  const stepper = `<div class="stepper">${PHASES.map(([id, n], i) => `<span class="${i < idx ? 'done' : i === idx ? 'now' : ''} ${id.endsWith('_draw') ? 'sm' : ''}">${n}</span>`).join('')}</div>`;
  let stage = '';
  const ph = sh.phase, k = keyOf(ph);
  if (ph.endsWith('_draw')) stage = drawView(k);
  else if (ph.endsWith('_perf')) stage = perfView(k);
  else if (ph.endsWith('_vote')) stage = voteView(k);
  else if (ph.endsWith('_res')) stage = semiResView(k);
  else if (ph === 'final_jury' || ph === 'final_tele') stage = revealView();
  else if (ph === 'final_done') stage = doneView();
  if (typeof hostShowCard === 'function') stage += hostShowCard(k, ph);
  if (typeof producerOrderCard === 'function') stage = producerOrderCard(k, ph) + stage;
  return head + stepper + stage + (ph !== 'final_done' ? allocationCard() : '');
}
function allocationCard() {
  const E = S.edition, s = E.semis, me = S.player;
  if (!s) return '';
  const col = n => `<div><h4>${_t("חצי גמר")} ${n}</h4><div class="chips">${s[n].map(c => `<span class="cchip ${c === me ? 'me' : ''}">${flag(c)}${esc(cname(c))}</span>`).join('')}</div>
    <small class="muted">${_t("מצביעות גם:")} ${Object.keys(s.voteIn).filter(c => s.voteIn[c] === n).map(cname).join(', ')}</small></div>`;
  return `<section class="card"><h3>${_t("🎲 חלוקה לחצאי הגמר")}</h3>
    <p>${!playerIn() ? `${esc(cname(me))} ${_t("לא משתתפת השנה, ולכן לא מצביעה.")}` : `${esc(cname(me))} ${s[1].includes(me) || s[2].includes(me) ? `${_t("מופיעה ומצביעה ב")}<b>${_t("חצי גמר")} ${playerSemi()}</b>` : `${_t("עולה ישירות לגמר ומצביעה ב")}<b>${_t("חצי גמר")} ${playerSemi()}</b>`}${_t(". בחצי הגמר השני אין לך זכות הצבעה.")}`}</p>
    <div class="alloc">${col(1)}${col(2)}</div>
    <div class="muted" style="margin-top:10px">${_t("עולות ישירות לגמר:")} ${E.autoQ.map(cname).join(', ')}</div></section>`;
}
function oddsCard() {
  const E = S.edition;
  if (!E.odds || !E.odds.length) computeOdds();
  const o = E.odds.slice(0, 10);
  if (!o.length) return `<section class="card"><h3>${_t("📈 יחסי הימורים")}</h3><p class="muted">${_t("עדיין אין מספיק שירים שנחשפו.")}</p></section>`;
  return `<section class="card"><h3>${_t("📈 יחסי הימורים")}</h3><div class="odds">${o.map((x, i) => `<div class="odd ${x.c === S.player ? 'me' : ''}"><span class="num">${i + 1}</span>${flag(x.c)}<b>${esc(cname(x.c))}</b><span class="obar"><i style="width:${Math.max(4, x.chance * 2.5)}%"></i></span><span>${x.chance}%</span></div>`).join('')}</div></section>`;
}

// ---------- הגרלה ----------
function ensureDraw(k) {
  const sh = S.edition.show;
  if (!sh[k]) { sh[k] = { pot: shuffle(performersFor(k)), order: [], perf: 0 }; save(); }
  return sh[k];
}
function drawView(k) {
  const d = ensureDraw(k), me = S.player, n = d.pot.length + d.order.length;
  const done = !d.pot.length;
  return `<section class="card stagecard">
    <h2>${_t("🎲 הגרלת סדר ההופעות –")} ${showName(k)}</h2>
    <p class="muted">${n} ${_t("מדינות. כל לחיצה מוציאה מדינה מהקערה ומשבצת אותה למקום הבא.")}</p>
    <div class="draw">
      <div class="bowl">${d.pot.map(c => `<span class="ball">${flag(c)}</span>`).join('') || `<span class="muted">${_t("הקערה ריקה")}</span>`}</div>
      <ol class="ro">${Array.from({ length: n }, (_, i) => { const c = d.order[i]; return `<li class="${c ? 'filled' : ''} ${c === me ? 'me' : ''} ${i === d.order.length - 1 ? 'pop' : ''}"><span class="num">${i + 1}</span>${c ? `${flag(c)}<b>${esc(cname(c))}</b>` : '<i>?</i>'}</li>`; }).join('')}</ol>
    </div>
    <div class="stage-actions">${done ? `<button class="btn primary big" data-act="startPerf">${showName(k)} ${_t("מתחיל! ▸")}</button>` : `<button class="btn primary big" data-act="drawOne">${_t("שלוף מדינה 🎲")}</button><button class="btn ghost" data-act="drawAll">${_t("שלוף הכול")}</button>`}${funSkipBtn(k)}</div>
  </section>`;
}

// ---------- הופעות ----------
function crowd(c, live) { const e = S.edition.entries[c]; return clamp(Math.round((teleAppeal(e) + live[c] * 2 - 30) * 1.6), 5, 100); }
const COMMENTATORS = [_t("דנה כהן"), _t("יואב שגיא")];
function commentary(c, k) {
  const E = S.edition, e = E.entries[c], o = oddsRank(c), g = GMAP[e.genre].n, lines = [];
  if (c === S.player) lines.push(pick([_t("והנה הרגע שכולנו חיכינו לו!"), _t("זה הנציג שלנו – תחזיקו חזק!"), _t("הלב דופק... הנה אנחנו!")]));
  if (o === 1) lines.push(`${_t("הפייבוריטית של המהמרים!")} ${e.artist} ${_t("מגיע/ה עם כל הלחץ שבעולם.")}`);
  else if (o && o <= 5) lines.push(`${cname(c)} ${_t("במקום")} ${o} ${_t("אצל המהמרים – זו הופעה שיכולה להכריע.")}`);
  else if (o && o > 20) lines.push(`${_t("אף אחד לא מהמר על")} ${cname(c)}${_t("... אבל הקהל אוהב הפתעות.")}`);
  if (E.host === c) lines.push(_t("המארחת על הבמה – תשמעו את האולם!"));
  if (E.plan[c] && E.plan[c].kind === 'debut') lines.push(`${_t("הופעת בכורה היסטורית ל")}${cname(c)}!`);
  if (e.genre === E.trend) lines.push(`${g} ${_t("– בדיוק הטרנד של השנה.")}`);
  lines.push(pick([`${g} ${_t("ב")}${LMAP[e.lang].n}${_t(", עם")} ${SMAP[e.staging].n}.`, `${_t("שימו לב לרגע שינוי הסולם בסוף.")}`, `${e.artist} ${_t("נראה/ית רגוע/ה לגמרי.")}`, `${_t("בחזרות זו הייתה אחת ההופעות הכי מדוברות.")}`, `${_t("הקהל כבר מוחא כפיים בקצב.")}`, `${_t("שלוש דקות שיכולות לשנות חיים.")}`]));
  return lines.slice(0, 2).join(' ');
}
function stageFx(e) {
  const hue = hashStr(e.c + e.song) % 360;
  switch (e.staging) {
    case 'pyro': return `<div class="fx pyro">${Array.from({ length: 9 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>`;
    case 'led': return `<div class="fx led" style="--hue:${hue}"></div>`;
    case 'dancers': return `<div class="fx dancers">${['💃', '🕺', '💃', '🕺', '💃'].map((d, i) => `<span style="--i:${i}">${d}</span>`).join('')}</div>`;
    case 'props': return `<div class="fx props">${['🦄', '🎈', '🪩', '⭐', '🌈', '🦋', '🎆'].map((d, i) => `<span style="--i:${i}">${d}</span>`).join('')}</div>`;
    case 'light': return `<div class="fx beams" style="--hue:${hue}">${'<span></span>'.repeat(6)}</div>`;
    default: return `<div class="fx spot"></div>`;
  }
}
function chatFeed(c) {
  const e = S.edition.entries[c];
  return Array.from({ length: 6 }, (_, i) => {
    const m = pick(['hype', 'hype', 'mixed', 'neg']);
    const t = pick(SOCIAL_LINES[m]).replace('{c}', cname(c)).replace('{a}', e.artist).replace('{s}', e.song).replace('{h}', S.edition.hostCity || '');
    return `<div class="msg" style="animation-delay:${(i * 1.3 + .4).toFixed(1)}s"><b dir="ltr">@${pick(HANDLES)}</b> ${esc(t)}</div>`;
  }).join('');
}
function perfView(k) {
  const d = S.edition.show[k], me = S.player, i = d.perf, c = d.order[i], e = S.edition.entries[c];
  const last = i >= d.order.length - 1;
  return `<section class="card stagecard perf ${c === me ? 'mine' : ''}">
    ${stageFx(e)}
    <div class="lights"><span></span><span></span><span></span><span></span><span></span></div>
    <div class="perf-num">${i + 1}<small>/${d.order.length}</small></div>
    <div class="perf-main" key="${c}">
      ${flag(c, 'hero')}
      <div class="perf-country">${esc(cname(c))}${c === me ? ` <span class="tag pink">${_t("אתה!")}</span>` : ''}</div>
      <div class="perf-artist">${esc(e.artist)}</div>
      <div class="perf-song">"${esc(e.song)}"</div>
      <div class="chips center">${[GMAP[e.genre].n, LMAP[e.lang].n, SMAP[e.staging].n].map(t => `<span class="tag">${t}</span>`).join('')}${typeof songChips === 'function' ? songChips(e) : ''}</div>
      <div class="crowd"><span>${_t("תגובת הקהל באולם")}</span><div class="cbar"><i style="--v:${crowd(c, d.live)}%"></i></div></div>
      <div class="comm"><span class="mic">🎙️</span><div><small>${esc((S.edition.presenters || COMMENTATORS)[0])} ${_t("בפרשנות")}</small><p>${esc(commentary(c, k))}</p></div></div>
    </div>
    <div class="chat"><div class="chat-h">${_t("💬 צ'אט חי")} ${SND.on ? _t("· 🎵 מתנגן") : ''}</div>${chatFeed(c)}</div>
    ${funPerfBar(k, c)}
    <div class="stage-actions">
      ${funMyTurn(k) ? funMyTurnHTML(k) : last ? `<button class="btn primary big" data-act="toVote">${_t("סיום ההופעות – להצבעה! ▸")}</button>` : `<button class="btn primary big" data-act="nextPerf">${_t("להופעה הבאה ◂")}</button>`}
      <button class="btn ghost" data-act="autoPerf">${showTimers.length ? _t("⏸ עצור") : _t("▶ ניגון אוטומטי")}</button>
      ${last ? '' : `<button class="btn ghost" data-act="skipPerf">${funMineAhead(k) ? _t("דלג להופעה שלי ⏭") : _t("דלג לסוף ⏭")}</button>`}
      ${funSkipBtn(k)}
    </div>
    <div class="ro-mini">${d.order.map((x, j) => `<span class="${j === i ? 'now' : j < i ? 'past' : ''} ${x === me ? 'me' : ''}" title="${esc(cname(x))}">${flag(x)}</span>`).join('')}</div>
  </section>`;
}

// ---------- הצבעה ----------
let votePick = null;
function voteView(k) {
  const E = S.edition, d = E.show[k], me = S.player;
  if (!d.voteEnds) { d.voteEnds = Date.now() + 30000; votePick = null; save(); }
  const ok = canVote(k);
  return `<section class="card stagecard vote">
    <div class="vote-head">
      <div><h2>${_t("📞 ההצבעה פתוחה –")} ${showName(k)}</h2>
      <p class="muted">${ok ? `${_t("בחר מדינה אחת שתקבל ממך")} <b>${_t("12 נקודות")}</b>${_t(". אי אפשר להצביע ל")}${esc(cname(me))}.` : (!playerIn() ? `${esc(cname(me))} ${_t("לא משתתפת השנה, לכן")} <b>${_t("אין לך זכות הצבעה")}</b>.` : `${esc(cname(me))} ${_t("משובצת להצביע בחצי גמר")} ${playerSemi()}${_t(", לכן")} <b>${_t("אין לך זכות הצבעה")}</b> ${_t("בחצי הגמר הזה.")}`)}</p></div>
      <div class="timer"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle id="timerRing" cx="50" cy="50" r="44"/></svg><span id="timerNum">30</span></div>
    </div>
    <div class="vote-grid ${ok ? '' : 'locked'}">${d.order.map((c, i) => `
      <button class="vcard ${c === me ? 'self' : ''} ${votePick === c ? 'on' : ''}" ${ok && c !== me ? `data-act="votePick" data-v="${c}"` : 'disabled'}>
        <span class="num">${i + 1}</span>${flag(c, 'lg')}<b>${esc(cname(c))}</b><small>${esc(E.entries[c].artist)} – "${esc(E.entries[c].song)}"</small>${votePick === c ? '<em class="twelve">12</em>' : ''}
      </button>`).join('')}</div>
    <div class="stage-actions">${ok ? `<button class="btn primary big" data-act="voteDone" ${votePick ? '' : 'disabled'}>${_t("שלח 12 נקודות")} ${votePick ? `${_t("ל")}${esc(cname(votePick))}` : ''}</button>` : ''}<button class="btn ghost" data-act="voteSkip">${ok ? _t("סגור הצבעה") : _t("דלג")}</button></div>
  </section>`;
}
function startVoteTimer(k) {
  const d = S.edition.show[k];
  const tick = () => {
    const left = Math.max(0, d.voteEnds - Date.now());
    const n = $('#timerNum'), ring = $('#timerRing');
    if (n) n.textContent = Math.ceil(left / 1000);
    if (ring) ring.style.strokeDashoffset = String(276.5 * (1 - left / 30000));
    const sec = Math.ceil(left / 1000); if (sec <= 5 && sec > 0 && sec !== startVoteTimer.last) { startVoteTimer.last = sec; sfx.play('tick'); }
    if (left <= 0) { stopShowTimers(); finishVote(k); }
  };
  tick();
  showTimers.push(setInterval(tick, 200));
}
function finishVote(k) {
  const E = S.edition, sh = E.show;
  const pickC = canVote(k) ? votePick : null;
  sh[k].myVote = pickC;
  if (k === 'final') {
    E.results.final = computeFinal(pickC);
    sh.final.juryIdx = 0; sh.final.teleIdx = 0;
    sh.phase = 'final_jury';
  } else {
    const n = +k.slice(2);
    E.results[k] = computeSemi(n, pickC);
    sh[k].reveal = 0; sh[k].revealOrder = shuffle(E.results[k].qualifiers);
    sh.phase = k + '_res';
  }
  votePick = null;
  save(); rerender();
  toast(pickC ? `${_t("12 הנקודות שלך הלכו ל")}${esc(cname(pickC))} ✔` : _t("ההצבעה נסגרה"));
}

// ---------- תוצאות חצי גמר ----------
function semiResView(k) {
  const E = S.edition, d = E.show[k], R = E.results[k], me = S.player;
  const shown = new Set(d.revealOrder.slice(0, d.reveal));
  const all = d.reveal >= d.revealOrder.length;
  return `<section class="card stagecard">
    <h2>✉️ ${showName(k)}${_t(": המדינות שעולות לגמר")}</h2>
    <p class="muted">${all ? `${_t("כל")} ${R.qualifiers.length} ${_t("העולות נחשפו!")}` : `${_t("נחשפו")} ${d.reveal} ${_t("מתוך")} ${R.qualifiers.length}…`}</p>
    ${funSemiGuess(k)}
    <div class="qgrid">${d.order.map(c => `<div class="qcard ${shown.has(c) ? 'in' : all ? 'out' : ''} ${c === me ? 'me' : ''} ${d.revealOrder[d.reveal - 1] === c ? 'pop' : ''} ${(d.fg || []).includes(c) ? 'guess' : ''}" ${d.reveal ? '' : `data-fun="q" data-v="${c}" role="button" tabindex="0"`}>${flag(c, 'lg')}<b>${esc(cname(c))}</b>${shown.has(c) ? `<em>${_t("עלתה ✓")}</em>` : all ? `<em>${_t("לא עלתה")}</em>` : ''}</div>`).join('')}</div>
    <div class="stage-actions">${all ? `<button class="btn primary big" data-act="semiNext">${k === 'sf1' ? _t("להגרלת חצי גמר 2 ▸") : _t("להגרלת הגמר הגדול ▸")}</button>` : `<button class="btn primary big" data-act="revealQ">${_t("פתח את המעטפה ✉️")}</button><button class="btn ghost" data-act="revealQAll">${_t("חשוף הכול")}</button>`}</div>
    ${all ? `<details class="full"><summary>${_t("תוצאות מלאות (הצבעת קהל)")}</summary>
      <table class="tbl"><thead><tr><th>#</th><th>${_t("מדינה")}</th><th>${_t("נקודות")}</th></tr></thead><tbody>${R.ranking.map((c, i) => `<tr class="${i < R.qualifiers.length ? 'q' : ''} ${c === me ? 'me' : ''}"><td>${i + 1}</td><td>${flag(c)} ${esc(cname(c))}</td><td><b>${R.totals[c]}</b></td></tr>`).join('')}</tbody></table>
      ${d.myVote ? `<p>${_t("ה-12 שלך:")} ${cchip(d.myVote)}</p>` : ''}</details>` : ''}
  </section>`;
}

// ---------- חשיפת נקודות בגמר ----------
function currentScores() {
  const E = S.edition, F = E.results.final, f = E.show.final, sc = {};
  f.order.forEach(c => sc[c] = 0);
  const jn = E.show.phase === 'final_jury' ? f.juryIdx : F.juryOrder.length;
  for (let i = 0; i < jn; i++) { const v = F.juryOrder[i]; for (const c in F.juryVotes[v]) sc[c] += F.juryVotes[v][c]; }
  const teleList = teleOrder();
  const tn = E.show.phase === 'final_tele' ? f.teleIdx : E.show.phase === 'final_done' ? teleList.length : 0;
  for (let i = 0; i < tn; i++) sc[teleList[i]] += F.tele[teleList[i]];
  return { sc, teleDone: new Set(teleList.slice(0, tn)) };
}
function teleOrder() { const E = S.edition, F = E.results.final; return E.show.final.order.slice().sort((a, b) => F.jury[a] - F.jury[b]); }
function boardHTML() { return `<div class="board" id="board">${S.edition.show.final.order.map(c => `<div class="brow ${c === S.player ? 'me' : ''}" data-c="${c}">${flag(c)}<b>${esc(cname(c))}</b><span class="tp"></span><span class="pts">0</span></div>`).join('')}</div>`; }
function updateBoard(hl) {
  const { sc, teleDone } = currentScores();
  const order = Object.keys(sc).sort((a, b) => sc[b] - sc[a] || cname(a).localeCompare(cname(b), LOCALE));
  const half = window.innerWidth < 760 ? order.length : Math.ceil(order.length / 2), H = 46;
  const board = $('#board'); if (!board) return;
  board.style.height = (half * H) + 'px';
  order.forEach((c, i) => {
    const el = board.querySelector(`[data-c="${c}"]`); if (!el) return;
    const col = i < half ? 0 : 1, row = i % half;
    el.style.transform = `translate(${col ? '-100%' : '0'}, ${row * H}px)`;
    el.style.right = col ? '0' : '0';
    el.classList.toggle('col2', !!col);
    el.querySelector('.pts').textContent = sc[c];
    el.querySelector('.tp').textContent = i + 1;
    el.classList.toggle('hl', !!(hl && hl[c]));
    el.classList.toggle('teled', teleDone.has(c));
    if (hl && hl[c]) el.querySelector('.tp').setAttribute('data-gain', '+' + hl[c]);
  });
}
function revealView() {
  const E = S.edition, ph = E.show.phase;
  if (ph === 'final_tele' && E.show.final.duel) return duelView();
  return `<section class="card stagecard reveal">
    <h2>${ph === 'final_jury' ? _t("⚖️ חשיפת נקודות השופטים") : _t("📱 חשיפת הצבעת הקהל")}</h2>
    <div class="twelve-fx" id="twelveFx"></div>
    <div class="spoke" id="spoke"></div>
    <div id="fun12"></div>
    ${boardHTML()}
    <div class="stage-actions" id="revealActions"></div>
  </section>`;
}
function revealStep(render = true) {
  const E = S.edition, f = E.show.final, F = E.results.final;
  if (E.show.phase === 'final_jury' && f.juryIdx < F.juryOrder.length) f.juryIdx++;
  else if (E.show.phase === 'final_tele' && f.teleIdx === teleOrder().length - 1 && f.teleIdx > 0) { openDuel(); return; }
  else if (E.show.phase === 'final_tele' && f.teleIdx < teleOrder().length) f.teleIdx++;
  save();
  if (render) paintReveal(true);
}
function twelveFx(c) {
  const el = $('#twelveFx'); if (!el) return;
  el.classList.remove('go'); void el.offsetWidth;
  el.innerHTML = `${flag(c, 'xl')}<b>12 POINTS</b><span>${esc(cname(c))}</span>`;
  el.classList.add('go', c === S.player ? 'me' : 'x'); if (c !== S.player) el.classList.remove('me');
}
function countUp(el, to) { let n = 0; const st = Math.max(1, Math.round(to / 25)); const t = setInterval(() => { n = Math.min(to, n + st); el.textContent = n; if (n >= to) clearInterval(t); }, 30); }
function paintReveal(fresh) {
  const E = S.edition, f = E.show.final, F = E.results.final, me = S.player, ph = E.show.phase;
  const spoke = $('#spoke'), act = $('#revealActions');
  if (!spoke) return;
  let hl = null;
  if (ph === 'final_jury') {
    const i = f.juryIdx - 1;
    if (i < 0) spoke.innerHTML = `<p class="muted">${F.juryOrder.length} ${_t("מדינות יחשפו את נקודות השופטים שלהן. ה-12 נקודות מוכרזות בקול!")}</p>`;
    else {
      const v = F.juryOrder[i], pv = F.juryVotes[v];
      const twelve = Object.keys(pv).sort((a, b) => pv[b] - pv[a])[0];
      hl = pv;
      if (fresh) { twelveFx(twelve); sfx.play(twelve === me ? 'fanfare' : 'twelve'); if (pv[me]) setTimeout(() => sfx.play('coin'), 300); }
      spoke.innerHTML = `<div class="spk">${flag(v, 'lg')}<div><small>${_t("דובר/ת")} ${esc(cname(v))} (${i + 1}/${F.juryOrder.length})</small><div class="say">${_t("\"ו-")}<b>${pv[twelve]} ${_t("הנקודות")}</b> ${_t("שלנו הולכות ל…")} <b class="hot">${esc(cname(twelve))}</b>!"</div>${funTwelveRes(i, twelve)}
        <div class="pts-list">${Object.entries(pv).sort((a, b) => a[1] - b[1]).map(([c, p]) => `<span class="${c === me ? 'me' : ''}"><em>${p}</em>${flag(c)}</span>`).join('')}</div></div></div>`;
    }
    const done = f.juryIdx >= F.juryOrder.length;
    act.innerHTML = done ? `<button class="btn primary big" data-act="toTele">${_t("להצבעת הקהל! 📱")}</button>` :
      `<button class="btn primary big" data-act="revStep">${i < 0 ? _t("מתחילים!") : _t("המדינה הבאה ◂")}</button><button class="btn ghost" data-act="revAuto">${showTimers.length ? _t("⏸ עצור") : _t("▶ אוטומטי")}</button><button class="btn ghost" data-act="revAll">${_t("דלג לסוף השופטים ⏭")}</button>`;
  } else {
    const list = teleOrder(), i = f.teleIdx - 1;
    if (i < 0) spoke.innerHTML = `<p class="muted">${_t("נקודות הקהל של כל מדינה נחשפות – מהמקום האחרון אצל השופטים ועד הראשון.")}</p>`;
    else {
      const c = list[i]; hl = { [c]: F.tele[c] };
      spoke.innerHTML = `<div class="spk ${c === me ? 'mespk' : ''}">${flag(c, 'lg')}<div><small>${esc(cname(c))}</small><div class="say">${_t("מקבלת מהקהל")} <b class="hot big" id="teleNum">${fresh ? 0 : F.tele[c]}</b> ${_t("נקודות")}</div></div></div>`;
      if (fresh) { countUp($('#teleNum'), F.tele[c]); sfx.play(F.tele[c] > 150 ? 'cheer' : F.tele[c] < 20 ? 'bad' : 'good'); }
    }
    const done = f.teleIdx >= list.length;
    act.innerHTML = done ? `<button class="btn primary big" data-act="toDone">${_t("🏆 הכרזת הזוכה")}</button>` :
      `<button class="btn primary big" data-act="revStep">${i < 0 ? _t("מתחילים!") : f.teleIdx === list.length - 1 ? _t("⚔️ לרגע האחרון") : _t("הבא ◂")}</button><button class="btn ghost" data-act="revAuto">${showTimers.length ? _t("⏸ עצור") : _t("▶ אוטומטי")}</button><button class="btn ghost" data-act="revAll">${_t("דלג לסוף ⏭")}</button>`;
  }
  if ($('#fun12')) $('#fun12').innerHTML = ph === 'final_jury' ? funTwelveHTML() : '';
  updateBoard(hl);
}

// ---------- זוכה ----------
function doneView() {
  const E = S.edition, F = E.results.final, f = E.show.final, me = S.player;
  const order = f.order.slice().sort((a, b) => (F.jury[b] + F.tele[b]) - (F.jury[a] + F.tele[a]) || F.tele[b] - F.tele[a]);
  const w = order[0], e = E.entries[w], myPlace = order.indexOf(me) + 1, sp = semiPlace(me);
  return `<section class="card stagecard winner">
    <div class="confetti">${Array.from({ length: 40 }, (_, i) => `<i style="--x:${Math.random() * 100}%;--d:${(Math.random() * 3).toFixed(2)}s;--h:${ri(0, 360)}"></i>`).join('')}</div>
    <div class="eyebrow glow">${_t("הזוכה של")} ${E.year}</div>
    ${flag(w, 'hero')}
    <h1>${esc(cname(w))}</h1>
    <div class="perf-artist">${esc(e.artist)}</div><div class="perf-song">"${esc(e.song)}"</div>
    <div class="win-pts">${F.jury[w] + F.tele[w]} <small>${_t("נקודות")}</small></div>
    <p>${w === me ? _t("🎉🎉 ניצחת!! בשנה הבאה אתה המארח!") : myPlace ? `${esc(cname(me))} ${_t("סיימה במקום")} <b>${myPlace}</b> ${_t("מתוך")} ${order.length}.` : sp ? `${esc(cname(me))} ${_t("לא עלתה לגמר (מקום")} ${sp.place} ${_t("בחצי גמר")} ${sp.semi}).` : `${esc(cname(me))} ${_t("לא השתתפה השנה – בשנה הבאה אפשר לחזור!")}`}</p>
    ${f.myVote ? `<p class="muted">${_t("ה-12 שלך בגמר הלכו ל")}${esc(cname(f.myVote))}.</p>` : ''}
    <div class="stage-actions"><button class="btn primary big" data-act="nextEdition">${_t("התחל את מהדורת")} ${E.year + 1} ${_t("ב")}${esc(cname(w))} ▸</button></div>
  </section>
  <section class="card"><h3>${_t("טבלת הגמר המלאה")}</h3>
    <table class="tbl"><thead><tr><th>#</th><th>${_t("מדינה")}</th><th>${_t("אמן ושיר")}</th><th>${_t("שופטים")}</th><th>${_t("קהל")}</th><th>${_t("סה\"כ")}</th></tr></thead><tbody>
    ${order.map((c, i) => `<tr class="${i === 0 ? 'win' : ''} ${i < 5 ? 'top5' : ''} ${c === me ? 'me' : ''}"><td>${i + 1}</td><td>${flag(c)} ${esc(cname(c))}${i < 5 ? ` <span class="tag gold sm">${_t("Big 5 הבא")}</span>` : ''}</td><td>${esc(E.entries[c].artist)} – "${esc(E.entries[c].song)}"</td><td>${F.jury[c]}</td><td>${F.tele[c]}</td><td><b>${F.jury[c] + F.tele[c]}</b></td></tr>`).join('')}
    </tbody></table></section>`;
}

// ---------- אחרי ציור ----------
function afterShowRender() {
  const E = S.edition;
  if (!E.show || E.week > 0) return;
  const ph = E.show.phase;
  if (ph.endsWith('_vote')) startVoteTimer(keyOf(ph));
  if (ph.endsWith('_perf')) { const d = E.show[keyOf(ph)]; playSong(E.entries[d.order[d.perf]]); }
  else if (ph === 'final_done') { const F = E.results.final, o = E.show.final.order.slice().sort((a, b) => (F.jury[b] + F.tele[b]) - (F.jury[a] + F.tele[a])); setTimeout(() => playSong(E.entries[o[0]]), 2600); }
  else stopSong();
  if (ph === 'final_tele' && E.show.final.duel) paintDuel();
  else if (ph === 'final_jury' || ph === 'final_tele') paintReveal();
}

// ---------- פעולות ----------
function onShowAction(a, b) {
  const E = S.edition, sh = E.show;
  if (!sh) return;
  const k = keyOf(sh.phase);
  switch (a) {
    case 'drawOne': { sfx.play('pop'); const d = sh[k]; if (d.pot.length) d.order.push(d.pot.shift()); save(); rerender(); break; }
    case 'drawAll': { const d = sh[k]; d.order.push(...d.pot); d.pot = []; save(); rerender(); break; }
    case 'startPerf': sh[k].live = liveFactors(sh[k].order); sh[k].perf = 0; sh.phase = k + '_perf'; save(); rerender(); break;
    case 'nextPerf': if (sh[k].perf < sh[k].order.length - 1) sh[k].perf++; save(); keepAuto(rerender); break;
    case 'skipPerf': stopShowTimers(); sh[k].perf = funMineAhead(k) ? sh[k].order.indexOf(funMe()) : sh[k].order.length - 1; save(); rerender(); break;
    case 'autoPerf':
      if (showTimers.length) { stopShowTimers(); rerender(); break; }
      showTimers.push(setInterval(() => { const d = sh[k]; if (d.perf < d.order.length - 1) { d.perf++; save(); const t = showTimers; showTimers = []; rerender(); showTimers = t; if (d.perf >= d.order.length - 1 || funMyTurn(k)) { stopShowTimers(); rerender(); } } }, 6000));
      rerender(); break;
    case 'toVote': stopShowTimers(); sh.phase = k + '_vote'; sh[k].voteEnds = null; save(); rerender(); break;
    case 'votePick': votePick = b.dataset.v; { const ends = sh[k].voteEnds; const t = showTimers; showTimers = []; stopTimersList(t); rerender(); sh[k].voteEnds = ends; } break;
    case 'voteDone': case 'voteSkip': stopShowTimers(); finishVote(k); break;
    case 'revealQ': { sh[k].reveal++; const c = sh[k].revealOrder[sh[k].reveal - 1]; sfx.play(c === S.player ? 'fanfare' : 'good'); save(); rerender(); break; }
    case 'revealQAll': sh[k].reveal = sh[k].revealOrder.length; save(); rerender(); break;
    case 'semiNext': newsSemiResult(+k.slice(2), E.results[k]); if (typeof newsPostSemi === 'function') newsPostSemi(k); sh.phase = k === 'sf1' ? 'sf2_draw' : 'final_draw'; save(); rerender();
      { const sp = semiPlace(S.player); if (sp && sp.semi === +k.slice(2)) toast(sp.q ? `🎉 ${esc(cname(S.player))} ${_t("בגמר!")}` : `💔 ${esc(cname(S.player))} ${_t("לא עלתה לגמר")}`, 'big'); } break;
    case 'revStep': revealStep(); break;
    case 'duelGo': duelGo(); break;
    case 'duelSkip': duelFinish(duelData()); break;
    case 'revAuto':
      if (showTimers.length) { stopShowTimers(); paintReveal(); break; }
      showTimers.push(setInterval(() => { revealStep(); const f = sh.final, F = E.results.final; if ((sh.phase === 'final_jury' && f.juryIdx >= F.juryOrder.length) || (sh.phase === 'final_tele' && f.teleIdx >= teleOrder().length)) { stopShowTimers(); paintReveal(); } }, sh.phase === 'final_jury' ? 1300 : 1700));
      paintReveal(); break;
    case 'revAll': stopShowTimers(); if (sh.phase === 'final_jury') sh.final.juryIdx = E.results.final.juryOrder.length; else if (teleOrder().length > 1) { openDuel(); break; } else sh.final.teleIdx = teleOrder().length; save(); paintReveal(); break;
    case 'toTele': stopShowTimers(); sh.phase = 'final_tele'; sh.final.teleIdx = 0; save(); rerender(); break;
    case 'toDone': {
      stopShowTimers(); sh.phase = 'final_done'; if (sh.final.duel) sfx.play('cheer'); else { sfx.play('drumroll', 1.4); setTimeout(() => { sfx.play('fanfare'); sfx.play('cheer'); }, 1500); }
      const F = E.results.final, order = sh.final.order.slice().sort((x, y) => (F.jury[y] + F.tele[y]) - (F.jury[x] + F.tele[x]) || F.tele[y] - F.tele[x]);
      newsWinner(order[0], F.jury[order[0]] + F.tele[order[0]]);
      if (typeof newsPostFinal === 'function') newsPostFinal(order);
      save(); rerender(); break;
    }
    case 'nextEdition': finishEdition(); go('dash'); render(); toast(`${_t("מהדורת")} ${S.edition.year} ${_t("התחילה! 48 שבועות לגמר")}`, 'big'); break;
  }
}
function stopTimersList(t) { t.forEach(x => { clearInterval(x); clearTimeout(x); }); }
function keepAuto(fn) { const t = showTimers; showTimers = []; fn(); showTimers = t; }
