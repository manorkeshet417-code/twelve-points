// ===== התחרויות הנוספות כמו האירוויזיון הגדול: עיר ואולם, הכרזות השתתפות, חצאי גמר, שופטים וקהל, שידור חי =====

// ---------- עיר ואולם ----------
const SPIN_VENUES = [[_t("🏟️ אצטדיון"), _t("אצטדיון ענק – הכי הרבה קהל"), { view: 3, trust: -1 }, .04], [_t("🎪 ארנה"), _t("ארנה מקורה – הבחירה הבטוחה"), { view: 1 }, .03], [_t("🎭 אולם קונצרטים"), _t("אולם קטן ואינטימי – סאונד מושלם"), { trust: 2 }, .02]];
function spinCityOpts(c) { const ci = (CMAP[c] && CMAP[c].cities) || []; return ci.length ? ci.slice(0, 3) : [CMAP[c] ? CMAP[c].cap : cname(c)]; }
const spinVenueName = X => X.prep && X.prep.venue != null && X.prep.city ? `${SPIN_VENUES[X.prep.venue][0].split(' ').slice(1).join(' ')} ${X.prep.city}` : '';

// ---------- הכרזות השתתפות ----------
function spinAnnStart(k) {
  const X = spinEd()[k], E = S.edition; if (!X || X.ann) return;
  const sw = X.show || spinShowW(k), lo = Math.min(E.week - 1, sw + 5), hi = E.week - 1;
  X.ann = spinMembers(k).filter(c => isEbu() || c !== S.player).map(c => ({ c, w: ri(Math.min(lo, hi), hi), st: null }));
  X.annBuf = [];
}
function spinAnnWeek(k, w) {
  const X = spinEd()[k], D = SPIN[k]; if (!X || !X.ann || X.status === 'done') return;
  const due = X.ann.filter(a => !a.st && a.w >= w);
  due.forEach(a => {
    if (a.c !== X.host && a.c !== ALWAYS_IN && !(D.autoQ || []).includes(a.c) && chance(.04)) {
      a.st = 'out'; const m = spinMembers(k), i = m.indexOf(a.c); if (i >= 0) m.splice(i, 1);
      addNews('spin', a.c, `🚪 ${cname(a.c)} ${_t("פורשת")} ${heP(_t("מ"), D.n).replace(_t("מה"), _t("מה"))}`, pick([_t("בעיות תקציב אצל השדרן."), _t("השדרן החליט להתמקד באירוויזיון הגדול."), _t("לא נמצא אמן מתאים השנה.")]), [`${broadcaster(a.c)} ${_t("הודיעה ש")}${cname(a.c)} ${_t("לא תשתתף השנה")} ${heP(_t("ב"), D.n)}.`, social('neg', 2, { c: a.c })], { mine: isEbu(), tags: [D.tag, _t("משתתפות")] });
    } else { a.st = 'in'; X.annBuf.push(a.c); }
  });
  const left = X.ann.filter(a => !a.st).length;
  if (X.annBuf.length >= 4 || (X.annBuf.length && !left)) {
    const list = X.annBuf.splice(0);
    addNews('spin', list.length === 1 ? list[0] : null, `🌍 ${D.n}: ${list.length === 1 ? `${cname(list[0])} ${_t("אישרה השתתפות")}` : `${list.length} ${_t("מדינות אישרו השתתפות")}`}`, `${X.ann.filter(a => a.st === 'in').length} ${_t("מדינות כבר בפנים")}${left ? `${_t(", עוד")} ${left} ${_t("לא הודיעו")}` : _t(" – הרשימה סגורה")}.`,
      [`${_t("עוד מדינות הודיעו שהן")} ${heP(_t("ב"), D.n)} ${_t("השנה:")}`, LIST(list.map(c => `${cname(c)} – ${broadcaster(c)}`)), left ? `${_t("עוד")} ${left} ${_t("מדינות צריכות להודיע.")}` : _t("כל המדינות הודיעו. הרשימה הסופית נקבעה."), social('hype', 2)],
      { mine: isEbu(), tags: [D.tag, _t("משתתפות")] });
  }
}

