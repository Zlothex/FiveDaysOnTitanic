'use strict';
// ---------- Eklentiler: ayarlar, kol, günlük, albüm, sonlar, sırlar, kayıt ----------
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return null; };

// küçük konuşmalar: herkese bir cümle daha
const MORE = { kaptan: 'Denizde sabır, pusuladan önce gelir.', edgar: 'Bir mesaj daha... Parmaklarım uyuştu.', finn: 'Kemanım rutubeti sevmiyor, ben de.', burke: 'Bir kürek de benden say.', hale: 'Ayakların ıslanmasın, üşütürsün.', margit: 'Bugün patates soydum: bin tane. Saymadım ama öyle.', whitlock: 'Borsada bugün ne oldu acaba?', odette: 'Bu akşam yeni bir şarkı deneyeceğim.', ashford: 'Deniz bugün çok güzel, değil mi?', henry: 'Lily yine kazandı. Hile yaptı!', nilsen: 'New York\'ta ilk işim sıcak bir ev bulmak.' };
for (const k in MORE) NPC[k].small.push(MORE[k]);

// ---------- Sırlar ve birinci sınıf ----------
SPOTS.push(
  { d: 5, x: 1855, hid: 1, n: 'Gizli geçit: yukarı tırman', f: async () => { if (!G.fl.pass) { G.fl.pass = 1; await say(null, 'Kazanların arkasında dar bir demir merdiven var. Posta odasına çıkıyor!'); } p.d = 4; p.x = 2140; sfx('step'); } },
  { d: 4, x: 2140, hid: 1, c: () => G.fl.pass, n: 'Gizli geçit: kazan dairesine in', f: async () => { p.d = 5; p.x = 1855; sfx('step'); } },
  { d: 5, x: 345, hid: 1, n: 'Saklı sandık', f: async () => { if (G.fl.chest) return toast('Sandık boş.'); G.fl.chest = 1; G.items.watch = 1; earn(6); await say(null, 'Tozlu bir sandık! İçinde altı şilin ve pirinç bir cep saati var. Kapağında yazıyor: "Eve dönebilesin diye."'); } });
const FIRST = ['Restoranda ye', 'Kart oyna', 'Piyano çal'];
for (const s of SPOTS) if (FIRST.includes(s.n)) { const f = s.f; s.f = async x => { if (!G.items.coat) { sfx('bad'); return void say({ n: 'Görevli', look: LOOK.grant }, 'Bu kılıkla birinci sınıfa giremezsin! Mağazadan düzgün bir ceket al, sonra gel.'); } await f(x); }; }
const finnHelps = () => G.fl.string && G.saved.finn;

// ---------- Müzisyenler son gece çalmaya devam eder ----------
const BAND = [['#2b2f38', 0], ['#38303a', 1], ['#24323a', 2]];
function band(f) {
  const x = 2380; BAND.forEach(([top, i]) => { const bx = x + i * 52; person(bx, f, { skin: SK[i % 2], hair: ['#3a2a1e', '#8c8a86', '#1a1718'][i], top, bot: '#191b21', tie: 1, beard: i === 1 ? 'mous' : '', fiddle: 1 }, { t: T + i, pose: 'play', dir: i === 2 ? -1 : 1 }); const q = (T * .5 + i / 3) % 1; c.globalAlpha = 1 - q; TX('♪', bx + 8 + Math.sin(q * 7) * 10, f - 104 - q * 70, '#ffe9a8', 22); c.globalAlpha = 1; });
}
let bandT = 0, bandN = 0;
const HYMN = [392, 440, 494, 440, 392, 330, 294, 330, 392, 392, 440, 392];
setInterval(() => { if (!SK2 || !AC || muted || busy || Math.abs(p.x - 2430) > 560 || p.d > 1) return; toMusic = 1; note(HYMN[bandN++ % HYMN.length], .75, 'sawtooth', .05 * (1 - Math.abs(p.x - 2430) / 700)); toMusic = 0; }, 520);

