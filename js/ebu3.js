// ===== עוד ל-EBU: אישור המארחת, אירוויזיון הצעירים, מענקי חזרה, פרס מפעל חיים =====

// ---------- אישור המארחת בתחילת השנה ----------
function hostOkHTML() {
  const B = ebuEd(), E = S.edition, H = B.hostOk; if (!H || H.status !== 'pending') return '';
  const last = S.history[S.history.length - 1], second = last && last.top[1] ? last.top[1].c : null;
  return `<section class="card crisis now"><div class="crisis-h"><span class="ci">🏟️</span><div><div class="eyebrow">${_t("לאשר את המארחת · עד שבוע")} ${H.deadline}</div>
    <h3>${flag(E.host)} ${esc(cname(E.host))} ${_t("ניצחה – האם היא תארח?")}</h3><p>${esc(broadcaster(E.host))} ${_t("מבקש לארח את")} ${edName()}${_t(". מצב השדרן:")} <b>${H.strength >= .6 ? _t("חזק 💪") : H.strength >= .35 ? _t("בינוני") : _t("חלש – יש סיכון ⚠️")}</b>.</p></div></div>
    <div class="opt-grid"><button class="opt" data-act="hostOk" data-v="ok"><b>${_t("✅ לאשר")}</b><small>${ebuFxText({ trust: 2 })}</small></button>
      <button class="opt" data-act="hostOk" data-v="guar"><b>${_t("📜 לאשר עם ערבויות")}</b><small>${_t("דורשים ביטוח וכסף מהממשלה ·")} ${ebuFxText({ trust: 3, budget: 1e6 })}</small></button>
      ${second && second !== E.host && !hostFixed() ? `<button class="opt" data-act="hostOk" data-v="second"><b>${_t("🥈 לתת לסגנית (")}${esc(cname(second))})</b><small>${ebuFxText({ trust: -4, view: -2 })}</small></button>` : ''}</div></section>`;
}
function hostOkDecide(v) {
  const B = ebuEd(), E = S.edition, H = B.hostOk; H.status = v;
  if (v === 'ok') { ebuFx({ trust: 2 }); addNews('ebu', E.host, `${_t("✅ ה-EBU מאשר:")} ${cname(E.host)} ${_t("תארח את")} ${edName()}`, _t("רשמי!"), [`${broadcaster(E.host)} ${_t("קיבל אישור רשמי.")}`, social('hype', 3)], { mine: true, tags: ['EBU', _t("אירוח")] }); }
  if (v === 'guar') { ebuFx({ trust: 3, budget: 1e6 }); addNews('ebu', E.host, `${_t("📜 ה-EBU מאשר את")} ${cname(E.host)} ${_t("– עם ערבויות")}`, _t("הממשלה תתחייב לכסות הפסדים."), [`${_t("ה-EBU דרש מ")}${cname(E.host)} ${_t("ערבות כספית מהממשלה – וקיבל.")}`, social('mix', 3)], { mine: true, tags: ['EBU', _t("אירוח")] }); if (E.incident == null && H.strength < .35) E.cancelWeek = null; }
  if (v === 'second') { const last = S.history[S.history.length - 1]; ebuFx({ trust: -4, view: -2 }); botTransferHost(last.top[1].c, `${_t("ה-EBU החליט ש")}${cname(E.host)} ${_t("לא תארח, והאירוח עובר לסגנית –")} ${cname(last.top[1].c)}.`); }
  ebuLog('🏟️', _t("אישור המארחת"), { ok: _t("אושרה"), guar: _t("אושרה עם ערבויות"), second: _t("עברה לסגנית") }[v]); save();
}

