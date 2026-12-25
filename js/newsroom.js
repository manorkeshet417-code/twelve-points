// ===== עוד לחדשות: שמירה, מעקב אחרי מדינות, תגיות, שנים, "בקצרה", הקראה, גודל טקסט, פס קריאה =====

// ---------- עמוד החדשות ----------
function newsYearsHTML() {
  const ys = [...new Set(S.news.map(n => n.year))].sort((a, b) => b - a);
  if (ys.length < 2) return '';
  return `<select id="newsYear" class="input sel"><option value="0">${_t("כל השנים")}</option>${ys.map(y => `<option value="${y}" ${newsFilter.year === y ? 'selected' : ''}>${y}</option>`).join('')}</select>`;
}
// הפילטרים שפעילים עכשיו – עם ✖ להסרה
function newsActiveHTML() {
  const f = newsFilter, chips = [];
  if (f.tag) chips.push(['tag', `🏷️ #${f.tag}`]);
  if (f.country) chips.push(['country', `${flag(f.country)} ${cname(f.country)}`]);
  if (f.year) chips.push(['year', `📅 ${f.year}`]);
  if (f.unread) chips.push(['unread', _t("🆕 רק מה שלא קראתי")]);
  if (f.q.trim()) chips.push(['q', `🔎 "${esc(f.q.trim())}"`]);
  if (!chips.length) return '';
  const n = filteredNews().length;
  return `<div class="news-active"><span class="muted">${n} ${_t("כתבות ·")}</span>${chips.map(([k, t]) => `<button class="cchip clickable" data-act="newsClear" data-v="${k}">${t} ✖</button>`).join('')}${chips.length > 1 ? `<button class="btn ghost sm" data-act="newsClear" data-v="all">${_t("לנקות הכל")}</button>` : ''}</div>`;
}
function newsTagsSideHTML() {
  const E = S.edition, cnt = {};
  S.news.filter(n => n.year === E.year && n.week <= E.week + 6).forEach(n => (n.tags || []).forEach(t => cnt[t] = (cnt[t] || 0) + 1));
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 14); if (!top.length) return '';
  const max = top[0][1];
  return `<section class="card"><h3>${_t("🏷️ תגיות חמות")}</h3><div class="tag-cloud">${top.map(([t, k]) => `<button class="tag clickable tc${Math.ceil(k / max * 3)} ${newsFilter.tag === t ? 'on' : ''}" data-act="newsTag" data-v="${esc(t)}">#${esc(t)} <em>${k}</em></button>`).join('')}</div></section>`;
}
function newsFollowSideHTML() {
  const fol = Object.keys(S.follow || {}); if (!fol.length) return '';
  return `<section class="card"><h3>${_t("👀 מדינות שאני עוקב")}</h3><div class="follow-list">${fol.map(c => {
    const unread = S.news.filter(n => (n.c === c || (n.list || []).includes(c)) && !S.readNews[n.id]).length;
    return `<div class="fl-row"><button class="cchip clickable" data-act="newsCountry" data-v="${c}">${flag(c)} ${esc(cname(c))}${unread ? ` <em class="neg">${unread} ${_t("חדשות")}</em>` : ''}</button><button class="btn ghost sm" data-act="newsFollow" data-v="${c}" title="${_t("להפסיק לעקוב")}">✖</button></div>`;
  }).join('')}</div></section>`;
}
const followBtn = c => { const on = S.follow && S.follow[c]; return `<button class="btn sm ${on ? 'ghost' : 'primary'} follow-btn" data-act="newsFollow" data-v="${c}">${on ? _t("✔ עוקב") : _t("👀 לעקוב אחרי המדינה")}</button>`; };

