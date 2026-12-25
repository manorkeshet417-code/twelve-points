// ===== הכיף: להופיע בעצמך על הבמה, להלחין את המנגינה, משחק מהיר, החלטות בחלון קופץ, ניחושים והבטחת השנה =====

function fun() { S.fun = S.fun || {}; return S.fun; }
function funEd() { const E = S.edition; E.fun = E.fun || { xp: 0 }; return E.fun; }
// המדינה שאיתה השחקן מופיע (גם כשה-EBU מנהל מדינה משלו)
function funMe() { return isEbu() ? (S.dual || null) : S.player; }
function funEntry() { const c = funMe(), E = S.edition, e = c && E.entries[c], p = c && E.plan[c]; return e && e.song && e.genre && p && p.decision === 'yes' ? e : null; }

// ==================== 🎹 האולפן: מנגינה של 16 תווים ====================
const FUN_ROWS = 8, FUN_COLS = 16;
function hookScore(h, e) {
  const sp = songSpec({ ...e, hook: null }), on = h.map((d, i) => d == null ? null : { d, i }).filter(Boolean), n = on.length;
  if (n < 3) return { total: 0, harm: 0, catchy: 0, flow: 0, climax: 0, n };
  const strong = [0, 4, 8, 12];
  const harm = strong.reduce((a, i) => a + (h[i] == null ? .35 : hookFits(h[i], i, sp) ? 1 : .15), 0) / 4;
  let rhythm = 0, same = 0, both = 0;
  for (let i = 0; i < 8; i++) { if ((h[i] == null) === (h[i + 8] == null)) rhythm++; if (h[i] != null && h[i + 8] != null) { both++; if (h[i] === h[i + 8]) same++; } }
  const id = both ? same / both : 0; // חוזרים על הרעיון, אבל עם שינוי קטן
  const catchy = clamp((rhythm / 8 - .3) / .6, 0, 1) * .65 + (id >= .3 && id <= .9 ? .35 : id > .9 ? .12 : .08);
  const leaps = on.slice(1).map((x, i) => Math.abs(x.d - on[i].d)), avg = leaps.reduce((a, b) => a + b, 0) / leaps.length;
  const dens = n >= 7 && n <= 12 ? 1 : n < 7 ? n / 7 : Math.max(.3, 1 - (n - 12) * .2);
  const flow = clamp(avg < .6 ? avg : avg <= 2.3 ? 1 : 1 - (avg - 2.3) / 2.4, 0, 1) * (leaps.some(l => l > 5) ? .8 : 1) * dens;
  const ds = on.map(x => x.d), hi = Math.max(...ds), range = hi - Math.min(...ds), peak = on.filter(x => x.d === hi);
  const climax = clamp(range / 6, 0, 1) * .45 + (peak.length <= 2 ? .2 : 0) + (peak.every(x => x.i >= 8) ? .35 : 0);
  return { total: Math.round(100 * clamp((harm * .27 + catchy * .27 + flow * .26 + climax * .2 - .35) / .65, 0, 1)), harm, catchy, flow, climax, n };
}
function hookFits(d, i, sp) {
  const ch = sp.prog[Math.floor(i / 8)], pc = (sp.scale[d % 7]) % 12;
  return [0, sp.minor ? 3 : 4, 7].some(iv => (ch + iv) % 12 === pc);
}
function hookRandom(e) {
  const sp = songSpec({ ...e, hook: null }), h = Array(16).fill(null), fit = i => { const f = [0, 1, 2, 3, 4, 5, 6, 7].filter(d => hookFits(d, i, sp)); return pick(f.length ? f : [0]); };
  let d = fit(0);
  for (let i = 0; i < 8; i++) if (i === 0 || chance(.55)) { d = i % 4 === 0 && chance(.5) ? fit(i) : clamp(d + pick([-4, -3, -2, -1, 1, 1, 2, 3]), 0, 7); h[i] = d; }
  for (let i = 0; i < 8; i++) if (chance(.7) ? h[i] != null : chance(.5)) h[i + 8] = h[i] != null && chance(.4) ? h[i] : ri(0, 7); // רעיון גולמי: השחקן צריך לשפר אותו
  return h;
}
const HOOK_BARS = [['harm', _t("הרמוניה")], ['catchy', _t("קליטות")], ['flow', _t("זרימה")], ['climax', _t("שיא")]];
function hookTip(s) {
  if (s.n < 3) return _t("לחץ על המשבצות כדי לשים תווים. למעלה = גבוה.");
  const w = HOOK_BARS.map(b => b[0]).sort((a, b) => s[a] - s[b])[0];
  if (s.total >= 85) return _t("🔥 זה להיט! אנשים ישירו את זה במקלחת.");
  return { harm: _t("💡 בעמודות המודגשות כדאי לבחור משבצת עם נקודה – היא מתאימה לאקורד."), catchy: _t("💡 תחזור בחצי השני על אותו קצב, עם שינוי קטן במנגינה."),
    flow: s.n > 12 ? _t("💡 יש המון תווים. תשאיר קצת אוויר.") : s.n < 7 ? _t("💡 חסרים תווים. נסה 7 עד 12.") : _t("💡 נסה לעלות ולרדת בצעדים קטנים, בלי קפיצות ענק."), climax: _t("💡 תן למנגינה שיא אחד גבוה בחצי השני.") }[w];
}
let hk = null; // { e, h, done, raf }
function openStudio(done) {
  const e = funEntry(); if (!e) return;
  hk = { e, h: e.hook ? e.hook.slice() : Array(16).fill(null), done, play: false };
  const sp = songSpec({ ...e, hook: null });
  const half = o => `<div class="hk-half">${Array.from({ length: FUN_ROWS }, (_, r) => Array.from({ length: 8 }, (_, x) => { const i = x + o, d = FUN_ROWS - 1 - r; return `<button class="hk-c ${i % 4 === 0 ? 'st' : ''} ${i % 4 === 0 && hookFits(d, i, sp) ? 'fit' : ''}" data-hk="${i}" data-d="${d}" style="--h:${r * 38}" aria-label="${i + 1}/${d + 1}"></button>`; }).join('')).join('')}</div>`;
  modal(`<div class="locked hk"><div class="eyebrow">🎹 ${_t("האולפן")}</div><h2>${_t("הלחן את המנגינה של")} "${esc(e.song)}"</h2>
    <p class="muted">${_t("זו המנגינה שכולם ישמעו בתחרות, וגם זו שתנגן בעצמך על הבמה.")}</p>
    <div class="hk-grid" dir="ltr">${half(0)}${half(8)}</div>
    <div class="hk-info"><div class="hk-score"><b id="hkN">0</b><small>${_t("ציון הלחן")}</small></div><div class="hk-bars">${HOOK_BARS.map(([k, n]) => `<div><span>${n}</span><i><u id="hk_${k}"></u></i></div>`).join('')}</div></div>
    <p class="hk-tip" id="hkTip" aria-live="polite"></p>
    <div class="modal-actions"><button class="btn" data-fun="hkPlay" id="hkPlay"></button><button class="btn ghost" data-fun="hkRnd">🎲 ${_t("תן לי רעיון")}</button><button class="btn ghost" data-fun="hkClr">${_t("נקה")}</button><button class="btn primary" data-fun="hkSave">${done ? _t("זה השיר! ▸") : _t("שמור מנגינה")}</button>${done ? '' : `<button class="btn ghost" data-fun="hkX">${_t("סגור")}</button>`}</div></div>`);
  $('#modal .modal-card').classList.add('hk-card');
  if (done && !e.hook) hk.h = hookRandom(e); // מתחילים מרעיון, לא מדף ריק
  hkPaint();
}
function hkPaint() {
  if (!hk || !$('.hk')) return;
  $$('.hk-c').forEach(b => b.classList.toggle('on', hk.h[+b.dataset.hk] === +b.dataset.d));
  const s = hookScore(hk.h, hk.e); hk.s = s;
  $('#hkN').textContent = s.total; HOOK_BARS.forEach(([k]) => $('#hk_' + k).style.width = Math.round(s[k] * 100) + '%');
  $('#hkTip').textContent = hookTip(s); $('#hkPlay').textContent = hk.play ? _t("⏹ עצור") : _t("▶ נגן");
  if (hk.play) hkListen();
}
// מנגן מההתחלה עם המנגינה הנוכחית, ומדליק את העמודה שמתנגנת
function hkListen() {
  if (!SND.on) setSound(true);
  const at = SND.song && hk.t0 ? Math.max(0, Math.floor((actx().currentTime - hk.t0) / hk.step)) : 0;
  playSong({ ...hk.e, hook: hk.h.slice() }, { force: true, from: at % 64 });
  if (!SND.song) return;
  hk.step = songSpec(hk.e).step; hk.t0 = SND.song.t0 - (at % 64) * hk.step;
  cancelAnimationFrame(hk.raf);
  const tick = () => {
    if (!hk || !hk.play || !$('.hk')) { cancelAnimationFrame(hk && hk.raf); if (!$('.hk')) stopSong(); return; }
    const c = Math.floor((SND.ctx.currentTime - hk.t0) / hk.step / 2) % 16;
    if (c !== hk.col) { hk.col = c; $$('.hk-c').forEach(b => b.classList.toggle('now', +b.dataset.hk === c)); }
    hk.raf = requestAnimationFrame(tick);
  };
  tick();
}
function hkStop() { if (!hk) return; hk.play = false; hk.t0 = 0; cancelAnimationFrame(hk.raf); stopSong(); $$('.hk-c.now').forEach(b => b.classList.remove('now')); }
function hkTap(i, d) { hk.h[i] = hk.h[i] === d ? null : d; if (!hk.play && hk.h[i] != null && SND.on) { const sp = songSpec(hk.e); tone(midi(sp.root + 12 + sp.scale[d % 7] + (d >= 7 ? 12 : 0)), .25, sp.G.lead, .08); } hkPaint(); }
function hookApply(e, h) {
  const s = hookScore(h, e), b = Math.round(s.total / 100 * 8);
  e.songQ = clamp(e.songQ - (e.hookB || 0) + b, 0, 99); e.hook = h.slice(); e.hookQ = s.total; e.hookB = b;
  fun().hook = Math.max(fun().hook || 0, s.total); return s;
}
function hkSave() {
  if (hk.h.filter(x => x != null).length < 3) { toast(_t("צריך לפחות 3 תווים"), 'err'); return; }
  const s = hookApply(hk.e, hk.h), done = hk.done; hkStop(); hk = null; save(); closeModal(); sfx.play(s.total >= 75 ? 'fanfare' : 'good');
  if (done) { done(); return; }
  rerender(); toast(`🎹 ${_t("ציון הלחן")}: ${s.total} · ${_t("איכות השיר")} +${Math.round(s.total / 100 * 8)}`, 'big');
}
function studioCard() {
  const e = funEntry(), E = S.edition; if (!e || E.cancelled) return '';
  const open = E.week >= 6, best = funEd().prac;
  return `<section class="card fun-studio"><div class="fs-ic">🎹</div><div class="fs-t"><h3>${e.hook ? `${_t("המנגינה של")} "${esc(e.song)}"` : _t("לשיר עוד אין מנגינה משלך")}</h3>
    <p class="muted">${e.hook ? `${_t("ציון הלחן")}: <b>${e.hookQ}</b> · ${_t("איכות השיר")} +${e.hookB}` : open ? _t("הלחן אותה באולפן. מנגינה טובה מעלה את איכות השיר עד 8 נקודות.") : _t("המועד להגשת שירים עבר, אז המנגינה נשארת כמו שהיא.")}${best != null ? ` · ${_t("השיא בחזרות")}: <b>${best}%</b>` : ''}</p></div>
    <div class="fs-b">${open ? `<button class="btn primary" data-fun="studio">${e.hook ? _t("לשפר את המנגינה") : _t("לאולפן ▸")}</button>` : ''}<button class="btn" data-fun="practice">🎤 ${_t("חזרה על הבמה")}</button></div></section>`;
}