// ---------- Batış sayacı ----------
function night() {
  const e = $('night'), on = !!SK2 && MODE === 'ship' && !CINE && $('modal').classList.contains('hide'); e.classList.toggle('hide', !on); if (!on) return;
  const g = $('goal').getBoundingClientRect(), slim = innerWidth <= 560;
  e.style.top = slim ? `${g.bottom + 8}px` : ''; e.style.left = slim ? `${g.left}px` : ''; e.style.transform = slim ? 'none' : '';
  const left = Math.max(0, Math.round((.97 - SK2.t) * 160)), s = `${fmt(1420 + SK2.t * 160)}  |  Batmasına ${left} dk`;
  if (e.dataset.s !== s) { e.dataset.s = s; e.textContent = s; }
}

setInterval(night, 200);

// ---------- Günlük ----------
const snap = () => { G.snap = { met: Object.keys(G.met), fl: { ...G.fl }, money: G.money }; };
const DID = [['cabin', 'Kamarama yerleştim.'], ['dance', 'Aşağıdaki salonda dans ettim.'], ['found', 'Kayıp Elsie\'yi buldum.'], ['elsie', 'Elsie\'yi annesine kavuşturdum.'], ['caught', 'Kolye hırsızını yakaladım.'], ['jewel', 'Leydi Ashford\'a kolyesini geri verdim.'], ['fire', 'Kömürlükteki yangınla boğuştum.'], ['letter', 'Eve bir mektup yazdım.'], ['plan', 'Geminin planlarını inceledim.'], ['pass', 'Kazanların arkasında gizli bir geçit buldum.'], ['chest', 'Ambarda saklı bir sandık açtım.'], ['string', 'Finn\'e yeni bir keman teli aldım.']];
const USED = { dish: 'Mutfakta bulaşık yıkayıp para kazandım.', coal: 'Kazana kömür attım.', wash: 'Çamaşırhanede çalıştım.', gym: 'Spor salonunda ter döktüm.', pool: 'Havuzda yüzdüm.', piano: 'Müzik salonunda piyano çaldım.', disc: 'Güvertede disk oyununu kazandım.' };
function diaryPage() {
  const s = G.snap || { met: [], fl: {}, money: G.money }, l = DID.filter(([k]) => G.fl[k] && !s.fl[k]).map(x => x[1]);
  for (const k in USED) if (G.used[k] === G.day) l.push(USED[k]);
  for (const k in NPC) if (G.met[k] && !s.met.includes(k)) l.push(`Yeni tanışma: ${NPC[k].n}.`);
  const m = G.money - s.money; l.push(m > 0 ? `Kesem ${m} şilin ağırlaştı.` : m < 0 ? `Bugün ${-m} şilin harcadım.` : 'Kesem sabahki gibi.');
  return { day: G.day, l };
}
let pageHtml = d => `<h3>${d.day}. gün</h3>` + d.l.map(x => `<p>${x}</p>`).join('');
async function diary() {
  const d = diaryPage(); G.diary = [...(G.diary || []).filter(x => x.day !== d.day), d];
  await modal((b, done) => { html(b, `<h2>Günlüğüm</h2>${pageHtml(d)}<div class="row"><button class="go">Sayfayı çevir</button></div>`); b.querySelector('button').onclick = () => done(); mkeys = k => { if (k === 'Enter' || k === ' ') done(); }; });
}