// ---------- אירוויזיון הצעירים ----------
function juniorStart() {
  const B = ebuEd(); if (B.jr) return;
  const pool = shuffle(participants(true).filter(c => c !== S.edition.host && CMAP[c])).slice(0, 3);
  if (pool.length < 2) return;
  B.jr = { status: 'bids', deadline: 32, bids: pool.map((c, i) => ({ c, cost: [8e5, 1.5e6, 4e5][i], q: [.6, .9, .35][i] })) };
  addNews('ebu', null, _t("🧒 אירוויזיון הצעירים: 3 מדינות רוצות לארח"), _t("ה-EBU צריך לבחור."), [_t("גם השנה תתקיים תחרות לזמרים צעירים."), LIST(B.jr.bids.map(b => cname(b.c)))], { mine: true, tags: ['EBU', _t("צעירים")] });
}
function juniorPick(i) {
  const B = ebuEd(), J = B.jr, bid = J.bids[i], st = ebuState();
  J.status = 'set'; J.host = bid.c; J.q = bid.q; st.budget -= bid.cost;
  ebuLog('🧒', _t("אירוויזיון הצעירים"), `${_t("יתקיים ב")}${cname(bid.c)}`);
  addNews('ebu', bid.c, `${_t("🧒 אירוויזיון הצעירים יתקיים ב")}${cname(bid.c)}!`, `${_t("ה-EBU השקיע")} ${money(bid.cost)}.`, [`${cname(bid.c)} ${_t("תארח את התחרות לזמרים צעירים.")}`, social('hype', 3, { c: bid.c })], { mine: true, tags: ['EBU', _t("צעירים")] });
  save();
}
function juniorShow() {
  const B = ebuEd(), J = B.jr; if (!J || J.status !== 'set') return;
  J.status = 'done';
  const cands = shuffle(participants(true).filter(c => CMAP[c])).slice(0, 14);
  const win = cands[0], good = chance(J.q);
  J.winner = win; ebuFx(good ? { view: 6, trust: 2 } : { view: -2 });
  addNews('ebu', win, `🧒🏆 ${cname(win)} ${_t("זוכה באירוויזיון הצעירים!")}`, good ? `${_t("ערב מושלם ב")}${cname(J.host)}.` : `${_t("הערב ב")}${cname(J.host)} ${_t("היה מלא בתקלות.")}`,
    [`${personName(win)}${_t(", בן/בת")} ${ri(10, 14)}${_t(", ניצח/ה עם שיר על")} ${pick([_t("חברות"), _t("חלומות"), _t("הים"), _t("הבית"), _t("כוכבים")])}.`, FACTS(_t("הטופ 3"), cands.slice(0, 3).map((c, k) => [`${_t("מקום")} ${k + 1}`, cname(c)])),
      good ? _t("הצפייה הייתה גבוהה מהצפוי.") : _t("ההפקה ספגה ביקורת על תקלות בשידור."), social(good ? 'hype' : 'mix', 3, { c: win })], { mine: true, big: true, tags: ['EBU', _t("צעירים")] });
  if (typeof ebuLog === 'function') ebuLog('🏆', _t("אירוויזיון הצעירים"), `${_t("זכתה:")} ${cname(win)}`);
}
function juniorHTML() {
  const B = ebuEd(), J = B.jr; if (!J) return '';
  if (J.status === 'bids') return `<section class="card"><h3>${_t("🧒 אירוויזיון הצעירים – מי תארח?")} <small class="muted">${_t("עד שבוע")} ${J.deadline}</small></h3><div class="opt-grid">
    ${J.bids.map((b, i) => `<button class="opt" data-act="jrPick" data-v="${i}" ${ebuState().budget < b.cost ? 'disabled' : ''}>${flag(b.c, 'lg')}<b>${esc(cname(b.c))}</b><small>${money(b.cost)} ${_t("· איכות הפקה:")} ${b.q >= .8 ? '⭐⭐⭐' : b.q >= .5 ? '⭐⭐' : '⭐'}</small></button>`).join('')}</div></section>`;
  return `<section class="card"><h3>${_t("🧒 אירוויזיון הצעירים")}</h3><p>${J.status === 'set' ? `${_t("יתקיים ב")}${esc(cname(J.host))} ${_t("בשבוע 20.")}` : `${_t("🏆 זכתה:")} ${flag(J.winner)} <b>${esc(cname(J.winner))}</b> ${_t("(ב")}${esc(cname(J.host))})`}</p></section>`;
}

// ---------- מענקי חזרה ----------
function grantPool() { const E = S.edition; return Object.keys(E.plan).filter(c => { const p = E.plan[c]; return !p.isPlayer && p.decision === 'no' && p.kind === 'withdraw' && !p.excluded && CMAP[c]; }); }
function giveGrant(c) {
  const B = ebuEd(), st = ebuState(); B.grants = B.grants || [];
  if (B.grants.length >= 2 || st.budget < 1e6 || S.edition.week <= 30) return _t("אי אפשר");
  st.budget -= 1e6; const ok = chance(.7); B.grants.push({ c, ok });
  if (ok) { joinCountry(c); ebuFx({ view: 4, trust: 2 }); }
  addNews('ebu', c, ok ? `${_t("💶 בזכות מענק של ה-EBU:")} ${cname(c)} ${_t("חוזרת לתחרות!")}` : `💶 ${cname(c)} ${_t("לקחה את המענק – אבל לא חוזרת השנה")}`, ok ? _t("מיליון יורו שעשו את ההבדל.") : _t("ה-EBU מאוכזב."),
    [`${_t("ה-EBU הציע ל")}${broadcaster(c)} ${_t("מענק של")} ${money(1e6)} ${_t("כדי לחזור.")}`, ok ? `${cname(c)} ${_t("הודיעה שהיא חוזרת!")}` : _t("השדרן אמר שהבעיה היא לא רק כסף."), social(ok ? 'hype' : 'neg', 3, { c })], { mine: true, tags: ['EBU', _t("מענק")] });
  ebuLog('💶', `${_t("מענק:")} ${cname(c)}`, ok ? _t("חזרה לתחרות") : _t("לא חזרה")); save();
  return ok ? `🎉 ${cname(c)} ${_t("חוזרת!")}` : `😕 ${cname(c)} ${_t("לא חוזרת")}`;
}
function grantHTML() {
  const E = S.edition, B = ebuEd(), pool = grantPool(), used = (B.grants || []).length;
  if (E.week <= 30 || !pool.length) return '';
  return `<section class="card"><h3>${_t("💶 מענקי חזרה (")}${used}/2)</h3><p class="muted">${_t("מדינות שפרשו השנה. מענק של")} ${money(1e6)} ${_t("– סיכוי של 70% שהן חוזרות.")}</p>
    <div class="inv-list">${pool.slice(0, 10).map(c => `<button class="cchip clickable" data-act="grant" data-v="${c}" ${used >= 2 || ebuState().budget < 1e6 ? 'disabled' : ''}>${flag(c)}${esc(cname(c))} 💶</button>`).join('')}</div></section>`;
}

