'use strict';
// ---------- Durum ----------
let MODE = 'title', G = null, p = null, cam = null, near = null, lastStep = 0, SK2 = null, chase = null, ST = null;
const SAVE = 'titanic-escape-1';
const COAT = { m: { top: '#1d2740', vest: 0, brass: 1 }, f: { top: '#4a2f63', bot: '#4a2f63', apron: 0 } };
const me = () => G?.items?.coat ? { ...LOOK[G.g], ...COAT[G.g] } : LOOK[G?.g || 'm'];
function fresh(g, name) { return { g, name: name || (g === 'm' ? 'Thomas' : 'Clara'), plan: '', day: 1, clock: 750, money: 20, food: 80, energy: 90, rel: {}, met: {}, idx: {}, talked: {}, used: {}, items: {}, fl: {}, saved: {}, hid: Math.floor(Math.random() * 5) }; }
const save = (tag = 'day') => { try { localStorage.setItem(SAVE, JSON.stringify({ G, tag })); } catch (e) { } };
const load = () => { try { return JSON.parse(localStorage.getItem(SAVE)); } catch (e) { return null; } };
function rel(k, v) { G.rel[k] = clamp((G.rel[k] || 0) + v, 0, 100); }
const R0 = k => G.rel[k] || 0;
const fmt = m => { m = Math.floor(m) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
function pay(n) { if (G.money < n) { toast(`Paran yetmiyor. ${n} şilin lazım.`); sfx('bad'); return false; } G.money -= n; sfx('coin'); return true; }
function earn(n) { G.money += n; sfx('coin'); toast(`+${n} şilin`); }
function eff(e = {}) { if (e.money) { G.money = Math.max(0, G.money + e.money); sfx('coin'); } if (e.food) G.food = clamp(G.food + e.food, 0, 100); if (e.energy) G.energy = clamp(G.energy + e.energy, 0, 100); if (e.item) { G.items[e.item] = 1; toast('Aldın: buz uyarısı telgrafı'); } }
const pass = m => { G.clock += m; G.food = clamp(G.food - m * .06, 0, 100); };
const once = k => G.used[k] === G.day;
const mark = k => { G.used[k] = G.day; };
const cabin = () => G.g === 'm' ? [4, 600] : [2, 715];

function hudShow(v) { show('hud', v); show('goal', v && MODE !== 'cine'); show('pad', v && touch); if (!v) show('act', false); }
let hudT = 0;
function hud() {
  const S2 = SK2; night();
  $('when').textContent = S2 ? `${fmt(1420 + S2.t * 160)}  Gemi batıyor` : MODE === 'street' ? `${CITY}, saat ${fmt(ST.clock)}` : `${G.day}. gün, ${fmt(G.clock)}`;
  const b = (n, v) => `<span class="bar ${v < 25 ? 'low' : ''}">${n}<i><b style="width:${v}%"></b></i></span>`;
  $('bars').innerHTML = `<span>${G.money} şilin</span>` + b('Tokluk', G.food) + b('Enerji', G.energy);
  show('bmap', MODE === 'ship'); show('bjour', MODE === 'ship');
  const g = goal(); $('goal').innerHTML = g ? g.x : ''; show('goal', !!g && MODE !== 'cine');
}

// ---------- Hedefler ----------
function goal() {
  if (MODE === 'street') { const l = Math.ceil((STREET - ST.x) / 40); return { x: `<b>Gemi 12:00'de kalkıyor!</b> Limana ${l} m` }; }
  if (SK2) { const h = hintText(); return { x: (p.d ? '<b>Filika güvertesine çık!</b> ' : '<b>Seni kabul eden filikayı bul.</b> ') + (h ? h : '') + (SK2.kids ? ' Çocuklar yanında.' : ''), d: G.way?.d ?? 0, a: G.way?.x ?? (p.d ? null : undefined) }; }
  const w = G.way, q = quest(); return w ? { ...w, x: `<b>Yol:</b> ${w.n}` } : q;
}
function quest() {
  const f = G.fl, [cd, ca] = cabin(), sleep = { x: '<b>Gün senin.</b> Gez, çalış, eğlen. Bitince kamaranda uyu.', d: cd, a: ca };
  if (G.day === 1) { if (!f.cabin) return { x: '<b>Kamaranı bul</b> ve eşyalarını bırak.', d: cd, a: ca }; const n = Object.keys(G.met).length; if (n < 4) { const u = Object.keys(NPC).filter(k => !G.met[k]).sort((a, b) => Math.abs(NPC[a].d - p.d) * 900 + Math.abs(NPC[a].x - p.x) - Math.abs(NPC[b].d - p.d) * 900 - Math.abs(NPC[b].x - p.x))[0]; return { x: `<b>İnsanlarla tanış</b> (${n}/4)`, d: NPC[u].d, a: NPC[u].x }; } if (!f.dance) return { x: '<b>Aşağıda dans var!</b> 3. Sınıf Ortak Salon\'a git.', d: 3, a: 700 }; }
  if (G.day === 2) { if (!f.lost) return { x: '<b>Bayan Nilsen ağlıyor.</b> Yanına git.', d: 4, a: 400 }; if (!f.found) return { x: '<b>Elsie\'yi bul.</b> ' + (f.clue ? ELSIE[G.hid][2] : 'Yolculara sor, biri görmüştür.') }; if (!f.elsie) return { x: '<b>Elsie\'yi annesine götür.</b>', d: 4, a: 400 }; }
  if (G.day === 3) { if (!f.theft) return { x: '<b>Süitte çığlık var!</b> Leydi Ashford\'a git.', d: 2, a: 500 }; if (!f.caught) return chase ? { x: '<b>Hırsızı yakala!</b>', d: chase.d, a: chase.x } : { x: '<b>Şüpheli kütüphanede.</b> Sessizce yaklaş.', d: 2, a: 3700 }; if (!f.jewel) return { x: '<b>Kolyeyi Leydi Ashford\'a götür.</b>', d: 2, a: 500 }; }
  if (G.day === 4 && !f.fire) return { x: '<b>Duman kokusu!</b> Kazan dairesine, Burke\'ün yanına koş.', d: 5, a: 1360 };
  if (G.day === 5) { if (!f.told) return { x: '<b>Rüyanı kaptana anlat.</b>', d: 0, a: 430 }; return { x: `<b>Hazırlan:</b> can yeleği ${G.items.vest ? 'var' : 'yok'}, levye ${G.items.bar ? 'var' : 'yok'}. Hazır olunca kamaranda bekle.`, d: cd, a: ca }; }
  return sleep;
}

// ---------- Konuşma ----------
async function talk(k) {
  const n = NPC[k], f = G.fl; if (SK2) return warn(k);
  const first = !G.met[k]; if (first) { G.met[k] = 1; rel(k, 5); }
  if (k === 'kaptan' && G.day === 5 && !f.told) return tellDream();
  if (G.day === 2) {
    if (k === 'nilsen' && !f.lost) { f.lost = 1; await say(k, 'Elsie yok! Sabah uyandığımda yatağı boştu! Ne olur bul onu! Sarı elbisesi var, yedi yaşında.'); return; }
    if (k === 'nilsen' && f.found && !f.elsie) { f.elsie = 1; rel(k, 25); rel('kaptan', 12); await say('elsie2', 'Anne! Bak, yeni arkadaşım beni buldu!'); await say(k, 'Tanrım, teşekkür ederim! Al bunu, elimde bu kadar var.'); earn(4); await say(null, 'Haber bütün gemiye yayıldı. Kaptan da duydu ve gülümsedi. (Kaptanın güveni arttı)'); return; }
    if (f.lost && !f.found && !f.clue && k !== 'nilsen') { f.clue = 1; await say(k, 'Sarı elbiseli küçük kız mı? ' + ELSIE[G.hid][2]); return; }
  }
  if (G.day === 3 && k === 'ashford') {
    if (!f.theft) { f.theft = 1; await say(k, 'Annemin kolyesi çalındı! Melon şapkalı bir adam kütüphaneye doğru kaçtı!'); return; }
    if (f.caught && !f.jewel) { f.jewel = 1; rel(k, 25); rel('kaptan', 12); await say(k, 'Kolyem! Bunu yapmak zorunda değildin ama yaptın. Lütfen kabul et.'); earn(8); await say(null, 'Subaylar olayı köprüye bildirdi. (Kaptanın güveni arttı)'); return; }
  }
  if (G.day === 4 && k === 'burke' && !f.fire) return fire();
  const i = G.idx[k] || 0, tk = n.talks[i];
  if (G.talked[k] === G.day || !tk) { G.sm = G.sm || {}; G.sm[k] = (G.sm[k] || 0) + 1; await say(k, n.small[G.sm[k] % n.small.length]); return; }
  const o = tk.o, r = await ask(k, tk.t, o.map(q => ({ t: q[0], off: q[3]?.money < 0 && G.money < -q[3].money })));
  G.talked[k] = G.day; G.idx[k] = i + 1; pass(15); rel(k, o[r][2]); eff(o[r][3]); if (k === 'finn' && i === 2 && r === 0) G.fl.string = 1; await say(k, o[r][1]);
  if (o[r][2] >= 12) toast(k === 'kaptan' ? 'Kaptanın güveni arttı' : `${n.n} seni sevdi`); else if (o[r][2] < 0) toast(k === 'kaptan' ? 'Kaptan biraz soğudu' : `${n.n} kırıldı`);
}
LOOK.elsie2 = LOOK.elsie; NPC.elsie2 = null; delete NPC.elsie2;
async function fire() {
  await say('burke', 'Kömürlük yanıyor! Adam yetmiyor, kap şu kovayı!'); let r = await mgFire();
  while (!r.win) { G.energy = clamp(G.energy - 12, 5, 100); if (await ask('burke', 'Alevler büyüyor! Bir daha!', ['Tekrar dene', 'Geri çekil']) === 1) { G.fl.fire = 1; rel('burke', -4); await say('burke', 'Peki, gerisini biz hallederiz... Canın sağ olsun.'); return; } r = await mgFire(); }
  G.fl.fire = 1; rel('burke', 25); rel('kaptan', 20); pass(60); G.energy = clamp(G.energy - 15, 5, 100); await say('burke', 'Söndü! Hayatımda böyle yolcu görmedim. Kaptana bizzat anlatacağım.'); earn(6); toast('Kaptanın güveni çok arttı');
}
async function tellDream() {
  G.fl.told = 1; await say('kaptan', 'Yüzün bembeyaz. Ne oldu?');
  const a = await ask('me', 'Nasıl anlatayım?', ['Sakin ve dürüst: "Rüyaydı, biliyorum. Ama saati bile gördüm: 23:40."', 'Bağırarak: "HEPİMİZ ÖLECEĞİZ!"', 'Şakaya vurarak: "Komik bir rüya gördüm de..."']); rel('kaptan', [10, -10, -4][a]);
  if (G.items.telgraf && await ask('me', 'Edgar\'ın verdiği buz uyarısı telgrafı cebimde.', ['Telgrafı göster', 'Söyleme']) === 0) { rel('kaptan', 15); await say('kaptan', '"Büyük buz dağları..." Bu mesaj bana hiç gelmedi.'); }
  const t = R0('kaptan'); G.fl.belief = t >= 75 ? 2 : t >= 40 ? 1 : 0;
  if (G.fl.belief === 2) { G.items.note = 1; await say('kaptan', 'Beş gündür seni izliyorum. Bir kez bile yalan söylemedin. Hızı düşürüyorum, gözcüleri ikiye katlıyorum.'); await say('kaptan', 'Bunu da al. Bir şey olursa subaylara göster: "Bu yolcuya yer açın." İmza, Kaptan.'); toast('Aldın: kaptanın notu'); sfx('good'); }
  else if (G.fl.belief === 1) { await say('kaptan', 'İyi birine benziyorsun ama bir rüya için iki bin kişiyi durduramam. Git biraz uyu.'); await say(null, 'Kaptan sana inanmadı. Bu gece kendi başınasın. Can yeleği ve levye bul, dostlarını düşün.'); sfx('bad'); }
  else { await say('kaptan', 'HA HA! Duydunuz mu beyler? Yolcumuz kâhin çıktı! Sıradaki rüyanda bana piyango numarası gör!'); await say(null, 'Bütün köprü sana güldü. Bu gece kimse sana yer açmayacak. Hazırlan.'); sfx('bad'); }
}

// ---------- Odalardaki işler ----------
async function job(k, title, text, btn, pay0, opt) { if (once(k)) return toast('Bugünlük bu iş bitti. Yarın yine gel.'); if (G.energy < 18) return toast('Çok yorgunsun. Önce dinlen.'); const r = await mgTiming(title, text, { btn, ...opt }); mark(k); pass(90); G.energy = clamp(G.energy - 16, 0, 100); earn(pay0 + r.hit); }
async function meal(n, price, f, e, m) { if (G.food > 92) return toast('Tıka basa toksun.'); if (await ask(null, `${n}: ${price} şilin. ${m}`, [{ t: 'Ye', off: G.money < price }, 'Vazgeç']) || !pay(price)) return; pass(30); eff({ food: f, energy: e }); toast('Afiyet olsun!'); }
const SPOTS = [
  { d: 3, x: 3560, n: 'Çorba al', f: () => meal('Sebze çorbası ve ekmek', 2, 45, 5, 'Sade ama sıcak.') },
  { d: 3, x: 1270, n: 'Akşam yemeği', f: () => meal('Üç çeşit yemek', 5, 70, 15, 'Gümüş çatal, sıcak et.') },
  { d: 2, x: 1650, n: 'Restoranda ye', f: async () => { await meal('Şefin menüsü', 10, 100, 30, 'Zenginlerin arasında bir akşam.'); } },
  { d: 1, x: 2850, n: 'Çay iç', f: () => meal('Çay ve kurabiye', 1, 14, 14, 'Palmiyelerin altında.') },
  { d: 3, x: 2420, n: 'Bulaşık yıka (iş)', f: () => job('dish', 'Bulaşık dağı', 'Çubuk yeşile gelince bas, tabak parlasın.', 'Ov!', 1, { zone: .22 }) },
  { d: 5, x: 1540, n: 'Kömür at (iş)', f: () => job('coal', 'Kazan dairesi', 'Yeşilde bas, küreği tam ocağa savur.', 'At!', 2, { zone: .17, speed: 1.05 }) },
  { d: 4, x: 2870, n: 'Çamaşır yıka (iş)', f: () => job('wash', 'Çamaşırhane', 'Yeşilde bas, çarşafı ger.', 'Ger!', 1, { zone: .22, speed: .8 }) },
  { d: 1, x: 2480, n: 'Kart oyna', f: async () => { const i = await ask(null, '21 masası. Bahsini koy.', [{ t: '2 şilin', off: G.money < 2 }, { t: '5 şilin', off: G.money < 5 }, 'Kalk']); if (i === 2) return; const b = [2, 5][i], r = await mgCards(b); pass(15); if (r === 'win') earn(b); else if (r === 'lose') G.money -= b; } },
  { d: 0, x: 3710, n: 'Spor yap', f: async () => { if (once('gym')) return toast('Kasların bugünlük yeter diyor.'); const r = await mgTiming('Spor salonu', 'Elektrikli atın ritmini yakala.', { btn: 'Hop!', rounds: 5, zone: .2 }); mark('gym'); pass(40); eff({ energy: r.hit * 4, food: -6 }); toast('Enerjin arttı'); } },
  { d: 4, x: 1250, n: 'Havuza gir', f: async () => { if (once('pool')) return toast('Saçın daha kurumadı!'); const r = await mgMash('Yüzme yarışı', 'Karşıya varmak için hızlı hızlı bas.', { decay: .13 }); mark('pool'); pass(40); G.fl.swim = (G.fl.swim || 0) + (r.win ? 1 : 0); eff({ energy: 10, food: -8 }); toast(r.win ? 'Kazandın! Artık daha iyi yüzüyorsun.' : 'Güzel bir dalıştı.'); } },
  { d: 4, x: 1660, n: 'Hamamda dinlen (2 şilin)', f: async () => { if (!pay(2)) return; pass(60); eff({ energy: 40 }); toast('Yenilendin!'); } },
  { d: 4, x: 2400, n: 'Eve mektup yaz', f: async () => { if (G.fl.letter) return toast('Mektubun yolda.'); const i = await ask(null, 'Kâğıt, kalem ve ev özlemi. Kime yazacaksın?', ['Anneme: "İyiyim, merak etme."', 'Eski sevgilime: "Affettim."', 'Gelecekteki bana: "Sakın vazgeçme."']); G.fl.letter = i + 1; pass(20); toast('Mektup çuvala girdi'); sfx('good'); } },
  { d: 1, x: 1540, n: 'Piyano çal', f: async () => { if (once('piano')) return toast('Bugün yeterince çaldın.'); const r = await mgDance('Müzik salonu', 'Nota altın çizgiye gelince o tuşa bas.'); mark('piano'); pass(40); rel('odette', r.win ? 10 : 3); if (r.win) earn(4); else toast('Alkışlar... kibar alkışlar.'); } },
  { d: 2, x: 3600, n: 'Gemi planlarını oku', f: async () => { pass(30); G.fl.plan = 1; await say(null, 'Gemi planı: Baştaki ve ortadaki merdivende geceleri B ile D güvertesi arası kilitlenir. Arka merdiven açıktır.\nFilika sayısı: 20. Yolcu sayısı: 2200.\nBir kenara kurşun kalemle bir filika işaretlenmiş...'); toast('Son gece bir ipucun olacak'); } },
  { d: 2, x: 2200, n: 'Mağaza', f: shop },
  { d: 5, x: 510, n: 'Sandıkları ara', f: async () => { if (G.items.bar) return toast('Burada başka işe yarar bir şey yok.'); if (await ask(null, 'Kırmızı bir levye duvara dayalı duruyor.', ['Al', 'Bırak']) === 0) { G.items.bar = 1; toast('Aldın: levye'); sfx('good'); } } },
  { d: 1, x: 3560, n: 'Disk oyunu oyna', f: async () => { const r = await mgTiming('Güverte oyunu', 'Yeşilde bırak, disk sayının tam üstünde dursun.', { btn: 'İt!', rounds: 3, need: 2, zone: .15 }); pass(20); if (r.win && !once('disc')) { mark('disc'); earn(2); } else toast(r.win ? 'Yine kazandın!' : 'Disk denize uçtu!'); } },
  { d: 3, x: 700, n: 'Dansa katıl', c: () => G.day < 5, f: async () => { if (once('dance')) return toast('Ayakların bugünlük bitti.'); if (G.day === 1 && Object.keys(G.met).length < 4) return toast('Önce birkaç kişiyle tanış.'); const d1 = G.day === 1 && !G.fl.dance; await say('finn', d1 ? 'Beş... altı... yedi... Hadi, herkes ayağa!' : 'Yine mi sen? Harika! Müzik!'); const r = await mgDance(); mark('dance'); G.fl.dance = 1; G.clock = Math.max(G.clock + 60, d1 ? 1260 : 0); rel('finn', r.win ? 14 : 6); eff({ energy: -10 }); await say('finn', r.win ? 'Zemini yaktın! Bütün salon seni alkışlıyor!' : 'Ayağıma üç kez bastın ama kalbime bir kez. Sağ ol!'); if (d1) toast('Geç oldu. Kamaranda uyuyabilirsin.'); } },
];
async function shop() { const i = await ask(null, 'Tezgâhta her şeyden biraz var.', [{ t: G.items.vest ? 'Can yeleği (aldın)' : 'Can yeleği, 6 şilin', off: G.items.vest || G.money < 6 }, { t: 'Çikolata, 2 şilin (tokluk +22)', off: G.money < 2 }, { t: G.items.toy ? 'Topaç (aldın)' : 'Topaç, 2 şilin (Henry ve Lily için)', off: G.items.toy || G.money < 2 }, { t: G.items.coat ? 'Şık ceket (aldın)' : 'Şık ceket, 8 şilin (birinci sınıf için)', off: G.items.coat || G.money < 8 }, 'Çık']); if (i === 3 && pay(8)) { G.items.coat = 1; toast('Aldın: şık ceket'); } if (i === 0 && pay(6)) { G.items.vest = 1; toast('Aldın: can yeleği'); } if (i === 1 && pay(2)) eff({ food: 22 }); if (i === 2 && pay(2)) { G.items.toy = 1; rel('henry', 20); toast('Çocuklar bayılacak!'); } }
async function bed() {
  const f = G.fl; if (G.day === 1 && !f.cabin) { f.cabin = 1; save(); await say('me', G.g === 'm' ? 'Üst ranza benim. Bu duvarın perçinlerini ben çaktım. Selam, eski dostlar.' : 'Çocukların odasının hemen yanı. Kuş tüyü yastık! Rüya gibi.'); toast('Kamaranı buldun'); return; }
  const last = G.day === 5, done = !/İnsan|dans|Nilsen|Elsie|çığlık|Hırsız|Şüpheli|Kolye|Duman|Rüyan/.test(quest().x);
  if (last) { if (!f.told) return toast('Uyuyamazsın. Önce kaptana anlat.'); if (await ask(null, 'Saat 23:40\'ı bekleyeceksin. Hazır mısın?', ['Hazırım', 'Biraz daha dolaşayım'])) return; return startSink(); }
  if (await ask(null, done ? 'Uyuyup yarına geçmek ister misin?' : 'Bugünün olayını henüz bitirmedin. Yine de uyuyacak mısın?', ['Uyu', 'Biraz daha gez'])) return; await sleep();
}
async function sleep(forced) {
  chase = null; G.way = null; await diary(); await fade(null); G.day++; G.energy = clamp((forced ? 65 : 100) - (G.food < 20 ? 25 : 0), 20, 100); G.food = clamp(G.food - 18, 5, 100); G.clock = 480; [p.d, p.x] = cabin(); cam = null; snap();
  if (G.day === 5) { unfade(); await cine(dreamScenes()); G.energy = Math.max(60, G.energy - 10); }
  await fade(DAYT[G.day], DAYS[G.day] + ' 1912'); save(); hudShow(true); unfade();
  if (G.day === 2) { sfx('bad'); toast('Koridordan ağlama sesi geliyor...'); } if (G.day === 3) { sfx('bell'); toast('"HIRSIZ VAR!"'); } if (G.day === 4) { sfx('bell'); toast('Burnuna duman kokusu geliyor...'); }
}

// ---------- Harita ve defter ----------
function openMap() { if (busy) return; modal((b, done) => { html(b, '<h2>Gemi haritası</h2><p>Gitmek istediğin yere dokun, ok seni götürür.</p>' + MAP.map((m, d) => `<section class="deck"><h3>${DECKS[d]}</h3><div>${m.map((r, i) => `<button data-d="${d}" data-i="${i}" class="${p.d === d && p.x >= r[2] && p.x < r[2] + r[3] ? 'here' : ''}">${r[1]}</button>`).join('')}</div></section>`).join('') + '<div class="row"><button class="go">Kapat</button><button class="alt">Görev yolunu göster</button></div>'); b.querySelectorAll('.deck button').forEach(e => e.onclick = () => { const r = MAP[e.dataset.d][e.dataset.i]; G.way = { d: +e.dataset.d, a: r[2] + r[3] / 2, n: r[1] }; done(); }); const q = b.querySelectorAll('.row button'); q[0].onclick = () => done(); q[1].onclick = () => { G.way = null; done(); }; mkeys = k => { if (k === 'm' || k === 'Escape') done(); }; }); }
function openJournal() {
  if (busy) return; modal((b, done) => {
    const it = [G.items.vest && 'can yeleği', G.items.bar && 'levye', G.items.telgraf && 'buz telgrafı', G.items.note && 'kaptanın notu', G.items.toy && 'topaç'].filter(Boolean), ks = Object.keys(NPC).filter(k => G.met[k]);
    html(b, `<h2>Defter</h2><p><b>Çantan:</b> ${it.join(', ') || 'boş'}</p><p>Bağı güçlü olan dostların son gece sana ipucu verir. Kaptanın güveni ise her şeyi değiştirir.</p><div>${ks.map(k => `<div class="fr"><canvas width="92" height="100"></canvas><div><b>${NPC[k].n}</b>, ${NPC[k].r}<i><b style="width:${R0(k)}%"></b></i></div></div>`).join('') || 'Henüz kimseyle tanışmadın.'}</div><div class="row"><button class="go">Kapat</button></div>`);
    b.querySelectorAll('.fr canvas').forEach((e, i) => portrait(e, ks[i])); b.querySelector('.go').onclick = () => done(); mkeys = k => { if (k === 'j' || k === 'Escape') done(); };
  });
}
$('bmap').onclick = openMap; $('bjour').onclick = openJournal;

// ---------- Liverpool ----------
const STREET = 11500;
function startStreet() {
  BG = null;   MODE = 'street'; const ob = [], co = []; let x = 1050, i = 0;
  while (x < STREET - 900) { const r = rnd(i + 40), k = r < .3 ? 'crate' : r < .5 ? 'barrel' : r < .68 ? 'cart' : r < .84 ? 'thief' : 'puddle'; ob.push({ k, x, x0: x, on: 0, hit: 0 }); if (rnd(i + 80) > .55) for (let j = 0; j < 3; j++) co.push({ x: x + 190 + j * 34, y: 40 + Math.sin(j / 2 * Math.PI) * 26, got: 0 }); x += 400 + rnd(i + 3) * 260; i++; }
  ST = { x: 120, y: 0, vy: 0, clock: 660, stun: 0, ob, co, used: {}, inv: 0, got: 0 }; cam = null; hudShow(true); musicMode = 'day'; toast(touch ? 'Sağa koş, yukarı düğmesiyle zıpla' : 'Yön tuşları koşar, Boşluk zıplar, E konuşur');
}
const STOPS = [
  { x: 420, n: 'Taksi (12 şilin)', id: 'taxi', f: async () => { if (await ask({ n: 'Taksici', look: LOOK.patron }, 'Limana kadar on iki şilin. Hızlıyım ama ucuz değilim.', [{ t: 'Bin (12 şilin). Gemide yemek paran azalır.', off: G.money < 12 }, 'Koşarım!']) || !pay(12)) return; await fade('Taksi', 'Sokaklar camdan akıyor. Cebin hafifledi.', 1200); ST.x = STREET - 1500; ST.clock += 10; cam = null; unfade(); } },
  { x: 2700, n: 'Tramvay (4 şilin)', id: 'tram', f: async () => { if (await ask({ n: 'Biletçi', look: LOOK.grant }, 'Pier Head yönü, dört şilin!', [{ t: 'Bin (4 şilin)', off: G.money < 4 }, 'Koşarım!']) || !pay(4)) return; await fade('Tramvay', 'Çan çalıyor, yolun yarısı geride kaldı.', 1100); ST.x += 4300; ST.clock += 11; cam = null; unfade(); } },
  { x: 4700, n: 'Ekmek al (1 şilin)', id: 'bread', f: async () => { if (pay(1)) { eff({ food: 25 }); ST.clock += 2; toast('Sıcak ekmek! Tokluk arttı'); } } },
  { x: 6500, n: 'Yaşlı kadına yardım et', id: 'lady', f: async () => { if (await ask({ n: 'Yaşlı kadın', look: LOOK.lady }, 'Evladım, sepetimi şu kapıya taşır mısın? Dizlerim tutmuyor.', ['Taşı (5 dakika)', 'Üzgünüm, gemim kalkıyor'])) return; ST.clock += 5; G.items.scarf = 1; eff({ food: 15, money: 3, energy: 5 }); await say({ n: 'Yaşlı kadın', look: LOOK.lady }, 'Oğlum da denizciydi. Al şunları. Ve dinle: denizde herkesin güvendiği şeye güvenme.'); } },
  { x: 8700, n: 'Gazeteci çocuk', id: 'boy', f: async () => { await say({ n: 'Gazeteci çocuk', look: LOOK.boy }, 'YAZIYOR! YAZIYOR! "Batmaz gemi bugün yola çıkıyor!" Limanı mı arıyorsun? Dümdüz git, bacaları görürsün!'); ST.clock += 1; } },
];
function upStreet(dt) {
  const s = ST; s.clock += dt * .95; s.stun -= dt; s.inv -= dt; const v = (K.right - K.left) * (s.stun > 0 ? 60 : s.y > 0 ? 290 : 275); s.x = clamp(s.x + v * dt, 40, STREET + 60); s.face = v ? Math.sign(v) : s.face || 1; s.mv = !!v;
  if (s.y > 0 || s.vy) { s.vy -= 1750 * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; sfx('step'); } } else if (v && T - lastStep > .27) { lastStep = T; sfx('step'); }
  G.energy = clamp(G.energy - (v ? dt * .35 : 0), 20, 100);
  for (const o of s.ob) { if (!o.on && o.x0 - s.x < 720) o.on = 1; if (o.on && o.k === 'barrel') o.x -= 120 * dt; if (o.on && o.k === 'thief' && !o.hit) o.x -= 95 * dt; if (o.hit && o.k === 'thief') o.x += 330 * dt;
    if (o.hit || s.inv > 0) continue; const dx = Math.abs(o.x - s.x), [w, h] = { crate: [32, 38], barrel: [28, 36], cart: [70, 46], thief: [22, 48], puddle: [46, 6] }[o.k];
    if (dx < w && s.y < h) { o.hit = 1; s.inv = 1.1; if (o.k === 'thief') { const m = Math.min(2, G.money); G.money -= m; sfx('bad'); toast(m ? `Yankesici! ${m} şilin gitti` : 'Yankesici! Cebin zaten boş'); } else if (o.k === 'puddle') { s.stun = .5; sfx('splash'); toast('Şlap!'); } else { s.stun = .85; s.clock += 1; sfx('hit'); toast('Ah! Zıpla!'); } } }
  for (const q of s.co) if (!q.got && Math.abs(q.x - s.x) < 24 && Math.abs(q.y - s.y - 36) < 46) { q.got = 1; if (++s.got % 6 === 0) earn(1); else sfx('coin'); }
  near = STOPS.find(q => !s.used[q.id] && Math.abs(q.x - s.x) < 75) || null;
  if (s.x >= STREET - 40) return arrive(); if (s.clock >= 720) return late();
}
async function arrive() { MODE = 'wait'; near = null; await fade(null); unfade(); MODE = 'check'; hudShow(false); await checkin(); await fade('Titanic', DAYS[1] + ' 1912'); startShip(true); unfade(); }
async function late() { MODE = 'wait'; near = null; sfx('horn'); await ask(null, 'Düdük çaldı. Köprü kalktı ve gemi sensiz uzaklaşıyor...', ['Tekrar dene']); G.money = Math.max(G.money, G.m0); await fade(null); G.money = G.m0; G.energy = 90; startStreet(); unfade(); }
function drawStreet() {
  const pt = H > W, z = clamp(Math.min(W / 470, H / 520), .6, 1.7), vw = W / z, vh = H / z, gy = vh * (pt ? .7 : .8), s = ST; const tx = s.x - vw * .32; cam = cam == null ? tx : lerp(cam, tx, .14);
  c.save(); c.scale(z, z); sky(vw, gy, .05); for (let i = 0; i < 5; i++) cloud(((i * 260 - cam * .05 + T * 5) % (vw + 300) + vw + 300) % (vw + 300) - 150, 80 + i % 3 * 50, .9);
  const prog = s.x / STREET;
  c.fillStyle = '#7da7a6'; for (let i = Math.floor(cam * .3 / 90) - 1; i < (cam * .3 + vw) / 90; i++) { const x = i * 90 - cam * .3, h = 90 + rnd(i) * 90; c.fillRect(x, gy - h - 40, 82, h + 40); if (rnd(i + 5) > .6) { c.fillRect(x + 20, gy - h - 120, 14, 100); } }
  if (prog < .9) ship(vw * .62 + (1 - prog) * 90, gy - 92 - (1 - prog) * 50, .28 + prog * .34, { t: T, flip: 1 });
  c.translate(-cam, 0); const L = cam - 380, Rr = cam + vw + 60;
  if (!SKB.length) { let x = -100, i = 0; while (x < STREET - 850) { const w = 250 + rnd(i) * 90; SKB.push([x, i]); x += w + (rnd(i + 11) > .75 ? 90 : 0); i++; } }
  for (const [x, i] of SKB) if (x > L && x < Rr) building(x, gy - 8, i, T);
  if (Rr > STREET - 900) { const q = STREET - 640; for (let i = 0; i < 3; i++) { const x = q + i * 190 - 80; R(x, gy - 330, 12, 330, '#4b5f60'); LN(x + 6, gy - 325, x + 130, gy - 280, '#4b5f60', 8); LN(x + 130, gy - 280, x + 130, gy - 190 + Math.sin(T + i) * 16, '#2d3a3a', 2); F.crate(x + 106, gy - 146 + Math.sin(T + i) * 16, 48, 44); } R(STREET - 20, gy - 420, 1400, 420, '#17191e'); R(STREET - 20, gy - 440, 1400, 26, '#fbf6ea'); R(STREET - 20, gy - 414, 1400, 5, '#d7a04a'); for (let r = 0; r < 4; r++) for (let i = 0; i < 18; i++) O(STREET + 30 + i * 60, gy - 360 + r * 66, 11, '#8fb7b8'); RR(STREET + 24, gy - 170, 78, 104, 5, '#ffe6a0'); P([STREET - 120, gy, STREET + 30, gy - 70, STREET + 100, gy - 70, STREET - 40, gy], '#a0713d'); for (let i = 0; i < 6; i++) LN(STREET - 110 + i * 26, gy - i * 12, STREET - 110 + i * 26, gy - 34 - i * 12, '#f3ead3', 3); person(STREET + 50, gy - 68, LOOK.grant, { t: T, dir: -1 }); for (let i = 0; i < 9; i++) person(STREET - 500 + i * 46, gy - 3, extraLook(i + 90), { t: T + i, dir: i % 3 ? 1 : -1, pose: i % 3 === 0 ? 'wave' : '' }); }
  R(L, gy - 9, Rr - L, 12, '#c2b79d'); R(L, gy + 3, Rr - L, vh, '#6f675c'); for (let r = 0; r < 9; r++) for (let i = Math.floor(L / 34); i < Rr / 34; i++) RR(i * 34 + r % 2 * 17, gy + 8 + r * 15, 30, 12, 5, rnd(i + r * 7) > .5 ? '#7d7467' : '#655d53');
  for (let i = Math.floor(L / 520); i < Rr / 520; i++) if (i > 0 && i * 520 < STREET - 300) streetLamp(i * 520, gy);
  for (let i = Math.floor(L / 330); i < Rr / 330; i++) if (rnd(i + 6) > .4 && i > 0) { const w = rnd(i + 1) * 60 * Math.sin(T * .3 + i); person(i * 330 + w * 3, gy, extraLook(i + 200), { t: T, ph: T * 6 + i, dir: Math.cos(T * .3 + i) * w > 0 ? 1 : -1, s: .96 }); }
  if (!s.used.taxi) { taxi(430, gy + 6, 0); person(415, gy + 4, LOOK.patron, { t: T, pose: 'wave' }); } tram(2720, gy + 4); if (4700 < Rr) { R(4660, gy - 44, 90, 44, '#8a5a30'); for (let i = 0; i < 6; i++) E(4672 + i * 13, gy - 48, 8, 5, '#c97a3a'); person(4705, gy - 6, LOOK.margit, { t: T }); } person(6500, gy, LOOK.lady, { t: T, dir: -1 }); person(8700, gy, LOOK.boy, { t: T, pose: 'wave', dir: -1 });
  const F2 = gy + 24;
  for (const q of s.co) if (!q.got && q.x > L && q.x < Rr) { const w = Math.abs(Math.cos(T * 4 + q.x)); E(q.x, F2 - q.y - 14, 9 * w + 1.5, 9, '#e8b23a'); E(q.x, F2 - q.y - 14, 5 * w + .6, 6, '#ffe08a'); }
  for (const o of s.ob) if (o.x > L && o.x < Rr) { if (o.k === 'crate') F.crate(o.x - 23, F2, 46, 42); if (o.k === 'barrel') { c.save(); c.translate(o.x, F2 - 18); c.rotate(-o.x / 18); O(0, 0, 18, '#8a5a30'); O(0, 0, 13, '#a5713d'); LN(-13, 0, 13, 0, '#5f3c22', 3); LN(0, -13, 0, 13, '#5f3c22', 3); c.restore(); } if (o.k === 'cart') { F.crate(o.x - 52, F2 - 14, 104, 26, '#8a6238'); wheel(o.x - 34, F2 - 14, 14, 0); wheel(o.x + 34, F2 - 14, 14, 0); for (let i = 0; i < 5; i++) O(o.x - 38 + i * 19, F2 - 44, 8, i % 2 ? '#d8432b' : '#7aa04a'); } if (o.k === 'thief') person(o.x, F2, LOOK.boy, { ph: T * 13, dir: o.hit ? 1 : -1, s: 1.15 }); if (o.k === 'puddle') { E(o.x, F2 + 3, 46, 8, '#4d8a90'); E(o.x - 10, F2 + 1, 20, 3, '#a9d3d3'); } }
  if (!(s.inv > 0 && Math.floor(T * 14) % 2)) person(s.x, F2 - s.y, me(), { t: T, dir: s.face, ph: s.mv && !s.y ? T * 13 : null, pose: s.y > 0 ? 'jump' : '' }); if (G.g === 'f') bear(s.x + (s.face || 1) * 16, F2 - s.y - 44);
  if (near) mark2(near.x, F2 - 130); c.restore();
}
const SKB = [];
const mark2 = (x, y) => { const b = Math.sin(T * 5) * 4; P([x - 11, y + b, x + 11, y + b, x, y + 15 + b], '#c9402a'); };