// ---------- Albüm, sonlar, gerçek tarih ----------
function photo(el, k) { const old = c; c = el.getContext('2d'); R(0, 0, 160, 130, '#d8c49a'); R(0, 96, 160, 34, '#b59a6c'); person(56, 120, me(), { t: 1, pose: 'wave' }); person(108, 120, LOOK[k], { t: 1, dir: -1, s: LOOK[k].kid ? 1.15 : 1 }); c.fillStyle = 'rgba(120,80,30,.22)'; c.fillRect(0, 0, 160, 130); c = old; }
function showAlbum() {
  const ks = Object.keys(NPC).filter(k => k !== 'kaptan' || G.met.kaptan);
  return modal((b, done) => { html(b, `<h2>Fotoğraf albümü</h2><p>Bağı güçlenen her dostla bir fotoğraf açılır.</p><div class="photos">${ks.map(k => R0(k) >= 40 ? `<figure><canvas width="160" height="130" data-k="${k}"></canvas><figcaption>${NPC[k].n}</figcaption></figure>` : '<figure class="no">Henüz çekilmedi</figure>').join('')}</div><div class="row"><button class="go">Kapat</button></div>`); b.querySelectorAll('canvas').forEach(e => photo(e, e.dataset.k)); b.querySelector('button').onclick = () => done(); mkeys = k => { if (k === 'Escape') done(); }; });
}
const ENDLIST = [['boat', 'Filikadasın'], ['hero', 'Kahraman'], ['raft', 'Soğuk suda bir umut'], ['lost', 'Deniz seni aldı'], ['helm', 'Kaptanın Dümencisi'], ['family', 'Artık aileden birisin']];
const HINTS = { boat: 'Seni kabul eden filikayı bul.', hero: 'Yerini başkasına ver.', raft: 'Buz gibi suda pes etme.', lost: 'Deniz bazen kazanır.', helm: 'Gemi işçisi: kaptanın en yakın dostu ol.', family: 'Bakıcı: çocukları ve annelerini kazan.' };
function secretEnding(k) {
  if (k !== 'boat' && k !== 'hero') return null;
  if (G.g === 'm' && R0('kaptan') >= 90) return { id: 'helm', title: 'Kaptanın Dümencisi', scene: { d: S.dreamNY, f: 'good', x: 'Bir yıl sonra bir mektup geldi: kaptanın vasiyeti. Pirinç dürbünü sana bırakmış. Artık kendi teknenin dümenindesin.' } };
  if (G.g === 'f' && G.saved.henry && R0('ashford') >= 50 && R0('henry') >= 50) return { id: 'family', title: 'Artık aileden birisin', scene: { d: S.newyork, f: 'good', x: 'Leydi Ashford elini tuttu: "Sen artık bakıcı değil, ailemizsin." Okulunun ilk bursunu onlar verdi.' } };
  return null;
}
function unlock(k, secret) { if (G?.cheat) return; const s = new Set(store('fd-ends') || []); s.add(k); if (secret) s.add(secret); store('fd-ends', [...s]); store('fd-facts', 1); }
function showGallery() {
  const s = store('fd-ends') || [];
  return modal((b, done) => { html(b, `<h2>Sonlar</h2><p>${s.length}/${ENDLIST.length} son açıldı.</p>${ENDLIST.map(([k, n]) => `<div class="fact"><b>${s.includes(k) ? n : '???'}</b><br>${HINTS[k]}</div>`).join('')}<div class="row"><button class="go">Kapat</button></div>`); b.querySelector('button').onclick = () => done(); mkeys = k => { if (k === 'Escape') done(); }; });
}
const FACTS = ['Gerçek Titanic 10 Nisan 1912\'de Southampton\'dan yola çıktı. Liverpool onun kayıtlı olduğu limandı.', 'Gemiyi Belfast\'ta Harland and Wolff tersanesi yaptı. Tersanedeki gövde numarası 401 idi.', 'Gemide 20 filika vardı ve yaklaşık 1178 kişi alabiliyordu. Gemide ise 2200 kadar insan vardı.', 'Buz dağına 14 Nisan gecesi 23:40\'ta çarptı ve 15 Nisan 02:20\'de battı.', 'O gün telsize birçok buz uyarısı geldi. Hepsi köprüye ulaşmadı.', 'Gemi batarken orkestra güvertede çalmayı sürdürdü.', 'Dört bacadan biri duman taşımıyordu. Daha çok havalandırma ve görünüş içindi.', 'Carpathia gemisi sabaha karşı yetişip yaklaşık 700 kişiyi kurtardı.'];
function showFacts() {
  const open = store('fd-facts');
  return modal((b, done) => { html(b, `<h2>Gerçek tarih</h2>${open ? FACTS.map(f => `<div class="fact">${f}</div>`).join('') : '<p>Bu kartlar oyunu bir kez bitirince açılır.</p>'}<div class="row"><button class="go">Kapat</button></div>`); b.querySelector('button').onclick = () => done(); mkeys = k => { if (k === 'Escape') done(); }; });
}
$('bgal').onclick = () => { if (!busy) showGallery(); }; $('bfact').onclick = () => { if (!busy) showFacts(); };

