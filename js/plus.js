// ===== פלוס: תוצאות מלאות, מסיבת עיתונאים, חזרות, יריבה, פרסים, התראות, סקר קוראים =====

// ---------- עמוד תוצאות מלא ----------
let resTab = 'final', resCountry = null;
function resultsSource() {
  const E = S.edition;
  if (E.results && E.results.final && E.results.final.teleVotes && E.show && E.show.phase === 'final_done') return { year: E.year, R: E.results, live: true };
  return S.lastResults ? { year: S.lastResults.year, R: S.lastResults.R, live: false } : null;
}
function renderResults(arg) {
  const src = resultsSource(), me = S.player;
  if (!src) return `<div class="page-title"><h1>${_t("📊 תוצאות מלאות")}</h1></div><section class="card"><p class="muted">${_t("התוצאות המלאות – מי נתן למי כמה נקודות – יופיעו כאן אחרי הגמר הגדול.")}</p></section>`;
  const R = src.R;
  const tabs = [['final', _t("הגמר הגדול")], ['sf1', _t("חצי גמר 1")], ['sf2', _t("חצי גמר 2")]].filter(([k]) => R[k]);
  if (!R[resTab]) resTab = 'final';
  let body = '';
  if (resTab === 'final') {
    const F = R.final, order = Object.keys(F.jury).sort((a, b) => (F.jury[b] + F.tele[b]) - (F.jury[a] + F.tele[a]) || F.tele[b] - F.tele[a]);
    const sel = resCountry && order.includes(resCountry) ? resCountry : order.includes(me) ? me : order[0];
    const recv = Object.entries(F.juryVotes).map(([v, p]) => ({ v, j: p[sel] || 0, t: (F.teleVotes[v] || {})[sel] || 0 })).filter(x => x.j || x.t).sort((a, b) => (b.j + b.t) - (a.j + a.t));
    const rowT = (F.teleVotes.row || {})[sel] || 0;
    const gaveJ = F.juryVotes[sel], gaveT = F.teleVotes[sel];
    const twelves = Object.entries(F.juryVotes).map(([v, p]) => [v, Object.keys(p).sort((a, b) => p[b] - p[a])[0]]).filter(x => x[1]);
    const t12 = {}; twelves.forEach(([, c]) => t12[c] = (t12[c] || 0) + 1);
    body = `
    <section class="card">
      <div class="card-head"><h3>${_t("🏆 טבלת הגמר")}</h3><span class="muted">${_t("לחץ על מדינה לפירוט")}</span></div>
      <table class="tbl res-tbl"><thead><tr><th>#</th><th>${_t("מדינה")}</th><th>${_t("שופטים")}</th><th>${_t("קהל")}</th><th>${_t("סה\"כ")}</th><th>${_t("12 מהשופטים")}</th></tr></thead><tbody>
      ${order.map((c, i) => `<tr class="${i === 0 ? 'win' : ''} ${c === me ? 'me' : ''} ${c === sel ? 'sel' : ''} clickable" data-act="resPick" data-v="${c}"><td>${i + 1}</td><td>${flag(c)}${esc(cname(c))}</td><td>${F.jury[c]}</td><td>${F.tele[c]}</td><td><b>${F.jury[c] + F.tele[c]}</b></td><td>${t12[c] ? '⭐'.repeat(Math.min(t12[c], 8)) + (t12[c] > 8 ? '+' : '') : ''}</td></tr>`).join('')}
      </tbody></table>
    </section>
    <div class="grid g2">
      <section class="card">
        <h3>${_t("📥 מי נתן ל")}${esc(cname(sel))}?</h3>
        <div class="recv">${recv.map(x => `<div class="rv">${flag(x.v)}<b>${esc(cname(x.v))}</b>${x.j ? `<span class="pj ${x.j === 12 ? 'tw' : ''}">⚖️ ${x.j}</span>` : ''}${x.t ? `<span class="pt ${x.t === 12 ? 'tw' : ''}">📱 ${x.t}</span>` : ''}</div>`).join('') || `<p class="muted">${_t("אף מדינה לא נתנה נקודות.")}</p>`}
        ${rowT ? `<div class="rv"><span class="flag flag-x">🌍</span><b>${_t("שאר העולם")}</b><span class="pt ${rowT === 12 ? 'tw' : ''}">📱 ${rowT}</span></div>` : ''}</div>
      </section>
      <section class="card">
        <h3>${_t("📤 למי")} ${esc(cname(sel))} ${_t("נתנה?")}</h3>
        ${gaveJ ? `<div class="gave"><div><h4>${_t("⚖️ שופטים")}</h4>${ptsList(gaveJ)}</div><div><h4>${_t("📱 קהל")}</h4>${ptsList(gaveT || {})}</div></div>` : `<p class="muted">${_t("המדינה לא הצביעה בגמר.")}</p>`}
      </section>
    </div>
    <section class="card"><h3>${_t("⭐ ה-12 של השופטים – מי נתן למי")}</h3><div class="twelve-list">${twelves.map(([v, c]) => `<span>${flag(v)} ➜ ${flag(c)} <small>${esc(cname(v))} ➜ ${esc(cname(c))}</small></span>`).join('')}</div></section>`;
  } else {
    const r = R[resTab], ranking = r.ranking;
    const sel = resCountry && ranking.includes(resCountry) ? resCountry : ranking.includes(me) ? me : ranking[0];
    const recv = Object.entries(r.votes).map(([v, p]) => ({ v, t: p[sel] || 0 })).filter(x => x.t).sort((a, b) => b.t - a.t);
    body = `<div class="grid g2">
      <section class="card"><h3>📋 ${resTab === 'sf1' ? _t("חצי גמר 1") : _t("חצי גמר 2")}</h3>
        <table class="tbl res-tbl"><thead><tr><th>#</th><th>${_t("מדינה")}</th><th>${_t("נקודות")}</th><th></th></tr></thead><tbody>
        ${ranking.map((c, i) => `<tr class="${c === me ? 'me' : ''} ${c === sel ? 'sel' : ''} clickable" data-act="resPick" data-v="${c}"><td>${i + 1}</td><td>${flag(c)}${esc(cname(c))}</td><td><b>${r.totals[c]}</b></td><td>${r.qualifiers.includes(c) ? `<span class="tag green sm">${_t("עלתה")}</span>` : ''}</td></tr>`).join('')}
        </tbody></table></section>
      <section class="card"><h3>${_t("📥 מי נתן ל")}${esc(cname(sel))}?</h3>
        <div class="recv">${recv.map(x => `<div class="rv">${x.v === 'row' ? '<span class="flag flag-x">🌍</span>' : flag(x.v)}<b>${x.v === 'row' ? _t("שאר העולם") : esc(cname(x.v))}</b><span class="pt ${x.t === 12 ? 'tw' : ''}">📱 ${x.t}</span></div>`).join('') || `<p class="muted">${_t("אפס נקודות 🥶")}</p>`}</div>
      </section></div>`;
  }
  return `<div class="page-title"><h1>${_t("📊 תוצאות מלאות")} ${src.year}</h1><p class="muted">${src.live ? _t("התוצאות של המהדורה הנוכחית") : _t("התוצאות של המהדורה הקודמת")}</p></div>
  <div class="tabs">${tabs.map(([k, n]) => `<button class="${resTab === k ? 'on' : ''}" data-act="resTab" data-v="${k}">${n}</button>`).join('')}</div>${body}`;
}
function ptsList(p) { return `<ol class="pts-list">${Object.entries(p).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<li class="${v === 12 ? 'tw' : ''} ${c === S.player ? 'me' : ''}"><b>${v}</b>${flag(c)}${esc(cname(c))}</li>`).join('')}</ol>`; }

// ---------- מסיבת עיתונאים ----------
const PRESS_Q = [
  { q: _t("מה המסר של השיר שלכם?"), a: [['humble', _t("זה שיר על אהבה פשוטה. אנחנו רק רוצים לגעת באנשים.")], ['bold', _t("המסר? אנחנו באים לנצח. נקודה.")], ['funny', _t("המסר הוא שגם אני לא הבנתי את המילים עד החזרה השלישית 😂")]] },
  { q: _t("יש לחץ לייצג את {c}?"), a: [['humble', _t("זה כבוד ענק. אני מרגיש/ה את כל המדינה מאחוריי.")], ['bold', _t("לחץ? לחץ זה בשביל אלה שלא התכוננו.")], ['funny', _t("הלחץ היחיד הוא על הכפתורים בתלבושת שלי.")]] },
  { q: _t("מה דעתך על הפייבוריטים ההימורים?"), a: [['humble', _t("כולם מוכשרים מאוד. אני שמח/ה להיות חלק מזה.")], ['bold', _t("ההימורים יתעדכנו אחרי שיראו אותנו על הבמה.")], ['funny', _t("אני מהמר/ת על עצמי. כל החסכונות!")]] },
  { q: _t("מה ההפתעה בהופעה?"), a: [['humble', _t("בואו נשאיר משהו לערב עצמו 😊")], ['bold', _t("משהו שהבמה הזאת עוד לא ראתה.")], ['funny', _t("אני אגיד רק מילה אחת: ברווזים.")]] },
  { q: _t("עם מי מהמשתתפים התחברת?"), a: [['humble', _t("עם כולם! זו משפחה אחת גדולה.")], ['bold', _t("אני כאן כדי להתחרות, לא כדי להתחבר.")], ['funny', _t("עם המכונה של הקפה במרכז העיתונאים.")]] },
  { q: _t("מה תעשה/י אם תנצח/י?"), a: [['humble', _t("אבכה. הרבה. ואז אתקשר לאמא.")], ['bold', _t("נארח את כולכם בשנה הבאה – תתכוננו.")], ['funny', _t("אשן שלושה ימים ברצף.")]] },
  { q: _t("השיר נשמע דומה לשיר אחר. מה תגובתך?"), a: [['humble', _t("כל מוזיקה מושפעת ממשהו. השיר שלנו מקורי לגמרי.")], ['bold', _t("שיגידו. מי שמקשיב באמת יודע.")], ['funny', _t("אולי השיר האחר דומה לנו?")]] },
  { q: _t("איך הולכות החזרות?"), a: [['humble', _t("יש עוד עבודה, אבל אנחנו מתקדמים.")], ['bold', _t("מושלם. כמו שתכננו.")], ['funny', _t("נפלתי רק פעמיים. זה שיא אישי!")]] },
];
const TONES = { humble: { n: _t("צנוע"), j: .6, t: .3 }, bold: { n: _t("בטוח בעצמו"), j: -.2, t: .8 }, funny: { n: _t("מצחיק"), j: -.1, t: 1 } };
let pressState = null;
function pressAvail() {
  const E = S.edition, e = E.entries[S.player];
  if (!playerIn() || !e || !e.song || E.week <= 0 || E.week > 20) return null;
  E.press = E.press || [];
  const slot = E.week > 8 ? 'early' : 'late';
  return E.press.includes(slot) ? null : slot;
}
function startPress() {
  const slot = pressAvail(); if (!slot) return;
  pressState = { slot, qs: shuffle(PRESS_Q).slice(0, 3), i: 0, ans: [] };
  pressModal();
}
function pressModal() {
  const p = pressState, q = p.qs[p.i], e = S.edition.entries[S.player];
  modal(`<div class="press locked"><div class="eyebrow">${_t("🎙️ מסיבת עיתונאים · שאלה")} ${p.i + 1} ${_t("מתוך 3")}</div>
    <div class="press-q"><span class="avatar">${esc(pick(JOURNALISTS).slice(0, 1))}</span><p>"${esc(q.q.replace('{c}', cname(S.player)))}"</p></div>
    <p class="muted">${_t("מה")} ${esc(e.artist)} ${_t("עונה?")}</p>
    <div class="press-a">${shuffle(q.a).map(([tone, txt]) => `<button class="opt" data-act="pressAns" data-v="${tone}" data-t="${esc(txt)}"><b>${esc(txt)}</b><small>${TONES[tone].n}</small></button>`).join('')}</div></div>`);
}
function pressAnswer(tone, txt) {
  const p = pressState; p.ans.push({ q: p.qs[p.i].q.replace('{c}', cname(S.player)), tone, txt }); p.i++;
  if (p.i < 3) return pressModal();
  const E = S.edition; E.press.push(p.slot);
  let j = 0, t = 0; p.ans.forEach(a => { j += TONES[a.tone].j; t += TONES[a.tone].t; });
  const same = p.ans.every(a => a.tone === p.ans[0].tone);
  if (same && p.ans[0].tone === 'bold') { t -= 1.5; j -= 1; }
  const viral = p.ans.some(a => a.tone === 'funny') && chance(.35);
  if (viral) t += 1.5;
  ensurePromo(); E.my.boost.jury += j; E.my.boost.tele += t;
  const e = E.entries[S.player];
  addNews('interview', S.player, viral ? `${_t("😂 הרגע הוויראלי של מסיבת העיתונאים:")} ${e.artist}` : same && p.ans[0].tone === 'bold' ? `${e.artist} ${_t("במסיבת העיתונאים: \"באנו לנצח\" – והעיתונאים לא התרשמו")}` : `${e.artist} ${_t("במסיבת העיתונאים: כל מה שנאמר")}`,
    `${_t("המשלחת של")} ${cname(S.player)} ${_t("פגשה את התקשורת ב")}${hostPlace()}.`,
    [`${_t("מרכז העיתונאים היה מלא כש")}${e.artist} ${_t("התיישב/ה מול המיקרופונים.")}`, ...p.ans.flatMap(a => [H(a.q), Q(e.artist, a.txt)]),
      viral ? _t("קטע מהמסיבה כבר צבר מיליוני צפיות ברשתות.") : '', social(t > 1.5 ? 'hype' : 'mix', 3, { c: S.player, a: e.artist })].filter(Boolean), { mine: true, tags: [_t("מסיבת עיתונאים"), _t("המשלחת שלך")] });
  save(); pressState = null; closeModal();
  toast(`${_t("🎙️ מסיבת העיתונאים הסתיימה! שופטים")} ${j >= 0 ? '+' : ''}${j.toFixed(1)} ${_t("· קהל")} ${t >= 0 ? '+' : ''}${t.toFixed(1)}${viral ? _t(" · ויראלי! 😂") : ''}`, 'big');
  rerender();
}

// ---------- חזרות ----------
const REH_FOCUS = [
  { id: 'vocal', n: _t("קול"), ic: '🎤', d: _t("עבודה עם מאמן קולי על הצלילים הקשים") },
  { id: 'camera', n: _t("זוויות מצלמה"), ic: '🎥', d: _t("לתזמן כל מבט למצלמה") },
  { id: 'choreo', n: _t("כוריאוגרפיה"), ic: '💃', d: _t("ללטש כל תנועה") },
  { id: 'fx', n: _t("אפקטים"), ic: '🎆', d: _t("לבדוק את הפירו, הלייזרים והמסכים") },
];
const REH_EVENTS = {
  great: [_t("ריצה מושלמת – הצוות מחא כפיים"), _t("העיתונאים באולם קמו על הרגליים"), _t("הכל עבד בדיוק כמו שתכננו")],
  ok: [_t("היו כמה רגעים לא מדויקים, אבל הכיוון טוב"), _t("חזרה סבירה. יש עוד מה לשפר"), _t("הבמאי ביקש עוד ניסיון אחד – והוא היה טוב יותר")],
  bad: [_t("המיקרופון נפל באמצע הפזמון"), _t("מסך ה-LED קרס בדיוק בשיא"), _t("רקדן החליק על הבמה"), _t("הצליל הגבוה לא יצא – בכלל")],
};
function rehAvail() { const E = S.edition, e = E.entries[S.player]; return playerIn() && e && e.song && [2, 1].includes(E.week) && !(E.reh || {})[E.week]; }
function doRehearsal(focus) {
  const E = S.edition, e = E.entries[S.player], f = REH_FOCUS.find(x => x.id === focus);
  E.reh = E.reh || {};
  const roll = Math.random() + (focus === 'vocal' ? (e.vocal - 60) / 200 : 0) + (focus === 'fx' && ['pyro', 'led', 'props'].includes(e.staging) ? .08 : 0);
  const res = roll > .62 ? 'great' : roll > .22 ? 'ok' : 'bad';
  const gain = res === 'great' ? 4 : res === 'ok' ? 2 : -1;
  e.exec = clamp((e.exec || 0) + gain, 0, 40);
  if (focus === 'vocal') e.vocal = clamp(e.vocal + (res === 'bad' ? 0 : 2), 0, 99);
  const ev = pick(REH_EVENTS[res]);
  E.reh[E.week] = { focus, res, ev };
  addNews('show', S.player, res === 'bad' ? `${_t("תקלה בחזרה של")} ${cname(S.player)}: ${ev}` : res === 'great' ? `${cname(S.player)} ${_t("מבריקה בחזרות!")}` : `${_t("החזרה של")} ${cname(S.player)}: ${ev}`,
    `${f.ic} ${_t("המשלחת התמקדה ב")}${f.n}.`, [`${_t("החזרה ה")}${E.week === 2 ? _t("ראשונה") : _t("שנייה")} ${_t("של")} ${e.artist} ${_t("על הבמה ב")}${E.venue || hostPlace()}.`, ev + '.', social(res === 'bad' ? 'neg' : res === 'great' ? 'hype' : 'mixed', 3, { c: S.player, a: e.artist })], { mine: true, tags: [_t("חזרות"), _t("המשלחת שלך")] });
  save();
  return { res, ev, gain };
}

// ---------- יריבה ----------
function pickRival() {
  const E = S.edition, me = S.player, e = E.entries[me];
  if (E.rival || !playerIn() || !e || !e.song) return;
  const mine = (juryAppeal(e) + teleAppeal(e)) / 2;
  const cands = participants(true).filter(c => c !== me && E.entries[c] && E.entries[c].revealedSong);
  if (cands.length < 6) return;
  const near = cands.map(c => ({ c, d: Math.abs((juryAppeal(E.entries[c]) + teleAppeal(E.entries[c])) / 2 - mine) - (CMAP[c].r === CMAP[me].r ? 6 : 0) })).sort((a, b) => a.d - b.d);
  E.rival = near[ri(0, 2)].c;
  const re = E.entries[E.rival];
  addNews('analysis', E.rival, `${_t("⚔️ היריבות של השנה:")} ${cname(me)} ${_t("מול")} ${cname(E.rival)}`, `${_t("שני שירים, ז'אנר דומה, אותו קהל – מי ייקח?")}`,
    [`${_t("האוהדים כבר בחרו צד:")} ${e.artist} ${_t("מ")}${cname(me)} ${_t("או")} ${re.artist} ${_t("מ")}${cname(E.rival)}?`, POLL(_t("מי עדיף?"), [[cname(me), ri(30, 70), me], [cname(E.rival), ri(30, 70), E.rival]], null), social('mix', 4)], { mine: true, tags: [_t("יריבות")] });
}
function rivalCard() {
  const E = S.edition, r = E.rival; if (!r) return '';
  const me = S.player, odds = E.odds || [], oi = c => odds.findIndex(o => o.c === c) + 1;
  return `<section class="card rival"><div class="card-head"><h3>${_t("⚔️ היריבה שלך")}</h3></div>
    <div class="vs"><div data-cty="${me}">${flag(me, 'lg')}<b>${esc(cname(me))}</b><small>${oi(me) ? `${_t("מקום")} ${oi(me)} ${_t("בהימורים")}` : ''}</small></div><span class="vs-x">VS</span>
    <div data-cty="${r}">${flag(r, 'lg')}<b>${esc(cname(r))}</b><small>${oi(r) ? `${_t("מקום")} ${oi(r)} ${_t("בהימורים")}` : ''}</small></div></div></section>`;
}

// ---------- לוח בקרה ----------
function dashExtras() {
  const E = S.edition, out = [];
  if (rehAvail()) out.push(`<section class="card reh"><h3>${_t("🎭 חזרה על הבמה (שבוע")} ${E.week})</h3><p class="muted">${_t("על מה המשלחת מתמקדת היום? חזרה טובה משפרת את ההופעה האמיתית.")}</p>
    <div class="opt-grid">${REH_FOCUS.map(f => `<button class="opt" data-act="reh" data-v="${f.id}"><b>${f.ic} ${f.n}</b><small>${f.d}</small></button>`).join('')}</div></section>`);
  const rh = E.reh ? Object.entries(E.reh) : [];
  if (rh.length) out.push(`<section class="card"><h3>${_t("🎭 יומן חזרות")}</h3>${rh.map(([w, r]) => `<div class="hact"><span>${r.res === 'great' ? '🌟' : r.res === 'ok' ? '👍' : '💥'}</span><div><b>${_t("שבוע")} ${w} · ${REH_FOCUS.find(f => f.id === r.focus).n}</b><small>${esc(r.ev)}</small></div></div>`).join('')}</section>`);
  const ps = pressAvail();
  if (ps) out.push(`<section class="card press-card"><div><h3>${_t("🎙️ מסיבת עיתונאים")}</h3><p class="muted">${_t("3 שאלות מהתקשורת. התשובות שלך ישפיעו על השופטים והקהל – ויכולות להפוך לוויראליות.")}</p></div><button class="btn primary" data-act="press">${_t("לעלות למסיבת העיתונאים")}</button></section>`);
  out.push(rivalCard());
  return out.filter(Boolean).length ? `<div class="grid g2">${out.join('')}</div>` : '';
}

// ---------- חדשות אחרי המופעים ----------
function newsPredictions() {
  const E = S.edition; if (!E.semis) return;
  const sc = c => E.entries[c] ? (juryAppeal(E.entries[c]) + teleAppeal(E.entries[c])) / 2 + gauss() * 4 : 0;
  E.pred = {};
  const body = [`${_t("ערב לפני המופעים – העורכים שלנו מהמרים:")}`];
  for (const n of [1, 2]) {
    const p = E.semis[n].slice().sort((a, b) => sc(b) - sc(a)).slice(0, 10);
    E.pred['sf' + n] = p;
    body.push(H(`${_t("חצי גמר")} ${n} ${_t("– עשר שיעלו")}`), LIST(p.map(cname)));
  }
  const fin = participants(true).filter(c => E.entries[c]).sort((a, b) => sc(b) - sc(a));
  E.pred.winner = fin[0];
  body.push(H(_t("הזוכה שלנו")), `${cname(fin[0])}. ${pick([_t("אנחנו בטוחים."), _t("סמכו עלינו."), _t("נכון, הימור מסוכן.")])}`, social('mix', 3));
  addNews('analysis', fin[0], `${_t("התחזית שלנו: מי יעלה לגמר ומי ינצח")}`, `${_t("העורכים חושפים את כל התחזיות לפני שבוע התחרות.")}`, body, { tags: [_t("תחזית")], desk: _t("דסק הניתוח"), big: true });
}
function newsPostSemi(k) {
  const E = S.edition, p = E.pred && E.pred[k], r = E.results[k]; if (!p || !r) return;
  const hit = p.filter(c => r.qualifiers.includes(c));
  addNews('analysis', null, `${_t("התחזית מול המציאות:")} ${hit.length} ${_t("מתוך 10 ב")}${k === 'sf1' ? _t("חצי גמר 1") : _t("חצי גמר 2")}`, hit.length >= 8 ? _t("כמעט מושלם!") : hit.length >= 6 ? _t("לא רע בכלל.") : _t("אוי. נצטרך לשפר."),
    [`${_t("צדקנו לגבי:")} ${hit.map(cname).join(', ') || _t("אף אחת 😅")}.`, p.filter(c => !hit.includes(c)).length ? `${_t("טעינו לגבי:")} ${p.filter(c => !hit.includes(c)).map(cname).join(', ')}.` : '', social('mixed', 2)].filter(Boolean), { tags: [_t("תחזית")] });
}
function bezAwards(order) {
  const E = S.edition, es = order.map(c => E.entries[c]).filter(Boolean);
  const best = f => es.slice().sort((a, b) => f(b) - f(a))[0].c;
  return { artistic: best(e => stageQ(e) + e.exec + rnd(0, 6)), composer: best(e => e.songQ + rnd(0, 8)), press: best(e => teleAppeal(e) + rnd(0, 12)) };
}
function newsPostFinal(order) {
  const E = S.edition, F = E.results.final, me = S.player;
  // ניתוח פערים
  const gap = order.map(c => ({ c, d: F.tele[c] - F.jury[c] })).sort((a, b) => b.d - a.d);
  addNews('analysis', gap[0].c, `${_t("הפער הגדול:")} ${cname(gap[0].c)} ${_t("– הקהל אהב, השופטים פחות")}`, `${_t("מי הרוויחה ומי הפסידה מהשיטה המשולבת?")}`,
    [H(_t("אהובות הקהל")), LIST(gap.slice(0, 3).map(x => `${cname(x.c)}: ${F.tele[x.c]} ${_t("קהל מול")} ${F.jury[x.c]} ${_t("שופטים")}`)), H(_t("אהובות השופטים")),
      LIST(gap.slice(-3).reverse().map(x => `${cname(x.c)}: ${F.jury[x.c]} ${_t("שופטים מול")} ${F.tele[x.c]} ${_t("קהל")}`)), social('mix', 3)], { tags: [_t("ניתוח"), _t("גמר")], desk: _t("דסק הניתוח") });
  // אפס נקודות
  const nul = order.filter(c => F.tele[c] === 0);
  if (nul.length) addNews('show', nul[0], `${_t("🥶 אפס נקודות מהקהל:")} ${nul.map(cname).join(', ')}`, `${_t("הרגע הכי כואב של הערב.")}`, [`${_t("ברגע שהמנחים הכריזו – האולם השתתק.")}`, `${_t("למרות זאת,")} ${cname(nul[0])} ${_t("קיבלה")} ${F.jury[nul[0]]} ${_t("נקודות מהשופטים.")}`, social('neg', 3, { c: nul[0] })], { tags: [_t("גמר")] });
  // תגובות במדינה של השחקן
  const pl = order.indexOf(me) + 1;
  if (pl) addNews('show', me, pl === 1 ? `${_t("🎉 חגיגות ענק ב")}${cname(me)}${_t(": הניצחון בבית!")}` : pl <= 5 ? `${_t("גאווה ב")}${cname(me)}${_t(": מקום")} ${pl}!` : pl <= 15 ? `${cname(me)} ${_t("מסכמת: מקום")} ${pl} ${_t("– \"נחזור חזקים יותר\"")}` : `${_t("אכזבה ב")}${cname(me)}${_t(": רק מקום")} ${pl}`,
    `${_t("התגובות מ")}${CMAP[me].cap || cname(me)} ${_t("אחרי הגמר.")}`, [pl === 1 ? _t("אלפים יצאו לרחובות עם דגלים. ראש הממשלה כבר בירך.") : pl <= 10 ? _t("בכיכר המרכזית צפו אלפים במסכי ענק – והאווירה הייתה מחשמלת.") : _t("בתקשורת המקומית כבר שואלים מה השתבש."), social(pl <= 10 ? 'hype' : 'neg', 4, { c: me })], { mine: true, big: pl <= 3, tags: [_t("גמר"), _t("המשלחת שלך")] });
  // יריבה
  if (E.rival && order.includes(me)) {
    const rp = order.indexOf(E.rival) + 1, won = pl && (!rp || pl < rp);
    addNews('analysis', E.rival, won ? `⚔️ ${cname(me)} ${_t("ניצחה ביריבות מול")} ${cname(E.rival)}` : `⚔️ ${cname(E.rival)} ${_t("לקחה את היריבות מול")} ${cname(me)}`, `${_t("סיכום הדו-קרב של העונה.")}`,
      [`${cname(me)}${_t(": מקום")} ${pl || '—'}. ${cname(E.rival)}: ${rp ? `${_t("מקום")} ${rp}` : _t("לא עלתה לגמר")}.`, social('mix', 2)], { mine: true, tags: [_t("יריבות")] });
    E.rivalWon = won;
  }
  // תחזית הזוכה
  if (E.pred && E.pred.winner) addNews('analysis', E.pred.winner, E.pred.winner === order[0] ? `${_t("צדקנו! חזינו את הניצחון של")} ${cname(order[0])}` : `${_t("טעינו: חזינו את")} ${cname(E.pred.winner)}${_t(", ניצחה")} ${cname(order[0])}`, `${cname(E.pred.winner)} ${_t("סיימה במקום")} ${order.indexOf(E.pred.winner) + 1}.`, [social('mixed', 2)], { tags: [_t("תחזית")] });
  // פרסים
  const aw = E.awards = bezAwards(order);
  addNews('show', aw.artistic, `${_t("🏅 הפרסים של התחרות:")} ${cname(aw.artistic)}, ${cname(aw.composer)} ${_t("ו")}${cname(aw.press)}`, `${_t("פרסי האמנות, המלחינים והעיתונות הוענקו.")}`,
    [FACTS(_t("הזוכים בפרסים"), [[_t("🎨 פרס אמנותי"), `${cname(aw.artistic)} – ${E.entries[aw.artistic].artist}`], [_t("🎼 פרס המלחינים"), `${cname(aw.composer)} – "${E.entries[aw.composer].song}"`], [_t("📰 פרס העיתונות"), `${cname(aw.press)} – ${E.entries[aw.press].artist}`]]),
      Object.values(aw).includes(me) ? `🎉 ${cname(me)} ${_t("בין הזוכות בפרסים!")}` : '', social('hype', 2)].filter(Boolean), { tags: [_t("פרסים")], big: Object.values(aw).includes(me), mine: Object.values(aw).includes(me) });
}

// ---------- התראות שבועיות ----------
function weekAlerts() {
  const E = S.edition, list = S.news.filter(n => n.year === E.year && n.week === E.week && (n.breaking || n.mine)).slice(0, 2);
  list.forEach((n, i) => setTimeout(() => toast(`<a href="#news/${n.id}" class="alert-t">${n.breaking ? _t("🔴 מבזק") : n.mine ? _t("⭐ עלייך") : _t("📰 חשוב")}<b>${esc(n.title)}</b></a>`, 'alert'), 700 + i * 900));
}

// ---------- סקר קוראים בכתבה ----------
function readerPoll(n) {
  const E = S.edition; if (!E.odds || E.odds.length < 4 || n.year !== E.year || E.results.final) return '';
  const opts = E.odds.slice(0, 4).map(o => o.c);
  S.pollV = S.pollV || {}; const my = S.pollV[n.id];
  const r = seeded(hashStr('p' + n.id)); const base = opts.map(() => 10 + Math.floor(r() * 60)); if (my) base[opts.indexOf(my)] = (base[opts.indexOf(my)] || 0) + 1;
  const sum = base.reduce((a, b) => a + b, 0);
  return `<div class="rpoll"><div class="fb-title">${_t("🗳️ סקר הקוראים: מי תנצח השנה?")}</div>
    ${opts.map((c, i) => my ? `<div class="poll-row ${c === my ? 'me' : ''}"><span class="pl">${flag(c)} ${esc(cname(c))}</span><span class="pbar"><i style="width:${Math.round(100 * base[i] / sum)}%"></i></span><b>${Math.round(100 * base[i] / sum)}%</b></div>`
      : `<button class="opt rp" data-act="pollVote" data-v="${n.id}" data-c="${c}">${flag(c)} ${esc(cname(c))}</button>`).join('')}
    ${my ? `<small class="muted">${_t("הצבעת ל")}${esc(cname(my))} · ${sum.toLocaleString()} ${_t("הצבעות")}</small>` : ''}</div>`;
}

function onPlusAction(a, b) {
  switch (a) {
    case 'resTab': resTab = b.dataset.v; resCountry = null; rerender(); return true;
    case 'resPick': resCountry = b.dataset.v; rerender(); return true;
    case 'press': startPress(); return true;
    case 'pressAns': sfx.play('pop'); pressAnswer(b.dataset.v, b.dataset.t); return true;
    case 'reh': { const r = doRehearsal(b.dataset.v); sfx.play(r.res === 'bad' ? 'bad' : 'good'); toast(`${r.res === 'great' ? '🌟' : r.res === 'ok' ? '👍' : '💥'} ${esc(r.ev)} ${_t("(הופעה")} ${r.gain > 0 ? '+' : ''}${r.gain})`, r.res === 'great' ? 'big' : r.res === 'bad' ? 'err' : ''); rerender(); return true; }
    case 'pollVote': S.pollV = S.pollV || {}; S.pollV[b.dataset.v] = b.dataset.c; save(); sfx.play('pop'); rerender(); return true;
  }
  return false;
}
function plusWeek(w) {
  if (S.edition.cancelWeek === w && !S.edition.cancelled && typeof hostIncident !== 'function') { doCancel(); return; }
  myInterviewsWeek(w);
  if (w <= 18) pickRival();
  if (w === 1) newsPredictions();
}

// ---------- ראיונות קבועים עם המדינה שלך ----------
function myInterviewsWeek(w) {
  if (typeof isEbu === 'function' && isEbu()) return;
  const E = S.edition, me = S.player, pl = E.plan[me], e = E.entries[me];
  E.myInt = E.myInt || {};
  if (pl.decision === 'yes' && !E.myInt.head) { E.myInt.head = w; newsMyInterview('head'); }
  if (pl.decision === 'yes' && e && e.artist && e.song && !E.myInt.artist) { E.myInt.artist = w; newsMyInterview('artist'); }
  if (pl.decision === 'yes' && e && e.song && w <= 3 && !E.myInt.pre) { E.myInt.pre = w; newsMyInterview('pre'); }
  if (pl.decision === 'no' && !E.myInt.quit) { E.myInt.quit = w; newsMyInterview('quit'); }
}
function newsMyInterview(kind) {
  const E = S.edition, me = S.player, n = cname(me), e = E.entries[me], b = broadcaster(me);
  const head = `${_t("ראש המשלחת של")} ${n}`;
  const rivals = participants(true).filter(x => x !== me);
  const odds = (E.odds || []).findIndex(o => o.c === me) + 1;
  const opts = { mine: true, tags: [_t("ראיון"), _t("המשלחת שלך")], desk: _t("דסק הראיונות") };
  if (kind === 'head') {
    addNews('interview', me, `${_t("ראיון:")} ${head} – "${pick([_t("השנה אנחנו הולכים על הכל"), _t("אנחנו לא באים רק להשתתף"), _t("יש לנו תוכנית, ואני לא מתכוון לגלות אותה")])}"`, `${_t("שיחה על ההחלטה להשתתף ב")}${edName()} ${_t("ועל מה שמחכה ל")}${n}.`,
      [`${_t("פגשנו את")} ${head} ${pick([_t("במשרדי ") + b, _t("בבית קפה ליד בניין רשות השידור"), _t("בשיחת וידאו בין שתי ישיבות")])}.`,
        H(_t("למה החלטתם להשתתף?")), Q(head, pick([`${_t("האוהדים ב")}${n} ${_t("לא היו סולחים לנו אם היינו מוותרים.")}`, _t("התחרות היא הבמה הכי גדולה שיש. אי אפשר לוותר עליה."), _t("כי אנחנו מאמינים שהשנה זו השנה שלנו.")])),
        H(_t("איך תבחרו את הנציג?")), Q(head, E.my.method ? (E.my.method === 'internal' ? _t("בחירה פנימית. אנחנו יודעים בדיוק מה אנחנו מחפשים.") : `${_t("דרך \"")}${E.my.nfName}${_t("\" – הציבור יחליט.")}`) : _t("עוד לא סגרנו. אנחנו שוקלים את כל האפשרויות.")),
        H(_t("מה המטרה?")), Q(head, pick([_t("טופ 10 – ואז נחלום על יותר."), _t("לעלות לגמר זה המינימום."), _t("לנצח. למה לא?")])),
        H(_t("מילה לאוהדים")), Q(head, pick([_t("תחזיקו לנו אצבעות – ותצביעו!"), _t("אתם הסיבה שאנחנו כאן."), _t("זה הולך להיות מסע מטורף. תהיו איתנו.")])),
        social('hype', 3, { c: me })], opts);
  } else if (kind === 'artist') {
    const th = typeof STMAP !== 'undefined' && STMAP[e.theme], wr = typeof WRMAP !== 'undefined' && WRMAP[e.writer];
    addNews('interview', me, `${_t("ראיון בלעדי:")} ${e.artist} – "${pick([_t("כל החיים חיכיתי לרגע הזה"), _t("השיר הזה הוא החלק הכי אמיתי שלי"), _t("אני רוצה שכל אירופה תרקוד איתי")])}"`, `${_t("הנציג/ה של")} ${n} ${_t("מדבר/ת על \"")}${e.song}${_t("\", על הלחץ ועל החלום.")}`,
      [`${e.artist} ${_t("הגיע/ה לראיון")} ${pick([_t("עם חיוך ענק"), _t("ישר מהאולפן"), _t("עם כוס קפה שלישית להיום")])}.`,
        H(_t("איך הרגשת כשנבחרת?")), Q(e.artist, pick([_t("צרחתי. ממש צרחתי."), _t("לא האמנתי עד שראיתי את זה בחדשות."), _t("התקשרתי לאמא, ושתינו בכינו.")])),
        H(`${_t("ספר/י לנו על \"")}${e.song}"`), Q(e.artist, `${th ? `${_t("זה שיר על")} ${th.n}. ` : ''}${wr ? `${wr.n === _t("האמן כתב בעצמו") ? _t("כתבתי אותו בעצמי, באמצע הלילה.") : `${_t("עבדנו עם")} ${wr.n} ${_t("– והם הבינו אותי מהשנייה הראשונה.")}`}` : ''} ${pick([_t("כל מילה בו אמיתית."), _t("הוא מרגיש לי כמו בית."), _t("אני מקווה שאנשים ירגישו מה שאני הרגשתי.")])}`),
        H(_t("מה יהיה על הבמה?")), Q(e.artist, `${SMAP[e.staging] ? SMAP[e.staging].n + '. ' : ''}${e.gimmicks && e.gimmicks.length && typeof GKMAP !== 'undefined' ? `${_t("ויש רגע אחד –")} ${GKMAP[e.gimmicks[0]].n} ${_t("– שאני מבטיח/ה שתזכרו.")}` : _t("בלי גימיקים. רק אני והשיר.")}`),
        H(_t("מי המתחרים שמפחידים אותך?")), Q(e.artist, rivals.length ? `${pick([_t("אני מאוד אוהב/ת את"), _t("אני לא מפסיק/ה לשמוע את"), _t("מי שמפחיד אותי זה")])} ${cname(E.rival || pick(rivals))}.` : _t("רק אני בעצמי.")),
        H(_t("ומה החלום?")), Q(e.artist, pick([`${_t("להחזיר את התחרות ל")}${n}.`, _t("שאנשים ישירו את השיר ברחובות."), _t("להיכנס לעשירייה – ולהפתיע את כולם.")])),
        social('hype', 4, { c: me, a: e.artist, s: e.song })], { ...opts, big: true });
  } else if (kind === 'pre') {
    addNews('interview', me, `${_t("רגע לפני הבמה:")} ${e.artist} – "${pick([_t("אני מוכן/ה"), _t("הלב דופק, אבל אני מוכן/ה"), _t("בואו נעשה היסטוריה")])}"`, `${_t("ראיון אחרון לפני שבוע התחרות ב")}${hostPlace()}.`,
      [`${_t("ימים ספורים לפני המופע, תפסנו את")} ${e.artist} ${pick([_t("ביציאה מהחזרה"), _t("במלון של המשלחת"), _t("ליד הכפר של האירוויזיון")])}.`,
        H(_t("איך ההרגשה?")), Q(e.artist, pick([_t("כמו לפני קפיצה לבריכה. מפחיד ומדהים."), _t("אני ישן/ה ארבע שעות בלילה, ומאושר/ת."), _t("מרגיש/ה שכל המדינה עליי. ואני אוהב/ת את זה.")])),
        H(_t("מה ההימורים אומרים?")), Q(e.artist, odds ? (odds <= 5 ? `${_t("מקום")} ${odds}${_t("? זה מחמיא, אבל אני לא מסתכל/ת על זה.")}` : `${_t("מקום")} ${odds}${_t("? יופי. אוהבים להפתיע מלמטה.")}`) : _t("אני לא מסתכל/ת על הימורים.")),
        H(_t("מילה אחרונה לאוהדים")), Q(e.artist, pick([_t("תצביעו! כל קול חשוב."), _t("אני עושה את זה בשבילכם."), `${n}${_t(", זה בשבילך!")}`])),
        social('hype', 3, { c: me, a: e.artist })], opts);
  } else if (kind === 'quit') {
    addNews('interview', me, `${head} ${_t("מסביר/ה: \"למה פרשנו השנה\"")}`, `${_t("ראיון על ההחלטה הקשה של")} ${n}.`,
      [H(_t("למה פרשתם?")), Q(head, pick([_t("זו הייתה החלטה כואבת, אבל נכונה."), _t("התקציב פשוט לא הספיק השנה."), _t("אנחנו צריכים לעצור, לחשוב ולחזור חזקים יותר.")])),
        H(_t("תחזרו?")), Q(head, pick([_t("בהחלט. זה רק הפסקה."), _t("הדלת פתוחה. נראה בשנה הבאה."), _t("אני מקווה שכבר בשנה הבאה.")])),
        social('neg', 3, { c: me })], opts);
  }
}