// ---------- בניית הערב: חצאי גמר וגמר עם שופטים וקהל ----------
function spinBuildShow(k, cs, ent) {
  const P = spinEd()[k], A = spinAll()[k], vs = (P.prep && P.prep.vote) || 'mix', noise = (SPIN_VOTE[vs] || SPIN_VOTE.mix)[2];
  const useJ = vs !== 'tele', useT = vs === 'mix' || vs === 'tele';
  if (cs.includes(ALWAYS_IN)) P.ilFr = ilPickFriends(cs, P.ilFr);
  const fb = (v, c) => P.ilFr && ((c === ALWAYS_IN && P.ilFr.includes(v)) || (v === ALWAYS_IN && P.ilFr.includes(c))) ? 10 : 0;
  const night = {}, newNight = () => cs.forEach(c => night[c] = gauss() * 7); newNight(); // כל ערב שונה: יש מי שמפתיע ויש מי שמועד
  const votes = (v, cands, f) => cands.filter(c => c !== v).map(c => [c, ent[c].q + night[c] + fb(v, c) + gauss() * noise * f]).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([c], i) => [c, PTS[i]]);
  const sf = []; let fin = cs.slice(), cfg = A.cfg || {};
  const semis = cfg.semis === 'on' ? cs.length >= 8 : cfg.semis === 'off' ? false : cs.length >= 20;
  if (semis) {
    const lastW = A.eds[0] && A.eds[0].winner, auto = [...new Set([P.host, lastW, ...(SPIN[k].autoQ || [])].filter(c => c && cs.includes(c)))];
    const rest = shuffle(cs.filter(c => !auto.includes(c))), half = Math.ceil(rest.length / 2);
    fin = auto.slice();
    [rest.slice(0, half), rest.slice(half)].forEach((g, gi) => {
      const voters = [...g, ...auto.filter((_, ai) => ai % 2 === gi)], pts = {}; g.forEach(c => pts[c] = 0);
      voters.forEach(v => { if (useJ) votes(v, g, .7).forEach(([c, p]) => pts[c] += p); if (useT) votes(v, g, 1.3).forEach(([c, p]) => pts[c] += p); });
      const nq = cfg.q ? Math.max(2, Math.min(cfg.q, g.length - 1)) : Math.min(10, Math.max(3, Math.round(g.length * .5)));
      const q = g.slice().sort((a, b) => pts[b] - pts[a]).slice(0, nq);
      sf.push({ order: shuffle(g.slice()), q, auto: auto.filter((_, ai) => ai % 2 === gi) }); fin.push(...q);
    });
  }
  if (semis) newNight();
  const order = shuffle(fin.slice()), jury = {}, tele = {}, jt = {};
  fin.forEach(c => { tele[c] = 0; jt[c] = 0; });
  P.twelve = {};
  cs.forEach(v => {
    if (useJ) { jury[v] = votes(v, fin, .7); jury[v].forEach(([c, p]) => jt[c] += p); if (jury[v][0]) P.twelve[v] = jury[v][0][0]; }
    if (useT) { const t = votes(v, fin, 1.3); t.forEach(([c, p]) => tele[c] += p); if (!useJ && t[0]) P.twelve[v] = t[0][0]; }
  });
  const tot = c => jt[c] + tele[c];
  P.top = fin.slice().sort((a, b) => tot(b) - tot(a) || tele[b] - tele[a]).map(c => ({ c, artist: ent[c].artist, song: ent[c].song, pts: tot(c), jury: jt[c], tele: tele[c], q: ent[c].q }));
  P.order = order; P.nonQ = cs.filter(c => !fin.includes(c)); P.nCs = cs.length;
  P.ent = {}; cs.forEach(c => P.ent[c] = { artist: ent[c].artist, song: ent[c].song });
  P.live = { sf, final: { order, jury, tele, voters: shuffle(Object.keys(jury)) }, useJ, useT, phase: sf.length ? 'sf0_perf' : 'final_perf', i: 0 };
}
// כל השלבים של הערב לפי הסדר
function liveSeq(L) {
  const s = []; L.sf.forEach((_, i) => s.push(`sf${i}_perf`, `sf${i}_res`));
  s.push('final_perf'); if (L.useJ) s.push('final_jury'); if (L.useT) s.push('final_tele'); s.push('done'); return s;
}
function livePhaseLen(X, ph) {
  const L = X.live;
  if (ph.endsWith('_perf')) return ph.startsWith('sf') ? L.sf[+ph[2]].order.length : L.final.order.length;
  if (ph === 'final_jury') return L.final.voters.length;
  if (ph === 'final_tele') return X.top.length;
  return 0;
}
function liveNext(k, mode) {
  const X = spinEd()[k]; if (!X || !X.live) return;
  const L = X.live, seq = liveSeq(L), len = livePhaseLen(X, L.phase);
  if (mode === 'all') { L.phase = 'done'; L.i = 0; delete L.duel; }
  else if (L.duel === 'ready') return;
  else if (mode === 'phase' && L.i + 1 < len) L.i = len - 1;
  else if (L.i + 1 >= len || mode === 'phase') { L.phase = seq[seq.indexOf(L.phase) + 1] || 'done'; L.i = 0; }
  else L.i++;
  // האחרונה שנשארה → דו-קרב במסך מפוצל
  if (L.phase === 'done') delete L.duel;
  else if (L.phase === (L.useT ? 'final_tele' : 'final_jury') && !L.duel && X.top.length > 1 && L.i >= livePhaseLen(X, L.phase) - duelHeld(L)) { L.i = livePhaseLen(X, L.phase) - duelHeld(L); L.duel = 'ready'; }
  if (typeof sfx !== 'undefined' && sfx.play) sfx.play(L.duel === 'ready' ? 'whoosh' : L.phase === 'done' ? 'fanfare' : 'tick');
  save();
}
// כמה חשיפות נשמרות לדו-קרב: מדינה אחת מול הקהל, או כמה שופטים אחרונים כשאין קהל
const duelHeld = L => L.useT ? 1 : Math.max(1, Math.min(5, L.final.voters.length - 1));
// סדר חשיפת הקהל: מהמקום האחרון אצל השופטים. רק קהל? מהסוף להתחלה, והסדר בין שתי הראשונות אקראי קבוע
function spinTeleOrder(X) {
  if (X.live.useJ) return X.top.slice().sort((a, b) => a.jury - b.jury).map(t => t.c);
  const o = X.top.map(t => t.c).reverse(), n = o.length;
  if (n > 1 && (hashStr(o.join('') + S.edition.year) >>> 9) % 2) [o[n - 1], o[n - 2]] = [o[n - 2], o[n - 1]];
  return o;
}
// ניקוד חלקי בזמן החשיפה
function liveBoard(X) {
  const L = X.live, F = L.final, ph = L.phase, sc = {}, now = L.duel === 'ready' ? L.i : L.i + 1;
  X.top.forEach(t => sc[t.c] = { j: 0, t: 0 });
  const jDone = ph === 'final_jury' ? now : (ph === 'final_tele' || ph === 'done') ? F.voters.length : 0;
  F.voters.slice(0, jDone).forEach(v => F.jury[v].forEach(([c, p]) => sc[c].j += p));
  const teleOrder = spinTeleOrder(X);
  const tDone = ph === 'final_tele' ? now : ph === 'done' ? teleOrder.length : 0;
  teleOrder.slice(0, tDone).forEach(c => sc[c].t = F.tele[c]);
  return { sc, teleOrder, tDone };
}

