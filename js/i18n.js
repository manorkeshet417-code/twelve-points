// ===== Language: English (default) or Hebrew =====
// Every Hebrew text in the game is wrapped with _t("..."). In English mode it is looked up in I18N_EN (js/i18n-en.js).
const LANG_KEY = 'songcontest.lang';
const LANG = (() => { try { return localStorage.getItem(LANG_KEY) === 'he' ? 'he' : 'en'; } catch { return 'en'; } })();
const IS_EN = LANG === 'en';
const LOCALE = IS_EN ? 'en-GB' : 'he-IL';
var I18N_EN = typeof I18N_EN !== 'undefined' ? I18N_EN : {};
function _t(h) { if (!IS_EN) return h; const v = I18N_EN[h]; return v == null ? h : v; }
function setLang(l) {
  if (l === LANG) return;
  try { localStorage.setItem(LANG_KEY, l); } catch {}
  location.reload();
}
document.documentElement.lang = IS_EN ? 'en' : 'he';
document.documentElement.dir = IS_EN ? 'ltr' : 'rtl';
document.title = IS_EN ? 'Twelve Points – Song Contest Simulator' : 'מארחים אירוויזיון – סימולטור';
function langButtons() {
  return [['en', '🇬🇧 English'], ['he', '🇮🇱 עברית']].map(([v, n]) => `<button class="${LANG === v ? 'on' : ''}" data-act="lang" data-v="${v}">${n}</button>`).join('');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act="lang"]'); if (!b) return;
  e.preventDefault(); e.stopPropagation(); setLang(b.dataset.v);
}, true);