// ---------- ביטול מהדורה (10%) ----------
const CANCEL_REASONS = [
  { r: _t("מגפה עולמית"), d: _t("מגפה שהתפשטה בכל העולם הובילה לסגירת גבולות ולאיסור על התקהלויות.") },
  { r: _t("שריפה באולם"), d: _t("שריפה גדולה פרצה באולם המארח והרסה את הבמה ואת מערכות השידור.") },
  { r: _t("אסון טבע"), d: _t("סופה עזה פגעה בעיר המארחת, ותשתיות רבות נהרסו.") },
  { r: _t("משבר כלכלי"), d: _t("רשות השידור המארחת נקלעה למשבר כלכלי חמור ולא הצליחה לממן את ההפקה.") },
  { r: _t("שביתה כללית"), d: _t("שביתה כללית שיתקה את התחבורה, את המלונות ואת אנשי ההפקה.") },
  { r: _t("תקלה טכנית ענקית"), d: _t("קריסה של מערך השידור האירופי גרמה לכך שאי אפשר לשדר את התחרות.") },
];
function rollCancel() {
  const E = S.edition;
  if (!chance(.3)) return; // אירוע חירום במארחת – ה-EBU מחליט אם לבטל
  E.cancelWeek = ri(6, 38);
  E.cancelInfo = pick(CANCEL_REASONS);
}
function doCancel() {
  const E = S.edition, me = S.player, c = E.cancelInfo;
  E.cancelled = true; E.cancelledAt = E.week;
  const parts = participants(true);
  addNews('general', E.host, `${_t("🚫 רשמי:")} ${edName()} ${_t("בוטל!")}`, `${c.r}${_t(": לראשונה מזה שנים, לא תתקיים תחרות השנה.")}`,
    [`${_t("ה-EBU ו")}${broadcaster(E.host)} ${_t("הודיעו הערב בהודעה משותפת:")} ${edName()} ${_t("ב")}${hostPlace()} ${_t("מבוטל.")}`, c.d,
      Q(_t("מנהל התחרות ב-EBU"), pick([_t("זה יום עצוב מאוד לכל מי שאוהב את התחרות. אבל הבטיחות קודמת לכל."), _t("לא הייתה לנו ברירה. נחזור חזקים יותר בשנה הבאה."), _t("ליבנו עם האמנים, המשלחות והאוהדים.")])),
      H(_t("מה עכשיו?")), LIST([`${cname(E.nextHost || E.host)} ${E.nextHost ? _t("תארח במקום") : _t("תקבל הזדמנות לארח")} ${_t("בשנה הבאה")}`, `${_t("ה-Big 5 יישארו כמו השנה:")} ${E.big5.map(cname).join(', ')}`, `${parts.length} ${_t("המדינות שאישרו השתתפות מוזמנות לחזור")}`, _t("השירים של השנה לא יוכלו להשתתף בשנה הבאה")]),
      H(_t("האוהדים בהלם")), social('neg', 5)], { big: true, breaking: true, tags: [_t("ביטול"), _t("חדשות חמות")] });
  if (playerIn() && E.entries[me]) {
    const e = E.entries[me];
    addNews('interview', me, `${e.artist} ${_t("אחרי הביטול: \"")}${pick([_t("הלב שלי שבור"), _t("נחזור – אני מבטיח/ה"), _t("עבדנו על זה חודשים")])}"`, `${_t("הנציג/ה של")} ${cname(me)} ${_t("מגיב/ה להחלטה.")}`,
      [Q(e.artist, pick([_t("חיכיתי לרגע הזה כל החיים. עכשיו צריך לחכות עוד שנה."), _t("אני מבין/ה את ההחלטה, אבל זה כואב מאוד."), _t("השיר שלנו עוד יגיע לבמה. בדרך כלשהי.")])), social('neg', 3, { c: me, a: e.artist })], { mine: true, tags: [_t("ביטול"), _t("המשלחת שלך")] });
  }
}
function cancelBanner() {
  const E = S.edition; if (!E.cancelled) return '';
  return `<section class="card cancel-card"><div class="cc-ic">🚫</div><div><div class="eyebrow">${E.cancelledAt} ${_t("שבועות לפני הגמר")}</div><h2>${edName()} ${_t("בוטל")}</h2>
    <p><b>${esc(E.cancelInfo.r)}.</b> ${esc(E.cancelInfo.d)}</p>
    <p class="muted">${_t("ה-Big 5 נשארות אותו דבר. כל המדינות שאישרו השתתפות יחזרו אוטומטית לרשימה.")}</p>
    ${typeof cancelChoiceHTML === 'function' ? cancelChoiceHTML() : `<button class="btn primary big" data-act="nextAfterCancel">${_t("למהדורה הבאה (")}${E.year + 1}) ▸</button>`}</div></section>`;
}
function nextAfterCancel() {
  const E = S.edition;
  S.cancelled = (S.cancelled || []).concat({ year: E.year, num: E.num, host: E.host, hostCity: E.hostCity, reason: E.cancelInfo.r, week: E.cancelledAt, my: E.entries[S.player] ? { artist: E.entries[S.player].artist, song: E.entries[S.player].song } : null });
  const parts = participants(true);
  if (parts.length) S.lastYear = parts;
  S.news = S.news.filter(n => n.year >= E.year);
  const nh = E.nextHost || E.host;
  startEdition(E.year + 1, E.num, nh, E.big5);
  if (nh !== E.host) addNews('general', nh, `${_t("אחרי הביטול:")} ${cname(nh)} ${_t("תארח במקום")} ${cname(E.host)}`, `${_t("ה-EBU החליט:")} ${cname(E.host)} ${_t("ביקשה לבטל – אז האירוח עובר.")}`, [`${_t("אחרי ש")}${cname(E.host)} ${_t("ביקשה לבטל את התחרות של")} ${E.year}${_t(", ה-EBU העביר את האירוח ל")}${cname(nh)}.`, social('mix', 3)], { big: true, tags: [_t("ביטול")] });
  else addNews('general', E.host, `${_t("אחרי הביטול:")} ${cname(E.host)} ${_t("מקבלת הזדמנות שנייה")}`, `${edName()} ${_t("יתקיים ב")}${cname(E.host)} ${_t("– הפעם באמת.")}`,
    [`${_t("אחרי שהתחרות של")} ${E.year} ${_t("בוטלה,")} ${cname(E.host)} ${_t("חוזרת לארח.")}`, `${_t("כל המשלחות צריכות לבחור שירים חדשים.")}`, social('hype', 3)], { big: true, tags: [_t("ביטול")] });
  save();
}