// ---------- סיום הערב: תוצאות, כתבות, היסטוריה ----------
function spinFinalize(k) {
  const P = spinEd()[k], D = SPIN[k], A = spinAll(); if (!P || P.status !== 'live') return;
  const top = P.top, th = D.themes.find(t => t[0] === P.theme), R = P.prep || {}, q = P.q, viewers = P.viewers, n = P.nCs || top.length, w = top[0];
  spinPopAdd(k, (q - .5) * 20 + (n >= D.size ? 2 : -2), q >= .5 ? `${_t("השידור של")} ${S.edition.year} ${_t("הצליח")}` : `${_t("השידור של")} ${S.edition.year} ${_t("אכזב")}`);
  P.status = 'done'; if (P.live) { P.live.phase = 'done'; delete P.live.duel; }
  ebuFx({ view: Math.round(q * 6) - 2, trust: q > .6 ? 2 : -1 });
  A[k].eds.unshift({ year: S.edition.year, host: P.host, city: R.city || null, winner: w.c, artist: w.artist, song: w.song, pts: w.pts, viewers, n, semis: !!(P.live && P.live.sf.length), podium: top.slice(0, 3).map(t => t.c), pop: spinPop(k) });
  A[k].eds = A[k].eds.slice(0, 40);
  ebuLog('🏆', D.n, `${_t("זכתה:")} ${cname(w.c)}`);
  const L = P.live || { sf: [], useJ: true, useT: false };
  addNews('spin', w.c, `${D.ic}🏆 ${cname(w.c)} ${_t("זוכה")} ${heP(_t("ב"), D.n)}!`, `${w.artist} – "${w.song}${_t("\" עם")} ${w.pts} ${_t("נקודות.")}`,
    [`${D.n} ${S.edition.year} ${_t("התקיים ב")}${R.city || cname(P.host)}${spinVenueName(P) ? `${_t(", ב")}${spinVenueName(P)}` : ''}${_t(", מול")} ${viewers} ${_t("מיליון צופים.")}`, th ? `${_t("הנושא השנה:")} ${th[1]}.` : '',
      FACTS(_t("הערב במספרים"), [[_t("מדינות"), n], [_t("במבנה"), L.sf.length ? `${_t("2 חצאי גמר + גמר (")}${top.length} ${_t("בגמר)")}` : _t("גמר אחד")], [_t("מארחת"), cname(P.host)], [_t("צופים"), `${viewers} ${_t("מיליון")}`], [_t("איכות ההפקה"), q >= .75 ? _t("⭐⭐⭐ מעולה") : q >= .5 ? _t("⭐⭐ טובה") : _t("⭐ חלשה")], ...(R.slogan ? [[_t("סלוגן"), `"${R.slogan}"`]] : []), ...(R.pres != null ? [[_t("מנחים"), R.presOpts[R.pres].names]] : [])]),
      H(_t("חמש הראשונות")), LIST(top.slice(0, 5).map((t, i) => `${i + 1}. ${cname(t.c)} – ${t.artist}, "${t.song}" (${t.pts}${L.useJ && L.useT ? ` ${_t("· שופטים")} ${t.jury}${_t(", קהל")} ${t.tele}` : ''})`)),
      L.useJ && L.useT ? (() => { const j = top.slice().sort((a, b) => b.jury - a.jury)[0], t = top.slice().sort((a, b) => b.tele - a.tele)[0]; return `${_t("השופטים העדיפו את")} ${cname(j.c)}${_t(", והקהל – את")} ${cname(t.c)}.`; })() : '',
      q >= .5 ? _t("המבקרים אהבו את הערב.") : _t("ההפקה ספגה ביקורת – היו תקלות בשידור."), social(q >= .5 ? 'hype' : 'mix', 3, { c: w.c })].filter(Boolean), { mine: isEbu(), big: true, tags: ['EBU', D.tag] });
  if (top.length >= 3) spinAfter(k, top, th);
  spinAwards(k, top); spinMeResult(k, top);
  if (!isEbu() && P.me && P.me.st === 'in' && (P.nonQ || []).includes(S.player)) {
    if (typeof addXP === 'function') addXP(15, `${D.n}${_t(": לא עלתה לגמר")}`);
    addNews('spin', S.player, `💔 ${cname(S.player)} ${_t("לא עלתה לגמר –")} ${D.n}`, _t("נעצרנו בחצי הגמר."), [`${P.me.cands[P.me.pick].artist} ${_t("לא הצליח/ה לעבור את חצי הגמר.")}`, social('neg', 2, { c: S.player })], { mine: true, tags: [D.tag, _t("המשלחת שלי")] });
  }
  save();
}

