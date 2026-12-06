// ===== לכתוב חדשות בעצמך: טופס, תצוגה מקדימה, עריכה ומחיקה =====
NEWS_CATS.user = { n: _t("כתבות שלי"), icon: '✍️' };

// ---------- בלוקים עם נתונים אמיתיים מהמשחק ----------
function nwOddsBlock() {
  const o = (S.edition.odds || []).slice(0, 6); if (!o.length) return NOTE(_t("ההימורים עוד לא נפתחו – הם ייפתחו כשיהיו שירים. בינתיים אפשר לכתוב תחזית משלך."));
  return FACTS(_t("המקומות הראשונים בהימורים עכשיו"), o.map((x, i) => [`${i + 1}. ${cname(x.c)}`, `${x.chance}%`]));
}
function nwRelatedBlock(c) {
  const ids = S.news.filter(n => !n.own && (!c || n.c === c)).slice(0, 4).map(n => n.id);
  return ids.length ? LINKS(ids) : null;
}
function nwPollBlock(line) {
  const [qq, ...opts] = line.replace(/^\?\s*/, '').split('|').map(s => s.trim()).filter(Boolean);
  if (!qq || opts.length < 2) return null;
  const r = seeded(hashStr('poll' + line));
  const rows = opts.slice(0, 8).map(o => { const cc = COUNTRIES.find(x => cname(x.c) === o); return [o, 50 + Math.floor(r() * 900), cc ? cc.c : null]; });
  return POLL(qq, rows, rows.reduce((a, x) => a + x[1], 0) * 7);
}
function nwHistoryBlock(c) {
  if (!c || !CMAP[c]) return null;
  const rows = S.history.slice(-6).reverse().map(h => { const i = h.top.findIndex(t => t.c === c); return [String(h.year), !h.participants.includes(c) ? _t("לא השתתפה") : i >= 0 ? `${_t("מקום")} ${i + 1}` : _t("לא עלתה לגמר")]; });
  return rows.length ? FACTS(`${cname(c)} ${_t("בשנים האחרונות")}`, rows) : null;
}

// טקסט חופשי → פסקאות. "## " = כותרת, "- " = רשימה, "> טקסט — מי" = ציטוט, "!! " = משפט מודגש
// "? שאלה | א | ב" = סקר, "@נתונים" "@הימורים" "@היסטוריה" "@קשורות" = קופסאות עם נתונים אמיתיים
function parseUserBody(txt, c) {
  const out = [];
  for (const chunk of String(txt || '').replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = chunk.split('\n').map(l => l.trim()).filter(Boolean); if (!lines.length) continue;
    let para = [];
    const flush = () => { if (para.length) { out.push(para.join(' ')); para = []; } };
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      if (/^##\s*/.test(l)) { flush(); out.push(H(l.replace(/^##\s*/, ''))); }
      else if (/^[-•*]\s+/.test(l)) { flush(); const items = []; while (i < lines.length && /^[-•*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^[-•*]\s+/, '')); i--; out.push(LIST(items)); }
      else if (/^>\s*/.test(l)) { flush(); const [t, who] = l.replace(/^>\s*/, '').split(/\s[—–-]\s(?=[^—–-]+$)/); out.push(Q(who ? who.trim() : _t("מקור"), t.replace(/^["״]|["״]$/g, '').trim())); }
      else if (/^!!\s*/.test(l)) { flush(); out.push(PULL(l.replace(/^!!\s*/, ''), '')); }
      else if (/^\?\s*.+\|/.test(l)) { flush(); const p = nwPollBlock(l); if (p) out.push(p); }
      else if (/^@(נתונים|הימורים|היסטוריה|קשורות|data|odds|history|related)\s*$/i.test(l)) {
        flush(); const w = { נתונים: "f", data: "f", הימורים: "o", odds: "o", היסטוריה: "h", history: "h" }[l.slice(1).trim().toLowerCase()] || "r";
        const b = w === "f" ? (c && CMAP[c] ? countryFacts(c) : null) : w === "o" ? nwOddsBlock() : w === "h" ? nwHistoryBlock(c) : nwRelatedBlock(c);
        if (b) out.push(b);
      }
      else para.push(l);
    }
    flush();
  }
  return out;
}

