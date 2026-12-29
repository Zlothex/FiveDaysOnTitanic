'use strict';
// ---------- Ana menüde bayrakla dil seçimi ----------
{
const svg = x => `<svg viewBox="0 0 60 40" aria-hidden="true">${x}</svg>`;
const r = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
// sıra CFG.lang ile aynı: tr, en, de, es, fr
const FLAGS = [
  ['Türkçe', r(0, 0, 60, 40, '#e30a17') + '<circle cx="22" cy="20" r="10" fill="#fff"/><circle cx="25" cy="20" r="8" fill="#e30a17"/><path fill="#fff" d="M31 20l11-3.600-6.800 9.400V14.200L42 23.600z"/>'],
  ['English', r(0, 0, 60, 40, '#012169') + '<path d="M0 0L60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0L60 40M60 0L0 40" stroke="#c8102e" stroke-width="3"/><path d="M30 0V40M0 20H60" stroke="#fff" stroke-width="14"/><path d="M30 0V40M0 20H60" stroke="#c8102e" stroke-width="8"/>'],
  ['Deutsch', r(0, 0, 60, 14, '#000') + r(0, 13.3, 60, 14, '#dd0000') + r(0, 26.6, 60, 13.4, '#ffce00')],
  ['Español', r(0, 0, 60, 40, '#aa151b') + r(0, 10, 60, 20, '#f1bf00')],
  ['Français', r(0, 0, 20, 40, '#0055a4') + r(20, 0, 20, 40, '#fff') + r(40, 0, 20, 40, '#ef4135')],
];
const st = document.createElement('style');
st.textContent = `#flags{position:absolute;left:calc(14px + env(safe-area-inset-left));top:calc(14px + var(--st));display:flex;flex-direction:column;gap:6px;align-items:flex-start;z-index:2}
#flags button{display:flex;align-items:center;gap:8px;min-height:0;width:auto;margin:0;padding:5px;background:rgba(4,30,36,.75);border:2px solid var(--brass);border-radius:8px;color:#f6eedb;font:700 14px inherit;cursor:pointer}
#flags svg{width:42px;height:28px;border-radius:3px;display:block}
#flags ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
#flags ul button{min-width:130px;padding:3px 10px 3px 4px}
#flags ul svg{width:33px;height:22px}
#flags button.here{background:var(--brass);color:#0b2f37}`;
document.head.appendChild(st);
const box = document.createElement('div'); box.id = 'flags'; $('title').appendChild(box);
let open = false;
const draw = () => {
  box.innerHTML = `<button id="flag" aria-label="Language" aria-expanded="${open}">${svg(FLAGS[CFG.lang][1])}</button>` +
    (open ? `<ul>${FLAGS.map(([n, f], i) => `<li><button data-l="${i}" class="${i === CFG.lang ? 'here' : ''}">${svg(f)}<span translate="no">${n}</span></button></li>`).join('')}</ul>` : '');
};
box.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.l !== undefined) { CFG.lang = +b.dataset.l; open = false; applyCfg(); } else open = !open;
  draw();
};
new MutationObserver(() => { if ($('title').classList.contains('hide')) open = false; draw(); }).observe($('title'), { attributes: true, attributeFilter: ['class'] });
draw();
}