// ---------- Gemi ----------
let EX = [];
function startShip(first) {
  MODE = 'ship'; SK2 = null; chase = null; ST = null; p = { d: 3, x: 2000, f: 1, st: 0 }; if (!first)[p.d, p.x] = cabin(); cam = null; G.way = null;
  EX = Array.from({ length: 34 }, (_, i) => { const m = MAP[1 + i % 5], r = m[Math.floor(rnd(i + 70) * m.length)]; return { k: extraLook(i + 300), d: 1 + i % 5, a: r[2] + 40, b: r[2] + r[3] - 40, x: r[2] + 60 + rnd(i) * (r[3] - 120), v: rnd(i + 8) > .45 ? 34 + rnd(i) * 26 : 0, f: 1 }; }); for (let i = 0; i < 12; i++) EX.push({ k: extraLook(i + 400), d: 0, a: 1080, b: 3560, x: 1100 + i * 200, v: 30 + rnd(i) * 30, f: i % 2 ? 1 : -1 });
  hudShow(true); musicMode = 'day'; if (first) save();
}
const FL = d => d * DH + 216;
function things() {
  const a = [], f = G.fl;
  if (SK2) return sinkThings();
  for (const k in NPC) a.push({ d: NPC[k].d, x: NPC[k].x, n: `${NPC[k].n} ile konuş`, f: () => talk(k), pr: 1 });
  if (G.day === 2 && f.lost && !f.found) { const e = ELSIE[G.hid]; a.push({ d: e[0], x: e[1], n: 'Elsie!', pr: 2, f: async () => { f.found = 1; sfx('good'); await say({ n: 'Elsie', r: 'Kayıp çocuk', look: LOOK.elsie }, 'Buldun beni! Saklambaçta en iyi benim... Ama biraz da korktum. Annem kızdı mı?'); toast('Elsie seni takip ediyor'); } }); }
  if (G.day === 3 && f.theft && !f.caught && !chase) a.push({ d: 2, x: 3640, n: '"Dur bakalım!"', pr: 2, f: async () => { sfx('bell'); chase = { d: 2, x: 3780, i: 0, st: 0 }; toast('Kaçıyor! Peşinden koş!'); } });
  const [cd, cx2] = cabin(); a.push({ d: cd, x: cx2, n: G.fl.cabin ? (G.day === 5 ? 'Geceyi bekle' : 'Uyu') : 'Kamarana yerleş', f: bed, pr: 1 });
  for (const s of SPOTS) if (!s.c || s.c()) a.push(s); return a;
}
function press(k) {
  if (busy) return; if (MODE === 'street') { if (k === 'up' && ST.y === 0) { ST.vy = 640; ST.y = .1; sfx('jump'); } if (k === 'act' && near) { const n = near; if (n.id !== 'taxi' && n.id !== 'tram') ST.used[n.id] = 1; near = null; n.f(); } return; }
  if (MODE !== 'ship') return; if (k === 'act' && near) return void near.f(near);
  if ((k === 'up' || k === 'down') && p.st <= 0) { const s = SX.find(x => Math.abs(x - p.x) < 70), nd = p.d + (k === 'up' ? -1 : 1); if (s == null) return toast('Kat değiştirmek için bir merdivene git'); if (nd < 0 || nd > 5) return; const hi = Math.min(p.d, nd); if (SK2 && hi === 2 && s !== 3200 && !SK2.gate[s]) return void gate(s); p.from = p.d; p.d = nd; p.st = .34; sfx('step'); if (SK2 && false) return; }
}
const THP = [[2, 3200], [1, 3200], [1, 2000], [2, 2000], [3, 2000], [3, 900], [4, 900], [4, 3200], [3, 3200], [3, 2000], [2, 2000], [2, 380]];
function upShip(dt) {
  const slow = SK2 && depth(p.d, p.x) > 34 ? .5 : 1, v = (K.right - K.left) * (G.energy < 15 ? 180 : 285) * slow; if (p.st > 0) p.st -= dt; else p.x = clamp(p.x + v * dt, 325, 3875); if (v) p.f = Math.sign(v); p.mv = !!v && p.st <= 0; if (p.mv && T - lastStep > .28) { lastStep = T; sfx(slow < 1 ? 'splash' : 'step'); }
  if (G.way && G.way.d === p.d && Math.abs(G.way.a - p.x) < 60) { toast('Geldin: ' + G.way.n); G.way = null; }
  for (const e of EX) { if (!e.v) continue; e.x += e.v * e.f * dt * (SK2 ? 3 : 1); if (e.x > e.b) e.f = -1; if (e.x < e.a) e.f = 1; }
  if (chase) { const q = chase, w = THP[q.i]; q.t = (q.t || 0) + dt; if (q.st > 0) q.st -= dt; else if (!w) { chase = null; toast('Kaçtı! Yine kütüphaneye saklanmış olmalı.'); } else if (w[0] !== q.d) { q.from = q.d; q.d = w[0]; q.st = .5; q.i++; } else { const s = Math.sign(w[1] - q.x); q.f = s; q.x += s * (q.t < 8 ? 280 : 215) * dt; if (Math.abs(w[1] - q.x) < 6) q.i++; }
    if (chase && q.d === p.d && Math.abs(q.x - p.x) < 34 && q.t > 8) { chase = null; G.fl.caught = 1; sfx('good'); ask({ n: 'Hırsız', look: LOOK.thief }, 'Tamam tamam! Al kolyeyi! Ne biçim koşuyorsun sen!', ['Kolyeyi al']); } }
  if (SK2) upSink(dt); else { G.clock += dt * 1.1; G.food = clamp(G.food - dt * .085, 0, 100); G.energy = clamp(G.energy - dt * (G.food <= 0 ? .5 : .045), 0, 100); if (G.energy <= 0) return void faint(); if (pending()) G.clock = Math.min(G.clock, 1350); if (G.clock >= 1438) return void (G.day === 5 ? (G.fl.told = 1, G.fl.belief ??= 0, startSink()) : (toast('Ayakta uyuyorsun...'), sleep(true))); }
  near = null; let bd = 62; for (const t of things()) if (t.d === p.d) { const q = Math.abs(t.x - p.x) - (t.pr || 0) * 14; if (Math.abs(t.x - p.x) < 62 && q < bd) { bd = q; near = t; } }
}
async function faint() { G.energy = 1; await fade('Bayıldın', 'Aç ve yorgundun. Gözünü revirde açıyorsun.'); p.d = 3; p.x = 2850; cam = null; G.clock = Math.min(G.clock + 150, 1380); G.food = 35; G.energy = 40; unfade(); await say('hale', 'Boş mideyle dolaşılmaz! Bu çorba benden. Paran yoksa mutfakta ya da kazanda iş var.'); }