const _nwVal = id => { const e = document.getElementById(id); return e ? (e.type === 'checkbox' ? e.checked : e.value) : ''; };

// ---------- סרגל עיצוב: לוחצים ומקבלים את הסימן בלי לזכור ----------
const NW_TOOLS = [
  ['## ', _t("🔠 כותרת"), _t("כותרת ביניים")], ['- ', _t("• רשימה"), _t("שורה ברשימה")], ['> ', _t("💬 ציטוט"), _t("ציטוט – אחרי המשפט כותבים \" — \" ואת השם")],
  ['!! ', _t("❗ מודגש"), _t("משפט גדול ומודגש")], [_t("? מי תנצח? | "), _t("📊 סקר"), _t("סקר: שאלה ואז אפשרויות מופרדות ב-|")],
  [_t("@נתונים"), _t("📌 כרטיס מדינה"), _t("כרטיס עם נתונים אמיתיים על המדינה שבחרת")], [_t("@הימורים"), _t("📈 הימורים"), _t("טבלת ההימורים של עכשיו")],
  [_t("@היסטוריה"), _t("🏛️ היסטוריה"), _t("איך למדינה הלך בשנים האחרונות")], [_t("@קשורות"), _t("🔗 כתבות קשורות"), _t("קישורים לכתבות אחרות על המדינה")],
];
function nwInsert(i) {
  const ta = document.getElementById('nwBody'), [mark] = NW_TOOLS[i]; if (!ta) return;
  const s = ta.selectionStart, e = ta.selectionEnd, v = ta.value, sel = v.slice(s, e);
  const before = v.slice(0, s), pre = before && !before.endsWith('\n\n') ? (before.endsWith('\n') ? '\n' : '\n\n') : '';
  const block = /^@/.test(mark) ? mark : mark + (sel || (mark === '> ' ? _t("המשפט — מי אמר") : ''));
  ta.value = before + pre + block + '\n\n' + v.slice(e);
  const cur = (before + pre + block).length; ta.focus(); ta.setSelectionRange(cur, cur);
  ta.dispatchEvent(new Event('input', { bubbles: true }));
}