// ---------- עמוד השידור החי ----------
const STAGE_NOTES = [_t("זיקוקים על כל הבמה"), _t("רקדנים על כבלים מהתקרה"), _t("שמלה שמשנה צבע"), _t("פסנתר בוער"), _t("מקהלה של 20 זמרים"), _t("במה מסתובבת"), _t("גשם של נצנצים"), _t("רגע שקט עם גיטרה אחת"), _t("מסך LED ענק בצורת לב"), _t("האמן/ית יורד/ת לקהל")];
const noteFor = (c, i) => STAGE_NOTES[(c.charCodeAt(0) * 7 + c.charCodeAt(1) + i) % STAGE_NOTES.length];
function spinBoardRows(X) {
  const L = X.live, ph = L.phase, { sc } = liveBoard(X);
  const rows = X.top.map(t => ({ c: t.c, j: sc[t.c].j, t: sc[t.c].t })).sort((a, b) => (b.j + b.t) - (a.j + a.t)), max = Math.max(1, ...rows.map(r => r.j + r.t));
  return `${rows.map((r, i) => `<div class="sw-row ${i === 0 && ph === 'done' ? 'win' : ''} ${r.c === S.player ? 'me' : ''}"><span class="sw-pl">${i + 1}</span>${flag(r.c)}<span class="sw-n">${esc(cname(r.c))}${L.useJ && L.useT ? ` <small>⚖️${r.j} · 📱${r.t}</small>` : ''}</span><div class="sw-bar"><i style="width:${Math.round((r.j + r.t) / max * 100)}%"></i></div><b>${r.j + r.t}</b></div>`).join('')}`;
}
function renderSpinLive(k) {
  const X = spinEd()[k], D = SPIN[k];
  if (!D || !X || !X.live) return `<a class="btn ghost sm" href="#spin">${_t("◂ חזרה")}</a><p class="muted">${_t("אין שידור חי כרגע.")}</p>`;
  const L = X.live, ph = L.phase, seq = liveSeq(L), R = X.prep || {};
  const names = { perf: _t("🎤 ההופעות"), res: _t("✅ מי עלתה לגמר?"), jury: _t("⚖️ הצבעת השופטים"), tele: _t("📱 הצבעת הקהל"), done: _t("🏆 הזוכה") };
  const stepper = `<div class="live-steps">${seq.map(s => { const [a, b] = s.split('_'); const lbl = s === 'done' ? names.done : `${a === 'final' ? _t("גמר") : `${_t("חצי גמר")} ${+a[2] + 1}`} · ${names[b]}`; return `<span class="ls ${s === ph ? 'now' : seq.indexOf(s) < seq.indexOf(ph) ? 'done' : ''}">${lbl}</span>`; }).join('')}</div>`;
  const head = `<a class="btn ghost sm" href="#spin/${k}">◂ ${esc(D.n)}</a>
    <section class="card live-hero"><span class="sh-ic">${D.ic}</span><div><div class="eyebrow">${X.status === 'done' ? _t("🔁 שידור חוזר ·") : _t("🔴 שידור חי ·")} ${esc(R.city || cname(X.host))}${spinVenueName(X) ? ` · ${esc(spinVenueName(X))}` : ''}</div><h1>${esc(D.n)} ${S.edition.year}</h1><div class="live-view">📺 ${liveViewers(X)} ${_t("מיליון צופים עכשיו")}</div>
      <p>${R.pres != null ? `🎙️ ${esc(R.presOpts[R.pres].names)} · ` : ''}${R.slogan ? `💬 "${esc(R.slogan)}" · ` : ''}${esc((SPIN_VOTE[R.vote] || SPIN_VOTE.mix)[0])}</p>${X.ilFr && X.ilFr.length ? `<p class="muted">${_t("🤝 החברות של")} ${flag(ALWAYS_IN)} ${esc(aiName())} ${_t("הערב:")} ${X.ilFr.map(c => `${flag(c)} ${esc(cname(c))}`).join(', ')}</p>` : ''}</div></section>${stepper}`;
  const ctrl = (lbl) => `<div class="row-btns live-ctrl">${ph !== 'done' ? `<button class="btn primary" data-act="slNext" data-v="${k}">${lbl}</button><button class="btn ghost" data-act="slPhase" data-v="${k}">${_t("⏩ לסוף השלב")}</button><button class="btn ghost" data-act="slAll" data-v="${k}">${_t("⏭️ ישר לתוצאות")}</button>` : `<button class="btn primary big" data-act="slFinish" data-v="${k}">${X.status === 'done' ? _t("◂ חזרה לתחרות") : _t("✅ לסיים את השידור")}</button><button class="btn ghost" data-act="slReplay" data-v="${k}">${_t("🔁 לצפות מההתחלה")}</button>`}</div>`;
  let body = '';
  if (ph.endsWith('_perf')) {
    const order = ph.startsWith('sf') ? L.sf[+ph[2]].order : L.final.order, c = order[L.i], e = X.ent[c] || {};
    body = `<section class="card live-perf ${c === S.player ? 'me' : ''}"><div class="eyebrow">${_t("הופעה")} ${L.i + 1} ${_t("מתוך")} ${order.length}</div>${st3Host({ ...e, c }, { arena: st3SpinArena(k) })}${flag(c, 'xl')}<h2>${esc(cname(c))}</h2><h3>${esc(e.artist || '')}</h3><p class="song">"${esc(e.song || '')}"</p><p class="muted">✨ ${noteFor(c, L.i)}</p>${liveChat(k, X, c, L.i)}</section>
      ${ctrl(L.i + 1 < order.length ? _t("▶ ההופעה הבאה") : _t("▶ לסיום ההופעות"))}
      <section class="card"><h4>${_t("סדר ההופעות")}</h4><ol class="live-order">${order.map((x, i) => `<li class="${i < L.i ? 'past' : i === L.i ? 'now' : ''} ${x === S.player ? 'me' : ''}">${flag(x)} ${esc(cname(x))}</li>`).join('')}</ol></section>`;
  } else if (ph.endsWith('_res')) {
    const sf = L.sf[+ph[2]];
    body = `<section class="card"><h2>${_t("✅ עלו לגמר מחצי גמר")} ${+ph[2] + 1}</h2><div class="live-q">${sf.order.map(c => `<span class="lq ${sf.q.includes(c) ? 'in' : 'out'} ${c === S.player ? 'me' : ''}">${flag(c)} ${esc(cname(c))} ${sf.q.includes(c) ? '✅' : '❌'}</span>`).join('')}</div>
      ${sf.auto.length ? `<p class="muted">${_t("עולות ישר לגמר:")} ${sf.auto.map(c => `${flag(c)} ${esc(cname(c))}`).join(', ')}</p>` : ''}</section>${ctrl(_t("▶ המשך"))}`;
  } else {
    const { teleOrder } = liveBoard(X), F = L.final;
    let ann = '';
    if (L.duel) return `${head}${duelView()}<section class="card"><h3>${_t("📊 טבלת הניקוד")}</h3><div class="sw-board" id="slBoard">${spinBoardRows(X)}</div></section>`;
    if (ph === 'final_jury') { const v = F.voters[L.i], j = F.jury[v]; ann = `<section class="card live-ann"><div class="eyebrow">${_t("שופטים ·")} ${L.i + 1} ${_t("מתוך")} ${F.voters.length}</div><h3>${flag(v, 'lg')} ${esc(cname(v))}</h3><div class="ann-pts">${j.slice().reverse().map(([c, p]) => `<span class="${p === 12 ? 'p12' : ''}">${p} ${flag(c)} ${esc(cname(c))}</span>`).join('')}</div><p class="big12">${_t("12 נקודות ל")}${esc(cname(j[0][0]))}!</p></section>`; }
    if (ph === 'final_tele') { const c = teleOrder[L.i]; ann = `<section class="card live-ann"><div class="eyebrow">${_t("הקהל ·")} ${L.i + 1} ${_t("מתוך")} ${teleOrder.length}</div><h3>${flag(c, 'lg')} ${esc(cname(c))}</h3><p class="big12">${F.tele[c]} ${_t("נקודות מהקהל")}</p></section>`; }
    if (ph === 'done') { const w = X.top[0]; ann = `<section class="card live-win"><div class="eyebrow">${_t("🏆 הזוכה")}</div>${flag(w.c, 'xl')}<h2>${esc(cname(w.c))}</h2><h3>${esc(w.artist)} – "${esc(w.song)}"</h3><p class="big12">${w.pts} ${_t("נקודות")}</p></section>`; }
    body = ann + ctrl(ph === 'final_jury' ? _t("▶ המדינה הבאה") : ph === 'final_tele' ? _t("▶ הבאה בתור") : '') + `<section class="card"><h3>${_t("📊 טבלת הניקוד")}</h3><div class="sw-board">${spinBoardRows(X)}</div></section>`;
  }
  return head + body;
}
function spinLiveTasks(t) {
  const P = spinEd();
  SPIN_KEYS.forEach(k => { const X = P[k]; if (X && X.status === 'live' && !X.watch) t.push({ id: 'spinLive_' + k, title: `🔴 ${SPIN[k].n}${_t(": השידור החי – הערב!")}`, deadline: X.liveDeadline, page: 'spinlive/' + k }); });
}
function onSpinLiveAction(a, b) {
  const k = b && b.dataset.v;
  switch (a) {
    case 'slNext': liveNext(k); rerender(); return true;
    case 'slPhase': liveNext(k, 'phase'); rerender(); return true;
    case 'slAll': liveNext(k, 'all'); rerender(); return true;
    case 'spinFmt': toast(spinFmt(k)); rerender(); return true;
    case 'slReplay': { const X = spinEd()[k], L = X && X.live; if (!L) return true; L.phase = liveSeq(L)[0]; L.i = 0; delete L.duel; save(); if (route().p === 'spinlive') rerender(); else location.hash = 'spinlive/' + k; return true; }
    case 'duelGo': case 'duelSkip': if (!duelSpinKey()) return false; if (a === 'duelGo') duelGo(); else duelFinish(duelData()); return true;
    case 'slFinish': if (spinEd()[k] && spinEd()[k].status === 'live') { spinFinalize(k); toast(`🏆 ${SPIN[k].n}${_t(": השידור הסתיים!")}`, 'big'); } location.hash = 'spin/' + k; return true;
  }
  return false;
}

