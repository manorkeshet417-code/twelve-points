// ===== עוד לתחרויות הנוספות: תחרויות שאתה ממציא, השתתפות במצב מדינה, פרסים =====

// ---------- תחרויות משלך ----------
const CUSTOM_ICONS = ['🎵', '🎸', '🎻', '🎺', '🥁', '🎹', '💃', '🌈', '🌟', '🔥', '🌙', '🏝️', '🏔️', '🌸', '🐉', '🦄', '🚀', '👑', '🎭', '🏙️'];
const CUSTOM_KINDS = {
  normal: [_t("🎤 זמרים וזמרות"), c => ({ artist: genArtist(c), song: genSongTitle(c, chance(.5) ? 'en' : 'native') })],
  kids: [_t("🧒 ילדים (9–14)"), c => ({ artist: `${personName(c).split(' ')[0]} (${ri(9, 14)})`, song: genSongTitle(c, 'native') })],
  bands: [_t("🎸 להקות"), c => ({ artist: `${pick(['The', 'Los', 'Les', 'Die'])} ${pick(['Comets', 'Wolves', 'Lights', 'Rivers', 'Echoes', 'Pilots', 'Stars', 'Waves'])}`, song: genSongTitle(c, 'en') })],
  duets: [_t("👯 דואטים"), c => ({ artist: `${personName(c).split(' ')[0]} & ${personName(c).split(' ')[0]}`, song: genSongTitle(c, chance(.5) ? 'en' : 'native') })],
  legends: [_t("🌟 אגדות – אמנים ותיקים"), c => ({ artist: `${genArtist(c)} (${ri(55, 80)})`, song: genSongTitle(c, 'native') })],
};
const CUSTOM_FX = [[{ view: 3 }, .1], [{ trust: 2 }, .05], [{ view: 2, trust: 1 }, .08]];
let _spinCustomRef = null, _spinCustomN = -1;
function spinSyncCustom() {
  const C = S && S.spinCustom; const n = C ? Object.keys(C).length : 0;
  if (C === _spinCustomRef && n === _spinCustomN) return;
  _spinCustomRef = C; _spinCustomN = n;
  for (let i = SPIN_KEYS.length - 1; i >= 0; i--) if (SPIN[SPIN_KEYS[i]].custom && !(C && C[SPIN_KEYS[i]])) { delete SPIN[SPIN_KEYS[i]]; SPIN_KEYS.splice(i, 1); }
  Object.entries(C || {}).forEach(([id, d]) => {
    SPIN[id] = {
      custom: true, ic: d.ic, n: d.n, d: d.d || _t("תחרות חדשה שה-EBU המציא."), show: d.show, bidAt: Math.min(47, d.show + 18), pickBy: Math.max(d.show + 2, d.show + 13), size: d.size,
      pool: () => { const set = new Set(d.list ? d.list : COUNTRIES.filter(x => (d.regs || []).includes(x.r)).map(x => x.c)); if (d.all) participants(true).forEach(c => set.add(c)); return [...set].filter(c => CMAP[c]); },
      entry: (CUSTOM_KINDS[d.kind] || CUSTOM_KINDS.normal)[1], autoQ: d.autoQ || [],
      themes: d.themes.map((t, i) => ['t' + i, t, CUSTOM_FX[i % 3][0], CUSTOM_FX[i % 3][1]]),
      open: { view: 3, trust: 2 }, tag: d.n,
    };
    if (!SPIN_KEYS.includes(id)) SPIN_KEYS.push(id);
  });
}
// ---------- טופס יצירה / עריכה: אזורים הם קיצורים, ואפשר לסמן כל מדינה לבד ----------
function scCountries() { return COUNTRIES.filter(x => CMAP[x.c]).slice().sort((x, y) => cname(x.c).localeCompare(cname(y.c), LOCALE)); }
function spinCreateForm(editId) {
  const ed = editId && S.spinCustom && S.spinCustom[editId];
  const regs = Object.entries(REGION_NAMES), weeks = []; for (let i = SPIN_MAX; i >= SPIN_MIN; i--) weeks.push(i);
  const pre = new Set(ed ? (ed.list || COUNTRIES.filter(x => (ed.regs || []).includes(x.r)).map(x => x.c)) : []);
  const val = (k, def) => ed && ed[k] != null ? ed[k] : def;
  const th = ed ? ed.themes : [_t("🎉 מסיבה גדולה"), _t("🌍 שירים על הבית"), _t("✨ הפקה ענקית")];
  const cs = scCountries(), aq = new Set(ed && ed.autoQ || []);
  modal(`<div class="spin-create"><div class="eyebrow">✨ ${ed ? _t("עריכת תחרות") : _t("תחרות חדשה משלך")}</div><h2>${ed ? esc(ed.n) : _t("ליצור תחרות")}</h2>
    <label>${_t("שם התחרות")}</label><input class="input" id="scName" maxlength="40" placeholder="${_t("למשל: אירוויזיון האיים")}" value="${esc(val('n', ''))}">
    <label>${_t("אייקון")}</label><div class="sc-icons">${CUSTOM_ICONS.map((ic, i) => `<label class="sc-ic-opt"><input type="radio" name="scIc" value="${ic}" ${(ed ? ed.ic === ic : !i) ? 'checked' : ''}><span>${ic}</span></label>`).join('')}</div>
    <label>${_t("תיאור קצר")}</label><input class="input" id="scDesc" maxlength="90" placeholder="${_t("על מה התחרות?")}" value="${esc(val('d', ''))}">
    <label>${_t("🌍 אילו מדינות יכולות להשתתף?")} <b id="scCount" class="sc-count">${_t("0 נבחרו")}</b></label>
    <p class="muted sc-help">${_t("לחיצה על אזור מסמנת (או מורידה) את כל המדינות שלו. אחר כך אפשר להוסיף או להוריד כל מדינה לבד.")}</p>
    <div class="sc-regbtns">${regs.map(([r, n]) => `<button type="button" class="btn ghost sm" onclick="scRegion('${r}')">${esc(n)}</button>`).join('')}</div>
    <div class="sc-tools"><input class="input sm" id="scSearch" placeholder="${_t("🔎 לחפש מדינה...")}" oninput="scFilter(this.value)"><button type="button" class="btn ghost sm" onclick="scAllSet(true)">${_t("✔ לסמן הכל")}</button><button type="button" class="btn ghost sm" onclick="scAllSet(false)">${_t("✖ לנקות")}</button><label class="chk"><input type="checkbox" id="scOnly" onchange="scFilter($('#scSearch').value)"> ${_t("רק המסומנות")}</label></div>
    <div class="sc-cty">${cs.map(x => `<label class="chk sc-c" data-r="${x.r}" data-n="${esc(cname(x.c))}"><input type="checkbox" class="scC" value="${x.c}" ${pre.has(x.c) ? 'checked' : ''} onchange="scCount()"> ${flag(x.c)} ${esc(cname(x.c))}<span class="sc-aq ${aq.has(x.c) ? 'on' : ''}" data-c="${x.c}" title="${_t("עולה ישר לגמר")}" onclick="scAQ(event, this)">⭐</span></label>`).join('')}</div>
    <p class="sc-aqline">⭐ <b>${_t("עולות ישר לגמר:")}</b> <span id="scAQList">–</span><br><small class="muted">${_t("לוחצים על ⭐ ליד מדינה מסומנת. המדינות האלה תמיד חברות בתחרות ותמיד מגיעות לגמר בלי חצי גמר (כמו ה-Big 5). עד 6 מדינות.")}</small></p>
    <label class="chk all"><input type="checkbox" id="scAll" ${val('all', false) ? 'checked' : ''}> ${_t("🏆 וגם כל מי שמשתתפת באירוויזיון הגדול השנה")}</label>
    <div class="sc-row"><div><label>${_t("סוג המשתתפים")}</label><select class="input" id="scKind">${Object.entries(CUSTOM_KINDS).map(([k, v]) => `<option value="${k}" ${val('kind', 'normal') === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></div>
      <div><label>${_t("כמה מדינות (בערך)")}</label><select class="input" id="scSize">${[10, 16, 20, 26, 30, 36, 40, 45].map(n => `<option ${n === val('size', 30) ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div><label>${_t("באיזה שבוע?")}</label><select class="input" id="scWeek">${weeks.map(i => `<option value="${i}" ${i === val('show', 20) ? 'selected' : ''}>${_t("שבוע")} ${i} · ${wkDate(i)}</option>`).join('')}</select></div></div>
    <label>${_t("3 נושאים אפשריים (תבחר אחד כל שנה)")}</label>
    ${[0, 1, 2].map(i => `<input class="input sc-th" id="scTh${i}" maxlength="40" value="${esc(th[i] || '')}">`).join('')}
    ${ed ? '' : `<label class="chk"><input type="checkbox" id="scOpen" checked> ${_t("🚀 לפתוח מיד")}</label>`}
    <p class="neg" id="scErr"></p>
    <div class="modal-actions"><button class="btn primary" data-act="spinCreate" data-v="${editId || ''}">${ed ? _t("💾 לשמור") : _t("✨ ליצור")}</button><button class="btn ghost" data-act="close">${_t("לבטל")}</button></div></div>`);
  scCount();
}
function scCount() {
  const n = document.querySelectorAll('.scC:checked').length, el = $('#scCount'); if (el) el.textContent = `${n} ${_t("נבחרו")}`;
  document.querySelectorAll('.sc-c').forEach(l => { if (!l.querySelector('.scC').checked) l.querySelector('.sc-aq').classList.remove('on'); });
  const L = $('#scAQList'); if (L) { const on = scAQs(); L.innerHTML = on.length ? on.map(c => `${flag(c)} ${esc(cname(c))}`).join(', ') : '–'; }
}
const scAQs = () => [...document.querySelectorAll('.sc-aq.on')].map(x => x.dataset.c);
function scAQ(ev, el) {
  ev.preventDefault(); ev.stopPropagation();
  const box = el.closest('.sc-c').querySelector('.scC');
  if (!el.classList.contains('on')) { if (scAQs().length >= 6) { $('#scErr').textContent = _t("⚠️ אפשר עד 6 מדינות שעולות ישר לגמר."); return; } box.checked = true; }
  el.classList.toggle('on'); scCount();
}
function scRegion(r) {
  const boxes = [...document.querySelectorAll(`.sc-c[data-r="${r}"] .scC`)], on = boxes.some(b => !b.checked);
  boxes.forEach(b => b.checked = on); scCount();
}
function scAllSet(on) { document.querySelectorAll('.sc-c').forEach(l => { if (l.style.display !== 'none') l.querySelector('.scC').checked = on; }); scCount(); }
function scFilter(q) {
  q = (q || '').trim(); const only = $('#scOnly') && $('#scOnly').checked;
  document.querySelectorAll('.sc-c').forEach(l => { const ok = (!q || hasText(l.dataset.n, q)) && (!only || l.querySelector('.scC').checked); l.style.display = ok ? '' : 'none'; });
}
function spinCreate(editId) {
  const v = id => ($('#' + id) ? $('#' + id).value.trim() : '');
  const list = [...document.querySelectorAll('.scC:checked')].map(x => x.value), all = $('#scAll').checked;
  const d = { n: v('scName'), ic: (document.querySelector('input[name="scIc"]:checked') || {}).value || '🎵', d: v('scDesc'), regs: [], list, autoQ: scAQs().filter(c => list.includes(c)), all, kind: v('scKind'), size: +v('scSize'), show: +v('scWeek'),
    themes: [0, 1, 2].map(i => v('scTh' + i)).filter(Boolean) };
  const err = m => { $('#scErr').textContent = '⚠️ ' + m; return false; };
  if (d.n.length < 3) return err(_t("צריך שם לתחרות (לפחות 3 אותיות)."));
  if (SPIN_KEYS.some(k => k !== editId && SPIN[k].n === d.n)) return err(_t("כבר יש תחרות עם השם הזה."));
  if (!list.length && !all) return err(_t("צריך לבחור לפחות כמה מדינות."));
  if (!d.themes.length) d.themes = [_t("🎉 נושא חופשי")];
  S.spinCustom = S.spinCustom || {};
  if (editId && S.spinCustom[editId]) {
    const old = S.spinCustom[editId];
    S.spinCustom[editId] = d; _spinCustomRef = null; spinSyncCustom();
    const pool = SPIN[editId].pool();
    if (pool.length < 4) { S.spinCustom[editId] = old; _spinCustomRef = null; spinSyncCustom(); return err(`${_t("נבחרו רק")} ${pool.length} ${_t("מדינות – צריך לפחות 4.")}`); }
    d.size = Math.min(d.size, pool.length);
    const a = spinAll()[editId]; if (a && a.members) { const before = a.members.length; a.members = a.members.filter(c => pool.includes(c)); a.big = 0; spinMembers(editId); if (a.members.length !== before) addNews('spin', null, `${d.ic} ${d.n}${_t(": רשימת המדינות השתנתה")}`, `${_t("עכשיו")} ${pool.length} ${_t("מדינות יכולות להשתתף.")}`, [`${_t("ה-EBU עדכן את המדינות שיכולות להשתתף")} ${heP(_t("ב"), d.n)}.`, `${a.members.length} ${_t("מדינות חברות כרגע.")}`, social('mix', 2)], { mine: true, tags: ['EBU', d.n] }); }
    save(); closeModal(); return `💾 ${d.n} ${_t("עודכנה")}`;
  }
  const id = 'c' + Date.now().toString(36);
  S.spinCustom[id] = d; spinSyncCustom();
  const pool = SPIN[id].pool();
  if (pool.length < 4) { delete S.spinCustom[id]; spinSyncCustom(); return err(`${_t("נבחרו רק")} ${pool.length} ${_t("מדינות – צריך לפחות 4.")}`); }
  d.size = Math.min(d.size, pool.length);
  ebuLog(d.ic, `${_t("תחרות חדשה:")} ${d.n}`, `${pool.length} ${_t("מדינות אפשריות")}`);
  if ($('#scOpen').checked) spinOpen(id);
  else addNews('spin', null, `${d.ic} ${_t("רעיון חדש ב-EBU:")} ${d.n}`, d.d || _t("תחרות חדשה בדרך?"), [`${_t("ה-EBU רשם תחרות חדשה:")} ${d.n}.`, d.d, `${pool.length} ${_t("מדינות יוכלו להשתתף.")}`, social('hype', 2)].filter(Boolean), { mine: true, tags: ['EBU', d.n] });
  save(); closeModal(); return `${d.ic} ${d.n} ${_t("נוצרה!")}`;
}
function spinDelete(k) {
  if (!SPIN[k] || !SPIN[k].custom) return '';
  const n = SPIN[k].n; delete S.spinCustom[k]; delete spinAll()[k]; if (S.edition.spin) delete S.edition.spin[k];
  spinSyncCustom(); save(); return `🗑️ ${n} ${_t("נמחקה")}`;
}
const spinCreateBtnHTML = () => `<div class="row-btns spin-create-row"><button class="btn primary" data-act="spinCreateForm">${_t("➕ ליצור תחרות משלך")}</button><small class="muted">${_t("תמציא שם, אייקון, מדינות, סוג משתתפים, שבוע ונושאים.")}</small></div>`;

// ---------- מצב מדינה: ה-EBU מנהל לבד, ואתה יכול להשתתף ----------
function spinBotYear() {
  const open = SPIN_KEYS.filter(spinIsOpen), mine = k => SPIN[k].pool().includes(S.player);
  const closed = SPIN_KEYS.filter(k => !spinIsOpen(k) && spinStatus(k) !== 'ended');
  const pref = shuffle(closed).sort((a, b) => mine(b) - mine(a));
  if (open.length < 2) pref.slice(0, 2 - open.length).forEach(k => spinOpen(k));
  else if (chance(.2) && pref.length) spinOpen(pref[0]);
  const weak = open.filter(k => spinAll()[k].eds.length >= 2 && spinPop(k) < 30);
  if (weak.length && chance(.4)) spinSetStatus(weak[0], 'pause');
}
function spinBotStep(k, X) {
  if (!X) return; const D = SPIN[k];
  if (X.status === 'bids') { const best = X.bids.reduce((m, b, i) => b.q > X.bids[m].q ? i : m, 0); spinPick(k, 'host', best); spinPick(k, 'theme', pick(D.themes)[0]); }
  if (X.prep && !prepDone(X)) { spinPrep(k, 'pres', ri(0, 2)); spinPrep(k, 'vote', pick(spinVotes(k))); spinPrep(k, 'slogan', pick(X.prep.slogans)); if (X.prep.cityOpts) { spinPrep(k, 'city', pick(X.prep.cityOpts)); spinPrep(k, 'venue', ri(0, 2)); } }
  if (X.subs && subsPending(X)) { spinSubBulk(k, 'noBad'); spinSubBulk(k, 'okClean'); X.subs.forEach((s, i) => { if (!s.st) spinSubDecide(k, i, true, true); }); }
  if (X.inc && X.inc.ans == null) spinIncAnswer(k, ri(0, X.inc.opts.length - 1));
}
const myCan = k => !isEbu() && spinIsOpen(k) && SPIN[k].pool().includes(S.player);
const ME_VIBE = [_t("🎯 בטוח – יציב בכל ערב"), _t("💥 הימור – או מקום ראשון או אסון"), _t("❤️ אהוב/ה על הקהל"), _t("🎓 מקצוען/ית – השופטים יאהבו")];
function spinMeWeek(k, w, X, sw) {
  if (!X || !myCan(k) || X.status === 'done') return;
  if (!X.me && w > sw + 4) {
    const D = SPIN[k];
    X.me = { st: 'ask', deadline: sw + 4, cands: [0, 1, 2].map(i => { const v = ME_VIBE[(i + ri(0, 3)) % 4]; const q = rnd(40, 90); return { ...D.entry(S.player), q, show: Math.round(clamp(q + gauss() * 11, 30, 97)), vibe: v }; }) }; // show = מה שהמומחים מעריכים, לא האמת
  }
  if (X.me && X.me.st === 'ask' && w < X.me.deadline) spinMeDecide(k, -1, true);
}
function spinMeDecide(k, i, auto) {
  const X = spinEd()[k], D = SPIN[k]; if (!X || !X.me || X.me.st !== 'ask') return '';
  if (i < 0) { X.me.st = 'out'; const m = spinMembers(k), j = m.indexOf(S.player); if (j >= 0) m.splice(j, 1); spinLeaveNews(k, S.player, auto ? _t("לא הספקנו לבחור אמן בזמן") : _t("המשלחת החליטה להתמקד באירוויזיון הגדול"), true); if (!auto) save(); return `${D.ic} ${cname(S.player)} ${_t("לא משתתפת השנה ב")}${D.n.replace(/^ה/, '')}`; }
  const c = X.me.cands[+i]; X.me.st = 'in'; X.me.pick = +i;
  const m = spinMembers(k); if (!m.includes(S.player)) m.push(S.player);
  addNews('spin', S.player, `${D.ic} ${cname(S.player)} ${_t("שולחת את")} ${c.artist} ${heP(_t("ל"), D.n)}`, `${_t("השיר: \"")}${c.song}".`,
    [`${broadcaster(S.player)} ${_t("הודיע:")} ${c.artist} ${_t("ייצג/תייצג את")} ${cname(S.player)} ${heP(_t("ב"), D.n)}.`, `${_t("הסגנון:")} ${c.vibe}.`, Q(c.artist, pick([_t("אני מוכן/ה!"), _t("באים לנצח."), _t("זה כבוד ענק לייצג את המדינה.")])), social('hype', 2, { c: S.player })],
    { mine: true, tags: [D.tag, _t("המשלחת שלי")] });
  save(); return `🎤 ${c.artist} ${_t("ייצג/תייצג אותך")}`;
}
// בזמן ההגשות: מוודא שהשיר שלך בפנים (או בחוץ)
function spinMeCs(k, X, cs) {
  if (isEbu() || !X.me) return;
  const i = cs.indexOf(S.player);
  if (X.me.st === 'in' && i < 0) cs.push(S.player);
  if (X.me.st !== 'in' && i >= 0 && X.host !== S.player) cs.splice(i, 1);
}
function spinMeSub(k, X) {
  if (isEbu() || !X.me || X.me.st !== 'in') return;
  const s = X.subs.find(z => z.c === S.player), c = X.me.cands[X.me.pick]; if (!s) return;
  const lvl = typeof career === 'function' ? career().lvl : 1;
  Object.assign(s, { artist: c.artist, song: c.song, q: c.q + Math.min(4, lvl * .5), note: null, st: 'ok' });
  if (c.vibe.startsWith('💥')) s.q += rnd(-15, 15);
}
function spinMeResult(k, top) {
  const X = spinEd()[k], D = SPIN[k]; if (isEbu() || !X || !X.me || X.me.st !== 'in') return;
  const place = top.findIndex(t => t.c === S.player) + 1; if (!place) return;
  X.me.place = place; X.me.pts = top[place - 1].pts;
  const xp = place === 1 ? 150 : place <= 3 ? 90 : place <= 10 ? 45 : 20;
  if (typeof addXP === 'function') addXP(xp, `${D.n}${_t(": מקום")} ${place}`);
  if (place === 1 && typeof natSupport === 'function') natSupport(4);
  addNews('spin', S.player, place === 1 ? `${_t("🏆 ניצחון!")} ${cname(S.player)} ${_t("זוכה")} ${heP(_t("ב"), D.n)}!` : `${D.ic} ${cname(S.player)} ${_t("במקום")} ${place} ${heP(_t("ב"), D.n)}`, `${top[place - 1].artist} – ${top[place - 1].pts} ${_t("נקודות.")}`,
    [place === 1 ? _t("המשלחת שלך חוגגת – גביע ראשון בתחרות הזו!") : place <= 3 ? _t("מקום על הפודיום – הישג מצוין.") : place <= 10 ? _t("סיום מכובד בחלק העליון של הטבלה.") : _t("לא הערב שקיווינו לו. בשנה הבאה – חזרה חזקה יותר."),
      FACTS(_t("הערב שלך"), [[_t("מקום"), `${place} ${_t("מתוך")} ${top.length}`], [_t("נקודות"), top[place - 1].pts], [_t("ניסיון"), `+${xp} XP`]]), social(place <= 3 ? 'hype' : place <= 10 ? 'mix' : 'neg', 3, { c: S.player })],
    { mine: true, big: place <= 3, tags: [D.tag, _t("המשלחת שלי")] });
  if (typeof toast === 'function') toast(`${D.ic} ${cname(S.player)} ${_t("– מקום")} ${place} ${heP(_t("ב"), D.n)}!`, place <= 3 ? 'big' : '');
}
function spinMeTasks(t) {
  const P = spinEd();
  SPIN_KEYS.forEach(k => { const X = P[k]; if (X && X.me && X.me.st === 'ask') t.push({ id: 'spinMe_' + k, title: `${SPIN[k].ic} ${SPIN[k].n}${_t(": להשתתף? לבחור אמן")}`, deadline: X.me.deadline, page: 'spin' }); });
}
function spinCountryHTML() {
  if (isEbu() || !S.edition) return '';
  const P = spinEd(), open = SPIN_KEYS.filter(spinIsOpen); if (!open.length) return '';
  const asks = open.map(k => { const X = P[k], D = SPIN[k]; if (!X || !X.me || X.me.st !== 'ask') return '';
    return `<section class="card crisis now spin-me"><div class="crisis-h"><span class="ci">${D.ic}</span><div><div class="eyebrow">${esc(D.n)} ${_t("· עד שבוע")} ${X.me.deadline}</div><h3>${esc(cname(S.player))} ${_t("משתתפת? מי ייצג אותך?")}</h3><p>${esc(D.d)} ${X.host ? `${_t("התחרות ב")}${esc(cname(X.host))}${_t(", שבוע")} ${spinWhen(k)}.` : ''}</p></div></div>
      <div class="opt-grid">${X.me.cands.map((c, i) => `<button class="opt" data-act="spinMe" data-k="${k}" data-v="${i}"><b>${esc(c.artist)}</b><small>"${esc(c.song)}"</small><small>${esc(c.vibe)} · ${_t("הערכת מומחים:")} ⭐ ${c.show != null ? c.show : c.q}</small></button>`).join('')}
      <button class="opt" data-act="spinMe" data-k="${k}" data-v="-1"><b>${_t("🙅 לא השנה")}</b><small>${_t("לא משתתפים בתחרות הזו")}</small></button></div></section>`; }).join('');
  const rows = open.filter(spinVis).map(k => { const X = P[k], D = SPIN[k], me = X && X.me;
    const st = !X ? _t("עוד לא התחילה השנה") : X.status === 'live' ? `🔴 <a href="#spinlive/${k}">${_t("בשידור חי")}</a>` : X.status === 'done' ? (X.top && X.top[0] ? `🏆 ${flag(X.top[0].c)} ${esc(cname(X.top[0].c))}` : _t("בוטלה")) : X.host ? `🗓️ ${flag(X.host)} ${esc(cname(X.host))} ${_t("· שבוע")} ${spinWhen(k)}` : _t("⏳ בוחרים מארחת");
    const mine = !SPIN[k].pool().includes(S.player) ? `<span class="muted">${_t("המדינה שלך לא באזור")}</span>` : !me ? '' : me.st === 'in' ? (me.place ? `<b>${_t("מקום")} ${me.place}</b> (${me.pts})` : `🎤 ${esc(me.cands[me.pick].artist)}`) : me.st === 'out' ? `<span class="muted">${_t("לא משתתפת")}</span>` : `<span class="neg">${_t("מחכה להחלטה")}</span>`;
    return `<tr><td>${D.ic} ${esc(D.n)} ${spinEyeBtn(k)}</td><td>${st}</td><td>${mine}</td></tr>`; }).join('');
  return asks + `<section class="card spin-country"><h3>${_t("🌐 התחרויות הנוספות השנה")}</h3><p class="muted">${_t("ה-EBU מפעיל עוד תחרויות. אם המדינה שלך באזור – אפשר לשלוח אמן ולקבל ניסיון.")}</p>
    <table class="tbl"><tr><th>${_t("תחרות")}</th><th>${_t("מצב")}</th><th>${_t("אתה")}</th></tr>${rows}</table></section>`;
}
if (typeof dashExtras === 'function') {
  const _dashExtras3 = dashExtras;
  dashExtras = function () { return (isEbu() ? '' : spinSummaryHTML()) + _dashExtras3.apply(this, arguments); };
}

// ---------- פרסים אחרי כל תחרות ----------
function spinAwards(k, top) {
  const X = spinEd()[k], D = SPIN[k]; if (!X || top.length < 4) return;
  const rest = top.slice(1);
  const critics = rest.slice().sort((a, b) => (b.q || 0) - (a.q || 0))[0];
  const comp = pick(rest.slice(0, 8)), fans = pick(top.slice(0, 6)), style = pick(top);
  X.awards = [[_t("🎼 פרס המבקרים"), critics], [_t("✍️ פרס המלחינים"), comp], [_t("📱 פרס האוהדים ברשת"), fans], [_t("👗 פרס הסטייל"), style]].map(([n, t]) => ({ n, c: t.c, artist: t.artist }));
  addNews('spin', critics.c, `${_t("🏅 הפרסים של")} ${D.n}`, `${_t("חוץ מהזוכה – עוד")} ${X.awards.length} ${_t("פרסים חולקו.")}`,
    [_t("אחרי השידור חולקו הפרסים של הערב:"), LIST(X.awards.map(a => `${a.n}: ${cname(a.c)} – ${a.artist}`)), `${cname(critics.c)} ${pick([_t("לא ניצחה, אבל המבקרים בטוחים שהיא הייתה הכי טובה"), _t("קיבלה את פרס המבקרים – נחמה יפה"), _t("הרשימה את כל מי שמבין במוזיקה")])}.`, social('mix', 2, { c: critics.c })],
    { mine: isEbu() || X.awards.some(a => a.c === S.player), tags: [D.tag, _t("פרסים")] });
}

function onSpinMoreAction(a, b) {
  switch (a) {
    case 'spinCreateForm': spinCreateForm(b.dataset.v); return true;
    case 'spinCreate': { const r = spinCreate(b.dataset.v); if (r) { toast(r, 'big'); rerender(); } return true; }
    case 'spinDel': if (confirm(`${_t("למחוק את \"")}${SPIN[b.dataset.v].n}${_t("\"? כל ההיסטוריה שלה תימחק.")}`)) { toast(spinDelete(b.dataset.v)); rerender(); } return true;
    case 'spinMe': toast(spinMeDecide(b.dataset.k, +b.dataset.v), 'big'); rerender(); return true;
    case 'popStar': toast(popStarToggle(b.dataset.v), 'big'); rerender(); return true;
    case 'spinPromo': toast(spinPromo(b.dataset.k, b.dataset.v), 'big'); rerender(); return true;
  }
  return onSpinLiveAction(a, b);
}

// ===================== עמוד "תחרויות נוספות" בניווט העליון =====================
if (typeof navRoutes === 'function') {
  const _navRoutes = navRoutes;
  navRoutes = function () {
    const r = _navRoutes.apply(this, arguments).slice();
    if (r.some(x => x[0] === 'spin')) return r;
    const at = r.findIndex(x => x[0] === (isEbu() ? 'ebu' : 'news'));
    r.splice(at >= 0 ? at + 1 : r.length, 0, ['spin', _t("תחרויות נוספות"), '🌐']);
    return r;
  };
}
const spinNextUp = () => {
  const P = spinEd(), w = S.edition.week;
  return SPIN_KEYS.filter(k => spinIsOpen(k) && !(P[k] && P[k].status === 'done') && spinWhen(k) < w).sort((a, b) => spinWhen(b) - spinWhen(a))[0];
};
const spinPendingCount = () => getTasks().filter(t => t.page === 'spin').length;
// כרטיס קטן במטה ה-EBU / בלוח הבקרה שמפנה לעמוד
function spinSummaryHTML() {
  if (!S.edition) return '';
  const open = SPIN_KEYS.filter(spinIsOpen), nx = spinNextUp(), pend = spinPendingCount();
  if (!open.length && !isEbu()) return '';
  return `<section class="card spin-sum"><div class="card-head"><h3>${_t("🌐 התחרויות הנוספות")}</h3><a class="btn sm primary" href="#spin">${_t("לעמוד התחרויות ◂")}</a></div>
    <p>${open.length ? `${open.length} ${_t("תחרויות פעילות")}` : _t("אין תחרויות פעילות עדיין")}${nx ? ` ${_t("· הבאה בתור:")} ${SPIN[nx].ic} <b>${esc(SPIN[nx].n)}</b> ${_t("בעוד")} ${S.edition.week - spinWhen(nx)} ${_t("שבועות")}` : ''}${pend ? ` · <span class="neg">${pend} ${_t("החלטות מחכות לך")}</span>` : ''}</p>${open.filter(k => spinVis(k) && spinEd()[k] && spinEd()[k].status === 'live').map(k => `<div class="live-cta"><b>🔴 ${esc(SPIN[k].n)} ${_t("בשידור חי עכשיו!")}</b><a class="btn primary" href="#spinlive/${k}">${spinEd()[k].watch ? _t("👀 לצפות בשידור") : _t("📺 לשידור החי")}</a></div>`).join('')}</section>`;
}
// טבלת מדליות של כל התחרויות יחד
function spinMedals(keys) {
  const M = {};
  keys.forEach(k => (spinAll()[k] ? spinAll()[k].eds : []).forEach(x => (x.podium || [x.winner]).forEach((c, i) => { M[c] = M[c] || [0, 0, 0]; M[c][i]++; })));
  return Object.entries(M).sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1] || b[1][2] - a[1][2]);
}
const medalTable = rows => rows.length ? `<table class="tbl medal-tbl"><tr><th>#</th><th>${_t("מדינה")}</th><th>🥇</th><th>🥈</th><th>🥉</th></tr>${rows.slice(0, 12).map(([c, m], i) => `<tr class="${c === S.player ? 'me' : ''}"><td>${i + 1}</td><td>${flag(c)} ${esc(cname(c))}</td><td><b>${m[0]}</b></td><td>${m[1]}</td><td>${m[2]}</td></tr>`).join('')}</table>` : `<p class="muted">${_t("עוד אין מדליות – אחרי התחרות הראשונה הטבלה תתמלא.")}</p>`;

function renderSpinPage(arg) {
  if (arg && SPIN[arg]) return spinDetailHTML(arg);
  const E = S.edition, P = spinEd(), open = SPIN_KEYS.filter(spinIsOpen);
  const eds = SPIN_KEYS.reduce((n, k) => n + ((spinAll()[k] || { eds: [] }).eds.length), 0);
  const viewers = SPIN_KEYS.reduce((n, k) => n + (P[k] && P[k].viewers || 0), 0);
  const avgPop = open.length ? Math.round(open.reduce((n, k) => n + spinPop(k), 0) / open.length) : 0;
  const nx = spinNextUp();
  const head = `<div class="page-title"><h1>${_t("🌐 תחרויות נוספות")}</h1><p class="muted">${isEbu() ? _t("כאן מנהלים את כל התחרויות שמחוץ לאירוויזיון הגדול: פותחים, בוחרים מארחת, מאשרים הגשות, ממציאים תחרויות חדשות.") : _t("ה-EBU מפעיל עוד תחרויות. כאן רואים את כולן – ושולחים אליהן אמנים מהמדינה שלך.")}</p></div>
    <section class="card spin-stats"><div class="ss"><b>${open.length}</b><span>${_t("פעילות")}</span></div><div class="ss"><b>${eds}</b><span>${_t("מהדורות עד היום")}</span></div><div class="ss"><b>${Math.round(viewers * 10) / 10}M</b><span>${_t("צופים השנה")}</span></div><div class="ss"><b>${avgPop}</b><span>${_t("פופולריות ממוצעת")}</span></div>
      <div class="ss wide">${nx ? `${_t("⏭️ הבאה בתור:")} ${SPIN[nx].ic} <b>${esc(SPIN[nx].n)}</b> ${_t("· שבוע")} ${spinWhen(nx)} (${wkDate(spinWhen(nx))}${_t(") · בעוד")} <b>${E.week - spinWhen(nx)}</b> ${_t("שבועות")}` : _t("⏭️ אין עוד תחרויות השנה")}</div></section>`;
  const chips = spinHiddenHTML() + `<div class="spin-chips">${SPIN_KEYS.filter(spinVis).map(k => `<a class="cchip ${spinIsOpen(k) ? '' : 'muted'}" href="#spin/${k}">${SPIN[k].ic} ${esc(SPIN[k].n)}</a>`).join('')}</div>`;
  const medals = `<section class="card"><h3>${_t("🏅 טבלת המדליות – כל התחרויות הנוספות")}</h3>${medalTable(spinMedals(SPIN_KEYS))}</section>`;
  if (isEbu()) return head + chips + popRankHTML() + (typeof ebuCalendarHTML === 'function' ? ebuCalendarHTML() : '') + spinHTML() + medals;
  return head + chips + spinCountryHTML() + popRankHTML() + `<div class="grid g2">${medals}${spinMyRecordHTML()}</div>`;
}
function spinMyRecordHTML() {
  const rows = []; SPIN_KEYS.forEach(k => (spinAll()[k] ? spinAll()[k].eds : []).forEach(x => { const i = (x.podium || []).indexOf(S.player); if (x.winner === S.player || i >= 0) rows.push([x.year, k, i < 0 ? 0 : i]); }));
  return `<section class="card"><h3>${_t("⭐ ההישגים של")} ${esc(cname(S.player))}</h3>${rows.length ? `<ul class="rec-list">${rows.map(([y, k, i]) => `<li>${['🥇', '🥈', '🥉'][i]} ${y} · ${SPIN[k].ic} ${esc(SPIN[k].n)}</li>`).join('')}</ul>` : `<p class="muted">${_t("עוד אין מדליות. שלח אמנים לתחרויות – ואולי השנה זה יקרה.")}</p>`}</section>`;
}

// ---------- עמוד של תחרות אחת ----------
const SPIN_STAGES = [['🏟️', _t("מארחת ונושא"), X => X && X.host && X.theme], ['📺', _t("הכנות לשידור"), X => prepDone(X)], ['📝', _t("הגשות"), X => X && X.subs && !subsPending(X)], ['🎤', _t("חזרות"), X => X && (X.pv || X.status === 'live' || X.status === 'done')], ['🔴', _t("שידור חי"), X => X && X.status === 'done'], ['🏆', _t("התוצאות"), X => X && X.status === 'done']];
const SPIN_PROMO = { tv: [_t("📺 פרסומות בטלוויזיה"), 4, {}], social: [_t("📱 קמפיין ברשתות"), 7, { trust: -1 }], street: [_t("🎪 אירועי רחוב בכל אירופה"), 3, { trust: 1 }] };
function spinPromo(k, kind) {
  const a = spinAll()[k], D = SPIN[k], E = S.edition, P = SPIN_PROMO[kind]; if (!a || !P || !spinIsOpen(k)) return '';
  if (a.promoY === E.year) return _t("📣 כבר עשית קמפיין לתחרות הזו השנה");
  a.promoY = E.year; spinPopAdd(k, P[1], P[0]); ebuFx(P[2]);
  addNews('spin', null, `📣 ${D.n}: ${P[0].slice(3)}`, `${_t("ה-EBU מנסה למשוך עוד צופים.")}`, [`${_t("ה-EBU השיק קמפיין חדש ל")}${D.n.replace(/^ה/, '')}: ${P[0].slice(3)}.`, `${_t("הפופולריות של התחרות עלתה ל-")}${spinPop(k)}.`, social('hype', 2)], { mine: true, tags: ['EBU', D.tag] });
  save(); return `${_t("📣 הקמפיין יצא לדרך! פופולריות +")}${P[1]}`;
}
function popChart(a) {
  const pts = a.eds.slice().reverse().map(x => [x.year, x.pop]).filter(x => x[1] != null);
  if (pts.length < 2) return `<p class="muted">${_t("הגרף יופיע אחרי שתי מהדורות.")}</p>`;
  return `<div class="pop-chart">${pts.map(([y, p]) => `<div class="pc-col" title="${y}: ${p}"><i style="height:${p}%"></i><small>${String(y).slice(2)}</small></div>`).join('')}</div>`;
}
function spinDetailHTML(k) {
  const D = SPIN[k], a = spinAll()[k] || { eds: [] }, X = spinEd()[k], st = spinStatus(k), open = spinIsOpen(k), E = S.edition;
  const T = SPIN_ST[st], R = X && X.prep, pr = R && R.pres != null ? R.presOpts[R.pres] : null, th = X && X.theme ? D.themes.find(t => t[0] === X.theme) : null;
  const best = a.eds.length ? a.eds.reduce((m, x) => x.viewers > m.viewers ? x : m, a.eds[0]) : null;
  const head = `<a class="btn ghost sm" href="#spin">${_t("◂ כל התחרויות")}</a>
    <section class="card spin-hero"><span class="sh-ic">${D.ic}</span><div><div class="eyebrow">${open ? `${_t("🟢 פעילה מ-")}${a.open}` : `${T.ic} ${esc(T.n)}`}${D.custom ? _t(" · ✨ תחרות שלך") : ''}</div><h1>${esc(D.n)}</h1><p>${esc(D.d)}</p></div></section>
    <section class="card spin-stats"><div class="ss"><b>${a.eds.length}</b><span>${_t("מהדורות")}</span></div><div class="ss"><b>${a.open ? `${popNum(spinPop(k))} ${trendHTML(popTrend(k))}` : '–'}</b><span>${_t("פופולריות")}</span></div><div class="ss"><b>${a.open ? spinMembers(k).length : D.pool().length}</b><span>${a.open ? _t("מדינות חברות") : _t("מדינות אפשריות")}</span></div><div class="ss"><b>${best ? best.viewers + 'M' : '–'}</b><span>${_t("שיא צופים")}</span></div><div class="ss"><b>${D.size}</b><span>${_t("גודל מתוכנן")}</span></div></section>`;
  let year = '';
  if (open) {
    const done = SPIN_STAGES.map(s => !!s[2](X));
    year = `<section class="card"><h3>${_t("📅 העונה של")} ${E.year}</h3>
      <div class="stage-bar">${SPIN_STAGES.map((s, i) => `<div class="stg ${done[i] ? 'done' : (i === done.indexOf(false) ? 'now' : '')}"><span>${done[i] ? '✔' : s[0]}</span><small>${s[1]}</small></div>`).join('')}</div>
      <div class="hist-recs">${X && X.host ? `<span class="cchip">🏟️ ${flag(X.host)} ${esc(cname(X.host))}</span>` : `<span class="cchip">${_t("🏟️ מועמדויות בשבוע")} ${spinBidW(k)}</span>`}<span class="cchip">${_t("🗓️ שבוע")} ${spinWhen(k)} · ${wkDate(spinWhen(k))}</span>${th ? `<span class="cchip">🎨 ${esc(th[1])}</span>` : ''}${(D.autoQ || []).length ? `<span class="cchip">${_t("⭐ ישר לגמר:")} ${D.autoQ.map(c => `${flag(c)} ${esc(cname(c))}`).join(', ')}</span>` : ''}${R && R.city ? `<span class="cchip">🏙️ ${esc(R.city)}</span>` : ''}${R && R.venue != null ? `<span class="cchip">${SPIN_VENUES[R.venue][0]}</span>` : ''}${pr ? `<span class="cchip">🎙️ ${esc(pr.names)}</span>` : ''}${R && R.slogan ? `<span class="cchip">💬 "${esc(R.slogan)}"</span>` : ''}${R && R.vote ? `<span class="cchip">${esc(SPIN_VOTE[R.vote][0])}</span>` : ''}${X && X.subs ? `<span class="cchip">📝 ${X.subs.filter(s => s.st !== 'no').length} ${_t("שירים")}</span>` : ''}</div>
      ${X && X.status === 'live' ? `<div class="live-cta"><b>🔴 ${esc(D.n)} ${_t("בשידור חי עכשיו!")}</b><a class="btn primary big" href="#spinlive/${k}">${_t("📺 לשידור החי")}</a></div>` : ''}${spinAnnHTML(X)}${X && X.status === 'done' && X.top && X.top.length ? `<h4>${_t("🏆 התוצאות")}${X.live && X.live.sf.length ? ` · ${X.nCs} ${_t("מדינות, 2 חצאי גמר")}` : ''}</h4><ol class="pts-list">${X.top.slice(0, 10).map(t => `<li class="${t.c === S.player ? 'me' : ''}">${flag(t.c)} ${esc(cname(t.c))} – ${esc(t.artist)}, "${esc(t.song)}" <b>${t.pts}</b>${X.live && X.live.useJ && X.live.useT ? ` <small class="muted">⚖️${t.jury} · 📱${t.tele}</small>` : ''}</li>`).join('')}</ol>${X.live ? `<p><button class="btn ghost sm" data-act="slReplay" data-v="${k}">${_t("📺 לצפות שוב בשידור")}</button></p>` : ''}${X.awards ? `<div class="hist-recs">${X.awards.map(w => `<span class="cchip">${w.n.split(' ')[0]} ${flag(w.c)} ${esc(cname(w.c))}</span>`).join('')}</div>` : ''}${spinResultExtra(k, X)}` : ''}</section>`;
  }
  const manage = isEbu() ? `<section class="card"><h3>${_t("🛠️ ניהול")}</h3>${spinCardHTML(k)}${spinFmtHTML(k)}
    ${open ? `<h4>${_t("📣 קמפיין פרסום (פעם בשנה)")}</h4>${a.promoY === E.year ? `<p class="muted">${_t("✔ כבר עשית קמפיין השנה.")}</p>` : `<div class="opt-grid">${Object.entries(SPIN_PROMO).map(([id, p]) => `<button class="opt" data-act="spinPromo" data-k="${k}" data-v="${id}"><b>${p[0]}</b><small>${_t("פופולריות +")}${p[1]} ${ebuFxText(p[2])}</small></button>`).join('')}</div>`}` : ''}</section>` : '';
  const members = a.open ? `<section class="card"><h3>${_t("🌍 המדינות החברות (")}${spinMembers(k).length})</h3><div class="spin-mem">${spinMembers(k).map(c => `<span class="cchip ${c === S.player ? 'me' : ''}">${flag(c)} ${esc(cname(c))}</span>`).join('')}</div></section>` : '';
  const hist = `<section class="card"><h3>${_t("📜 ההיסטוריה")}</h3>${a.eds.length ? `<table class="tbl hist-tbl"><tr><th>${_t("שנה")}</th><th>${_t("מארחת")}</th><th>${_t("זוכה")}</th><th>${_t("שיר")}</th><th>${_t("נק'")}</th><th>${_t("צופים")}</th></tr>${a.eds.map(x => `<tr><td>${x.year}</td><td>${flag(x.host)} ${esc(x.city || cname(x.host))}</td><td>${flag(x.winner)} <b>${esc(cname(x.winner))}</b></td><td>${esc(x.artist)} – "${esc(x.song)}"</td><td>${x.pts}</td><td>${x.viewers}M</td></tr>`).join('')}</table>` : `<p class="muted">${_t("עוד לא התקיימה אף מהדורה.")}</p>`}</section>`;
  const tagged = S.news.filter(n => n.cat === 'spin' && (n.tags || []).includes(D.tag)).slice(0, 10);
  const news = `<section class="card"><h3>${_t("📰 כתבות על התחרות")}</h3>${tagged.length ? `<div class="linkbox">${tagged.map(n => `<a href="#news/${n.id}">${n.c ? flag(n.c) : `<span class="flag flag-x">${D.ic}</span>`}<span>${esc(n.title)}</span><em>${n.year}</em></a>`).join('')}</div>` : `<p class="muted">${_t("עוד אין כתבות.")}</p>`}</section>`;
  return head + popPanelHTML(k) + year + manage + `<div class="grid g2"><section class="card"><h3>${_t("🏅 טבלת המדליות")}</h3>${medalTable(spinMedals([k]))}</section><section class="card"><h3>${_t("📈 פופולריות בסוף כל מהדורה")}</h3>${popChart(a)}</section></div>` + members + hist + news;
}
