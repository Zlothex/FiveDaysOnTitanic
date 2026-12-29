'use strict';
// ---------- İlk görevlerde kısa ipuçları (her biri bir kez) ----------
{
const phone = () => matchMedia('(pointer:coarse)').matches;
const TIPS = [
  ['walk', () => true, () => phone() ? T2('◀ ▶ ile yürü. Beyaz ve altın işaretler konuşulacak kişiler ve işlerdir.', 'Walk with ◀ ▶. White and gold marks are people and things to use.') : T2('Ok tuşlarıyla yürü. Beyaz ve altın işaretler konuşulacak kişiler ve işlerdir.', 'Walk with the arrow keys. White and gold marks are people and things to use.')],
  ['act', () => !!near, () => phone() ? T2('Kırmızı düğmeye basarak konuş ya da kullan.', 'Press the red button to talk or use.') : T2('Konuşmak ya da kullanmak için E tuşuna bas.', 'Press E to talk or use.')],
  ['stairs', () => SX.some(x => Math.abs(x - p.x) < 70), () => T2('Merdivendesin: ▲ ▼ ile kat değiştir.', 'You are at a staircase: change decks with ▲ ▼.')],
  ['map', () => !!G.fl.cabin, () => T2('Kayboldun mu? Haritayı aç ve gitmek istediğin yere dokun.', 'Lost? Open the map and tap where you want to go.')],
  ['compass', () => hasCompass(), () => T2('Pusula düğmesi hedefin hangi yönde olduğunu gösterir.', 'The compass button shows which way your goal is.')],
  ['journal', () => Object.keys(G.met).length >= 2, () => T2('Defterde bugünün görevleri ve dostların yazar.', 'Your journal lists today\'s quests and your friends.')],
];
const e = document.createElement('button'); e.id = 'tip'; e.className = 'hide'; document.body.appendChild(e);
let until = 0, gap = 0;
e.onclick = () => { until = 0; };
setInterval(() => {
  const free = G && p && MODE === 'ship' && !busy && !SK2 && G.day === 1;
  if (!free) return e.classList.add('hide');
  if (Date.now() < until) return e.classList.remove('hide');
  e.classList.add('hide'); if (Date.now() < gap) return;
  const seen = (G.fl.tips ||= {}), tip = TIPS.find(t => !seen[t[0]] && t[1]()); if (!tip) return;
  seen[tip[0]] = 1; e.textContent = `💡 ${tip[2]()}  ✕`; until = Date.now() + 7000; gap = until + 2500; e.classList.remove('hide');
}, 400);
}
