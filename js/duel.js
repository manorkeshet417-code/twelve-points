// ===== הדו-קרב האחרון: המובילה מול המדינה האחרונה שמחכה לנקודות הקהל =====
// f.duel: undefined → 'ready' (המסך פתוח) → 'done' (הנקודות נחשפו)

// אותו מסך עובד בגמר הגדול וגם בתחרויות הנוספות – duelCtx אומר מאיפה לקחת את הנתונים
const duelSpinKey = () => { const r = route(), X = r.p === 'spinlive' && SPIN[r.a] && spinEd()[r.a]; return X && X.live && X.live.duel ? r.a : null; };
function duelCtx() {
  const k = duelSpinKey(), E = S.edition;
  if (!k) {
    const F = E.results.final, f = E.show.final, list = teleOrder();
    return { st: f, list, b: list[list.length - 1], tot: c => F.jury[c] + F.tele[c], gain: c => F.tele[c], tele: c => F.tele[c], rank: () => 0, ent: c => E.entries[c],
      end() { f.teleIdx = list.length; }, next: 'data-act="toDone"' };
  }
  const X = spinEd()[k], L = X.live, by = {}; X.top.forEach((t, i) => by[t.c] = { ...t, i });
  const o = { st: L, list: X.top.map(t => t.c), tot: c => by[c].pts, tele: c => by[c].tele, rank: c => by[c].i, ent: c => by[c], end() { L.i = livePhaseLen(X, L.phase) - 1; }, next: `data-act="slNext" data-v="${k}"`, k };
  if (L.useT) { const t = spinTeleOrder(X); return { ...o, b: t[t.length - 1], gain: o.tele }; }
  // רק שופטים: הדו-קרב הוא על הנקודות של המדינות המצביעות האחרונות ביחד
  const last = L.final.voters.slice(-duelHeld(L)), gain = c => last.reduce((n, v) => n + (L.final.jury[v].find(x => x[0] === c) || [0, 0])[1], 0);
  const [p, q] = o.list; return { ...o, jury: true, gain, b: gain(q) > gain(p) ? q : p };
}
// הנתונים: a = המובילה אחרי שכולן קיבלו, b = האחרונה שעוד מחכה
function duelData() {
  const C = duelCtx(), b = C.b;
  const a = C.list.filter(c => c !== b).sort((x, y) => C.tot(y) - C.tot(x) || C.tele(y) - C.tele(x) || C.rank(x) - C.rank(y))[0];
  const aT = C.tot(a), bT = C.tot(b), bV = C.gain(b), bJ = bT - bV;
  // אותו שובר שוויון כמו בטבלה: מי שקיבלה יותר מהקהל
  const diff = aT - bJ, teleB = C.jury ? 0 : diff, tie = teleB > C.tele(a) || (teleB === C.tele(a) && C.rank(b) < C.rank(a));
  const need = diff < 0 ? 0 : tie ? diff : diff + 1;
  return { a, b, aT, bJ, bV, bT, need, win: bV >= need ? b : a };
}
function openDuel() {
  const f = S.edition.show.final;
  stopShowTimers(); f.teleIdx = teleOrder().length - 1; f.duel = 'ready';
  save(); sfx.play('whoosh'); rerender();
}
const duelMine = c => c === S.player || (!!S.dual && c === S.dual);
// המשתתף שלך בגמר אבל לא בין שתי האחרונות? הוא צופה מהצד עם הדגל
function duelMineHTML(D) {
  const C = duelCtx();
  return [...new Set([S.player, S.dual])].filter(c => c && c !== D.a && c !== D.b && C.list.includes(c)).map(c => `<div class="du-mine"><div class="du-room">${duelArtist(c, 'sa')}</div>
    <div class="du-mtext"><small>${_t("💺 המשתתף שלך צופה מהצד")}</small><b>${flag(c)} ${esc(cname(c))}</b><span>${esc(C.ent(c).artist)} · ${C.tot(c)} ${_t("נקודות")}</span></div></div>`).join('');
}

