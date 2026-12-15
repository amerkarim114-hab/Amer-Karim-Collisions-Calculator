// Page wiring: read the fields, call lib.js, and render the result in the chosen language.
// The logic hands back ids and numbers; every word on the page comes from locales.mjs.
import { LOCALES, DEFAULT_LOCALE } from './locales.mjs';

const CORE = window.CollisionCore;
const STORAGE_KEY = 'amer-collisions-locale';
let locale = DEFAULT_LOCALE;
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && LOCALES[saved]) locale = saved;
} catch (error) { /* storage blocked: keep the default */ }

const t = (key, params) => {
  const table = LOCALES[locale];
  let text = table[key];
  if (text === undefined) return key;
  if (params) text = text.replace(/\{(\w+)\}/g, (whole, name) => (name in params ? params[name] : whole));
  return text;
};
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const n = v => Number(v).toFixed(4).replace(/\.?0+$/, '');

function applyLocale() {
  const table = LOCALES[locale];
  document.documentElement.lang = locale;
  document.documentElement.dir = table.dir;
  document.title = table.title;
  for (const node of document.querySelectorAll('[data-i18n]')) {
    node.textContent = t(node.dataset.i18n);
  }
  $('langBtn').textContent = table.toggle;
  run();
  runRecoil();
}

function row(id, value, unit) {
  return '<tr><th>' + esc(t('step.' + id)) + '</th><td class="num">' + esc(value) + ' ' + esc(t(unit)) + '</td></tr>';
}

function showError(box, error) {
  const code = error && error.code ? error.code : 'ERR_NOT_A_NUMBER';
  const params = error && error.params ? error.params : { name: '' };
  box.innerHTML = '<p class="err">' + esc(t('err.' + code, params)) + '</p>';
}

function run() {
  const box = $('out');
  try {
    const r = CORE.collide($('m1').value, $('u1').value, $('m2').value, $('u2').value, $('e').value);
    let html = '<table>'
      + row('v1', n(r.v1), 'unit.velocity')
      + row('v2', n(r.v2), 'unit.velocity')
      + row('pBefore', n(r.pBefore), 'unit.momentum')
      + row('pAfter', n(r.pAfter), 'unit.momentum')
      + row('kBefore', n(r.kBefore), 'unit.energy')
      + row('kAfter', n(r.kAfter), 'unit.energy')
      + row('lost', n(r.lost), 'unit.energy')
      + '<tr><th>' + esc(t('step.relative')) + '</th><td class="num">' + esc(n(r.relativeBefore) + ' / ' + n(r.relativeAfter) + ' ' + t('unit.velocity')) + '</td></tr>'
      + '</table><p class="hint">' + esc(t('sentence.collision', { type: t('type.' + r.type) })) + '</p>';
    if (Math.abs(r.pBefore - r.pAfter) < 1e-9) html += '<p class="ok">' + esc(t('check.momentum')) + '</p>';
    box.innerHTML = html;
  } catch (error) {
    showError(box, error);
  }
}

function runRecoil() {
  const box = $('rout');
  try {
    const r = CORE.recoil($('r1').value, $('v1').value, $('r2').value);
    box.innerHTML = '<table>'
      + row('v2Recoil', n(r.v2), 'unit.velocity')
      + row('p1', n(r.p1), 'unit.momentum')
      + row('p2', n(r.p2), 'unit.momentum')
      + row('k1', n(r.k1), 'unit.energy')
      + row('k2', n(r.k2), 'unit.energy')
      + '</table><p class="hint">' + esc(t('hint.recoil')) + '</p>';
  } catch (error) {
    showError(box, error);
  }
}

$('btnCollide').addEventListener('click', run);
$('btnRecoil').addEventListener('click', runRecoil);
$('langBtn').addEventListener('click', () => {
  locale = locale === 'ar' ? 'en' : 'ar';
  try { localStorage.setItem(STORAGE_KEY, locale); } catch (error) { /* ignore */ }
  applyLocale();
});

applyLocale();