// ---------- תבניות: כתבה מוכנה עם שמות ונתונים אמיתיים ----------
function nwTemplates(c) {
  const E = S.edition, e = c && E.entries[c] || {}, cn = c ? cname(c) : _t("המדינה");
  const art = e.revealedArtist && e.artist ? e.artist : _t("האמן/ית"), song = e.revealedSong && e.song ? e.song : _t("השיר");
  const r = c ? oddsRank(c) : null, who = c && CMAP[c] ? hodName(c) : _t("ראש המשלחת");
  return {
    reveal: { n: _t("🎵 חשיפת שיר"), title: `${cn} ${_t("חושפת: \"")}${song}"`, lead: `${art} ${_t("ייצג/תייצג את")} ${cn} ${_t("ב")}${edName()} ${_t("עם \"")}${song}".`,
      body: `${_t("השיר החדש של")} ${art} ${_t("יצא היום, והתגובות כבר מגיעות.\n\n## על השיר\nכתבו כאן איך השיר נשמע ומה מיוחד בו.\n\n> אנחנו מאמינים בשיר הזה עד הסוף —")} ${who}${_t("\n\n@נתונים\n\n? מה דעתך על \"")}${song}${_t("\"? | אהבתי | בסדר | לא בשבילי")}` },
    interview: { n: _t("🎙️ ראיון"), title: `${art}${_t(": \"אני מוכן/ה לבמה\"")}`, lead: `${_t("שיחה עם")} ${art} ${_t("לקראת")} ${edName()}.`,
      body: `${_t("ישבנו עם")} ${art} ${_t("לשיחה על ההכנות.\n\n## איך הכל התחיל\n> כתבו כאן תשובה —")} ${art}${_t("\n\n## הלחץ לפני ההופעה\n> כתבו כאן תשובה —")} ${art}${_t("\n\n!! משפט אחד מהראיון שהכי תפס אותך")}` },
    rumor: { n: _t("🕵️ שמועה"), title: `${_t("שמועה:")} ${cn} ${_t("מתכננת הפתעה")}`, lead: `${_t("לפי מקורות,")} ${cn} ${_t("מכינה משהו שאף אחד לא מצפה לו.")}`,
      body: `${_t("שמענו מכמה מקורות שקורה משהו מאחורי הקלעים.\n\n> אני לא יכול/ה לאשר ולא להכחיש —")} ${who}${_t("\n\n- מה שאנחנו יודעים\n- מה שעוד לא ברור\n\n@קשורות")}` },
    odds: { n: _t("📈 ניתוח הימורים"), title: r ? `${cn} ${_t("במקום")} ${r} ${_t("בהימורים – זה מספיק?")}` : `${_t("מי באמת מובילה בהימורים?")}`, lead: `${_t("בדקנו את המספרים")} ${weeksTxt()}.`,
      body: `${_t("@הימורים\n\n## מה המספרים אומרים\nכתבו כאן את הניתוח שלך.\n\n@היסטוריה\n\n? מי תנצח? |")} ${nwTopNames(c).join(' | ')}` },
    opinion: { n: _t("✍️ טור דעה"), title: `${_t("דעה: למה")} ${cn} ${_t("חייבת לשנות כיוון")}`, lead: `${_t("טור אישי על")} ${cn} ${_t("ו")}${edName()}.`,
      body: `${_t("אני עוקב/ת אחרי")} ${cn} ${_t("כבר הרבה שנים, ומשהו צריך להשתנות.\n\n## הבעיה\nכתבו כאן.\n\n## מה הייתי עושה\n- רעיון ראשון\n- רעיון שני\n\n!! המשפט הכי חזק בטור")}` },
  };
}
// 3 מדינות לסקר: מובילות ההימורים, או המדינה שלך + מדינות גדולות
function nwTopNames(c) {
  const o = (S.edition.odds || []).slice(0, 3).map(x => x.c);
  const base = o.length ? o : [c, S.player, ...participants()].filter((x, i, a) => x && CMAP[x] && a.indexOf(x) === i).slice(0, 3);
  return base.map(cname);
}
const weeksTxt = () => S.edition.week > 0 ? `${S.edition.week} ${_t("שבועות לפני התחרות")}` : _t("אחרי התחרות");
function nwTemplate(k) {
  const t = nwTemplates(_nwVal('nwCountry'))[k]; if (!t) return;
  const has = _nwVal('nwBody').trim() || _nwVal('nwTitle').trim();
  if (has && !confirm(_t("התבנית תחליף את מה שכתבת. להמשיך?"))) return;
  [['nwTitle', t.title], ['nwLead', t.lead], ['nwBody', t.body]].forEach(([i, v]) => { document.getElementById(i).value = v; });
  document.getElementById('nwBody').dispatchEvent(new Event('input', { bubbles: true }));
}