// ---------- Batış gecesi ----------
async function startSink() {
  const b = G.fl.belief === 2; await fade(null); unfade(); await cine(crashScenes(b)); G.saved = {}; save('sink'); beginSink();
}
function beginSink() {
  startShip(); const b = G.fl.belief === 2, ok = 1 + Math.floor(Math.random() * 20), set = [ok]; if (b) while (set.length < 6) { const n = 1 + Math.floor(Math.random() * 20); if (!set.includes(n)) set.push(n); }
  G.fl.sunk = 1; SK2 = { t: 0, dur: (b ? 300 : 215) * [1.3, 1, .85][CFG.dif], ok, set, hints: G.fl.plan ? 1 : 0, gate: b ? { 900: 1, 2000: 1 } : {}, air: 1, kids: 0, tried: {}, bt: Array.from({ length: 21 }, (_, i) => ({ go: set.includes(i) ? 2 : .42 + Math.random() * .5, drop: 0 })) };
  G.energy = Math.max(G.energy, 60); G.food = Math.max(G.food, 30); musicMode = 'tense'; sfx('bell'); toast('Gemi batıyor! Yukarı çık!');
}
const tanA = () => .14 * SK2.t, surf = x => 1500 - 1300 * SK2.t + (x - 2100) * tanA(), depth = (d, x) => SK2 ? FL(d) - surf(x) : -999;
function hintText() { const n = SK2.ok, h = SK2.hints, a = Math.floor((n - 1) / 5) * 5 + 1; if (!h) return p.d ? 'Dostların filikanı biliyor olabilir.' : 'Hiç ipucun yok, tek tek dene.'; if (h === 1) return `İpucu: numarası ${n % 2 ? 'tek' : 'çift'}.`; if (h === 2) return `İpucu: ${n % 2 ? 'tek' : 'çift'} ve ${n > 10 ? '10\'dan büyük' : '10 ya da daha küçük'}.`; if (h === 3) { const l = []; for (let i = a; i < a + 5; i++) if (i % 2 === n % 2) l.push(i); return `İpucu: ${l.join(', ')} numaralardan biri.`; } return `İpucu: ${n} numaralı filika!`; }
function sinkThings() {
  const a = [], s = SK2; for (const k of FRIENDS) if (!G.saved[k] && depth(NPC[k].d, NPC[k].x) < 90) a.push({ d: NPC[k].d, x: NPC[k].x, n: k === 'henry' ? 'Henry ve Lily\'yi yanına al' : `${NPC[k].n}: uyar`, f: () => warn(k), pr: 1 });
  a.push({ d: 0, x: 430, n: 'Kaptan ile konuş', f: () => say('kaptan', G.fl.belief === 2 ? 'Haklıydın. Uyarın sayesinde daha çok insan kurtulacak. Şimdi git, evlat.' : 'Sana inanmalıydım... Git! Bir filika bul!') });
  const [cd, x] = cabin(); if (!G.items.vest) { a.push({ d: cd, x: x + 60, n: 'Can yeleğini giy', pr: 1, f: () => { G.items.vest = 1; sfx('good'); toast('Can yeleğini giydin'); } }); }
  for (let i = 1; i <= 20; i++) if (!s.bt[i].drop) a.push({ d: 0, x: BX(i), n: `${i} numaralı filika${s.tried[i] ? ' (reddetti)' : ''}`, f: () => boat(i) }); return a;
}
const BX = i => 1060 + (i - 1) * 130;
async function warn(k) {
  if (G.saved[k]) return; G.saved[k] = 1; const r = R0(k); SK2.t += .006; if (k === 'hale' && r >= 50 && !G.items.vest) { G.items.vest = 1; toast('Doktor Hale sana can yeleği verdi'); } if (k === 'whitlock' && r >= 50) { G.money += 5; toast('Bay Whitlock sana beş şilin verdi'); }
  if (k === 'henry') { SK2.kids = 1; await say(k, 'Korkuyoruz... Üç kısa, üç uzun, üç kısa. Elimizi bırakma!'); toast('Çocuklar seninle geliyor'); return; }
  if (r >= 30 && SK2.hints < 4) { SK2.hints++; await say(k, `Sen haber vermesen uyuyordum! Dinle, güvertede birinden duydum. ${hintText()}`); sfx('good'); } else await say(k, r >= 30 ? 'Sağ ol dostum! Yukarıda görüşürüz!' : 'Gemi mi batıyor? Teşekkürler, hemen çıkıyorum!');
  toast(`Kurtardığın kişi: ${Object.keys(G.saved).length}`);
}
async function gate(s) {
  if (G.saved.burke && R0('burke') >= 50) { SK2.gate[s] = 1; sfx('good'); return void say('burke', 'Çekil kenara evlat! Bu kapıyı ben açarım. Bana adımla seslenen ilk yolcu sendin.'); }
  const m = G.g === 'm', o = [{ t: G.items.bar ? 'Levyeyle kır' : 'Levye yok', off: !G.items.bar }, m ? 'Menteşeyi sök. Bu kapıyı sen taktın!' : 'Görevliyi ikna et: "Çocuklar yukarıda!"', { t: 'Görevliye 5 şilin ver', off: G.money < 5 }, 'Başka merdiven ara']; const i = await ask(null, 'Demir kapı kilitli. Arkasında insanlar bağırıyor. Arka merdivenin açık olduğunu duymuştun.', o);
  if (i === 3) return; if (i === 0) { sfx('crash'); toast('Kapı kırıldı!'); } if (i === 2) G.money -= 5; if (i === 1) { const r = m ? await mgTiming('Menteşe', 'Üç vidadan ikisini doğru anda gevşet.', { rounds: 3, need: 2, zone: .24, btn: 'Çevir!' }) : { win: await ask({ n: 'Görevli', look: LOOK.grant }, 'Emir var, kapı açılmaz!', ['"Senin de çocuğun yok mu? Onlar da çocuk!"', '"Aç yoksa şikâyet ederim!"']) === 0 }; if (!r.win) { SK2.t += .03; toast('Olmadı. Zaman kaybettin!'); return; } } SK2.gate[s] = 1; sfx('good'); toast('Kapı açıldı!');
}
async function boat(i) {
  const s = SK2, off = { n: 'Subay', r: `${i} numaralı filika`, look: LOOK.grant }; if (s.tried[i]) return toast('Bu filika seni zaten reddetti.');
  if (!s.set.includes(i)) { s.tried[i] = 1; s.t += .028; sfx('bad'); const l = G.g === 'f' ? REFUSEF : REFUSE; return void say(off, l[(i * 3 + Object.keys(s.tried).length) % l.length]); }
  if (finnHelps()) await say('finn', 'Tut elimi! Keman telimi unutmadım. Atla, ben seni çekiyorum!');
  else if (G.fl.belief === 2) await say(off, 'Bu... kaptanın imzası! Yol açın! Bu yolcuya yer var!');
  else { await say(off, G.fl.belief === 1 ? 'Bir kişilik yer var ama filika inmeye başladı! Atlayabilirsen atla!' : 'Sen şu kâhin değil misin? ... Haklıymışsın. İniyoruz, atla! ÇABUK!');
    const r = await mgTiming('Filikaya atla!', 'Filika sallanıyor. Üç denemeden ikisini tuttur.', { rounds: 3, need: 2, zone: G.fl.belief ? .15 : .12, speed: 1.15, btn: 'Atla!' }); if (!r.win) { s.t += .04; G.energy = clamp(G.energy - 15, 5, 100); return void say(off, 'Tutun! ... Geri çektik seni. Bir daha dene!'); } }
  const g = await ask({ n: 'Genç bir anne', look: LOOK.nilsen }, 'Lütfen... Kucağımda bebeğim var. Yer kalmadı mı?', ['Yerini ona ver' + (G.items.vest ? '' : ' (can yeleğin yok!)'), s.kids ? 'Çocuklarla birlikte bin' : 'Üzgünsün ama bin']);
  if (g === 1) return ending('boat'); G.fl.hero = 1; if (s.kids) await say('henry', 'Biz teyzeyle gidiyoruz. Sen de gel, söz ver!'); await sinkSwim();
}
async function sinkSwim() {
  MODE = 'wait'; sfx('splash'); await fade('Buz gibi su', 'Gemi ayağının altından kayıyor...', 1200); unfade(); if (finnHelps()) { await say('finn', 'Buradayım! Küreği tut! Telin borcu ödendi!'); return ending(G.fl.hero ? 'hero' : 'raft'); } const v = G.items.vest, r = await mgMash('Yüz! Tahtaya ulaş!', v ? 'Can yeleğin seni tutuyor. Hızlı hızlı bas!' : 'Can yeleğin yok. Çok hızlı basmalısın!', { secs: v ? 11 : 9, decay: v ? .16 : .3, add: .05 + (G.fl.swim || 0) * .006 }); return ending(r.win ? (G.fl.hero ? 'hero' : 'raft') : 'lost');
}
function upSink(dt) {
  const s = SK2; s.t += dt / s.dur; for (let i = 1; i <= 20; i++) if (s.t > s.bt[i].go) s.bt[i].drop += dt * 60; if (depth(p.d, p.x) > 74) { s.air -= dt / 7; if (s.air <= 0) return void drown(); } else s.air = Math.min(1, s.air + dt / 2);
  if (s.t >= .97) { s.t = .97; if (p.d === 0 && p.st <= 0) return void sinkSwim(); return void drown(); }
}
async function drown() { MODE = 'wait'; await ending('lost'); }
const ENDS = {
  boat: ['Filikadasın', [S.boatEnd, 'Filika karanlığa doğru açılıyor. Arkanda ışıklar tek tek sönüyor.']], hero: ['Kahraman', [S.raft, 'Yerini verdin ve yaşadın. Bir filika geri dönüyor: "Orada biri var!"']],
  raft: ['Soğuk suda bir umut', [S.raft, 'Bir tahta parçasına tutunuyorsun. Uzakta bir ışık: filika geri dönüyor!']], lost: ['Deniz seni aldı', [S.lost, 'Su her şeyi susturdu. Ama uyardığın insanlar adını hiç unutmadı.']] };
