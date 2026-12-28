'use strict';
// ---------- Telefonda yatay oyun ----------
for (const [a, b] of [['Telefonu yan çevir', 'Turn your phone sideways'], ['Tam ekran yatay oyna', 'Play full screen, sideways'], ['Dikey devam et', 'Keep playing upright']]) EN.set(a, b);
translateAll();
async function goWide() {
  if (!touch) return;
  try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.(); await screen.orientation?.lock?.('landscape'); } catch (e) { } // iPhone'da desteklenmez: çevirme ekranı yeter
}
$('bfull').onclick = goWide;
$('bupright').onclick = () => document.body.classList.add('upright');
for (const id of ['bnew', 'bcont']) $(id).addEventListener('click', goWide);
// çevirme ekranı açıkken oyun durur
const step0 = step;
step = function (dt) { if (getComputedStyle($('rotate')).display !== 'none') { keyClear(); return; } step0(dt); };
$('bsnd').addEventListener('click', () => $('bsnd').classList.toggle('off', muted));