// ---------- טיוטה נשמרת לבד ----------
let _nwDraftT = 0;
function nwSaveDraft() {
  if (!document.getElementById('nwTitle') || document.querySelector('[data-act="nwPublish"]').dataset.v) return;
  S.nwDraft = { title: _nwVal('nwTitle'), lead: _nwVal('nwLead'), body: _nwVal('nwBody'), c: _nwVal('nwCountry'), cat: _nwVal('nwCat'), k: _nwVal('nwSpin'), tags: _nwVal('nwTags') };
  if (!S.nwDraft.title && !S.nwDraft.body) delete S.nwDraft;
  clearTimeout(_nwDraftT); _nwDraftT = setTimeout(() => { save(); const d = document.getElementById('nwDraftMsg'); if (d) d.textContent = S.nwDraft ? _t("📝 הטיוטה נשמרה") : ''; }, 700);
}
// כמה הכתבה "מוכנה": אורך, ציטוט, נתונים/סקר, פתיח
function nwScore() {
  const b = parseUserBody(_nwVal('nwBody'), _nwVal('nwCountry'));
  const words = [_nwVal('nwLead'), ...b.map(x => typeof x === 'string' ? x : blockText(x))].join(' ').split(/\s+/).filter(Boolean).length;
  return Math.min(100, Math.round(Math.min(words, 180) / 3) + (_nwVal('nwLead').trim() ? 10 : 0) + (b.some(x => x && x.t === 'quote') ? 12 : 0) + (b.some(x => x && (x.t === 'facts' || x.t === 'poll')) ? 12 : 0) + (b.length > 3 ? 6 : 0));
}
function nwCountHTML() {
  const b = parseUserBody(_nwVal('nwBody'), _nwVal('nwCountry'));
  const words = [_nwVal('nwLead'), ...b.map(x => typeof x === 'string' ? x : blockText(x))].join(' ').split(/\s+/).filter(Boolean).length;
  const tips = [];
  if (!_nwVal('nwLead').trim()) tips.push(_t("כדאי להוסיף פתיח"));
  if (!b.some(x => x && x.t === 'quote')) tips.push(_t("ציטוט מחיה את הכתבה"));
  if (!b.some(x => x && (x.t === 'facts' || x.t === 'poll'))) tips.push(_t("אפשר להוסיף נתונים או סקר"));
  if (!_nwVal('nwCountry') && /@(נתונים|היסטוריה|data|history)/i.test(_nwVal('nwBody'))) tips.push(_t("כרטיס מדינה והיסטוריה צריכים מדינה"));
  const score = nwScore();
  return `<span>✏️ ${words} ${_t("מילים · ⏱️")} ${Math.max(1, Math.round(words / 180))} ${_t("דק' קריאה")}</span><span class="nw-score" title="${_t("כמה הכתבה מוכנה")}">${score >= 80 ? '🔥' : score >= 45 ? '👍' : '🌱'} ${score}%</span>${tips.length ? `<small class="muted">💡 ${tips[0]}</small>` : ''}`;
}