// defterde günlük ve albüm
const journal0 = openJournal;
openJournal = function () {
  if (busy) return; journal0();
  const row = $('box').querySelector('.row'); if (!row) return;
  const add = (t, f) => { const x = document.createElement('button'); x.className = 'alt'; x.textContent = t; x.onclick = async () => { row.querySelector('.go').click(); await f(); }; row.append(x); };
  add('Fotoğraf albümü', showAlbum);
  if (G.diary?.length) add('Günlüğüm', () => modal((b, done) => { html(b, `<h2>Günlüğüm</h2>${G.diary.map(pageHtml).join('')}<div class="row"><button class="go">Kapat</button></div>`); b.querySelector('button').onclick = () => done(); }));
};
$('bjour').onclick = () => openJournal();

// ---------- Ayarlar ----------
function applyCfg() {
  document.documentElement.style.setProperty('--ts', [1, 1.15, 1.3][CFG.ts]);
  if (sfxG) sfxG.gain.value = CFG.sfx / 100; if (musG) musG.gain.value = CFG.mus / 100;
  store('fd-settings', CFG); translateAll();
}
let setOpen = false;
async function settings() {
  if (setOpen || !$('modal').classList.contains('hide') || !$('dlg').classList.contains('hide') || MODE === 'cine') return; setOpen = true;
  await modal((b, done) => {
    const seg = (key, names) => `<div class="seg" data-k="${key}">${names.map((n, i) => `<button data-v="${i}" class="${CFG[key] === i ? 'here' : ''}">${n}</button>`).join('')}</div>`;
    html(b, `<h2>Ayarlar</h2><div class="set"><label>Ses efektleri<input type="range" id="s-sfx" min="0" max="100" step="10" value="${CFG.sfx}"></label><label>Müzik<input type="range" id="s-mus" min="0" max="100" step="10" value="${CFG.mus}"></label><label>Yazı boyutu</label>${seg('ts', ['Normal', 'Büyük', 'Çok büyük'])}<label>Zorluk</label>${seg('dif', ['Kolay', 'Orta', 'Zor'])}<label>Dil / Language</label>${seg('lang', ['Türkçe', 'English', 'Deutsch', 'Español', 'Français'])}</div><div class="row"><button class="go">Kapat</button></div>`);
    for (const k of ['sfx', 'mus']) b.querySelector('#s-' + k).oninput = e => { CFG[k] = +e.target.value; applyCfg(); sfx('coin'); };
    b.querySelectorAll('.seg button').forEach(x => x.onclick = () => { const k = x.parentNode.dataset.k; CFG[k] = +x.dataset.v; [...x.parentNode.children].forEach(y => y.classList.toggle('here', y === x)); applyCfg(); });
    b.querySelector('.go').onclick = () => done(); mkeys = k => { if (k === 'Escape') done(); };
  });
  setOpen = false;
}
$('bset').onclick = settings; $('bset2').onclick = settings;
addEventListener('keydown', e => { if (e.key === 'Escape' && !mkeys && !dkeys) { e.stopImmediatePropagation(); pause(); } }, true);

