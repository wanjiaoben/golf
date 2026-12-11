import { resolveUiLanguage, setUiLanguage } from './ui-language-resolver.js';

const select = document.getElementById('language');
const supported = ['en', 'zh', 'zh-tw', 'ja', 'ko', 'th'];
function render(language) {
  const lang = supported.includes(language) ? language : 'en';
  const attr = 'data-' + (lang === 'zh-tw' ? 'zhtw' : lang);
  document.querySelectorAll('[data-en]').forEach(node => {
    node.textContent = node.getAttribute(attr) || node.getAttribute('data-en');
  });
  document.documentElement.lang = lang === 'zh-tw' ? 'zh-Hant' : lang === 'zh' ? 'zh-Hans' : lang;
  select.value = lang;
  document.title = document.querySelector('h1').textContent + ' | golf.nice.okinawa';
  const description = document.getElementById('intro').textContent;
  document.querySelector('meta[name="description"]').content = description;
  document.querySelector('meta[property="og:description"]').content = description;
  document.querySelector('meta[property="og:title"]').content = document.title;
}
try { render(resolveUiLanguage({ allowSix: true })); } catch (_) { render('en'); }
select.addEventListener('change', () => {
  const lang = select.value;
  try { setUiLanguage(lang, { allowSix: true }); } catch (_) {}
  render(lang);
});
const nav = document.querySelector('.nav');
const toggle = document.querySelector('.menu-toggle');
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(nav.classList.toggle('is-open')));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
}));