async function ending(k) {
  MODE = 'wait'; const s = SK2, n = Object.keys(G.saved).length, e = ENDS[k], kids = !!G.saved.henry; SK2 = null; MODE = 'end'; hudShow(false); musicMode = 'day'; const sc = [{ d: e[1][0], x: e[1][1], f: 'splash' }];
  if (k !== 'lost') { sc.push({ d: S.dawn, f: 'horn', x: 'Şafakta bir gemi göründü. Battaniye, sıcak çorba ve sessizlik.' }); sc.push({ d: S.newyork, f: 'good', x: G.g === 'm' ? 'New York. Bir yıl sonra küçük bir atölye açtın. Yaptığın her teknede herkese yetecek kadar filika var.' : kids ? 'New York. Kendi okulunu açtın. İlk iki öğrencin Henry ve Lily oldu.' : 'New York. Kendi okulunu açtın. İlk ders: birbirimizin elini bırakmayız.' }); }
  const secret = secretEnding(k); if (secret) sc.push(secret.scene); unlock(k, secret?.id); await cine(sc); const pts = (k === 'lost' ? 0 : 300) + (k === 'hero' ? 300 : 0) + n * 60 + G.money * 5 + (G.fl.letter ? 40 : 0) + (G.fl.belief === 2 ? 150 : 0);
  let r; while ((r = await modal((b, done) => { html(b, `<h2>${secret ? secret.title : e[0]}</h2><p>${['Kaptan sana gülmüştü.', 'Kaptan sana inanmamıştı.', 'Kaptan sana inandı.'][G.fl.belief || 0]} ${n ? `${n} kişiyi uyarıp kurtardın.` : 'Kimseyi uyaramadın.'} ${G.fl.letter ? 'Mektubun başka bir gemiyle eve ulaştı.' : ''}</p><h3>${pts} puan</h3><div class="row"><button class="go">Batış gecesini tekrar oyna</button><button class="alt">Ana menü</button><button class="alt">Fotoğraf albümü</button><button class="alt">Sonlar</button><button class="alt">Gerçek tarih</button></div>`); const q = b.querySelectorAll('button'); q[0].onclick = () => done(1); q[1].onclick = () => done(0); q[2].onclick = () => done(2); q[3].onclick = () => done(3); q[4].onclick = () => done(4); })) > 1) { if (r === 2) await showAlbum(); if (r === 3) await showGallery(); if (r === 4) await showFacts(); }
  r === 1 ? again() : toTitle();
}
function again() { const l = load(); if (l) G = l.G; G.saved = {}; beginSink(); }
function toTitle() { MODE = 'title'; SK2 = null; hudShow(false); show('title'); show('bcont', !!load()); musicMode = ''; }