function renderWrite(id) {
  const edit = /^edit-/.test(id || '') ? S.news.find(n => n.id === +id.slice(5) && n.own) : null;
  const d = !edit && S.nwDraft ? S.nwDraft : null;
  const spins = typeof SPIN_KEYS !== 'undefined' ? SPIN_KEYS.filter(k => SPIN[k]) : [];
  // v = הערכים שממלאים את הטופס: כתבה שעורכים, טיוטה, או ריק
  const v = edit ? { title: edit.title, lead: edit.lead, body: (edit.raw || {}).body || '', c: edit.c || '', cat: edit.cat, k: (edit.raw || {}).k || '', author: edit.author, tags: (edit.tags || []).filter(t => !spins.some(k => SPIN[k].tag === t)).join(', '), breaking: edit.breaking, big: edit.big }
    : d ? { ...d, cat: d.cat || 'user', author: S.penName || '' }
    : { title: '', lead: '', body: '', c: S.player && CMAP[S.player] ? S.player : '', cat: 'user', k: '', author: S.penName || '', tags: '' };
  const cs = COUNTRIES.slice().sort((a, b) => cname(a.c).localeCompare(cname(b.c), LOCALE));
  const mine = S.news.filter(n => n.own);
  const totalViews = mine.reduce((a, n) => a + (n.views || 0), 0);
  setTimeout(() => { const p = document.getElementById('nwPreview'); if (p) p.innerHTML = nwPreviewHTML(); const k = document.getElementById('nwCount'); if (k) k.innerHTML = nwCountHTML(); }, 0);
  return `<a class="btn ghost sm" href="#news">${_t("◂ חזרה לחדשות")}</a>
  <div class="page-title"><h1>${edit ? _t("✏️ לערוך את הכתבה") : _t("✍️ לכתוב כתבה")}</h1></div>
  <div class="write-layout">
  <section class="card write-form">
    ${edit ? '' : `<div class="nw-tpl"><b>${_t("⚡ להתחיל מתבנית:")}</b>${Object.entries(nwTemplates(v.c)).map(([k, t]) => `<button class="btn ghost sm" data-act="nwTpl" data-v="${k}">${t.n}</button>`).join('')}</div>`}
    <label>${_t("כותרת *")}<input id="nwTitle" class="input" maxlength="120" placeholder="${_t("למשל: ישראל חושפת את השיר!")}" value="${esc(v.title)}"></label>
    <label>${_t("פתיח")} <small class="muted">${_t("(משפט אחד שמסביר מה קרה)")}</small><input id="nwLead" class="input" maxlength="220" value="${esc(v.lead)}"></label>
    <label>${_t("הכתבה עצמה")}</label>
    <div class="nw-tools">${NW_TOOLS.map(([, t, tip], i) => `<button class="btn ghost sm" data-act="nwIns" data-v="${i}" title="${esc(tip)}">${t}</button>`).join('')}</div>
    <textarea id="nwBody" class="input nw-body" rows="14" placeholder="${_t("כותבים פסקאות, עם שורה ריקה ביניהן. הכפתורים למעלה מוסיפים ציטוט, סקר, טבלאות ועוד.")}">${esc(v.body)}</textarea>
    <div class="nw-count" id="nwCount"></div>
    <details class="nw-help"><summary>${_t("💡 כל הסימנים")}</summary><ul>
      <li><code>${_t("## כותרת")}</code> ${_t("– כותרת ביניים")}</li><li><code>${_t("- משהו")}</code> ${_t("– שורה ברשימה")}</li>
      <li><code>${_t("&gt; משפט — מי אמר")}</code> ${_t("– ציטוט")}</li><li><code>${_t("!! משפט")}</code> ${_t("– משפט גדול ומודגש")}</li>
      <li><code>${_t("? שאלה | אפשרות | אפשרות")}</code> ${_t("– סקר קוראים (אם כותבים שם של מדינה – יופיע הדגל)")}</li>
      <li><code>${_t("@נתונים")}</code> ${_t("– כרטיס עם הנתונים האמיתיים של המדינה")}</li><li><code>${_t("@הימורים")}</code> ${_t("– טבלת ההימורים של עכשיו")}</li>
      <li><code>${_t("@היסטוריה")}</code> ${_t("– התוצאות של המדינה בשנים האחרונות")}</li><li><code>${_t("@קשורות")}</code> ${_t("– קישורים לכתבות אחרות")}</li>
      <li>${_t("שורה ריקה – פסקה חדשה ·")} <b>Ctrl+Enter</b> ${_t("– לפרסם")}</li></ul></details>
    <div class="grid g2">
      <label>${_t("על איזו מדינה?")}<select id="nwCountry" class="input sel"><option value="">${_t("בלי מדינה")}</option>${S.player && CMAP[S.player] ? `<option value="${S.player}" ${v.c === S.player ? 'selected' : ''}>⭐ ${esc(cname(S.player))}</option>` : ''}${cs.filter(x => x.c !== S.player).map(x => `<option value="${x.c}" ${v.c === x.c ? 'selected' : ''}>${esc(cname(x.c))}</option>`).join('')}</select></label>
      <label>${_t("מדור")}<select id="nwCat" class="input sel">${Object.entries(NEWS_CATS).map(([k, c]) => `<option value="${k}" ${v.cat === k ? 'selected' : ''}>${c.icon} ${c.n}</option>`).join('')}</select></label>
      <label>${_t("על תחרות נוספת?")}<select id="nwSpin" class="input sel"><option value="">${_t("לא")}</option>${spins.map(k => `<option value="${k}" ${v.k === k ? 'selected' : ''}>${SPIN[k].ic} ${esc(SPIN[k].n)}</option>`).join('')}</select></label>
      <label>${_t("שם הכותב/ת")}<input id="nwAuthor" class="input" maxlength="40" value="${esc(v.author || '')}" placeholder="${_t("השם שלך")}"></label>
    </div>
    <label>${_t("תגיות")} <small class="muted">${_t("(מופרדות בפסיק)")}</small><input id="nwTags" class="input" value="${esc(v.tags || '')}" placeholder="${_t("בלעדי, שירים")}"></label>
    <div class="row-btns"><label class="chk"><input type="checkbox" id="nwBreaking" ${v.breaking ? 'checked' : ''}> ${_t("🔴 מבזק")}</label><label class="chk"><input type="checkbox" id="nwBig" ${v.big ? 'checked' : ''}> ${_t("⭐ כתבה ראשית")}</label></div>
    <div class="row-btns"><button class="btn primary big" data-act="nwPublish" data-v="${edit ? edit.id : ''}">${edit ? _t("💾 לשמור שינויים") : _t("📰 לפרסם")}</button>${edit ? `<button class="btn ghost" data-act="nwDelete" data-v="${edit.id}">${_t("🗑️ למחוק")}</button>` : `<button class="btn ghost" data-act="nwClear">${_t("🧹 לנקות")}</button><small class="muted" id="nwDraftMsg">${d ? _t("📝 המשכת מהטיוטה ששמרת") : ''}</small>`}</div>
  </section>
  <aside>
    <section class="card nw-sticky"><h3>${_t("👁️ תצוגה מקדימה")}</h3><div id="nwPreview" class="article nw-prev"></div></section>
    ${mine.length ? `<section class="card"><h3>${_t("✍️ הכתבות שלי (")}${mine.length})</h3>
      <div class="art-stats"><div><b>${fmtViews(totalViews)}</b><small>${_t("צפיות בסך הכל")}</small></div><div><b>${esc((mine.slice().sort((a, b) => b.views - a.views)[0] || {}).title || '').slice(0, 22)}…</b><small>${_t("הכי נקראה")}</small></div></div>
      <div class="news-mini">${mine.slice(0, 12).map(n => `<div class="nw-row"><a href="#news/${n.id}">${esc(n.title)}</a><small class="muted">👁️ ${fmtViews(n.views || 0)}</small><a class="btn ghost sm" href="#news/edit-${n.id}">✏️</a></div>`).join('')}</div></section>` : ''}
  </aside></div>`;
}
function nwPreviewHTML() {
  const t = _nwVal('nwTitle'), l = _nwVal('nwLead'), c = _nwVal('nwCountry'), b = parseUserBody(_nwVal('nwBody'), c);
  if (!t && !l && !b.length) return `<p class="muted">${_t("מה שתכתוב/י יופיע כאן.")}</p>`;
  const au = _nwVal('nwAuthor').trim() || _t("אני"), cat = NEWS_CATS[_nwVal('nwCat')] || NEWS_CATS.user;
  return `<div class="nw-prev-meta">${c && CMAP[c] ? flag(c) : ''} <span class="muted">${cat.icon} ${cat.n} · ✍️ ${esc(au)}</span>${_nwVal('nwBreaking') ? ` <b class="neg">${_t("🔴 מבזק")}</b>` : ''}</div>
  <h2>${esc(t || _t("בלי כותרת"))}</h2>${l ? `<p class="lead">${esc(l)}</p>` : ''}<div class="art-body">${b.map(renderBlock).join('')}</div>`;
}
document.addEventListener('input', e => {
  if (!/^nw/.test(e.target.id || '')) return;
  const p = document.getElementById('nwPreview'); if (p) p.innerHTML = nwPreviewHTML();
  const k = document.getElementById('nwCount'); if (k) k.innerHTML = nwCountHTML();
  nwSaveDraft();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && /^nw/.test((e.target && e.target.id) || '')) { e.preventDefault(); const b = document.querySelector('[data-act="nwPublish"]'); if (b) b.click(); }
});

