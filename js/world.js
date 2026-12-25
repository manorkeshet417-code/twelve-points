// ===== עולם: יצירת מדינה, ביטול ע"י המארחת, משברי משלחת, ייצוא/ייבוא שמירה =====

// ---------- מדינות שיצרת ----------
const CUSTOM_KEY = 'songcontest.custom';
const FLAG_PATTERNS = [['h3', _t("שלושה פסים אופקיים")], ['v3', _t("שלושה פסים אנכיים")], ['h2', _t("שני פסים")], ['cross', _t("צלב נורדי")], ['diag', _t("אלכסון")], ['circle', _t("עיגול במרכז")]];
function customList() { try { return JSON.parse(localStorage.getItem(CUSTOM_KEY)) || []; } catch (e) { return []; } }
function registerCustom(x) {
  if (CMAP[x.c]) return;
  const o = { c: x.c, n: x.n, r: x.r, cap: x.cap, cities: [x.cap, ...(x.cities || [])].filter(Boolean), custom: true, fl: x.fl };
  COUNTRIES.push(o); CMAP[x.c] = o;
  STRENGTH[x.c] = x.str;
  if (x.g && x.g.length) FRIEND_GROUPS.push([x.c, ...x.g]);
}
function loadCustom() { customList().forEach(registerCustom); if (S && S.customC) S.customC.forEach(registerCustom); }
function customFlag(c, cls = '') {
  const f = CMAP[c].fl || { p: 'h3', c: ['#ff2e88', '#ffffff', '#19e3ff'], e: '' };
  const [a, b, d] = f.c;
  const bg = {
    h3: `linear-gradient(${a} 0 33.3%, ${b} 33.3% 66.6%, ${d} 66.6%)`,
    v3: `linear-gradient(90deg, ${a} 0 33.3%, ${b} 33.3% 66.6%, ${d} 66.6%)`,
    h2: `linear-gradient(${a} 0 50%, ${b} 50%)`,
    cross: `linear-gradient(${a} 0 40%, ${b} 40% 60%, ${a} 60%)`,
    diag: `linear-gradient(135deg, ${a} 0 50%, ${b} 50%)`,
    circle: `radial-gradient(circle, ${b} 0 28%, ${a} 29%)`,
  }[f.p] || a;
  const extra = f.p === 'cross' ? `<i style="background:${b}"></i>` : '';
  return `<span class="flag cflag ${cls}" style="background:${bg}">${extra}${f.e ? `<em>${esc(f.e)}</em>` : ''}</span>`;
}
function createCountryModal() {
  const regs = Object.entries(REGION_NAMES);
  modal(`<h2>${_t("🌍 צור מדינה חדשה")}</h2><p class="muted">${_t("המדינה תופיע ברשימה, תוכל לשחק בה – והיא גם תתחרה כבוט במשחקים אחרים.")}</p>
    <div id="cfForm">
    <div class="cf-top"><div id="cfPrev" class="cf-prev"></div><div class="form-grid" style="flex:1">
      <div class="field"><label>${_t("שם המדינה")}</label><input id="cfName" class="input" placeholder="${_t("למשל: אטלנטיס")}" maxlength="28"></div>
      <div class="field"><label>${_t("עיר בירה")}</label><input id="cfCap" class="input" placeholder="${_t("למשל: פוסידוניה")}" maxlength="24"></div>
    </div></div>
    <div class="form-grid">
      <div class="field"><label>${_t("ערים נוספות (מופרדות בפסיק)")}</label><input id="cfCities" class="input" placeholder="${_t("עיר החוף, עיר ההרים")}"></div>
      <div class="field"><label>${_t("אזור בעולם")}</label><select id="cfReg" class="input">${regs.map(([k, n]) => `<option value="${k}" ${k === 'W' ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="field"><label>${_t("כמה המדינה חזקה במוזיקה?")}</label><select id="cfStr" class="input"><option value=".4">${_t("חלשה")}</option><option value=".6" selected>${_t("בינונית")}</option><option value=".8">${_t("חזקה")}</option><option value=".95">${_t("מעצמת מוזיקה")}</option></select></div>
      <div class="field"><label>${_t("מדינות שכנות (מצביעות זו לזו)")}</label><select id="cfFriends" class="input" multiple size="4">${COUNTRIES.filter(x => !x.custom).sort((a, b) => a.n.localeCompare(b.n, LOCALE)).map(x => `<option value="${x.c}">${esc(x.n)}</option>`).join('')}</select></div>
    </div>
    <h3>${_t("🏳️ הדגל")}</h3>
    <div class="form-grid">
      <div class="field"><label>${_t("תבנית")}</label><select id="cfPat" class="input">${FLAG_PATTERNS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></div>
      <div class="field"><label>${_t("צבעים")}</label><div class="cf-colors"><input type="color" id="cfC1" value="#ff2e88"><input type="color" id="cfC2" value="#ffffff"><input type="color" id="cfC3" value="#19e3ff"></div></div>
      <div class="field"><label>${_t("סמל (אימוג'י, לא חובה)")}</label><input id="cfEmoji" class="input" maxlength="4" placeholder="⭐ 🦁 🌙"></div>
    </div></div>
    <div class="modal-actions"><button class="btn primary" data-act="cfSave">${_t("צור את המדינה ✨")}</button><button class="btn ghost" data-act="close">${_t("לבטל")}</button></div>`);
  cfPreview();
}
function cfData() {
  const v = id => ($('#' + id) || {}).value || '';
  return { n: v('cfName').trim(), cap: v('cfCap').trim(), cities: v('cfCities').split(',').map(s => s.trim()).filter(Boolean).slice(0, 6), r: v('cfReg'), str: +v('cfStr') || .6,
    g: $$('#cfFriends option:checked').map(o => o.value).slice(0, 6), fl: { p: v('cfPat'), c: [v('cfC1'), v('cfC2'), v('cfC3')], e: v('cfEmoji').trim() } };
}
function cfPreview() {
  const el = $('#cfPrev'); if (!el) return;
  const d = cfData(); CMAP.__prev = { fl: d.fl };
  el.innerHTML = customFlag('__prev', 'hero') + `<b>${esc(d.n || _t("המדינה שלי"))}</b>`;
  delete CMAP.__prev;
}
document.addEventListener('input', ev => { if (ev.target.closest && ev.target.closest('#cfForm')) cfPreview(); });
document.addEventListener('change', ev => { if (ev.target.closest && ev.target.closest('#cfForm')) cfPreview(); });
function saveCustomCountry() {
  const d = cfData();
  if (!d.n) { toast(_t("תן שם למדינה"), 'err'); return null; }
  if (COUNTRIES.some(x => x.n === d.n)) { toast(_t("כבר יש מדינה בשם הזה"), 'err'); return null; }
  d.cap = d.cap || d.n;
  d.c = 'x' + Date.now().toString(36).slice(-5);
  const list = customList(); list.push(d); localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
  registerCustom(d);
  if (S) {
    S.customC = (S.customC || []).concat(d);
    const E = S.edition;
    if (E && !E.plan[d.c]) {
      const now = E.week > 30;
      E.plan[d.c] = makeBotPlan(d.c, now, now ? 'debut' : 'none', now ? E.week - 1 : null);
    }
    addNews('general', d.c, `${_t("🌍 נולדה מדינה חדשה:")} ${d.n}!`, `${_t("עם בירה ב")}${d.cap} ${_t("– ו")}${E && E.week > 30 ? _t(" כבר השנה היא רוצה להשתתף בתחרות!") : _t("חלום להגיע לתחרות.")}`,
      [`${d.n} ${_t("הכריזה על עצמה כמדינה עצמאית באזור")} ${REGION_NAMES[d.r]}.`, `${_t("הדבר הראשון שהממשלה החדשה עשתה? הגישה בקשה להצטרף ל-EBU.")}`, social('hype', 3, { c: d.c })], { big: true, breaking: true, tags: [_t("מדינה חדשה")] });
    save();
  }
  return d.c;
}
function deleteCustom(c) {
  localStorage.setItem(CUSTOM_KEY, JSON.stringify(customList().filter(x => x.c !== c)));
  const i = COUNTRIES.findIndex(x => x.c === c); if (i >= 0) COUNTRIES.splice(i, 1); delete CMAP[c];
}
function setupCustomHTML() {
  const list = customList();
  return `<div class="cf-bar"><button class="btn ghost" data-act="cfNew">${_t("🌍 צור מדינה חדשה")}</button>
    ${list.length ? `<span class="muted">${_t("המדינות שלך:")}</span> ${list.map(x => `<span class="cchip">${flag(x.c)}${esc(x.n)} <button class="x-btn" data-act="cfDel" data-v="${x.c}" title="${_t("מחק")}">✕</button></span>`).join('')}` : ''}</div>`;
}

// ---------- המארחת מבקשת לבטל ----------
const HC_REASONS = [
  { id: 'budget', n: _t("אין לנו תקציב לאירוח"), p: .45, move: .7 },
  { id: 'safety', n: _t("חשש ביטחוני"), p: .7, move: .35 },
  { id: 'venue', n: _t("אין אולם מתאים"), p: .5, move: .75 },
  { id: 'disaster', n: _t("משבר לאומי / אסון טבע"), p: .8, move: .4 },
  { id: 'nowant', n: _t("פשוט לא רוצים לארח"), p: .12, move: .6 },
];
const HC_ROUNDS = [
  { q: _t("ה-EBU מציע עזרה כספית ומומחים מכל אירופה. מה עונים?"), a: [['press', _t("הבעיה עמוקה יותר. אנחנו עומדים על הבקשה."), .1, -3], ['soft', _t("נשקול את ההצעה, אבל המצב קשה."), 0, 2], ['drop', _t("מקבלים את העזרה – ומבטלים את הבקשה."), 0, 4]] },
  { q: _t("המשלחות האחרות לוחצות על ה-EBU לא לבטל. מה עושים?"), a: [['press', _t("מפרסמים דו\"ח מפורט שמראה שאין ברירה."), .12, -2], ['soft', _t("מציעים לארח במתכונת מצומצמת."), -.05, 3], ['drop', _t("בסדר. נארח בכל זאת."), 0, 4]] },
  { q: _t("ישיבה אחרונה. ה-EBU שואל: ואם נעביר את התחרות למדינה אחרת?"), a: [['press', _t("עדיף לבטל לגמרי השנה."), .08, -2], ['move', _t("נסכים שמדינה אחרת תארח במקומנו."), .1, 1], ['drop', _t("לא – אנחנו נארח."), 0, 3]] },
];
function canHostCancel() { const E = S.edition; return E.host === S.player && !E.cancelled && E.week > 6 && !E.hostCancel; }
function startHostCancel(rid) {
  const E = S.edition, r = HC_REASONS.find(x => x.id === rid);
  E.hostCancel = { status: 'talks', reason: rid, p: r.p + ((ensureHost() || {}).prestige - 50) / 300, move: r.move, round: 0, roundWeek: E.week - 1, start: E.week };
  addNews('host', E.host, `💥 ${cname(E.host)} ${_t("מבקשת לבטל את")} ${edName()}!`, `${_t("הסיבה:")} ${r.n}${_t(". הדיונים עם ה-EBU מתחילים.")}`,
    [`${_t("בהודעה דרמטית ביקשה")} ${broadcaster(E.host)} ${_t("מה-EBU לבטל את התחרות השנה.")}`, `${_t("הנימוק הרשמי:")} ${r.n}.`, `${_t("ה-EBU הודיע שיקיים סדרת דיונים לפני שיחליט.")}`, H(_t("האוהדים בהלם")), social('neg', 5)], { mine: true, big: true, breaking: true, tags: [_t("ביטול"), _t("דיונים"), _t("מארחת")] });
  save();
}
function hostCancelTasks(t) {
  const E = S.edition, h = E.hostCancel;
  if (h && h.status === 'talks' && h.round < 3 && E.week <= h.roundWeek) t.push({ id: 'hcr', title: `${_t("🗣️ דיון עם ה-EBU על הביטול (סבב")} ${h.round + 1} ${_t("מתוך 3)")}`, deadline: h.roundWeek, from: h.roundWeek, page: 'hosting' });
}
function hostCancelAnswer(i) {
  const E = S.edition, h = E.hostCancel, R = HC_ROUNDS[h.round], [k, txt, dp, pres] = R.a[i];
  if (typeof applyFx === 'function') applyFx({ prestige: pres });
  if (k === 'drop') {
    h.status = 'withdrawn';
    addNews('host', E.host, `${cname(E.host)} ${_t("חוזרת בה: התחרות תתקיים!")}`, `${_t("אחרי")} ${h.round + 1} ${_t("סבבי דיונים – הבקשה לביטול בוטלה.")}`, [`"${txt}"`, social('hype', 4)], { mine: true, big: true, tags: [_t("ביטול"), _t("מארחת")] });
    save(); return 'withdrawn';
  }
  h.p = clamp(h.p + dp, 0.02, .95); if (k === 'move') h.move = Math.min(.95, h.move + .35); if (k === 'soft') h.move = Math.min(.95, h.move + .1);
  addNews('host', E.host, `${_t("סבב דיונים")} ${h.round + 1}: ${pick([_t("המתח עולה"), _t("אין הכרעה"), _t("ה-EBU עדיין מתלבט"), _t("הצדדים רחוקים")])}`, R.q, [Q(`${_t("נציג")} ${broadcaster(E.host)}`, txt), social('mix', 3)], { mine: true, tags: [_t("ביטול"), _t("דיונים")] });
  h.round++;
  if (h.round >= 3) { h.status = 'deciding'; h.decideWeek = E.week - 1; }
  else h.roundWeek = E.week - 1;
  save(); return null;
}
function hostCancelWeek(w) {
  const E = S.edition, h = E.hostCancel; if (!h || h.status !== 'deciding' || w !== h.decideWeek) return;
  if (!chance(h.p)) {
    h.status = 'rejected';
    if (typeof applyFx === 'function') applyFx({ prestige: -10, fans: -8 });
    addNews('host', E.host, `${_t("ה-EBU דוחה:")} ${cname(E.host)} ${_t("חייבת לארח!")}`, `${_t("אחרי שלושה סבבי דיונים – הבקשה לביטול נדחתה.")}`,
      [`${_t("\"הכללים ברורים. התחרות תתקיים כמתוכנן,\" נמסר מה-EBU.")}`, `${_t("ב")}${cname(E.host)} ${_t("יצטרכו לגייס את הכוחות – והיחסים עם ה-EBU נפגעו.")}`, social('neg', 4)], { mine: true, big: true, breaking: true, tags: [_t("ביטול"), _t("מארחת")] });
    return;
  }
  if (!hostFixed() && chance(h.move)) {
    const last = S.history[S.history.length - 1];
    const cands = (last ? last.top.map(t => t.c) : []).filter(c => c !== S.player && participants(true).includes(c));
    const to = cands[0] || pick(participants(true).filter(c => c !== S.player));
    h.status = 'moved'; h.to = to;
    playerTransferHost(to);
    addNews('host', to, `${_t("ה-EBU מחליט:")} ${edName()} ${_t("עובר ל")}${cname(to)}!`, `${cname(S.player)} ${_t("לא תארח –")} ${cname(to)} ${_t("קיבלה את האירוח ברגע האחרון.")}`,
      [`${_t("אחרי דיונים ארוכים, ה-EBU אישר את בקשת")} ${cname(S.player)} ${_t("– אבל לא ביטל את התחרות.")}`, `${_t("במקום זאת,")} ${cname(to)} ${_t("תארח.")}`, social('mix', 4)], { big: true, breaking: true, tags: [_t("ביטול"), _t("מארחת")] });
    return;
  }
  h.status = 'cancelled';
  const r = HC_REASONS.find(x => x.id === h.reason);
  E.cancelInfo = { r: `${_t("ביטול לבקשת")} ${cname(E.host)}`, d: `${cname(E.host)} ${_t("ביקשה לבטל (")}${r.n}${_t("), וה-EBU אישר אחרי שלושה סבבי דיונים.")}` };
  const last = S.history[S.history.length - 1];
  E.nextHost = (last ? last.top.map(t => t.c) : []).find(c => c !== S.player) || null;
  doCancel();
}
function hostCancelHTML() {
  const E = S.edition, h = E.hostCancel;
  if (!h && !canHostCancel()) return '';
  if (!h) return `<section class="card danger-zone"><h3>${_t("🚫 לבקש לבטל את המהדורה")}</h3><p class="muted">${_t("אפשר לבקש מה-EBU לבטל את התחרות. זה לא קורה מיד: יש 3 סבבי דיונים, וה-EBU יכול לאשר, לדחות – או להעביר את התחרות למדינה אחרת. בקשה שנדחית פוגעת ביוקרה.")}</p>
    <div class="form-grid"><div class="field"><label>${_t("הסיבה")}</label><select id="hcReason" class="input">${HC_REASONS.map(r => `<option value="${r.id}">${r.n}</option>`).join('')}</select></div></div>
    <button class="btn danger" data-act="hcStart">${_t("לפתוח בדיונים על ביטול")}</button></section>`;
  const R = h.status === 'talks' && HC_ROUNDS[h.round];
  const st = { talks: _t("🗣️ בדיונים"), deciding: _t("⏳ ה-EBU מחליט"), rejected: _t("❌ הבקשה נדחתה"), withdrawn: _t("↩️ חזרת בך"), moved: `${_t("✈️ התחרות עברה ל")}${cname(h.to || '')}`, cancelled: _t("🚫 בוטלה") }[h.status];
  return `<section class="card danger-zone"><div class="card-head"><h3>${_t("🚫 בקשת ביטול")}</h3><span class="tag red">${st}</span></div>
    <p class="muted">${_t("הסיבה:")} ${esc(HC_REASONS.find(r => r.id === h.reason).n)} ${_t("· סבב")} ${Math.min(h.round + 1, 3)} ${_t("מתוך 3")}</p>
    ${R ? (E.week <= h.roundWeek ? `<p><b>${esc(R.q)}</b></p><div class="opt-grid">${R.a.map((a, i) => `<button class="opt" data-act="hcAns" data-v="${i}"><b>${esc(a[1])}</b></button>`).join('')}</div>` : `<p class="muted">${_t("הסבב הבא יתקיים בשבוע")} ${h.roundWeek}.</p>`) : ''}
    ${h.status === 'deciding' ? `<p>${_t("ה-EBU יפרסם את ההחלטה בשבוע")} ${h.decideWeek}.</p>` : ''}</section>`;
}

// ---------- משברים של המשלחת ----------
const DELEG_EVENTS = [
  { id: 'sick', ic: '🤒', n: _t("האמן חולה"), d: _t("שפעת קשה – והקול לא במיטבו."), o: [[_t("מנוחה מוחלטת ומאמן קולי"), 0, .5, _t("הקול חזר!")], [_t("להמשיך כרגיל, לא מוותרים"), -1, .8, _t("הקהל העריך את המסירות")], [_t("לבטל את כל הראיונות"), .5, -.8, _t("האוהדים קצת מאוכזבים")]] },
  { id: 'leak', ic: '🕵️', n: _t("השיר דלף לרשת"), d: _t("גרסה לא גמורה של השיר הופיעה ביוטיוב."), o: [[_t("לשחרר את הגרסה הרשמית עכשיו"), 0, 1, _t("הגרסה הרשמית שברה שיאים")], [_t("תביעה משפטית"), .3, -.6, _t("הרשתות כועסות")], [_t("להתעלם"), 0, 0, _t("הסערה שככה")]] },
  { id: 'plag', ic: '⚖️', n: _t("טענות להעתקה"), d: _t("מוזיקאי טוען שהפזמון שלכם דומה לשיר שלו."), o: [[_t("לשנות את המנגינה"), 1.2, -.4, _t("השופטים מעריכים את המקצועיות")], [_t("להכחיש בתוקף"), 'risk', 0, ''], [_t("לפרסם את הדמו המקורי כהוכחה"), .8, .3, _t("ההוכחה שכנעה את כולם")]] },
  { id: 'photos', ic: '📸', n: _t("תמונות מביכות ברשת"), d: _t("תמונות ישנות של האמן ממסיבה הופיעו בכל מקום."), o: [[_t("התנצלות רשמית"), .4, -.2, _t("סיפור נסגר")], [_t("לצחוק על זה בסרטון"), -.3, 1.3, _t("הסרטון הפך לוויראלי")], [_t("שתיקה"), 0, -.6, _t("השמועות ממשיכות")]] },
  { id: 'fanwar', ic: '🔥', n: _t("מלחמת מעריצים"), d: _t("המעריצים שלכם ושל מדינה אחרת רבים ברשתות."), o: [[_t("להרגיע ולבקש כבוד הדדי"), .8, 0, _t("כולם אוהבים אתכם")], [_t("לשפוך שמן על המדורה"), -1, 1.4, _t("הדרמה הביאה המון קולות")], [_t("להתעלם"), 0, 0, _t("זה נרגע לבד")]] },
  { id: 'costume', ic: '👗', n: _t("התלבושת נהרסה"), d: _t("התלבושת המרכזית נקרעה בחזרה האחרונה."), o: [[_t("מעצב-על בטיסה דחופה"), .6, .6, _t("התלבושת החדשה מדהימה")], [_t("תלבושת פשוטה"), .3, -.5, _t("פחות נוצץ")], [_t("לתפור לבד בלילה"), 'risk', 0, '']] },
];
function delegEventsWeek(w) {
  const E = S.edition, e = E.entries[S.player];
  if (!playerIn() || !e || !e.song || E.cancelled) return;
  if (!E.dEv) { E.dEv = shuffle(DELEG_EVENTS).slice(0, 2).map(d => ({ id: d.id, week: ri(2, Math.max(2, Math.min(w - 1, 24))), done: false })); }
  E.dEv.forEach(ev => { if (ev.week === w && !ev.done) { const d = DELEG_EVENTS.find(x => x.id === ev.id); addNews('songs', S.player, `${d.ic} ${d.n}${_t(": משבר במשלחת של")} ${cname(S.player)}`, d.d, [d.d, _t("המשלחת צריכה להחליט מה עושים."), social('neg', 3, { c: S.player })], { mine: true, breaking: true, tags: [_t("משבר"), _t("המשלחת שלך")] }); } });
}
function delegTasks(t) {
  const E = S.edition; if (!E.dEv || E.week <= 0) return;
  E.dEv.forEach(ev => { if (!ev.done && E.week <= ev.week) t.push({ id: 'dev_' + ev.id, title: `${DELEG_EVENTS.find(d => d.id === ev.id).ic} ${_t("משבר במשלחת:")} ${DELEG_EVENTS.find(d => d.id === ev.id).n}`, deadline: ev.week, from: ev.week, page: 'delegation' }); });
}
function delegAnswer(id, i) {
  const E = S.edition, ev = E.dEv.find(x => x.id === id), d = DELEG_EVENTS.find(x => x.id === id), [n, j0, t0, good] = d.o[i];
  let j = j0, t = t0, res = good;
  if (j0 === 'risk') { const ok = chance(.5); j = ok ? .8 : -2; t = ok ? .5 : -1; res = ok ? _t("ההימור הצליח!") : _t("ההימור נכשל – וזה כואב"); }
  ensurePromo(); E.my.boost.jury += j; E.my.boost.tele += t; ev.done = true; ev.choice = i;
  addNews('songs', S.player, `${d.ic} ${cname(S.player)} ${_t("מגיבה למשבר (")}${d.n}): ${n}`, res, [`${_t("המשלחת החליטה:")} ${n}.`, res + '.', social(j + t >= 0 ? 'hype' : 'neg', 3, { c: S.player })], { mine: true, tags: [_t("משבר"), _t("המשלחת שלך")] });
  save(); return { j, t, res };
}
function delegEventsHTML() {
  const E = S.edition; if (!E.dEv) return '';
  const open = E.dEv.filter(ev => !ev.done && E.week <= ev.week);
  return open.map(ev => { const d = DELEG_EVENTS.find(x => x.id === ev.id); return `<section class="card crisis now"><div class="crisis-h"><span class="ci">${d.ic}</span><div><div class="eyebrow">${_t("🚨 משבר במשלחת")}</div><h3>${esc(d.n)}</h3><p>${esc(d.d)}</p></div></div>
    <div class="opt-grid">${d.o.map((o, i) => `<button class="opt" data-act="devAns" data-v="${ev.id}" data-i="${i}"><b>${esc(o[0])}</b>${o[1] === 'risk' ? `<small class="neg">${_t("הימור")}</small>` : ''}</button>`).join('')}</div></section>`; }).join('');
}

// ---------- ייצוא / ייבוא שמירה ----------
function exportSave() {
  const blob = new Blob([JSON.stringify({ app: 'songcontest', v: 1, S, custom: customList() })], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `song-contest-${S.player}-${S.edition.year}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function importSave(file) {
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const d = JSON.parse(rd.result);
      if (d.app !== 'songcontest' || !d.S || !d.S.player || !d.S.edition) throw new Error('bad');
      if (d.custom) { const have = customList(), ids = new Set(have.map(x => x.c)); d.custom.forEach(x => { if (!ids.has(x.c)) have.push(x); }); localStorage.setItem(CUSTOM_KEY, JSON.stringify(have)); }
      S = d.S; loadCustom(); save(); closeModal(); go('dash'); render(); toast(_t("📂 המשחק נטען!"), 'big');
    } catch (e) { toast(_t("הקובץ לא תקין"), 'err'); }
  };
  rd.readAsText(file);
}
function menuHTML() {
  return `<h2>${_t("⚙ הגדרות")}</h2><p class="muted">${_t("המשחק נשמר אוטומטית בדפדפן. כדאי לשמור גם קובץ גיבוי.")}</p>
    <div class="menu-list">
      <div class="opt lang-opt"><b>🌐 ${IS_EN ? 'Language' : 'שפה'}</b><div class="seg">${langButtons()}</div></div>
      ${S && typeof ebuNameHTML === 'function' ? `<div class="opt lang-opt"><b>${_t("🏷️ השם של איגוד השידור")}</b><small>${_t("במקום EBU – כל שם שבא לך")}</small><div class="seg">${ebuNameHTML()}</div></div>` : ''}
      ${S && typeof dualPickHTML === 'function' && canSwitchRole() ? `<div class="opt lang-opt"><b>${_t("🎤 המדינה שלי (ביחד עם ה-EBU)")}</b><small>${_t("את/ה גם ה-EBU וגם המשלחת שלה – בלי להחליף תפקיד")}</small><div class="seg">${dualPickHTML()}</div></div>` : ''}
      ${S && typeof canSwitchRole === 'function' && canSwitchRole() ? `<button class="opt" data-act="roleOpen"><b>${_t("🔄 החלפת תפקיד")}</b><small>${_t("להפוך למשלחת של מדינה ולחזור להיות ה-EBU")}</small></button>` : ''}
      ${S ? `<div class="opt lang-opt"><b>📌 ${_t("המדינה שתמיד משתתפת")}</b><small>${_t("באירוויזיון הגדול ובעוד 4 תחרויות נוספות")}</small><div class="seg">${alwaysInPickHTML()}</div></div>` : ''}
      <button class="opt" data-act="exportSave"><b>${_t("💾 שמור קובץ גיבוי")}</b><small>${_t("הורדת המשחק כקובץ למחשב")}</small></button>
      <label class="opt"><b>${_t("📂 טען משחק מקובץ")}</b><small>${_t("בחר קובץ גיבוי שהורדת")}</small><input type="file" id="importFile" accept=".json" hidden></label>
      <button class="opt" data-act="cfNew"><b>${_t("🌍 צור מדינה חדשה")}</b><small>${_t("תצטרף לעולם של המשחק")}</small></button>
    </div>
    <div class="modal-actions"><button class="btn danger" data-act="resetAsk">${_t("משחק חדש (מחיקת השמירה)")}</button><button class="btn ghost" data-act="close">${_t("סגור")}</button></div>`;
}
document.addEventListener('change', ev => { if (ev.target.id === 'importFile' && ev.target.files[0]) importSave(ev.target.files[0]); });

function worldWeek(w) { hostCancelWeek(w); delegEventsWeek(w); }
function worldTasks(t) { hostCancelTasks(t); delegTasks(t); }
function onWorldAction(a, b) {
  switch (a) {
    case 'cfNew': createCountryModal(); return true;
    case 'cfSave': { const c = saveCustomCountry(); if (!c) return true; closeModal(); sfx.play('fanfare'); toast(`🌍 ${esc(cname(c))} ${_t("נוצרה!")}`, 'big'); if (!S) { setupState.pick = c; $('#app').innerHTML = renderSetup(); } else rerender(); return true; }
    case 'cfDel': deleteCustom(b.dataset.v); if (setupState.pick === b.dataset.v) setupState.pick = null; $('#app').innerHTML = renderSetup(); return true;
    case 'hcStart': startHostCancel($('#hcReason').value); toast(_t("💥 הבקשה לביטול נשלחה ל-EBU")); rerender(); return true;
    case 'hcAns': { const r = hostCancelAnswer(+b.dataset.v); toast(r === 'withdrawn' ? _t("↩️ חזרת בך – התחרות תתקיים") : _t("🗣️ הדיון נמשך…")); rerender(); return true; }
    case 'devAns': { const r = delegAnswer(b.dataset.v, +b.dataset.i); sfx.play(r.j + r.t >= 0 ? 'good' : 'bad'); toast(`${esc(r.res)} ${_t("(שופטים")} ${r.j >= 0 ? '+' : ''}${r.j.toFixed(1)}${_t(", קהל")} ${r.t >= 0 ? '+' : ''}${r.t.toFixed(1)})`, r.j + r.t >= 0 ? '' : 'err'); rerender(); return true; }
    case 'exportSave': exportSave(); toast(_t("💾 הקובץ ירד למחשב")); return true;
  }
  return false;
}
