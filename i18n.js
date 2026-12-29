'use strict';
// ---------- Ayarlar ve çeviri ----------
const CFG = Object.assign({ sfx: 100, mus: 80, ts: 0, dif: 1, lang: 1 }, (() => { try { return JSON.parse(localStorage.getItem('fd-settings')); } catch (e) { return null; } })());
const EN = new Map(), RX = [];
// ek diller İngilizceden çevrilir: LANGS.de = { map, rx }
const LANGS = {}, CODES = ['tr', 'en', 'de', 'es', 'fr'];
const more_ = s => {
  const d = LANGS[CODES[CFG.lang]]; if (!d) return s;
  const str = String(s), k = str.trim(); let out = d.map.get(k);
  if (out === undefined) for (const [re, fn] of d.rx) { const m = k.match(re); if (m) { out = fn(...m.slice(1)); break; } }
  return out === undefined ? str : str.replace(k, () => out);
};
function tr(s) {
  if (!CFG.lang || s == null) return s;
  const str = String(s), k = str.trim(); if (!k) return str;
  let out = EN.get(k);
  if (out === undefined) for (const [re, fn] of RX) { const m = k.match(re); if (m) { out = fn(...m.slice(1)); break; } }
  const en = out === undefined ? str : str.replace(k, () => out);
  return CFG.lang > 1 ? more_(en) : en;
}
// DOM metinleri: her yazı düğümü Türkçe aslını saklar, dil değişince yeniden çevrilir
const ORIG = new WeakMap();
function trNode(n) {
  if (n.nodeType === 3) { let o = ORIG.get(n); if (!o || n.nodeValue !== o.out) o = { src: n.nodeValue }; o.out = tr(o.src); ORIG.set(n, o); if (n.nodeValue !== o.out) n.nodeValue = o.out; return; }
  if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName)) return;
  for (const a of ['placeholder', 'aria-label']) if (n.hasAttribute(a)) { const key = 'data-tr-' + a; if (!n.hasAttribute(key)) n.setAttribute(key, n.getAttribute(a)); n.setAttribute(a, tr(n.getAttribute(key))); }
  n.childNodes.forEach(trNode);
}
function translateAll() { document.documentElement.lang = CODES[CFG.lang] || 'en'; trNode(document.body); }
new MutationObserver(l => { for (const m of l) { if (m.type === 'characterData') trNode(m.target); else m.addedNodes.forEach(trNode); } }).observe(document.body, { childList: true, subtree: true, characterData: true });