// ---------- Kol (Xbox / PlayStation) ----------
const PAD = { on: false, prev: [], ax: 0, f: 0, moved: false };
addEventListener('gamepadconnected', () => { PAD.on = true; audioOn(); toast('Kol bağlandı'); });
addEventListener('gamepaddisconnected', () => { PAD.on = false; keyClear(); });
const vis = e => e.offsetParent !== null || e.getClientRects().length;
function layer() { for (const id of ['modal', 'dlg', 'cap', 'pick', 'title']) if (!$(id).classList.contains('hide')) return $(id); return null; }
function focusables(l) { return [...l.querySelectorAll('button,input[type=range]')].filter(e => !e.disabled && vis(e)); }
function setFocus(list, i) { document.querySelectorAll('.padfocus').forEach(e => e.classList.remove('padfocus')); if (!list.length) return; PAD.f = (i + list.length) % list.length; list[PAD.f].classList.add('padfocus'); list[PAD.f].scrollIntoView({ block: 'nearest' }); }
function tap(e) { e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); e.click(); }
let padLayer = null;
function pollPad() {
  requestAnimationFrame(pollPad);
  let pads = []; try { pads = [...(navigator.getGamepads?.() || [])]; } catch (e) { return; }
  const g = pads.find(x => x && x.connected); if (!g || document.querySelector('#qv:not(.out),#film,#adwait')) return;
  const now = g.buttons.map(b => b.pressed), ax = Math.abs(g.axes[0]) > .45 ? Math.sign(g.axes[0]) : 0, ay = Math.abs(g.axes[1]) > .6 ? Math.sign(g.axes[1]) : 0;
  now[14] = now[14] || ax < 0; now[15] = now[15] || ax > 0; now[12] = now[12] || ay < 0; now[13] = now[13] || ay > 0;
  const hit = i => now[i] && !PAD.prev[i];
  if (now.some(Boolean)) { PAD.on = true; if (AC?.state === 'suspended') AC.resume(); }
  const l = layer(), mini = l === $('modal') && $('box').querySelector('.big,.lanes,.anim');
  if (mini) { // mini oyun
    if ($('box').querySelector('.lanes')) { if (hit(14) || hit(2)) mkeys?.('ArrowLeft'); if (hit(0) || hit(13) || hit(12)) mkeys?.('ArrowDown'); if (hit(15) || hit(1)) mkeys?.('ArrowRight'); }
    else if ($('box').querySelector('.anim')) { if (hit(14) || hit(2)) mkeys?.('ArrowLeft'); if (hit(15) || hit(1)) mkeys?.('ArrowRight'); if (hit(0)) mkeys?.(' '); }
    else if (hit(0) || hit(2)) mkeys?.(' ');
  } else if (l) { // menü
    const list = focusables(l);
    if (l !== padLayer || !list.some(e => e.classList.contains('padfocus'))) { setFocus(list, 0); padLayer = l; }
    const cur = list[PAD.f], fire = $('box').querySelector('.fires') && l === $('modal'), cols = fire ? 4 : 1;
    if (cur?.type === 'range' && (hit(14) || hit(15))) { cur.stepUp(hit(15) ? 1 : -1); cur.dispatchEvent(new Event('input')); }
    else { if (hit(14)) setFocus(list, PAD.f - 1); if (hit(15)) setFocus(list, PAD.f + 1); }
    if (hit(12)) setFocus(list, PAD.f - cols); if (hit(13)) setFocus(list, PAD.f + cols);
    if (hit(0) && list[PAD.f]) { tap(list[PAD.f]); PAD.f = 0; }
    if (hit(1)) { mkeys?.('Escape'); }
  } else {
    padLayer = null; document.querySelectorAll('.padfocus').forEach(e => e.classList.remove('padfocus'));
    if (!busy && (MODE === 'ship' || MODE === 'street')) {
      if (now[14] !== PAD.prev[14]) K.left = now[14] ? 1 : 0; if (now[15] !== PAD.prev[15]) K.right = now[15] ? 1 : 0;
      if (hit(12)) press('up'); if (hit(13)) press('down');
      if (hit(0)) press(MODE === 'street' ? (near ? 'act' : 'up') : 'act'); if (hit(2)) press('act');
      if (MODE === 'ship') { if (hit(3)) openMap(); if (hit(8)) openJournal(); if (hit(4) || hit(5)) toggleCompass(); }
    }
  }
  if (hit(9)) { if (setOpen || pauseOpen) mkeys?.('Escape'); else pause(); }
  PAD.prev = now;
}
pollPad();

// ---------- Gün içinde otomatik kayıt ----------
function autosave() {
  if (!G || G.cheat || busy || SK2) return;
  if (MODE === 'ship' && p.st <= 0) store(SAVE, { G, tag: 'day', pos: [p.d, p.x] });
  if (MODE === 'street') store(SAVE, { G, tag: 'street', st: { x: ST.x, clock: ST.clock, used: ST.used } });
}
setInterval(autosave, 4000); addEventListener('pagehide', autosave); document.addEventListener('visibilitychange', () => { if (document.hidden) autosave(); });

// ---------- Uygulama olarak yükleme / internetsiz ----------
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
applyCfg();