// ---------- Gemi çizimi ----------
const nightOf = m => m < 360 ? 1 : m < 480 ? 1 - (m - 360) / 120 : m < 1110 ? 0 : m < 1230 ? (m - 1110) / 120 : 1;
function drawShip2() {
  const pt = H > W, z = clamp(Math.min(W / 440, H / 470), .62, 1.75), n = SK2 ? 1 : nightOf(G.clock), off = p.st > 0 ? (p.from - p.d) * DH * (p.st / .34) : 0, py = FL(p.d) + off, ang = SK2 ? Math.atan(tanA()) : 0;
  const tx = p.x + (p.mv ? p.f * 40 : 0); if (!cam || cam.x == null) cam = { x: tx, y: py }; cam.x = lerp(cam.x, tx, .12); cam.y = lerp(cam.y, py, .16);
  sky(W, H, n); if (p.d < 2 && n < .5) for (let i = 0; i < 4; i++) cloud(((i * 240 - cam.x * .1 + T * 4) % (W + 200) + W + 200) % (W + 200) - 100, H * .1 + i % 2 * 60, .9);
  c.save(); c.translate(W / 2, H * (pt ? .56 : .66)); c.scale(z, z); if (SK2) c.rotate(-ang); c.translate(-cam.x, -cam.y + 40); const ex = (W / 2 / z) * 1.12 + 40, L = cam.x - ex, Rr = cam.x + ex, U = cam.y - H * .75 / z - 60, D = cam.y + H * .6 / z + 60, vis = (a, b) => b > L && a < Rr;
  const sl = SK2 ? 890 + (cam.x - 2100) * tanA() : 890; if (D > sl) { const g = tanA2(); c.fillStyle = n > .5 ? '#0a3038' : '#2f8a8c'; c.beginPath(); c.moveTo(L - 300, sl - (ex + 300) * g); c.lineTo(Rr + 300, sl + (ex + 300) * g); c.lineTo(Rr + 300, sl + 2600); c.lineTo(L - 300, sl + 2600); c.fill(); }
  if (U < 0) { for (let i = 0; i < 4; i++) { const x = 1180 + i * 690; if (!vis(x - 90, x + 140)) continue; P([x - 58, 30, x + 58, 30, x + 80, -330, x - 36, -330], '#d7a04a'); P([x + 16, 30, x + 58, 30, x + 80, -330, x + 38, -330], 'rgba(90,40,0,.2)'); P([x - 40, -270, x + 76, -270, x + 80, -340, x - 36, -340], '#1b1a1c'); if (i < 3 && !SK2) for (let q = 0; q < 5; q++) { const r = (T * .13 + q / 5) % 1; c.globalAlpha = (1 - r) * .35; O(x + 22 + r * 160, -350 - r * 150, 24 + r * 60, '#5d5a58'); } c.globalAlpha = 1; LN(x - 30, -240, x - 160, 200, 'rgba(20,20,20,.35)', 2); LN(x + 70, -240, x + 190, 200, 'rgba(20,20,20,.35)', 2); } if (vis(-20, 260)) { LN(130, 216, 150, -420, '#6a4a2a', 10); RR(122, -150, 44, 34, 4, '#8a5a30'); } }
  if (vis(-160, 300) || vis(3900, 4260)) { P([-150, 190, 300, 216, 300, 1400, 60, 1400, -40, 700], '#17191e'); LN(-148, 204, 300, 230, '#d7a04a', 6); P([-20, 890, 300, 890, 300, 1400, 60, 1400], '#8a2d24'); P([3900, 216, 4260, 200, 4220, 620, 4050, 900, 4010, 1400, 3900, 1400], '#17191e'); LN(3900, 230, 4256, 214, '#d7a04a', 6); P([3900, 890, 4054, 890, 4010, 1400, 3900, 1400], '#8a2d24'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { O(90 + i * 55, 330 + j * 180, 10, '#ffdf8a'); O(3950 + i * 50, 330 + j * 130, 10, '#ffdf8a'); } if (vis(-160, 300)) TX('TITANIC', 90, 290, '#f3ead3', 40, 'Limelight'); }
  const flick = SK2 && SK2.t > .4 && Math.sin(T * 17) + Math.sin(T * 5.3) > 1.2, li = flick ? 0 : Math.max(.3, n);
  if (D > 1370) R(L, 1380, Rr - L, 40, '#17191e');
  for (let d = 0; d < 6; d++) {
    const y = d * DH, f = FL(d); if (f + 14 < U || y > D) continue;
    if (d === 0) { for (let i = Math.floor(L / 24); i < Rr / 24; i++) if (i * 24 > 300 && i * 24 < 3900) R(i * 24, f - 46, 2.5, 46, '#f3ead3'); const a = Math.max(L, 300), b = Math.min(Rr, 3900); if (b > a) { R(a, f - 48, b - a, 4, '#f3ead3'); R(a, f - 26, b - a, 2.5, '#f3ead3'); } }
    for (const [k, , x, w] of MAP[d]) if (vis(x, x + w)) { c.save(); c.beginPath(); c.rect(Math.max(x, L - 5), y, Math.min(x + w, Rr + 5) - Math.max(x, L - 5), 218); c.clip(); ROOMS[k](x, y, w, f, T, n, SK2 ? li : (d > 3 ? .8 : li)); c.restore(); if (d) { R(x - 4, y, 8, 126, '#efe6d0'); R(x + w - 4, y, 8, 126, '#efe6d0'); } else { R(x, y - 8, w, 10, '#efe6d0'); } }
    if (d === 0 && SK2 && SK2.t < .9) band(f);
    if (d === 0) for (let i = 1; i <= 20; i++) if (vis(BX(i) - 70, BX(i) + 70)) lifeboat(BX(i), f, i, SK2 ? SK2.bt[i].drop : 0);
    for (const s of SX) if (vis(s - 100, s + 100)) { c.save(); c.beginPath(); c.rect(s - 100, y - (d ? 0 : 10), 200, 228); c.clip(); ROOMS.stair(s - 100, y, 200, f, T, n, li, d, s === 2000); c.restore(); if (SK2 && d === 2 && s !== 3200 && !SK2.gate[s]) for (let i = 0; i < 9; i++) R(s - 80 + i * 20, f - 100, 4, 100, '#2d2a2c'); }
    const a = Math.max(L, 300), b = Math.min(Rr, 3900); if (b > a) { R(a, f, b - a, 14, d === 5 ? '#17191e' : '#6e4a2c'); R(a, f, b - a, 3.5, '#c99a62'); R(a, f + 11, b - a, 3, '#2d1c10'); } if (d) for (const x of [300, 3900]) if (vis(x - 8, x + 8)) R(x - 7, y - 14, 14, DH, '#17191e');
  }
  // insanlar
  for (const e of EX) { if (!vis(e.x - 30, e.x + 30) || (SK2 && depth(e.d, e.x) > 20)) continue; const f = FL(e.d); if (f < U || f > D + 100) continue; person(e.x, f, e.k, { t: T, dir: e.f, ph: e.v ? T * (SK2 ? 13 : 6) + e.x * .0 : null, vest: SK2 && e.d < 3 }); }
  for (const k in NPC) { const q = NPC[k]; if (!vis(q.x - 90, q.x + 90) || (SK2 && (G.saved[k] || (k !== 'kaptan' && depth(q.d, q.x) > 90)))) continue; const f = FL(q.d), dir = p.x < q.x ? -1 : 1, o = { t: T, dir }; if (k === 'finn') o.pose = 'play'; if (k === 'burke') o.pose = 'shovel'; if (k === 'odette' && Math.sin(T * .7) > .3) o.pose = 'dance'; if (k === 'henry') { person(q.x - 18, f, LOOK.henry, o); person(q.x + 20, f, LOOK.lily, { ...o, pose: 'dance' }); } else person(q.x, f, LOOK[k], o); if (k === 'nilsen' && (G.day !== 2 || G.fl.elsie)) person(q.x + 34, f, LOOK.elsie, { t: T, dir: -1 }); }
  if (!SK2 && G.day === 2 && G.fl.lost && !G.fl.found) { const e = ELSIE[G.hid]; person(e[1], FL(e[0]), LOOK.elsie, { t: T, dir: -1, pose: 'wave' }); }
  if (!SK2 && G.day === 3 && G.fl.theft && !G.fl.caught && !chase) person(3700, FL(2), LOOK.thief, { t: T }); if (chase) person(chase.x, FL(chase.d) + (chase.st > 0 ? (chase.from - chase.d) * DH * chase.st / .5 : 0), LOOK.thief, { ph: T * 14, dir: chase.f || 1 });
  if (!SK2 && G.day === 4 && !G.fl.fire && vis(3300, 3900)) for (let i = 0; i < 9; i++) { const x = 3340 + i * 62, h = 30 + Math.sin(T * 9 + i * 2) * 12; P([x - 15, FL(5), x, FL(5) - h, x + 15, FL(5)], '#ff7a2a'); P([x - 7, FL(5), x, FL(5) - h * .6, x + 7, FL(5)], '#ffd56a'); }
  const fol = []; if (G.day === 2 && G.fl.found && !G.fl.elsie) fol.push('elsie'); if (SK2?.kids) fol.push('henry', 'lily'); fol.forEach((k, i) => person(p.x - p.f * (34 + i * 28), py, LOOK[k], { t: T, dir: p.f, ph: p.mv ? T * 15 + i : null }));
  person(p.x, py, me(), { t: T, dir: p.f, ph: p.mv ? T * 12 : null, vest: SK2 && G.items.vest });
  // su
  if (SK2) { const s0 = surf(L - 60), s1 = surf(Rr + 60); if (Math.max(s0, s1) > U && Math.min(s0, s1) < D + 300) { c.globalAlpha = .7; c.fillStyle = '#176a74'; c.beginPath(); c.moveTo(L - 60, D + 900); const N = 40; for (let i = 0; i <= N; i++) { const x = lerp(L - 60, Rr + 60, i / N); c.lineTo(x, surf(x) + Math.sin(x * .03 + T * 3) * 4); } c.lineTo(Rr + 60, D + 900); c.fill(); c.globalAlpha = .8; c.strokeStyle = '#c9f0ee'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= N; i++) { const x = lerp(L - 60, Rr + 60, i / N); c.lineTo(x, surf(x) + Math.sin(x * .03 + T * 3) * 4); } c.stroke(); c.globalAlpha = 1; } if (flick) R(L - 300, U - 300, Rr - L + 600, D - U + 900, 'rgba(2,14,18,.55)'); }
  // işaretler
  for (const t of things()) if (!t.hid && vis(t.x - 20, t.x + 20) && Math.abs(t.d - p.d) < 3 && (!SK2 || t.pr)) { const y = FL(t.d) - (t.pr ? 128 : 118) + Math.sin(T * 4 + t.x) * 3; if (t === near || (near && t.x === near.x && t.d === near.d)) continue; c.fillStyle = t.pr ? '#e8b23a' : '#fff'; c.globalAlpha = .9; c.beginPath(); c.moveTo(t.x, y - 7); c.lineTo(t.x + 6, y); c.lineTo(t.x, y + 7); c.lineTo(t.x - 6, y); c.fill(); c.globalAlpha = 1; } if (near) mark2(near.x, FL(near.d) - 132);
  const st = SX.find(x => Math.abs(x - p.x) < 70); if (st && p.st <= 0) { const y = py - 150; if (p.d > 0) { RR(p.x - 33, y - 24, 30, 26, 6, '#0b2f37'); P([p.x - 26, y - 5, p.x - 10, y - 5, p.x - 18, y - 18], '#ffdf8a'); } if (p.d < 5) { RR(p.x + 3, y - 24, 30, 26, 6, '#0b2f37'); P([p.x + 10, y - 17, p.x + 26, y - 17, p.x + 18, y - 4], '#ffdf8a'); } }
  // yol oku
  const g = goal(); if (g && g.d != null) { let gx = g.a, w = ''; if (g.d !== p.d) { let l = SX.slice().sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x)); if (SK2 && p.d > 2 && !SK2.gate[l[0]] && l[0] !== 3200) w = ' (kapı kilitli)'; gx = l[0]; w = (g.d < p.d ? 'yukarı' : 'aşağı') + ' ' + Math.abs(g.d - p.d) + ' kat' + w; } if (gx != null) { const dx = gx - p.x, a = Math.abs(dx) > 55 ? Math.sign(dx) : 0, y = py - 176; const tw = w ? 22 + w.length * 7.4 : 0; if (a || w) { RR(p.x - 20 - tw / 2, y - 15, 40 + tw, 28, 9, '#c9402a'); if (a) { const ax = p.x + (a > 0 ? tw / 2 + 4 : -tw / 2 - 4) + Math.sin(T * 6) * 2; P(a > 0 ? [ax - 6, y - 9, ax + 8, y - 1, ax - 6, y + 7] : [ax + 6, y - 9, ax - 8, y - 1, ax + 6, y + 7], '#fff'); } if (w) TX(w, p.x - a * 6, y + 4, '#fff', 15); } } }
  c.restore();
  // oda adı
  if (!SK2 || p.d) { const r = MAP[p.d].find(r => p.x >= r[2] && p.x < r[2] + r[3]), nm = r ? r[1] : SX.some(s => Math.abs(s - p.x) < 100) ? (Math.abs(p.x - 2000) < 100 ? 'Büyük Merdiven' : 'Merdiven') : DECKS[p.d]; if (nm !== p.nm) { p.nm = nm; p.nt = T; } if (T - p.nt < 2.2 && !busy) { c.globalAlpha = clamp(2.2 - (T - p.nt), 0, 1); const ny = H * (pt ? .27 : .2), nw = nm.length * 15 + 40; RR(W / 2 - nw / 2, ny - 30, nw, 44, 10, '#0b2f37'); TX(nm, W / 2, ny, '#f6eedb', 25, 'Limelight'); c.globalAlpha = 1; } }
  if (SK2 && SK2.air < 1) { c.globalAlpha = .55 * (1 - SK2.air); R(0, 0, W, H, '#021217'); c.globalAlpha = 1; RR(W / 2 - 80, H * .3, 160, 14, 7, '#0b2f37'); RR(W / 2 - 78, H * .3 + 2, 156 * Math.max(0, SK2.air), 10, 5, '#9fe0e0'); TX('Nefes', W / 2, H * .3 - 8, '#fff', 17); }
}
const tanA2 = () => SK2 ? tanA() : 0;