// ---------- מי כבר אישרה השתתפות ----------
function spinAnnHTML(X) {
  if (!X || !X.ann || !X.ann.length) return '';
  const g = st => X.ann.filter(a => a.st === st), inn = g('in'), wait = g(null), out = g('out');
  return `<h4>${_t("🌍 הכרזות השתתפות · ✔")} ${inn.length}${wait.length ? ` · ⏳ ${wait.length}` : ''}${out.length ? ` · ✖ ${out.length}` : ''}</h4><div class="spin-mem ann-list">${[...inn.map(a => [a.c, '✔', 'in']), ...wait.map(a => [a.c, '⏳', 'wait']), ...out.map(a => [a.c, '✖', 'out'])].map(([c, ic, cl]) => `<span class="cchip ann-${cl} ${c === S.player ? 'me' : ''}">${ic} ${flag(c)} ${esc(cname(c))}</span>`).join('')}</div>`;
}

// ---------- צ'אט חי וצופים ----------
function liveChat(k, X, c, i) {
  if (typeof voiceLine !== 'function') return '';
  const r = seeded(hashStr(`${k}${S.edition.year}${c}${i}`)), P = a => a[Math.floor(r() * a.length)];
  const t = X.top.find(x => x.c === c), q = t ? t.q : 50, e = X.ent[c] || {};
  const moods = q >= 70 ? ['pos', 'pos', 'pos', 'mid'] : q >= 55 ? ['pos', 'mid', 'pos', 'neg'] : ['mid', 'neg', 'pos', 'neg'];
  const used = new Set(), art = { cat: 'spin', c, title: `${_t("השיר של")} ${cname(c)}`, tags: [SPIN[k].tag] };
  const msgs = [0, 1, 2].map(j => { const m = P(moods); return `<div class="lc-msg ${m}"><b dir="ltr">@${P(HANDLES)}</b> ${esc(voiceLine(art, m, { a: e.artist, s: e.song }, used, P))}</div>`; });
  return `<div class="live-chat"><div class="eyebrow">${_t("💬 בצ'אט עכשיו")}</div>${msgs.join('')}</div>`;
}
function liveViewers(X) {
  const L = X.live, seq = liveSeq(L), i = seq.indexOf(L.phase), len = Math.max(1, livePhaseLen(X, L.phase));
  const prog = Math.min(1, (i + Math.min(L.i, len) / len) / Math.max(1, seq.length - 1));
  return Math.round(X.viewers * (.55 + .45 * prog) * 10) / 10;
}