function nwPublish(editId) {
  const title = _nwVal('nwTitle').trim(), lead = _nwVal('nwLead').trim(), bodyTxt = _nwVal('nwBody');
  if (!title) { toast(_t("צריך כותרת 🙂")); document.getElementById('nwTitle').focus(); return; }
  const c0 = _nwVal('nwCountry') || null;
  let body = parseUserBody(bodyTxt, c0);
  if (!body.length && !lead) { toast(_t("צריך לכתוב משהו בכתבה")); document.getElementById('nwBody').focus(); return; }
  const c = _nwVal('nwCountry') || null, cat = NEWS_CATS[_nwVal('nwCat')] ? _nwVal('nwCat') : 'user', k = _nwVal('nwSpin') || null;
  const author = _nwVal('nwAuthor').trim() || _t("אני"); S.penName = author;
  const tags = [...new Set([...(k ? [SPIN[k].tag] : []), ...String(_nwVal('nwTags')).split(/[,،]/).map(t => t.trim().replace(/^#/, '')).filter(Boolean)])].slice(0, 8);
  const meta = { title, lead: lead || (typeof body[0] === 'string' ? body[0].slice(0, 140) : title), c, cat, tags, author, breaking: _nwVal('nwBreaking'), big: _nwVal('nwBig'), raw: { body: bodyTxt, k } };
  let id;
  if (editId) {
    const n = S.news.find(x => x.id === +editId && x.own); if (!n) return;
    Object.assign(n, meta, { body }); id = n.id;
    for (const key in _expCache) if (key.startsWith(id + ':')) delete _expCache[key];
    toast(_t("💾 הכתבה עודכנה"));
  } else {
    id = addNews(cat, c, meta.title, meta.lead, body, { mine: true, author, desk: _t("כתבה שלי"), tags, breaking: meta.breaking, big: meta.big });
    const n = S.news.find(x => x.id === id); n.own = true; n.raw = meta.raw; const sc = nwScore(); n.views = Math.round(ri(400, 1500) * (0.4 + sc / 60) * (meta.big ? 2 : 1) * (meta.breaking ? 1.5 : 1)); n.score = sc;
    S.readNews[id] = 1; delete S.nwDraft;
    toast(_t("📰 הכתבה פורסמה!"), 'big');
  }
  save(); go('news/' + id);
}
function nwDelete(id) {
  const n = S.news.find(x => x.id === +id && x.own); if (!n) return;
  if (!confirm(`${_t("למחוק את הכתבה \"")}${n.title}${_t("\"? אי אפשר לבטל את זה.")}`)) return;
  S.news.splice(S.news.indexOf(n), 1); if (S.saved) delete S.saved[n.id];
  save(); toast(_t("🗑️ הכתבה נמחקה")); go('news');
}
// כתבה שלך גדלה בצפיות עם הזמן
function nwGrowViews() { S.news.forEach(n => { if (n.own) n.views = Math.round((n.views || 0) * (1 + Math.random() * .25) + ri(5, 60) * (n.big ? 3 : 1) * (n.breaking ? 2 : 1)); }); }

function onWriteAction(a, b) {
  const v = b.dataset.v;
  switch (a) {
    case 'nwPublish': nwPublish(v); return true;
    case 'nwDelete': nwDelete(v); return true;
    case 'nwIns': nwInsert(+v); return true;
    case 'nwTpl': nwTemplate(v); return true;
    case 'nwClear': if (confirm(_t("לנקות את כל מה שכתבת?"))) { delete S.nwDraft; save(); render(); } return true;
  }
  return false;
}

// ---------- קוראים מגיבים למה שבאמת כתבת ----------
function nwReaderLines(n, P) {
  const out = [], b = n.body || [];
  const qt = b.find(x => x && x.t === 'quote'), pl = b.find(x => x && x.t === 'poll'), pu = b.find(x => x && x.t === 'pull');
  if (qt) out.push(P([`"${qt.text.slice(0, 50)}" – ${qt.who} ${_t("אמר/ה את זה? וואו")}`, `${_t("הציטוט של")} ${qt.who} ${_t("הוא הדבר הכי חזק בכתבה")}`, `${_t("לא מאמין ל")}${qt.who}${_t(", סליחה 🙄")}`]));
  if (pl) { const top = pl.rows.slice().sort((a, c) => c[1] - a[1])[0]; out.push(P([`${_t("הצבעתי \"")}${pl.rows[Math.floor(P([0, 1, 2]) % pl.rows.length)][0]}${_t("\" בסקר")}`, `${_t("לא מופתע ש\"")}${top[0]}${_t("\" מובילה בסקר")}`, `${_t("הסקר הזה מוטה לגמרי 😂")}`])); }
  if (pu) out.push(P([`"${pu.text.slice(0, 45)}${_t("\" – מסכים בכל מילה")}`, `${_t("המשפט המודגש הזה צריך להיות על חולצה")}`]));
  if (n.c) { const r = oddsRank(n.c); out.push(P([`${_t("סוף סוף מישהו כותב על")} ${cname(n.c)} ${_t("ברצינות")}`, r ? `${cname(n.c)} ${_t("במקום")} ${r} ${_t("בהימורים ואתם עוד מתלבטים? 🔥")}` : `${cname(n.c)} ${_t("לא מקבלת מספיק תשומת לב")}`, `${_t("אני מ")}${cname(n.c)} ${_t("ותודה על הכתבה ❤️")}`])); }
  if (b.some(x => x && x.t === 'facts')) out.push(P([_t("אהבתי את הטבלה, הכל במקום אחד"), _t("המספרים לא משקרים 📊")]));
  const named = n.author && n.author !== _t("אני");
  out.push(P([named ? `${n.author} ${_t("– כתבת יותר טוב מחצי מהעיתונאים פה")}` : _t("כתבת יותר טוב מחצי מהעיתונאים פה"), named ? `${_t("עוד כתבות כאלה בבקשה,")} ${n.author}!` : _t("עוד כתבות כאלה בבקשה!"), _t("כתבה מעולה, שיתפתי"), (n.score || 50) < 40 ? _t("קצת קצר, הייתי שמח לעוד פרטים") : _t("קצת ארוך אבל שווה")]));
  return out;
}
// הביצועים של כתבה שלך
function nwStatsHTML(n) {
  const wk = S.news.filter(x => x.year === n.year && Math.abs(x.week - n.week) <= 1).sort((a, b) => b.views - a.views);
  const rank = wk.indexOf(n) + 1, own = S.news.filter(x => x.own).sort((a, b) => b.views - a.views), orank = own.indexOf(n) + 1;
  return `<div class="nw-stats"><span>👁️ <b>${(n.views || 0).toLocaleString(LOCALE)}</b> ${_t("צפיות")}</span><span>${_t("🏆 מקום")} <b>${rank}</b> ${_t("מתוך")} ${wk.length} ${_t("כתבות של אותו שבוע")}</span>${own.length > 1 ? `<span>${_t("✍️ מקום")} ${orank} ${_t("מהכתבות שלך")}</span>` : ''}<span class="muted">${_t("הצפיות עולות כל שבוע")}</span></div>`;
}