// ---------- Başlık ----------
function drawTitle() {
  const pt = H > W, hz = H * (pt ? .66 : .64); sky(W, hz, .72); glow(W * .5, hz, Math.max(W, H) * .5, '#f0a35e', .55); const s = pt ? W / 640 : Math.min(W / 1150, H / 560); iceberg(W * (pt ? .86 : .84), hz + 6, s * 1.05, 1); sea(hz, W, H - hz, T, .8); ship(W * (pt ? .42 : .44), hz + 26 * s + Math.sin(T) * 2, s * (pt ? .82 : .95), { t: T, lit: 1, flip: 1 });
  c.globalAlpha = .16; for (let i = 0; i < 26; i++) R(W * .1 + rnd(i) * W * .7 + Math.sin(T * 2 + i) * 6, hz + 40 * s + i * 5, 30 + rnd(i + 3) * 50, 2, '#ffdf8a'); c.globalAlpha = 1;
}
// ---------- Döngü ----------
let last = performance.now(), hT = 0;
function step(dt) {
  T += dt; if (!busy) { if (MODE === 'street') upStreet(dt); else if (MODE === 'ship') upShip(dt); }
  const a = !busy && near && (MODE === 'street' || MODE === 'ship'); if (a) { const s = (PAD.on ? 'Ⓐ  ' : touch ? '' : 'E  ') + near.n; if ($('act').dataset.s !== s) { $('act').dataset.s = s; $('act').textContent = s; } } show('act', !!a);
  hT -= dt; if (hT <= 0 && G && (MODE === 'ship' || MODE === 'street')) { hT = .15; hud(); }
  if (seaG) seaG.gain.value = MODE === 'ship' ? (SK2 ? .22 : p.d === 0 ? .12 : .04) : .06;
}
function render(dt) { c = cx; c.setTransform(DPR, 0, 0, DPR, 0, 0); if (MODE === 'title') drawTitle(); else if (MODE === 'cine') drawCine(dt); else if (ST && (MODE === 'street' || MODE === 'wait')) drawStreet(); else if (p && (MODE === 'ship' || (MODE === 'wait' && SK2))) drawShip2(); else if (MODE === 'check') { c.save(); const s = Math.max(W / 800, H / 450); c.translate(W / 2 - 400 * s, H / 2 - 225 * s); c.scale(s, s); sky(800, 450, 0); R(0, 60, 800, 300, '#17191e'); R(0, 40, 800, 22, '#fbf6ea'); R(0, 62, 800, 5, '#d7a04a'); for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) O(40 + i * 58, 110 + j * 60, 11, '#8fb7b8'); R(0, 350, 800, 100, '#8a6b4a'); person(430, 372, LOOK.grant, { t: T, dir: -1, s: 1.5 }); person(355, 374, me(), { t: T, s: 1.5 }); c.restore(); } else { R(0, 0, W, H, '#0b2f37'); if (BG && MODE === 'wait') stage(BG, T); } }
function loop(n) { const dt = Math.min((n - last) / 1000, .05); last = n; step(dt); render(dt); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

$('bnew').onclick = () => { show('title', false); show('pick'); for (const [id, k, f] of [['pm', 'm', S.yard], ['pf', 'f', S.nursery]]) { const e = $(id).querySelector('canvas'), old = c; G = { g: k }; c = e.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.save(); c.scale(.92, .92); c.translate(-205, -118); f(1.2); c.restore(); c = old; } G = null; };
async function begin(g) { const n = $('nm').value.trim(); show('pick', false); G = fresh(g, n); snap(); MODE = 'wait'; await (g === 'm' ? introM() : introF()); G.m0 = G.money; startStreet(); }
$('pm').onclick = () => begin('m'); $('pf').onclick = () => begin('f');
$('bcont').onclick = () => { const l = load(); if (!l) return; G = l.G; show('title', false); if (l.tag === 'sink') { G.saved = {}; beginSink(); } else if (l.tag === 'street') { startStreet(); Object.assign(ST, l.st); cam = null; } else { startShip(); if (l.pos) [p.d, p.x] = l.pos; else if (!G.fl.cabin) { p.d = 3; p.x = 2000; } } };
show('bcont', !!load());