// ---------- הכתבה ----------
function artToolsHTML(n) {
  const saved = S.saved && S.saved[n.id], f = S.newsFont || 0;
  return `<div class="art-tools">
    <button class="btn sm ${saved ? 'primary' : 'ghost'}" data-act="newsSave" data-v="${n.id}">${saved ? _t("🔖 שמורה") : _t("🔖 לשמור")}</button>
    <button class="btn sm ghost" data-act="newsSpeak" data-v="${n.id}" id="speakBtn">${speaking() ? _t("⏹️ לעצור") : _t("🔊 להקריא")}</button>
    <span class="font-ctl"><button class="btn sm ghost" data-act="newsFont" data-v="-1" ${f <= -1 ? 'disabled' : ''} title="${_t("טקסט קטן יותר")}">${_t("א-")}</button><button class="btn sm ghost" data-act="newsFont" data-v="1" ${f >= 2 ? 'disabled' : ''} title="${_t("טקסט גדול יותר")}">${_t("א+")}</button></span>
    ${n.c ? followBtn(n.c) : ''}${n.own ? `<a class="btn sm ghost" href="#news/edit-${n.id}">${_t("✏️ לערוך")}</a><button class="btn sm ghost" data-act="nwDelete" data-v="${n.id}">${_t("🗑️ למחוק")}</button>` : ''}</div>${n.own ? nwStatsHTML(n) : ''}`;
}
// 2–4 נקודות עיקריות מתוך הכתבה
function tldrHTML(n) {
  const pts = [], seen = new Set([n.lead]);
  const add = t => { t = String(t).replace(/\s+/g, ' ').trim(); if (t.length < 20 || t.length > 150 || seen.has(t)) return; seen.add(t); pts.push(t); };
  for (const b of n.body || []) {
    if (pts.length >= 4) break;
    if (typeof b === 'string') { const first = b.split(/(?<=[.!?])\s/)[0]; add(first); }
    else if (b && b.t === 'facts') b.rows.slice(0, 2).forEach(r => add(`${r[0]}: ${r[1]}`));
    else if (b && b.t === 'list') b.items.slice(0, 1).forEach(add);
  }
  if (pts.length < 2) return '';
  return `<div class="tldr"><b>${_t("⚡ בקצרה")}</b><ul>${pts.slice(0, 4).map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>`;
}

// ---------- הקראה ----------
const speaking = () => typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking;
function newsSpeak(id) {
  if (typeof speechSynthesis === 'undefined') { toast(_t("הדפדפן הזה לא יודע להקריא 😕")); return; }
  if (speechSynthesis.speaking) { speechSynthesis.cancel(); setSpeakBtn(false); return; }
  const n = S.news.find(x => x.id === id); if (!n) return;
  const body = (typeof expandArticle === 'function' ? expandArticle(n) : n.body).map(blockText).filter(Boolean).join('. ');
  const text = `${n.title}. ${n.lead}. ${body}`.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '');
  const voices = speechSynthesis.getVoices(), he = voices.find(v => (IS_EN ? /^en/i : /^he|^iw/i).test(v.lang));
  if (!he && voices.length) toast(_t("אין במחשב קול בעברית – ההקראה עלולה להישמע מוזר. אפשר להוסיף קול עברי בהגדרות השפה של Windows."));
  // מחלקים לחתיכות קטנות – דפדפנים נתקעים עם טקסט ארוך
  const parts = text.match(/[^.!?]{1,220}[.!?]?/g) || [text];
  parts.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p); u.lang = IS_EN ? 'en-GB' : 'he-IL'; if (he) u.voice = he; u.rate = 1; if (i === parts.length - 1) u.onend = () => setSpeakBtn(false); speechSynthesis.speak(u); });
  setSpeakBtn(true);
}
function setSpeakBtn(on) { const b = document.getElementById('speakBtn'); if (b) b.textContent = on ? _t("⏹️ לעצור") : _t("🔊 להקריא"); }
// עוצרים הקראה כשעוזבים את הכתבה
window.addEventListener('hashchange', () => { if (speaking()) speechSynthesis.cancel(); });

// ---------- פס התקדמות בקריאה ----------
(function readBar() {
  const bar = document.createElement('div'); bar.id = 'readBar'; document.body.appendChild(bar);
  const upd = () => {
    const a = document.querySelector('.article');
    if (!a) { bar.style.width = '0'; return; }
    const r = a.getBoundingClientRect(), total = r.height - innerHeight;
    bar.style.width = `${Math.max(0, Math.min(100, total > 0 ? -r.top / total * 100 : 100))}%`;
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('hashchange', () => setTimeout(upd, 50));
})();