// ---------- פרס מפעל חיים ----------
function honorHTML() {
  const B = ebuEd(), E = S.edition; if (B.honor || E.week > 12 || E.week <= 0) return '';
  const opts = [...new Set(S.history.slice(-6).map(h => h.winner))].slice(0, 4);
  if (!opts.length) return '';
  return `<section class="card"><h3>${_t("🏅 פרס מפעל חיים של ה-EBU")}</h3><p class="muted">${_t("מי יקבל את הפרס בגמר?")}</p><div class="opt-grid">
    ${opts.map(c => { const h = S.history.filter(x => x.winner === c).pop(); return `<button class="opt" data-act="honor" data-v="${c}">${flag(c)}<b>${esc(h.artist)}</b><small>${_t("זכה/תה ב-")}${h.year} ${_t("עבור")} ${esc(cname(c))}</small></button>`; }).join('')}</div></section>`;
}
function giveHonor(c) {
  const B = ebuEd(), h = S.history.filter(x => x.winner === c).pop(); B.honor = c; ebuFx({ view: 3, trust: 1 });
  addNews('ebu', c, `${_t("🏅 פרס מפעל חיים ל")}${h.artist}`, `${_t("הזוכה של")} ${h.year} ${_t("יקבל/תקבל את הפרס על הבמה בגמר.")}`, [`${_t("ה-EBU הודיע:")} ${h.artist} ${_t("מ")}${cname(c)} ${_t("יקבל/תקבל את פרס מפעל החיים.")}`, Q(h.artist, _t("זה הכבוד הכי גדול שקיבלתי מאז הניצחון.")), social('hype', 3, { c })], { mine: true, tags: ['EBU', _t("פרס")] });
  ebuLog('🏅', _t("פרס מפעל חיים"), h.artist); save();
}

// ---------- חיבורים ----------
function ebu3Week(w) {
  if (!isEbu()) return;
  const B = ebuEd(), E = S.edition;
  if (w === 47 && !B.hostOk && S.history.some(h => !h.fake)) B.hostOk = { status: 'pending', deadline: 45, strength: +rnd(.2, .95).toFixed(2) };
  if (B.hostOk && B.hostOk.status === 'pending' && w < B.hostOk.deadline) hostOkDecide('ok');
  // אירוויזיון הצעירים האוטומטי הוחלף ב'אירוויזיון הילדים' שה-EBU פותח בעצמו (spinoff.js)
  if (B.jr && B.jr.status === 'bids' && w < B.jr.deadline) juniorPick(0);
  if (w === 20) juniorShow();
}
function ebu3Tasks(t) {
  if (!isEbu()) return;
  const B = ebuEd(); if (S.edition.week <= 0) return;
  if (B.hostOk && B.hostOk.status === 'pending') t.push({ id: 'hostOk', title: `${_t("🏟️ לאשר את")} ${cname(S.edition.host)} ${_t("כמארחת")}`, deadline: B.hostOk.deadline, page: 'ebu' });
  if (B.jr && B.jr.status === 'bids') t.push({ id: 'jr', title: _t("🧒 לבחור מארחת לאירוויזיון הצעירים"), deadline: B.jr.deadline, page: 'ebu' });
}
function ebu3HTML() { return hostOkHTML() + juniorHTML() + grantHTML() + honorHTML(); }
function onEbu3Action(a, b) {
  switch (a) {
    case 'hostOk': hostOkDecide(b.dataset.v); toast(_t("🏟️ ההחלטה נשלחה")); rerender(); return true;
    case 'jrPick': juniorPick(+b.dataset.v); toast(_t("🧒 נבחרה מארחת")); rerender(); return true;
    case 'grant': toast(giveGrant(b.dataset.v)); rerender(); return true;
    case 'honor': giveHonor(b.dataset.v); toast(_t("🏅 הפרס יוענק בגמר")); rerender(); return true;
  }
  return false;
}