// ==================== 🎤 על הבמה: משחק קצב לפי המנגינה האמיתית ====================
const STG_DIFF = { easy: { n: _t("קל"), gap: [.52, .44, .4], fill: .72, look: 2.1, max: 6, win: 1.35 }, normal: { n: _t("רגיל"), gap: [.4, .31, .27], fill: .5, look: 1.7, max: 8.5, win: 1 }, hard: { n: _t("קשה"), gap: [.28, .2, .17], fill: .36, look: 1.35, max: 10, win: .85 } };
const STG_COL = ['#ff2e88', '#ffcc33', '#19e3ff', '#2ee6a0'], STG_KEYS = { d: 0, f: 1, j: 2, k: 3, ג: 0, כ: 1, ח: 2, ל: 3, arrowleft: 0, arrowdown: 1, arrowup: 2, arrowright: 3, 1: 0, 2: 1, 3: 2, 4: 3 };
let stg = null;
function stgNotes(sp, D) {
  const bar = sp.step * 16, bars = clamp(2 * Math.round(27 / bar / 2), 8, 20), b0 = Math.ceil(2.8 / bar), out = [];
  const ds = [...new Set(sp.melody.filter((m, i) => m != null && i % 2 === 0))].sort((a, b) => a - b), laneOf = m => Math.min(3, Math.floor(ds.indexOf(m) / ds.length * 4));
  let last = -9, prev = -1, rep = 0;
  for (let b = 0; b < bars; b++) {
    const sec = b < bars * .35 ? 0 : b < bars * .75 ? 1 : 2;
    for (let s = 0; s < 16; s += 2) {
      const m = sp.melody[((b0 + b) * 16 + s) % 32], t = ((b0 + b) * 16 + s) * sp.step;
      if (sec === 0 && s % 4) continue;
      if (m == null && !(s % 4 === 0 && t - last >= D.fill)) continue; // כשהמנגינה שותקת – תופים, כדי שלא יהיה משעמם
      if (t - last < D.gap[sec]) continue;
      let l = m == null ? (prev + 1) % 4 : laneOf(m);
      if (l === prev) { if (++rep >= 2) { l = (l + (out.length % 2 ? 1 : 3)) % 4; rep = 0; } } else rep = 0;
      const gold = sec > 0 && s === 0;
      out.push({ t, l, gold, sec }); prev = l; last = t;
      if (gold && sec === 2 && D.max > 6) out.push({ t, l: (l + 2) % 4, gold, sec });
    }
  }
  return { notes: out, bar, chorus: (b0 + Math.ceil(bars * .35)) * bar, finale: (b0 + Math.ceil(bars * .75)) * bar, end: (b0 + bars) * bar, start: b0 * bar };
}
function openStage(k) {
  const e = funEntry(); if (!e || stg) return;
  stopShowTimers(); stopSong();
  const el = document.createElement('div'); el.id = 'stg'; el.className = 'fstage'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  document.body.appendChild(el); document.body.classList.add('stg-on');
  stg = { e, k, el, diff: fun().diff || 'normal', phase: 'intro' };
  stgIntro();
}
function stgClose() {
  if (!stg) return; cancelAnimationFrame(stg.raf); stopSong(); stg.el.remove(); stg = null; document.body.classList.remove('stg-on'); rerender();
}
function stgIntro() {
  const { e, el, k, diff } = stg, touch = matchMedia('(pointer: coarse)').matches;
  stg.phase = 'intro';
  el.innerHTML = `<div class="stg-panel"><div class="stg-face">${duelArtist(e.c, 'sa', e)}</div><div class="eyebrow">${k ? showName(k) : _t("חזרה על הבמה")}</div><h2>${esc(e.artist)}</h2><p class="stg-song">"${esc(e.song)}"</p>
    <p>${touch ? _t("התווים רצים אליך לפי המנגינה. גע במסלול הנכון בדיוק כשהתו מגיע לקו.") : _t("התווים רצים אליך לפי המנגינה. לחץ על המקש הנכון בדיוק כשהתו מגיע לקו.")}</p>
    ${touch ? '' : `<div class="stg-keys" dir="ltr">${['D', 'F', 'J', 'K'].map((x, i) => `<kbd style="--c:${STG_COL[i]}">${x}</kbd>`).join('')}<span>${_t("או החיצים")}</span></div>`}
    <div class="seg stg-diff">${Object.entries(STG_DIFF).map(([id, d]) => `<button class="${diff === id ? 'on' : ''}" data-fun="diff" data-v="${id}">${d.n}</button>`).join('')}</div>
    ${k ? `<p class="muted">${_t("יש ניסיון אחד. הופעה טובה מביאה יותר נקודות, הופעה גרועה מורידה.")}</p>` : ''}
    ${SND.on ? '' : `<p class="muted">🔇 ${_t("הסאונד כבוי. עדיף להדליק אותו לפני שמתחילים.")} <button class="btn sm" data-fun="snd">🔊 ${_t("להדליק")}</button></p>`}
    <div class="modal-actions"><button class="btn primary big" data-fun="stgGo">${_t("אורות! מוזיקה! ▸")}</button><button class="btn ghost" data-fun="stgX">${_t("אחורה")}</button></div></div>`;
}
const stgNow = () => performance.now() / 1000;
const stgT = () => stgNow() - stg.p0;
function stgSync(fromBar) {
  const s = stg, step = s.sp.step; stopSong(); playSong(s.e, { force: true, from: fromBar * 16 });
  // השעון של המשחק מיושר לשעון של המוזיקה
  const lead = SND.song ? SND.song.t0 - SND.ctx.currentTime + (SND.ctx.outputLatency || 0) : .1;
  s.p0 = stgNow() + lead - fromBar * 16 * step;
}
async function stgStart() {
  const s = stg; s.D = STG_DIFF[s.diff]; fun().diff = s.diff; save();
  s.sp = songSpec(s.e); Object.assign(s, stgNotes(s.sp, s.D), { phase: 'play', paused: false, hold: null, sec: null, lastF: 0, done: 0, combo: 0, best: 0, sum: 0, hit: 0, perf: 0, miss: 0, crowd: 50, fx: [], flash: [0, 0, 0, 0], judge: null });
  s.el.innerHTML = `<div class="stg-top"><div class="stg-act">${flag(s.e.c, 'lg')}<div><b>${esc(s.e.artist)}</b><small>"${esc(s.e.song)}"</small></div></div>
    <div class="stg-crowd"><small>${_t("הקהל")}</small><i><u id="stgCrowd"></u></i></div><div class="stg-pts" id="stgPts">0</div><button class="icon-btn" data-fun="stgPause" title="${_t("השהה")}">⏸</button></div>
    <div class="stg-scene" id="stgScene"><div class="stg-beams"><i></i><i></i><i></i><i></i></div><div class="stg-singer">${duelArtist(s.e.c, 'sa', s.e)}</div></div><canvas id="stgCv"></canvas><div class="stg-msg" id="stgMsg" aria-live="polite"></div>`;
  s.cv = $('#stgCv'); s.cx = s.cv.getContext('2d'); s.cv.dir = 'ltr'; stgSize();
  s.cv.addEventListener('pointerdown', ev => { ev.preventDefault(); const r = s.cv.getBoundingClientRect(); if (stg.phase === 'hold') stgHoldDown(); else stgHit(clamp(Math.floor((ev.clientX - r.left - s.x0) / s.lw), 0, 3)); });
  if (SND.on && SND.ctx && SND.ctx.state !== 'running') await Promise.race([SND.ctx.resume(), new Promise(r => setTimeout(r, 400))]);
  if (stg !== s) return;
  stgSync(0); stgMsg(_t("תתכוננו…")); s.raf = requestAnimationFrame(stgFrame);
}
function stgSize() {
  const s = stg; if (!s || !s.cv) return; const r = s.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  s.cv.width = r.width * d; s.cv.height = r.height * d; s.cx.setTransform(d, 0, 0, d, 0, 0); s.W = r.width; s.H = r.height; s.lw = Math.min(118, r.width / 4); s.x0 = (r.width - s.lw * 4) / 2;
}
function stgMsg(t, cls = '') { const m = $('#stgMsg'); if (!m) return; m.className = 'stg-msg'; void m.offsetWidth; m.textContent = t; m.className = 'stg-msg go ' + cls; }
const stgAcc = s => s.done ? s.sum / s.done * 100 : 0;
function stgCount(s, v) { s.done = (s.done || 0) + 1; s.sum += v; s.crowd = clamp(s.crowd + (v ? v * 2.4 - .6 : -6), 0, 100); if (SND.song && SND.song.lp) SND.song.lp.frequency.setTargetAtTime(v ? 1800 + Math.min(2600, s.combo * 70) : 480, SND.ctx.currentTime, .04); }
function stgHit(l) {
  const s = stg; if (!s || s.phase !== 'play' || s.paused) return; s.flash[l] = 1;
  const t = stgT(), w = s.D.win, n = s.notes.find(n => !n.j && n.l === l && Math.abs(n.t - t) <= .19 * w); if (!n) return;
  const d = Math.abs(n.t - t), g = d <= .07 * w ? 3 : d <= .125 * w ? 2 : 1; n.j = g; s.combo++; s.best = Math.max(s.best, s.combo); s.hit++; if (g === 3) s.perf++;
  stgCount(s, [0, .55, .85, 1][g]); s.judge = { g, at: stgNow() };
  for (let i = 0; i < (n.gold ? 16 : 7); i++) s.fx.push({ x: s.x0 + (l + .5) * s.lw, y: s.H * .86, vx: rnd(-160, 160), vy: rnd(-330, -90), c: n.gold ? '#ffcc33' : STG_COL[l], at: stgNow() });
  if (s.combo === 15 || s.combo === 30 || s.combo % 50 === 0) { stgMsg(`${s.combo} ${_t("ברצף!")}`, 'gold'); sfx.play('cheer'); }
}
function stgFrame() {
  const s = stg; if (!s || s.paused) return; s.raf = requestAnimationFrame(stgFrame);
  const c = s.cx, t = stgT(), now = stgNow(), { W, H, lw, x0 } = s, dt = Math.min(.05, now - (s.lastF || now)); s.lastF = now;
  c.clearRect(0, 0, W, H);
  const yT = H * .3, yB = H * .86, cx0 = W / 2, P = p => Math.pow(p, 2.1), X = (l, z) => cx0 + (x0 + l * lw - cx0) * (.2 + .8 * z), Y = z => yT + (yB - yT) * z, zE = 1 + (H - yB) / (yB - yT);
  // המסלולים
  for (let l = 0; l < 4; l++) {
    const g = c.createLinearGradient(0, yT, 0, H); g.addColorStop(0, 'rgba(12,8,40,0)'); g.addColorStop(.25, 'rgba(16,10,48,.86)'); g.addColorStop(1, l % 2 ? 'rgba(34,24,84,.96)' : 'rgba(26,18,68,.96)');
    c.fillStyle = g; c.beginPath(); c.moveTo(X(l, 0), Y(0)); c.lineTo(X(l + 1, 0), Y(0)); c.lineTo(X(l + 1, zE), H); c.lineTo(X(l, zE), H); c.fill();
    if (s.flash[l] > 0) { const f = c.createLinearGradient(0, yT, 0, yB); f.addColorStop(.3, STG_COL[l] + '00'); f.addColorStop(1, STG_COL[l] + '88'); c.globalAlpha = s.flash[l]; c.fillStyle = f; c.beginPath(); c.moveTo(X(l, .1), Y(.1)); c.lineTo(X(l + 1, .1), Y(.1)); c.lineTo(X(l + 1, 1), Y(1)); c.lineTo(X(l, 1), Y(1)); c.fill(); c.globalAlpha = 1; s.flash[l] -= dt * 5; }
  }
  c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1; for (let l = 0; l <= 4; l++) { c.beginPath(); c.moveTo(X(l, 0), Y(0)); c.lineTo(X(l, zE), H); c.stroke(); }
  if (s.phase === 'play') {
    const look = s.D.look, beat = s.sp.step * 4;
    for (let b = Math.ceil(t / beat); b * beat < t + look; b++) { const z = P(1 - (b * beat - t) / look); c.globalAlpha = .25 * z; c.beginPath(); c.moveTo(X(0, z), Y(z)); c.lineTo(X(4, z), Y(z)); c.stroke(); } c.globalAlpha = 1;
    for (const n of s.notes) {
      const left = n.t - t; if (n.j || left > look) continue;
      if (left < -.19 * s.D.win) { n.j = -1; s.miss++; if (s.combo >= 10) stgMsg(_t("אופס…"), 'bad'); s.combo = 0; stgCount(s, 0); s.judge = { g: 0, at: now }; continue; }
      const z = P(1 - left / look), sc = .2 + .8 * z, x = (X(n.l, z) + X(n.l + 1, z)) / 2, w = lw * .78 * sc, h = Math.max(4, 25 * sc);
      c.fillStyle = n.gold ? '#fff3c4' : STG_COL[n.l]; c.strokeStyle = n.gold ? '#ffcc33' : 'rgba(255,255,255,.85)'; c.lineWidth = (n.gold ? 5 : 2) * sc;
      c.beginPath(); c.roundRect(x - w / 2, Y(z) - h / 2, w, h, h / 2); c.fill(); c.stroke();
    }
  }
  // קו הפגיעה
  const lab = matchMedia('(pointer: coarse)').matches ? null : ['D', 'F', 'J', 'K'];
  for (let l = 0; l < 4; l++) { const x = x0 + (l + .5) * lw, w = lw * .84; c.lineWidth = 3; c.strokeStyle = STG_COL[l]; c.fillStyle = s.flash[l] > 0 ? STG_COL[l] + '99' : 'rgba(7,6,26,.6)'; c.beginPath(); c.roundRect(x - w / 2, yB - 16, w, 32, 16); c.fill(); c.stroke(); if (lab) { c.fillStyle = '#fff'; c.font = '700 15px Rubik, sans-serif'; c.textAlign = 'center'; c.fillText(lab[l], x, yB + 5.5); } }
  s.fx = s.fx.filter(p => now - p.at < .55); for (const p of s.fx) { const a = now - p.at; c.globalAlpha = 1 - a / .55; c.fillStyle = p.c; c.beginPath(); c.arc(p.x + p.vx * a, p.y + p.vy * a + 500 * a * a, 4, 0, 7); c.fill(); } c.globalAlpha = 1;
  if (s.judge && now - s.judge.at < .5) { const a = (now - s.judge.at) / .5; c.globalAlpha = 1 - a * a; c.textAlign = 'center'; c.font = `800 ${Math.round(24 + 6 * (1 - a))}px Rubik, sans-serif`; c.fillStyle = ['#ff5470', '#a9a3cc', '#19e3ff', '#ffcc33'][s.judge.g]; c.fillText([_t("פספוס"), _t("בסדר"), _t("יפה!"), _t("מושלם!")][s.judge.g], W / 2, yB - 62 - a * 14); c.globalAlpha = 1; }
  if (s.combo >= 5 && s.phase === 'play') { c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '800 34px Rubik, sans-serif'; c.fillText('×' + s.combo, W / 2, yT + (yB - yT) * .42); }
  // הקהל והבמה
  $('#stgCrowd').style.width = s.crowd + '%'; $('#stgPts').textContent = Math.round(stgAcc(s)) + '%';
  const sc = $('#stgScene'), sec = s.phase === 'hold' ? 2 : t >= s.finale ? 2 : t >= s.chorus ? 1 : 0;
  sc.className = `stg-scene s${sec} ${s.crowd >= 65 ? 'won' : s.crowd < 28 ? 'lost' : ''}`; sc.style.setProperty('--beat', s.sp.step * 4 + 's');
  if (s.phase === 'play') {
    if (sec !== s.sec) { s.sec = sec; if (sec === 0) { if (t > .3) stgMsg(_t("בית")); } else { stgMsg(sec === 1 ? _t("פזמון!") : _t("הסוף הגדול!"), 'gold'); sfx.play('cheer'); } }
    if (t > s.end + .25) { s.phase = 'hold'; s.hold = { from: null, v: 0, open: now }; stgMsg(_t("התו האחרון! החזק ושחרר באזור הזהב")); }
  } else if (s.phase === 'hold') {
    const h = s.hold; if (h.from) h.v = (now - h.from) / 1.9;
    if (h.v >= 1) stgHoldUp(); else if (!h.from && now - h.open > 6) stgFinish(0);
    if (s.phase !== 'hold') return;
    const bw = Math.min(420, W * .8), bx = (W - bw) / 2, by = yT + (yB - yT) * .5; c.fillStyle = 'rgba(7,6,26,.85)'; c.beginPath(); c.roundRect(bx - 6, by - 6, bw + 12, 46, 16); c.fill();
    c.fillStyle = 'rgba(255,204,51,.35)'; c.fillRect(bx + bw * .76, by, bw * .16, 34); c.fillStyle = h.v > .92 ? '#ff5470' : h.v >= .76 ? '#ffcc33' : '#19e3ff'; c.fillRect(bx, by, bw * Math.min(1, h.v), 34); c.strokeStyle = '#ffcc33'; c.lineWidth = 3; c.strokeRect(bx + bw * .76, by, bw * .16, 34);
  }
}
function stgHoldDown() { const s = stg; if (s && s.phase === 'hold' && !s.hold.from && !s.paused) { s.hold.from = stgNow(); if (SND.on) s.hold.snd = tone(midi(s.sp.root + 31), 1.9, 'sawtooth', .07, 0, midi(s.sp.root + 36)); } }
function stgHoldUp() {
  const s = stg; if (!s || s.phase !== 'hold' || !s.hold.from) return; const v = Math.min(1, (stgNow() - s.hold.from) / 1.9);
  stgFinish(v >= .76 && v <= .92 ? 1 : v < .76 ? v / .76 * .7 : v < 1 ? .5 : .2);
}
// אחוז ההופעה → כמה זה משנה בהצבעה
function stgDelta(p, max) { return Math.round((p < 60 ? -9 + p / 60 * 9 : (p - 60) / 40 * max) * 10) / 10; }
function stgFinish(hold) {
  const s = stg, acc = stgAcc(s), p = Math.round(acc * .88 + hold * 12); s.phase = 'over'; cancelAnimationFrame(s.raf); stopSong();
  const st = p >= 92 ? 5 : p >= 80 ? 4 : p >= 65 ? 3 : p >= 45 ? 2 : 1, X = funEd(), F = fun(); s.p = p;
  sfx.play(st >= 4 ? 'fanfare' : st >= 3 ? 'good' : 'bad'); if (st >= 3) sfx.play('cheer');
  if (s.k) {
    const d = S.edition.show[s.k]; d.stg = { p, st, hold, best: s.best }; F.stage = Math.max(F.stage || 0, p);
    d.live[s.e.c] = stgDelta(p, s.D.max) + clamp(gauss() * 4, -8, 8); X.xp += st * 6;
  } else X.prac = Math.max(X.prac || 0, p);
  save();
  s.el.innerHTML = `<div class="stg-panel ${st >= 4 ? 'won' : st <= 2 ? 'lost' : ''}"><div class="stg-face">${duelArtist(s.e.c, 'sa', s.e)}</div><div class="stg-stars" aria-label="${st}/5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= st ? 'on' : ''}" style="--i:${i}">★</i>`).join('')}</div>
    <h2>${[_t("הלילה הזה יישכח מהר"), _t("היו רגעים קשים"), _t("הופעה יפה!"), _t("האולם על הרגליים!"), _t("הופעה לספרי ההיסטוריה!")][st - 1]}</h2><b class="stg-big">${p}%</b>
    <div class="stg-stats"><span><b>${s.perf}</b>${_t("מושלם")}</span><span><b>${s.hit - s.perf}</b>${_t("טוב")}</span><span><b>${s.miss}</b>${_t("פספוס")}</span><span><b>×${s.best}</b>${_t("רצף")}</span><span><b>${hold >= 1 ? '✓' : hold ? '~' : '✗'}</b>${_t("תו אחרון")}</span></div>
    ${s.k ? `<p>${stgDelta(p, s.D.max) >= 0 ? _t("השופטים והקהל ראו את זה, וזה יעזור לך בהצבעה.") : _t("זה יפגע קצת בהצבעה. יש עוד מה להציל, השיר עדיין טוב.")}</p>` : `<p class="muted">${_t("השיא בחזרות")}: ${X.prac}%</p>`}
    <div class="modal-actions">${s.k ? '' : `<button class="btn" data-fun="stgAgain">${_t("עוד פעם")}</button>`}<button class="btn primary big" data-fun="stgX">${s.k ? _t("חזרה לשידור ▸") : _t("סיום")}</button></div></div>`;
}
function stgPause(on) {
  const s = stg; if (!s || !['play', 'hold'].includes(s.phase) || !!s.paused === on) return;
  if (on) {
    s.pt = stgT(); s.paused = true; cancelAnimationFrame(s.raf); stopSong(); if (s.hold) { s.hold.from = null; s.hold.v = 0; }
    const p = document.createElement('div'); p.className = 'stg-pause'; p.innerHTML = `<div class="stg-panel sm"><h2>${_t("הפסקה")}</h2><div class="modal-actions"><button class="btn primary big" data-fun="stgResume">${_t("להמשיך")}</button><button class="btn ghost" data-fun="stgX">${s.k ? _t("לצאת, ולהתחיל אחר כך מחדש") : _t("לצאת")}</button></div></div>`; s.el.appendChild(p);
  } else {
    s.el.querySelector('.stg-pause').remove(); s.paused = false; s.lastF = 0; if (s.hold) s.hold.open = stgNow();
    stgSync(Math.max(0, Math.floor(s.pt / s.bar) - 1)); s.raf = requestAnimationFrame(stgFrame);
  }
}
addEventListener('resize', () => stgSize());
document.addEventListener('visibilitychange', () => { if (document.hidden) stgPause(true); });
window.addEventListener('keydown', ev => {
  if (!stg) return; const k = ev.key.toLowerCase(), l = STG_KEYS[k];
  if (stg.phase === 'play' && l != null) { ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat) stgHit(l); return; }
  if (stg.phase === 'hold' && (l != null || k === ' ')) { ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat) stgHoldDown(); return; }
  if (k === 'escape') { ev.preventDefault(); if (stg.phase === 'intro' || stg.phase === 'over') stgClose(); else stgPause(!stg.paused); }
  else if (k === 'tab') { const f = [...stg.el.querySelectorAll('button')]; if (f.length) { ev.preventDefault(); f[(f.indexOf(document.activeElement) + (ev.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } }
  if (!['enter', ' '].includes(k)) ev.stopImmediatePropagation(); else ev.stopPropagation();
}, true);
window.addEventListener('keyup', ev => { if (stg && stg.phase === 'hold' && (STG_KEYS[ev.key.toLowerCase()] != null || ev.key === ' ')) stgHoldUp(); }, true);
window.addEventListener('pointerup', () => { if (stg && stg.phase === 'hold') stgHoldUp(); }, true);
window.addEventListener('pointercancel', () => { if (stg && stg.phase === 'hold') stgHoldUp(); }, true);
window.addEventListener('hashchange', () => { if (stg) stgClose(); });

// ---------- חיבור לעמוד ההופעות ----------
function funMineAhead(k) { const d = S.edition.show[k], i = d ? d.order.indexOf(funMe()) : -1; return i > (d ? d.perf : 0) && !d.stg; }
function funMyTurn(k) { const d = S.edition.show[k], me = funMe(); return !!(d && d.live && me && d.order[d.perf] === me && !d.stg && funEntry()); }
function funMyTurnHTML(k) {
  return `<button class="btn primary big" data-fun="stage" data-v="${k}">🎤 ${_t("לעלות לבמה ולהופיע!")}</button><button class="btn ghost" data-fun="solo" data-v="${k}">${_t("שהאמן/ית יופיע/תופיע לבד")}</button>`;
}
function funPerfBar(k, c) {
  const d = S.edition.show[k]; if (c !== funMe()) return '';
  if (funMyTurn(k)) return `<div class="fun-turn">${_t("זה הרגע שלך. ההופעה בידיים שלך!")}</div>`;
  return d.stg && d.stg.p != null ? `<div class="fun-turn done"><span class="stg-stars sm">${'★'.repeat(d.stg.st)}<i>${'★'.repeat(5 - d.stg.st)}</i></span> ${_t("ההופעה שלך")}: <b>${d.stg.p}%</b></div>` : '';
}
// מעבר ישר לתוצאות של חצי גמר שלא מופיעים בו
function funSkipBtn(k) { const c = funMe(); return k === 'final' || (c && performersFor(k).includes(c)) || !['_draw', '_perf'].some(x => S.edition.show.phase.endsWith(x)) ? '' : `<button class="btn ghost" data-fun="skipSemi" data-v="${k}">${_t("⏭ ישר לתוצאות של חצי הגמר הזה")}</button>`; }
function funSkipSemi(k) {
  stopShowTimers(); const d = ensureDraw(k); d.order.push(...d.pot); d.pot = []; if (!d.live) d.live = liveFactors(d.order); d.perf = d.order.length - 1; votePick = null; finishVote(k);
}

// ==================== 🔮 ניחושים ====================
function funSemiGuess(k) {
  const d = S.edition.show[k], R = S.edition.results[k], n = R.qualifiers.length, g = d.fg || [];
  if (!d.reveal) return `<p class="fun-hint">🔮 ${_t("לפני שפותחים מעטפות: לחץ על המדינות שלדעתך יעלו.")} <b>${g.length}/${n}</b></p>`;
  if (!g.length) return '';
  const ok = g.filter(c => d.revealOrder.slice(0, d.reveal).includes(c)).length;
  if (d.reveal >= d.revealOrder.length && !d.fgDone) { d.fgDone = true; funEd().xp += ok * 3; fun().oracle = Math.max(fun().oracle || 0, ok); save(); }
  return `<p class="fun-hint">🔮 ${_t("ניחשת נכון")}: <b>${ok}</b> ${_t("מתוך")} ${g.length}${d.fgDone ? ` · +${ok * 3} XP` : ''}</p>`;
}
function funTwelveOpts() {
  const E = S.edition, f = E.show.final, F = E.results.final, v = F.juryOrder[f.juryIdx]; if (!v) return null;
  const p = F.juryVotes[v], o = Object.keys(p).sort((a, b) => p[b] - p[a]).slice(0, 5), r = seeded(hashStr(v + E.year)), rest = o.slice(1);
  while (rest.length > 2) rest.splice(Math.floor(r() * rest.length), 1);
  return { v, ans: o[0], opts: [o[0], ...rest].map(c => [r(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]) };
}
function funTwelveHTML() {
  if (showTimers.length) return ''; const o = funTwelveOpts(), G = S.edition.show.final.g12; if (!o) return '';
  return `<div class="fun-12"><p>🔮 ${_t("למי ילכו ה-12 של")} <b>${esc(cname(o.v))}</b>?${G ? ` <span class="muted">${G.ok}/${G.n}${G.run > 1 ? ` · 🔥 ${G.run} ${_t("ברצף!")}` : ''}</span>` : ''}</p><div>${o.opts.map(c => `<button class="btn" data-fun="g12" data-v="${c}">${flag(c)} ${esc(cname(c))}</button>`).join('')}</div></div>`;
}
function funTwelveRes(i, twelve) {
  const G = S.edition.show.final.g12; if (!G || G.at !== i) return '';
  return `<div class="fun-res ${G.last === twelve ? 'ok' : 'no'}">${G.last === twelve ? `✔ ${_t("ידעת!")}${G.run > 1 ? ` 🔥 ${G.run} ${_t("ברצף!")}` : ''}` : `✗ ${_t("הניחוש שלך היה")} ${esc(cname(G.last))}`}</div>`;
}
function funGuess12(c) {
  const f = S.edition.show.final, o = funTwelveOpts(); if (!o) return; const G = f.g12 = f.g12 || { n: 0, ok: 0, run: 0 };
  G.n++; G.last = c; G.at = f.juryIdx; if (c === o.ans) { G.ok++; G.run++; funEd().xp += 2 + Math.min(3, G.run - 1); setTimeout(() => sfx.play('coin'), 350); } else G.run = 0;
  revealStep();
}

// ==================== 🎯 הבטחת השנה ====================
const FUN_GOALS = [
  { id: 'safe', ic: '🙂', xp: 60, eur: 1e5, fail: 0 }, { id: 'bold', ic: '🔥', xp: 160, eur: 4e5, fail: -8 }, { id: 'crazy', ic: '🤯', xp: 450, eur: 1e6, fail: -15 },
];
function goalText(id) { return id === 'crazy' ? _t("לנצח!") : id === 'bold' ? _t("להגיע לעשירייה הראשונה") : S.edition.autoQ.includes(S.player) ? _t("לסיים בחצי העליון של הגמר") : _t("לעלות לגמר"); }
function goalMet(id, place, n) { return id === 'crazy' ? place === 1 : id === 'bold' ? !!place && place <= 10 : S.edition.autoQ.includes(S.player) ? !!place && place <= n / 2 : !!place; }
function goalCard() {
  const E = S.edition; if (isEbu() || E.cancelled || !playerIn()) return ''; const g = funEd().goal, G = FUN_GOALS.find(x => x.id === g);
  if (!g && E.week < 12) return '';
  if (g) return `<section class="card fun-goal set"><span class="ci">${G.ic}</span><div><small>${_t("הבטחת השנה")}</small><h3>${goalText(g)}</h3></div><p class="muted">${_t("אם תצליח")}: +${G.xp} XP, +${money(G.eur)} ${_t("לתקציב הבא")}</p></section>`;
  return `<section class="card fun-goal"><h3>🎯 ${_t("מה אתה מבטיח למדינה שלך השנה?")}</h3><p class="muted">${_t("הבטחה גדולה שווה יותר. אם לא תעמוד בה, התמיכה בבית תרד בשנה הבאה.")}</p>
    <div class="opt-grid">${FUN_GOALS.map(x => `<button class="opt" data-fun="goal" data-v="${x.id}"><span>${x.ic}</span><b>${goalText(x.id)}</b><small>+${x.xp} XP · +${money(x.eur)}${x.fail ? ` · ${_t("אם נכשלים")}: ❤️ ${x.fail}` : ''}</small></button>`).join('')}</div></section>`;
}
{
  const _cy = careerYearXP;
  careerYearXP = function () {
    const rows = _cy.apply(this, arguments), X = funEd(), E = S.edition, sh = E.show && E.show.final, F = E.results.final; X.res = null;
    if (X.goal && F && sh && !isEbu()) {
      const o = sh.order.slice().sort((a, b) => (F.jury[b] + F.tele[b]) - (F.jury[a] + F.tele[a]) || F.tele[b] - F.tele[a]), G = FUN_GOALS.find(x => x.id === X.goal), ok = goalMet(X.goal, o.indexOf(S.player) + 1 || 0, o.length);
      X.res = { ok, G }; if (ok && G.id === 'crazy') fun().crazy = true;
      rows.push([`${ok ? '✅' : '❌'} ${_t("הבטחת השנה")}: ${goalText(G.id)}`, ok ? G.xp : 0]);
    }
    if (X.xp) rows.push([_t("🎤 הופעות חיות וניחושים"), Math.round(X.xp)]);
    return rows;
  };
  const _fe = finishEdition;
  finishEdition = function () {
    const X = funEd(); _fe.apply(this, arguments);
    if (X.res && !isEbu() && typeof nat === 'function') { const N = nat(); if (X.res.ok) N.budget += X.res.G.eur; else if (X.res.G.fail) natSupport(X.res.G.fail); save(); }
  };
  const _rd = renderDelegation; renderDelegation = function () { const h = _rd.apply(this, arguments), s = studioCard(), i = h.indexOf('<section class="card">'); return !s ? h : i < 0 ? h + s : h.slice(0, i) + s + h.slice(i); };
}

// ==================== 💬 החלטות בחלון קופץ ====================
// לוקח את כרטיסי ההחלטה מהעמודים עצמם, כדי שלא צריך לחפש אותם
function funCards(all) {
  if (!S || isEbu() || S.dual || S.edition.cancelled || S.edition.week <= 0) return [];
  const d = document.createElement('div'); let h = '';
  try { h += delegEventsHTML(); } catch (e) { } try { h += renderHome(); } catch (e) { } try { if (S.edition.host === S.player) h += S.edition.hostCity ? renderHosting() : hfHTML(); } catch (e) { } if (all) try { h += spinCountryHTML(); } catch (e) { }
  d.innerHTML = h;
  return [...d.querySelectorAll('.crisis.now')].filter(c => c.querySelector('.opt[data-act]:not([disabled])')).map(c => ({ key: S.edition.year + '|' + c.querySelector('h3').textContent.trim(), el: c }));
}
function funNewCard() { const s = funEd().seen || {}; return funCards().find(c => !s[c.key]) || null; }
function funPop(card) {
  if (!card) return false; const X = funEd(); (X.seen = X.seen || {})[card.key] = 1; save();
  modal(`<div class="fun-pop">${card.el.outerHTML}<div class="modal-actions"><button class="btn ghost" data-act="close">${_t("אחליט אחר כך")}</button></div></div>`); sfx.play('pop'); return true;
}
// אחרי תשובה: אם אין חלון חדש – עוברים להחלטה הבאה או סוגרים
document.addEventListener('click', ev => {
  if (!ev.target.closest || !ev.target.closest('.fun-pop .opt')) return; const m = $('.fun-pop');
  setTimeout(() => { if ($('.fun-pop') !== m || !m) return; if (!funPop(funNewCard())) closeModal(); }, 0);
});
{
  const _da = doAdvance;
  doAdvance = function () {
    _da.apply(this, arguments);
    if (S.edition.cancelled || S.edition.week <= 0) return;
    const blocked = !$('#modal').classList.contains('hidden');
    if (blocked) { const ids = blockers().map(t => t.id), c = funCards(true), sp = ids.find(i => i.startsWith('spinMe_')), card = sp ? c.find(x => x.el.querySelector(`[data-k="${sp.slice(7)}"]`)) : c.find(x => !x.el.classList.contains('spin-me')); if (ids.length && ids.every(i => /^(home_|art_|dev_|spC|ruleVote|hc_|spinMe_)/.test(i)) && card) funPop(card); }
    else funPop(funNewCard());
  };
}

// ==================== ⚡ משחק מהיר ====================
let qk = null, ffForce = false; // אשף: { step, cand, genre, staging, song }
{ const _b = blockers; blockers = function () { return ffForce ? [] : _b.apply(this, arguments); }; }
function funHeroBtn() { return !isEbu() && !S.dual && !S.edition.cancelled && S.edition.plan[S.player].decision !== 'no' ? `<button class="btn fun-quick" data-fun="jump">⚡ ${_t("ישר לשבוע התחרות")}</button>` : ''; }
function quickNew() {
  const c = setupState.pick || pick(COUNTRIES.filter(x => CORE.has(x.c) && !x.ebu)).c;
  newGame(c); S.seenTut = true; S.edition.cancelWeek = null; save(); location.hash = 'dash'; render(); quickWizard();
}
function quickJump() {
  const E = S.edition, e = E.entries[S.player], my = E.my;
  if (e && e.song && e.genre) { modal(`<h2>⚡ ${_t("ישר לשבוע התחרות")}?</h2><p>${_t("עוזרי המשלחת יקבלו במקומך את כל ההחלטות שנשארו. אי אפשר לחזור אחורה.")}</p><div class="modal-actions"><button class="btn primary" data-fun="ffGo">${_t("קדימה ⚡")}</button>${E.week >= 6 ? `<button class="btn" data-fun="studioFf">🎹 ${_t("קודם לאולפן")}</button>` : ''}<button class="btn ghost" data-act="close">${_t("לבטל")}</button></div>`); return; }
  if (my.method && my.method !== 'internal') { modal(`<h2>⚡ ${_t("ישר לשבוע התחרות")}?</h2><p>${_t("הגמר הארצי ייערך לבד, ועוזרי המשלחת יקבלו במקומך את כל ההחלטות שנשארו.")}</p><div class="modal-actions"><button class="btn primary" data-fun="ffGo">${_t("קדימה ⚡")}</button><button class="btn ghost" data-act="close">${_t("לבטל")}</button></div>`); return; }
  quickWizard();
}
function quickWizard() {
  qk = { step: 0, cand: null, genre: null, staging: 'led', song: genSongTitle(S.player, 'en') }; quickPaint();
}
function quickPaint() {
  const E = S.edition, C = E.my.candidates, q = qk;
  const steps = `<div class="tut-dots">${[0, 1, 2].map(i => `<i class="${i === q.step ? 'on' : ''}"></i>`).join('')}</div>`;
  if (q.step === 0) modal(`<div class="locked fun-wiz"><div class="eyebrow">${flag(S.player)} ${esc(cname(S.player))} ${E.year}</div><h2>${_t("מי עולה על הבמה?")}</h2>
    <div class="cand-grid">${C.map((x, i) => `<button class="cand" data-fun="qkCand" data-v="${i}"><b>${esc(x.artist)}</b><small>${_t("גיל")} ${x.age} ${_t("· חזק ב")}${GMAP[x.best].n}</small><div class="bar"><span>${_t("קול")}</span><i style="--v:${x.vocal}%"></i><em>${x.vocal}</em></div><div class="bar"><span>${_t("כוכבות")}</span><i style="--v:${x.star}%"></i><em>${x.star}</em></div></button>`).join('')}</div>${steps}<div class="modal-actions"><button class="btn ghost" data-fun="qkX">${_t("לבטל")}</button></div></div>`);
  else modal(`<div class="locked fun-wiz"><div class="eyebrow">${esc(C[q.cand].artist)}</div><h2>${_t("איך זה נשמע ואיך זה נראה?")}</h2>
    <h3>${_t("סגנון")} <small class="muted">${_t("לחץ כדי לשמוע")}</small></h3><div class="fun-chips">${GENRES.map(g => `<button class="${q.genre === g.id ? 'on' : ''}" data-fun="qkG" data-v="${g.id}">${g.n}${g.id === C[q.cand].best ? ' ⭐' : ''}${E.week <= 40 && g.id === E.trend ? ' 📈' : ''}</button>`).join('')}</div>
    <h3>${_t("במה")}</h3><div class="fun-chips">${STAGINGS.map(g => `<button class="${q.staging === g.id ? 'on' : ''}" data-fun="qkS" data-v="${g.id}">${g.n}</button>`).join('')}</div>
    <h3>${_t("שם השיר")}</h3><div class="with-dice"><input id="qkSong" class="input" maxlength="40" value="${esc(q.song)}"><button class="icon-btn" data-fun="qkDice" title="${_t("שם אקראי")}">🎲</button></div>
    ${steps}<div class="modal-actions"><button class="btn primary" data-fun="qkNext">${_t("לאולפן ▸")}</button><button class="btn ghost" data-fun="qkBack">${_t("אחורה")}</button></div></div>`);
}
function qkKeep() { const i = $('#qkSong'); if (i) qk.song = i.value.trim() || qk.song; }
function quickEntry() {
  const E = S.edition, q = qk, x = E.my.candidates[q.cand]; stopSong(); closeModal();
  if (E.plan[S.player].decision !== 'yes') playerConfirm();
  if (!E.my.method) playerSetMethod('internal');
  playerSetInternal({ cand: x, artist: x.artist, song: q.song, genre: q.genre, lang: 'en', staging: q.staging, extras: null });
  qk = null; rerender(); openStudio(() => ffRun());
}
// עונה שלמה בכמה שניות: כל מה שלא הוחלט נבחר אוטומטית
function ffResolve() {
  const E = S.edition, my = E.my, me = S.player, C = my.candidates;
  if (E.plan[me].decision === 'pending') playerConfirm();
  if (E.host === me && !E.hostCity) playerSetHost(pick(CMAP[me].cities || [cname(me)]), '', '');
  if (E.host === me && E.hostCity) HOST_DECISIONS.forEach(d => { const H = ensureHost(); if (!H.choices[d.id]) { const o = decOpts(d).slice().sort((a, b) => (a.cost || 0) - (b.cost || 0)); H.choices[d.id] = o[Math.floor(o.length / 2)].id; } });
  if (playerIn()) {
    if (!my.method) playerSetMethod('internal');
    const best = C.slice().sort((a, b) => b.vocal + b.star - a.vocal - a.star)[0];
    if (my.method === 'internal' && !E.entries[me]) playerSetInternal({ cand: best, artist: best.artist, song: '', genre: best.best, lang: 'en', staging: 'led', extras: null });
    if (my.method !== 'internal' && !my.nfResult && E.week <= my.nfWeek) playerRunNF();
    const e = E.entries[me]; if (e && !e.song) playerSetSong({ song: '', genre: pick(GENRES).id, lang: 'en', staging: 'led', extras: null });
    if (typeof nat === 'function' && nat() && E.week <= 10 && !nat().spoke) setSpoke(pick(SPOKES)[0]);
  }
  for (let i = 0; i < 9; i++) { const c = funCards(true)[0]; if (!c) break; const o = [...c.el.querySelectorAll('.opt[data-act]:not([disabled])')]; try { onClick({ target: pick(o) }); } catch (err) { console.warn('ff', err); break; } }
}
async function ffRun() {
  const E = S.edition; E.cancelWeek = null; closeModal();
  const box = document.createElement('div'); box.className = 'fstage ff'; box.innerHTML = `<div class="stg-panel sm"><div class="eyebrow">${_t("השנה עוברת…")}</div><b class="stg-big" id="ffN">${E.week}</b><p class="muted">${_t("שבועות לגמר")}</p><div class="ff-news" id="ffNews" aria-live="off"></div></div>`; document.body.appendChild(box);
  const _r = render, _t0 = toast, _m = modal, _s = save; let last = S.newsSeq || 0; render = toast = modal = save = () => {}; ffForce = true;
  try {
    while (E.week > 0 && !E.cancelled) {
      ffResolve(); const w = E.week; advanceWeek(); if (E.week === w) break;
      const n = S.news.filter(x => x.id > last).sort((a, b) => (b.mine * 3 + b.big * 2) - (a.mine * 3 + a.big * 2))[0]; last = S.newsSeq || last;
      $('#ffN').textContent = E.week; if (n && E.week % 3 === 0) $('#ffNews').innerHTML = `${n.c ? flag(n.c) : '📰'} <span>${esc(n.title)}</span>`;
      await new Promise(r => setTimeout(r, 55));
    }
  } finally { render = _r; toast = _t0; modal = _m; save = _s; ffForce = false; box.remove(); }
  closeModal(); save(); go(E.week > 0 ? 'dash' : 'contest'); render();
  if (E.week === 0) toast(_t("🎉 הגיע שבוע התחרות! חפש את ההופעה שלך"), 'big');
}

// ==================== לחיצות ====================
document.addEventListener('click', ev => {
  const h = ev.target.closest && ev.target.closest('[data-hk]'); if (h && hk) { hkTap(+h.dataset.hk, +h.dataset.d); return; }
  const b = ev.target.closest && ev.target.closest('[data-fun]'); if (!b || b.disabled) return; const a = b.dataset.fun, v = b.dataset.v;
  ({
    quickNew, jump: quickJump, ffGo: () => ffRun(), studioFf: () => { closeModal(); openStudio(() => ffRun()); },
    studio: () => openStudio(), practice: () => openStage(null), stage: () => openStage(v), solo: () => { S.edition.show[v].stg = { solo: true }; save(); rerender(); }, skipSemi: () => funSkipSemi(v),
    hkPlay: () => { if (hk.play) { hkStop(); hkPaint(); } else { hk.play = true; hk.t0 = 0; hkPaint(); } }, hkRnd: () => { hk.h = hookRandom(hk.e); hk.play = true; hkPaint(); }, hkClr: () => { hk.h = Array(16).fill(null); hkStop(); hkPaint(); }, hkSave, hkX: () => { hkStop(); hk = null; closeModal(); },
    diff: () => { stg.diff = v; stgIntro(); }, snd: () => { setSound(true); stgIntro(); }, stgGo: () => stgStart(), stgX: stgClose, stgAgain: () => stgStart(), stgPause: () => stgPause(true), stgResume: () => stgPause(false),
    q: () => { const k = keyOf(S.edition.show.phase), d = S.edition.show[k], n = S.edition.results[k].qualifiers.length; if (d.reveal) return; d.fg = d.fg || []; if (d.fg.includes(v)) d.fg = d.fg.filter(x => x !== v); else if (d.fg.length < n) d.fg.push(v); else { toast(_t("כבר בחרת את כולן. לחץ על אחת כדי להוריד אותה")); return; } sfx.play('pop'); save(); rerender(); },
    g12: () => funGuess12(v), goal: () => { funEd().goal = v; save(); rerender(); toast(`🎯 ${goalText(v)}`, 'big'); },
    qkCand: () => { qk.cand = +v; qk.genre = S.edition.my.candidates[qk.cand].best; qk.step = 1; quickPaint(); }, qkG: () => { qkKeep(); qk.genre = v; quickPaint(); playSong({ c: S.player, song: qk.song, genre: v }, { force: true }); }, qkS: () => { qkKeep(); qk.staging = v; quickPaint(); },
    qkDice: () => { $('#qkSong').value = genSongTitle(S.player, 'en'); qkKeep(); }, qkBack: () => { qkKeep(); stopSong(); qk.step = 0; quickPaint(); }, qkNext: () => { qkKeep(); quickEntry(); }, qkX: () => { qk = null; stopSong(); closeModal(); },
  }[a] || (() => {}))();
});
document.addEventListener('keydown', ev => { const q = ev.target.closest && ev.target.closest('.qcard[data-fun]'); if (q && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); ev.stopImmediatePropagation(); q.click(); } }, true);
{ const _cm = closeModal; closeModal = function () { if (hk && !$('.hk')) hk = null; return _cm.apply(this, arguments); }; }