// ---------- דמות מצוירת (מראה אקראי קבוע לפי שם האמן) ----------
function duelArtist(c, side, ent) {
  const e = ent || duelCtx().ent(c), h = hashStr(e.artist + c), at = (arr, n) => arr[(h >>> n) % arr.length];
  const skin = at(['#f6cfae', '#e8b088', '#c98a5e', '#9a6240', '#6f4429'], 2), hair = at(['#1d1524', '#4a2c1c', '#8c5a2b', '#d9a441', '#b3372f', '#3ab6c9', '#e05fa8'], 6), style = (h >>> 15) % 3;
  const top = at(side === 'sa' ? ['#2a2140', '#8b3dff', '#d6337c'] : ['#c77ad8', '#17a9c9', '#e8e4ff'], 11);
  const back = ['', `<path d="M92 118Q84 40 150 38T208 118L216 226Q196 240 188 214V120H112V214Q104 240 84 226Z" fill="${hair}"/>`, `<circle cx="150" cy="40" r="25" fill="${hair}"/>`][style];
  const pal = (x, y, r, col, hc) => `<g transform="translate(${x} ${y}) scale(${r})"><path d="M-62 150Q-60 46 0 42T62 150V240H-62Z" fill="${col}"/><circle r="34" fill="${hc}"/><path d="M-36 0Q-36-42 0-42T36 0Q20-20 0-20T-36 0Z" fill="#0d0920"/></g>`;
  return `<div class="du-art" aria-hidden="true">
    <svg class="du-crowd" viewBox="0 0 300 320">${pal(-62, 112, 1, '#2b1f5c', '#6b4a5e')}${pal(24, 86, .85, '#1f1748', '#5a4058')}${pal(276, 88, .85, '#241a50', '#6a4c5a')}${pal(362, 116, 1, '#30225f', '#58405a')}</svg>
    <div class="du-wave w1">${flag(c)}</div><div class="du-wave w2">${flag(c)}</div>
    <div class="du-body"><svg viewBox="0 0 300 320">${back}
      <path d="M52 320Q56 232 122 220L150 236 178 220Q244 232 248 320Z" fill="${top}"/><path d="M122 220L150 262 178 220 168 206H132Z" fill="${skin}"/>
      <rect x="133" y="172" width="34" height="44" rx="15" fill="${skin}"/><path d="M133 194Q150 208 167 194V186H133Z" opacity=".18"/>
      <ellipse cx="150" cy="126" rx="48" ry="58" fill="${skin}"/>
      <path d="M100 124Q96 58 152 58T200 124Q190 92 160 88 124 90 100 124Z" fill="${hair}"/>
      <g fill="none" stroke="#1d1524" stroke-width="4" stroke-linecap="round">
        <g class="m-wait"><path d="M121 110l18-5M161 105l18 5"/></g><g class="m-happy"><path d="M121 104q9-8 18-2M161 102q9-6 18 2M122 124q8-9 16 0M162 124q8-9 16 0"/></g><g class="m-sad"><path d="M121 106l18-8M161 98l18 8"/></g></g>
      <g class="m-eyes" fill="#1d1524"><circle cx="130" cy="122" r="5"/><circle cx="170" cy="122" r="5"/></g>
      <path class="m-happy" d="M126 146Q150 154 174 146 170 172 150 172T126 146Z" fill="#fff" stroke="#8f2c45" stroke-width="3"/>
      <path class="m-sad" d="M134 162Q150 150 166 162" fill="none" stroke="#8f2c45" stroke-width="4" stroke-linecap="round"/></svg>
      <div class="du-cape l">${flag(c)}</div><div class="du-cape r">${flag(c)}</div>
      <svg class="m-wait" viewBox="0 0 300 320"><g stroke="rgba(0,0,0,.25)" stroke-width="2"><path d="M96 320L130 176Q136 164 150 166V200L132 320Z" fill="${top}"/><path d="M204 320L170 176Q164 164 150 166V200L168 320Z" fill="${top}"/><g fill="${skin}"><rect x="126" y="146" width="25" height="36" rx="12"/><rect x="149" y="146" width="25" height="36" rx="12"/></g></g></svg>
    </div></div>`;
}
function duelSide(c, cls) {
  const e = duelCtx().ent(c);
  return `<div class="du-side ${cls} ${duelMine(c) ? 'mine' : ''}" data-c="${c}"><div class="du-room">${duelArtist(c, cls)}<div class="du-badge" dir="auto">${_t("🏆 הזוכה!")}</div>
    <div class="du-name">${flag(c)}<b dir="auto">${esc(cname(c))}</b></div></div><div class="du-song" dir="auto">${esc(e.artist)} · "${esc(e.song)}"</div></div>`;
}
function duelView() {
  const D = duelData(), done = duelCtx().st.duel === 'done';
  const swirl = 'M-40 250C160 60 250 420 470 230S800 60 1040 260';
  return `<section class="card stagecard duel ${done ? 'over' : ''}" id="duel">
    <svg class="du-gold" viewBox="0 0 1000 480" preserveAspectRatio="none" aria-hidden="true"><path d="${swirl}"/><path d="${swirl}" transform="translate(0 60) scale(1 .8)"/><path d="${swirl}" transform="translate(1000 40) scale(-1 1)"/></svg>
    <div class="eyebrow glow">${_t("⚔️ הרגע האחרון")}</div><h2 id="duTitle"></h2>
    <div class="du-stage" dir="ltr">${duelSide(D.a, 'sa')}
      <div class="du-mid"><div class="du-col" id="duB"></div>
        <div class="du-mark ma" id="duMA"><b>${D.aT}</b>${flag(D.a)}</div><div class="du-mark mb" id="duMB">${flag(D.b)}<b id="duN">${D.bJ}</b></div></div>
      ${duelSide(D.b, 'sb')}</div>
    <p class="du-line" id="duLine" aria-live="polite"></p>
    <div class="stage-actions" id="duActs"></div>${duelMineHTML(D)}</section>`;
}
// גובה העמודה: הסולם גדל רק אם עוברים אותו, כדי לא לגלות מראש מי תנצח
function duelBars(D, cur) {
  const max = Math.max(Math.max(D.aT, D.bJ) * 1.25, cur * 1.12, 1); if (!$('#duB')) return;
  $('#duB').style.height = $('#duMB').style.bottom = (cur / max * 100) + '%'; $('#duMA').style.bottom = (D.aT / max * 100) + '%';
  $('#duN').textContent = Math.round(cur);
}
function paintDuel() {
  const box = $('#duel'); if (!box) return;
  const C = duelCtx(), D = duelData(), done = C.st.duel === 'done';
  duelBars(D, done ? D.bT : D.bJ);
  $('#duTitle').textContent = done ? `${cname(D.win)} ${_t("מנצחת!")}` : _t("שתי מדינות. זוכה אחת.");
  $('#duLine').innerHTML = done ? `${esc(cname(D.b))} ${C.jury ? _t("קיבלה מהשופטים האחרונים") : _t("קיבלה מהקהל")} <b class="hot">${D.bV}</b> ${_t("נקודות")} · <bdi class="nowrap">${D.bT} : ${D.aT}</bdi>`
    : D.need > 0 ? `${esc(cname(D.b))} ${_t("צריכה לפחות")} <b class="hot">${D.need}</b> ${C.jury ? _t("נקודות מהשופטים האחרונים כדי לנצח") : _t("נקודות מהקהל כדי לנצח")}` : `${esc(cname(D.b))} ${_t("כבר מובילה – עוד לפני הנקודות האחרונות!")}`;
  $('#duActs').innerHTML = done ? `<button class="btn primary big" ${C.next}>${_t("🏆 הכרזת הזוכה")}</button>` : `<button class="btn primary big" data-act="duelGo">${_t("🥁 לחשוף את הנקודות האחרונות")}</button>`;
  $$('#duel .du-side').forEach(el => { el.classList.toggle('won', done && el.dataset.c === D.win); el.classList.toggle('lost', done && el.dataset.c !== D.win); });
}
function duelFinish(D) {
  const C = duelCtx(); if (C.st.duel !== 'ready') return;
  stopShowTimers(); C.end(); C.st.duel = 'done'; save();
  if (C.k && $('#slBoard')) $('#slBoard').innerHTML = spinBoardRows(spinEd()[C.k]);
  const box = $('#duel'); if (box) { box.classList.remove('run'); box.classList.add('over'); }
  paintDuel(); sfx.play('fanfare'); sfx.play('cheer');
}
function duelGo() {
  const box = $('#duel'), D = duelData(); if (!box || showTimers.length || duelCtx().st.duel !== 'ready') return;
  box.classList.add('run');
  $('#duLine').innerHTML = `${duelCtx().jury ? _t("השופטים האחרונים נתנו ל…") : _t("הקהל נתן ל…")} <b class="hot">${esc(cname(D.b))}</b>`;
  $('#duActs').innerHTML = `<button class="btn ghost" data-act="duelSkip">${_t("דלג ⏭")}</button>`;
  sfx.play('drumroll', 3);
  // מהר בהתחלה, לאט ליד הקו של המובילה, ואז הסוף
  const wins = D.win === D.b, near = wins ? D.need * .9 : D.bV * .85, slow = wins ? Math.max(D.need, near) : D.bV;
  const ease = x => 1 - Math.pow(1 - x, 3), t0 = Date.now(), T = 8200; let last = 0, crossed = false;
  showTimers.push(setInterval(() => {
    const p = Math.min(1, (Date.now() - t0) / T);
    const v = p < .55 ? near * ease(p / .55) : p < .85 ? near + (slow - near) * ((p - .55) / .3) : slow + (D.bV - slow) * ease((p - .85) / .15);
    duelBars(D, D.bJ + v);
    if (Math.round(v) >= last + 6) { last = Math.round(v); sfx.play('tick'); }
    if (wins && D.need > 0 && !crossed && v >= D.need) { crossed = true; box.classList.add('cross'); sfx.play('twelve'); }
    if (p >= 1) duelFinish(D);
  }, 40));
}