// ---------- פורמט התחרות (ה-EBU קובע): חצאי גמר ועולות ----------
const FMT_SEMIS = { auto: _t("🤖 אוטומטי (20 מדינות ומעלה)"), on: _t("✅ תמיד חצאי גמר"), off: _t("🚫 רק גמר אחד") };
function spinFmtHTML(k) {
  const a = spinAll()[k]; if (!isEbu() || !a || !a.open) return '';
  const c = a.cfg || {}, X = spinEd()[k], locked = X && (X.status === 'live' || X.status === 'done');
  return `<h4>${_t("🧩 הפורמט של הערב")}</h4><div class="fmt-row">
    <div><label>${_t("חצאי גמר")}</label><select class="input sm" id="fmtSemis_${k}">${Object.entries(FMT_SEMIS).map(([v, n]) => `<option value="${v}" ${(c.semis || 'auto') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    <div><label>${_t("עולות מכל חצי גמר")}</label><select class="input sm" id="fmtQ_${k}"><option value="0">${_t("🤖 אוטומטי")}</option>${[5, 6, 7, 8, 9, 10, 12].map(n => `<option value="${n}" ${c.q === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    <button class="btn sm" data-act="spinFmt" data-v="${k}">${_t("💾 לשמור")}</button></div>
  <p class="muted">${_t("⭐ ישר לגמר: המארחת, הזוכה של השנה שעברה")}${(SPIN[k].autoQ || []).length ? ` ${_t("ו")}${SPIN[k].autoQ.map(cname).join(', ')}` : ''}.${SPIN[k].custom ? _t(" (את הקבועות משנים ב-✏️)") : ''}</p>
  ${locked ? `<p class="muted">${_t("השינוי ייכנס לתוקף מהמהדורה הבאה.")}</p>` : ''}`;
}
function spinFmt(k) {
  const a = spinAll()[k]; if (!a) return '';
  a.cfg = { semis: $('#fmtSemis_' + k).value, q: +$('#fmtQ_' + k).value || 0 };
  save(); return `${_t("🧩 הפורמט עודכן:")} ${SPIN[k].n}`;
}
