'use strict';
// ---------- 25 olay: günlük bölümler, batış gecesi olayları, batış şarkısı ----------
const L = (a, b) => { EN.set(a, b); return a; };
const who = (n, rtr, ren, look) => ({ n, r: L(rtr, ren), look });
const SAM = who('Sam', 'Kaçak çocuk', 'Stowaway', LOOK.boy);
const ROSE = who('Rose', 'Harry\'nin kız kardeşi', 'Harry\'s sister', { ...LOOK.f, hat: null, apron: 0, scarf: null, hair: '#b0602c', top: '#4f6d5a', bot: '#4f6d5a' });
const CRANE = who('Crane', 'Dedektif', 'Detective', LOOK.patron);
const NORA = who('Nora', '2. sınıf yolcusu', '2nd class passenger', { ...LOOK.f, hat: null, apron: 0, scarf: null, hair: '#2c1d16', top: '#b0516a', bot: '#b0516a' });
const JAMES = who('James', '2. sınıf yolcusu', '2nd class passenger', { ...LOOK.m, scarf: null, hair: '#2c1d16', top: '#2f4a6d' });
const FAKE = who(L('Yabancı subay', 'Strange officer'), 'Üniformalı adam', 'Man in uniform', LOOK.grant);
const WILL = who('William', 'Whitlock\'un oğlu', 'Whitlock\'s son', LOOK.m);
const LOOKOUT = who(L('Gözcü Tom', 'Lookout Tom'), 'Gözcü', 'Lookout', LOOK.edgar);
const OLD = who(L('Bayan Price', 'Mrs. Price'), 'Yaşlı yolcu', 'Elderly passenger', LOOK.lady);
const OFFICER = who(L('Nöbetçi subay', 'Duty officer'), 'Gemi subayı', 'Ship\'s officer', LOOK.grant);
const beau = () => G.g === 'm' ? NORA : JAMES;

// konuşma satırları ve seçimler
async function chat(...l) { for (const [w, t] of l) await say(w, t); }
async function choose(w, t, opts) {
  const r = await ask(w, t, opts.map(o => o[0])), [, reply, fx = {}] = opts[r];
  for (const [k, v] of Object.entries(fx.rel || {})) rel(k, v); eff(fx); await say(w, reply); return r;
}
// mini oyun: kaybedersen tekrar dene, üçüncüden sonra hikâye devam eder
async function play(game) { for (let i = 0; i < 3; i++) { const r = await game(); if (r.win) { sfx('good'); return true; } if (i < 2) await say(null, L('Olmadı. Bir daha dene!', 'Not quite. Try again!')); } return false; }
const timing = (t, tx, btn, o) => () => mgTiming(t, tx, { btn, rounds: 4, need: 2, zone: .2, ...o });
const mash = (t, tx, btn) => () => mgMash(t, tx, { btn, decay: .12 });

const ST_ = []; // adımlar
const TITLE = {};
function ev(no, tr_, en) { TITLE[no] = L(tr_, en); }
function step_(no, day, at, goal, run, o = {}) { ST_.push({ id: `${no}-${day}-${ST_.length}`, no, day, at, goal: L(...goal), run, ...o }); }

// 1) Kaçak çocuk Sam
ev(1, 'Kaçak çocuk', 'The stowaway');
step_(1, 1, [5, 700], ['Ambardan bir hapşırık sesi geldi. Bak.', 'Someone sneezed in the cargo hold. Take a look.'], async () => {
  await chat([SAM, L('Şşşt! Bağırma, ne olur! Biletim yok benim.', 'Shh! Please don\'t shout! I don\'t have a ticket.')], [SAM, L('Adım Sam. On iki yaşındayım. New York\'ta teyzem var, başka kimsem yok.', 'I\'m Sam. I\'m twelve. I have an aunt in New York, and nobody else.')]);
  await choose(SAM, L('Beni ele verecek misin?', 'Are you going to give me away?'), [[L('"Hayır. Bu aramızda kalacak."', '"No. This stays between us."'), L('Yemin et! ... Tamam. Sana güveniyorum.', 'Swear it! ... All right. I trust you.')], [L('"Uslu durursan susarım."', '"I\'ll keep quiet if you behave."'), L('Kıpırdamam bile. Söz.', 'I won\'t even move. Promise.')]]);
}, { ch: LOOK.boy });
step_(1, 2, [3, 2250], ['Sam aç. Mutfaktan ekmek ve peynir al.', 'Sam is hungry. Get bread and cheese from the galley.'], async () => {
  await chat(['margit', L('Ekmek mi? Sen bu kadar yemezsin. Kimin için olduğunu sormayacağım. Al.', 'Bread? You don\'t eat that much. I won\'t ask who it\'s for. Here.')]); G.fl.bread = 1;
});
step_(1, 2, [5, 700], ['Ekmeği Sam\'e götür.', 'Take the food to Sam.'], async () => {
  await chat([SAM, L('İki gündür bir şey yemedim... Sen dünyanın en iyi insanısın.', 'I haven\'t eaten in two days... You\'re the best person in the world.')], [SAM, L('Gece buradan her şeyi duyuyorum. Geminin karnında garip sesler var.', 'At night I hear everything from here. There are strange noises in the ship\'s belly.')]);
}, { ch: LOOK.boy, after: 1 });
step_(1, 3, [5, 700], ['Görevliler ambarı arıyor! Sam\'i sakla.', 'Stewards are searching the hold! Hide Sam.'], async () => {
  await chat([OFFICER, L('Burada kaçak bir çocuk görülmüş. Sandıkların arasına bakacağız.', 'A stowaway boy was seen here. We\'ll search between the crates.')]);
  const w = await play(timing(L('Saklambaç', 'Hide and seek'), L('Subay arkasını dönünce sandığı kaydır. Yeşilde bas.', 'Slide the crate when the officer turns. Press in the green.'), L('Kaydır!', 'Slide!')));
  await chat([OFFICER, w ? L('Hm. Fareden başka bir şey yok. Gidelim.', 'Hm. Nothing but rats. Let\'s go.') : L('Bir ayakkabı mı gördüm? ... Neyse, düdük çaldı. Sonra bakarız.', 'Did I see a shoe? ... Never mind, that\'s the whistle. Later.')], [SAM, L('Kalbim duracaktı. Sen olmasan beni ilk limanda indirirlerdi.', 'My heart nearly stopped. Without you they\'d have put me off at the first port.')]);
}, { ch: LOOK.boy });
step_(1, 4, [5, 700], ['Sam\'e bir şey olursa nereye koşacağını öğret.', 'Teach Sam where to run if something happens.'], async () => {
  await choose(SAM, L('Ya gemiye bir şey olursa? Buradan nasıl çıkarım?', 'What if something happens to the ship? How do I get out?'), [[L('"Arka merdivenden en üste. Durmadan."', '"Up the aft stairs to the top. Don\'t stop."'), L('Arka merdiven. En üst. Aklımda!', 'Aft stairs. The top. Got it!')], [L('"Düdüğü duyunca beni bekle."', '"Wait for me when you hear the whistle."'), L('Beklerim. Ama gecikme.', 'I\'ll wait. But don\'t be late.')]]);
  G.fl.sam = 1;
}, { ch: LOOK.boy });
step_(1, 5, [5, 700], ['Sam ile son bir kez konuş.', 'Talk to Sam one last time.'], async () => {
  await chat([SAM, L('Yüzün bir tuhaf. Bir şey mi olacak?', 'You look strange. Is something going to happen?')], [SAM, L('Al, bu benim uğurlu düdüğüm. Gece beni ararsan sesimi tanı diye bir tane daha var bende.', 'Here, my lucky whistle. I have another one, so you\'ll know it\'s me tonight.')]); G.fl.sam = 2;
}, { ch: LOOK.boy });

// 2) Emanet (gemi işçisi)
ev(2, 'Harry\'nin emaneti', 'Harry\'s keepsake');
step_(2, 1, [2, 2800], ['Tersanede ölen Harry\'nin kız kardeşi gemideymiş. 2. sınıfta Rose\'u bul.', 'Harry, who died at the yard, had a sister aboard. Find Rose in 2nd class.'], async () => {
  await chat([ROSE, L('Harry\'yi tanıyor muydun? ... Mektuplarında hep bir arkadaşından bahsederdi.', 'You knew Harry? ... His letters always spoke of one friend.')], ['me', L('Saati bende. Son gün bana vermişti: "Rose\'a ulaştır" demişti.', 'I have his watch. He gave it to me that last day and said, "Get it to Rose."')], [ROSE, L('Şimdi alamam. Elim titriyor. Yarın değil, hazır olunca getir.', 'I can\'t take it now. My hands are shaking. Bring it when I\'m ready.')]);
}, { for: 'm', ch: ROSE.look });
step_(2, 3, [4, 2870], ['Harry\'nin saati durmuş. Çamaşırhanedeki tamir tezgâhında onar.', 'Harry\'s watch has stopped. Fix it at the workbench in the laundry.'], async () => {
  await play(timing(L('Saat tamiri', 'Watch repair'), L('Yayı doğru anda oturt.', 'Seat the spring at the right moment.'), L('Oturt!', 'Set!'), { zone: .17 }));
  await chat(['me', L('Tik... tak... Çalışıyor. Harry, sanki yanımdasın.', 'Tick... tock... It works. Harry, it\'s as if you\'re beside me.')]);
}, { for: 'm' });
step_(2, 4, [2, 2800], ['Çalışan saati Rose\'a ver.', 'Give the working watch to Rose.'], async () => {
  await choose(ROSE, L('Harry nasıl öldü? Bana doğruyu söyle.', 'How did Harry die? Tell me the truth.'), [[L('"Düşen iskeleden bir çocuğu kurtarırken."', '"Saving a boy from a falling scaffold."'), L('Tam ona göre... Teşekkür ederim. Bu gemide artık bir ailem var.', 'That\'s just like him... Thank you. I have family on this ship now.'), {}], [L('"İş kazasıydı. Acı çekmedi."', '"An accident at work. He didn\'t suffer."'), L('Bunu duymaya ihtiyacım vardı. Sağ ol.', 'I needed to hear that. Thank you.')]]);
  G.fl.rose = 1;
}, { for: 'm', ch: ROSE.look });

// 3) Leydi'nin sırrı (bakıcı)
ev(3, 'Leydi\'nin sırrı', 'The Lady\'s secret');
step_(3, 1, [2, 1150], ['Kamaraların önünde bir adam Leydi Ashford\'u soruyor.', 'A man is asking about Lady Ashford outside the cabins.'], async () => {
  await chat([CRANE, L('Sen Ashford\'ların bakıcısısın. Hanımın New York\'ta nerede kalacak?', 'You\'re the Ashfords\' nanny. Where will your lady stay in New York?')]);
  await choose(CRANE, L('Kocası iyi para veriyor. Bir adres, beş şilin.', 'Her husband pays well. One address, five shillings.'), [[L('"Ben sır satmam."', '"I don\'t sell secrets."'), L('Herkesin bir fiyatı vardır. Gözüm üstünde.', 'Everyone has a price. I\'ll be watching you.'), { rel: { ashford: 10 } }], [L('"Bilmiyorum ki."', '"I really don\'t know."'), L('Öğrenirsin. Yine konuşuruz.', 'You\'ll find out. We\'ll talk again.')]]);
}, { for: 'f', ch: LOOK.patron });
step_(3, 3, [2, 500], ['Leydi Ashford\'a adamı anlat.', 'Tell Lady Ashford about the man.'], async () => {
  await chat(['ashford', L('Crane... Demek beni bulmuş. Kocamdan kaçıyorum. Çocuklarımı bir daha göremeyebilirim.', 'Crane... so he found me. I\'m leaving my husband. I may never see my children again if he wins.')], ['ashford', L('Kız kardeşime bir telgraf gitmeli. Kimse görmeden Edgar\'a ver.', 'My sister must get a telegram. Give it to Edgar without anyone seeing.')]); G.fl.wire = 1;
}, { for: 'f' });
step_(3, 3, [0, 730], ['Gizli telgrafı Edgar\'a götür.', 'Take the secret telegram to Edgar.'], async () => {
  await chat(['edgar', L('Gizli mi? Bende her şey gizli kalır. Bip bip... Gitti bile.', 'Secret? Everything is secret with me. Beep beep... Already gone.')]); rel('edgar', 8);
}, { for: 'f', after: 1 });
step_(3, 4, [1, 1200], ['Crane, Leydi\'nin mektuplarını istiyor. Okuma salonunda oyala.', 'Crane wants the Lady\'s letters. Distract him in the reading room.'], async () => {
  await chat([CRANE, L('O çantada mektuplar var, biliyorum.', 'There are letters in that bag, I know it.')]);
  const w = await play(timing(L('El çabukluğu', 'Sleight of hand'), L('Adam bakmazken mektupları kitabın arasına kaydır.', 'Slip the letters into a book while he looks away.'), L('Kaydır!', 'Slide!')));
  await chat([CRANE, w ? L('Boş! Beni kandırdın... New York\'ta görüşürüz.', 'Empty! You tricked me... See you in New York.') : L('Aha, bir zarf! ... Bu bir çocuk resmi. Peh!', 'Aha, an envelope! ... It\'s a child\'s drawing. Bah!')], ['ashford', L('Sen bana bir bakıcıdan çok daha fazlasısın.', 'You are far more than a nanny to me.')]); rel('ashford', 15);
}, { for: 'f', ch: LOOK.patron });

// 4) Finn'in konseri
ev(4, 'Finn\'in konseri', 'Finn\'s concert');
step_(4, 2, 'finn', ['Finn bir şey soracakmış.', 'Finn wants to ask you something.'], async () => {
  await chat(['finn', L('Bu gece gerçek bir konser vereceğim! Ama bir sahnem yok. Odette\'ten rica eder misin?', 'Tonight I want to give a real concert! But I have no stage. Would you ask Odette?')]);
});
step_(4, 2, 'odette', ['Odette\'ten Finn için yardım iste.', 'Ask Odette to help Finn.'], async () => {
  await chat(['odette', L('Aşağı katta konser mi? Yıllardır bu kadar eğlenceli bir teklif almadım. Geliyorum!', 'A concert downstairs? I haven\'t had such a fun offer in years. I\'m coming!')]); rel('odette', 8);
}, { after: 1 });
step_(4, 2, [3, 450], ['Ortak salonda konseri başlat.', 'Start the concert in the common room.'], async () => {
  const w = await play(() => mgDance(L('Konser', 'Concert'), L('Nota altın çizgiye gelince o şeride bas.', 'Hit the lane when the note reaches the gold line.')));
  await chat(['finn', w ? L('Ayakta alkışladılar! New York beni bekliyor!', 'A standing ovation! New York is waiting for me!') : L('Biraz falso oldu ama herkes güldü. En güzel konser buydu.', 'A few wrong notes, but everyone smiled. Best concert ever.')]); rel('finn', 15);
}, { after: 2 });

// 5) Margit'in telgrafı
ev(5, 'Margit\'e sürpriz', 'A surprise for Margit');
step_(5, 2, 'margit', ['Margit dalgın görünüyor.', 'Margit seems far away.'], async () => {
  await chat(['margit', L('Kız kardeşimin doğum günü. Sekiz yıldır ilk kez aynı okyanustayız sayılır... Telgraf pahalı.', 'It\'s my sister\'s birthday. First time in eight years we\'re almost on the same side of the sea... Telegrams cost too much.')]);
});
step_(5, 2, [0, 730], ['Edgar\'dan Margit için bir telgraf rica et.', 'Ask Edgar to send a telegram for Margit.'], async () => {
  await chat(['edgar', L('Bedava telgraf yok... ama "test mesajı" var. Ne yazalım?', 'No free telegrams... but there are "test messages". What shall we write?')]);
  await choose('edgar', L('Çabuk, hat boşken.', 'Quick, while the line is free.'), [[L('"Yoldayım. Seni seviyorum."', '"I\'m on my way. I love you."'), L('Kısa ve güzel. Gitti!', 'Short and sweet. Sent!')], [L('"Tarçınlı çörek hazırla."', '"Have the cinnamon buns ready."'), L('Ha! Gitti!', 'Ha! Sent!')]]);
}, { after: 1 });
step_(5, 2, 'margit', ['Margit\'e haberi ver.', 'Give Margit the news.'], async () => {
  await chat(['margit', L('Gönderdin mi? Gerçekten mi? ... Gel buraya, sana bir tepsi çörek borcum var.', 'You sent it? Really? ... Come here, I owe you a whole tray of buns.')]); rel('margit', 20); eff({ food: 25 });
}, { after: 2 });

// 6) Whitlock'un oğlu
ev(6, 'Baba ve oğul', 'Father and son');
step_(6, 3, 'whitlock', ['Bay Whitlock yolcu listesine bakıp duruyor.', 'Mr. Whitlock keeps staring at the passenger list.'], async () => {
  await chat(['whitlock', L('Listede bir ad gördüm: William Whitlock. Üçüncü sınıfta. Benim oğlum... Git bak. Ben gidemem.', 'I saw a name on the list: William Whitlock. Third class. My son... Go and see. I can\'t.')]);
});
step_(6, 3, [3, 3450], ['Yemekhanede William\'ı bul.', 'Find William in the mess hall.'], async () => {
  await chat([WILL, L('Babam mı gönderdi? Beş yıl önce beni evden kovdu.', 'My father sent you? He threw me out five years ago.')]);
  await choose(WILL, L('Neden şimdi?', 'Why now?'), [[L('"Gururu büyük ama gözleri doluydu."', '"He\'s proud, but his eyes were wet."'), L('... Peki. Bir çay. Sadece bir çay.', '... All right. One cup of tea. Just one.')], [L('"Parasını istemiyorsan selamını al."', '"Forget his money. Take his hello."'), L('Selam bedava. Geliyorum.', 'A hello costs nothing. I\'ll come.')]]);
}, { after: 1, ch: LOOK.m });
step_(6, 3, 'whitlock', ['Bay Whitlock\'a oğlunun geleceğini söyle.', 'Tell Mr. Whitlock his son is coming.'], async () => {
  await chat(['whitlock', L('Gelecek mi? ... Fabrikalarımın hepsi bir yana. Sağ ol, evlat.', 'He\'s coming? ... That\'s worth more than all my factories. Thank you, child.')]); rel('whitlock', 25); earn(5);
}, { after: 2 });

// 7) Odette yüzme öğreniyor
ev(7, 'Yüzme dersi', 'Swimming lesson');
step_(7, 4, 'odette', ['Odette senden bir iyilik isteyecek.', 'Odette has a favour to ask.'], async () => {
  await chat(['odette', L('Sana sırrımı söylemiştim: yüzme bilmiyorum. Havuzda buluşalım. Kimseye söyleme.', 'I told you my secret: I can\'t swim. Meet me at the pool. Tell nobody.')]);
});
step_(7, 4, [4, 1250], ['Havuzda Odette\'e yüzme öğret.', 'Teach Odette to swim at the pool.'], async () => {
  await play(mash(L('Yüzme dersi', 'Swimming lesson'), L('Onu suyun üstünde tut!', 'Keep her afloat!'), L('Kulaç!', 'Stroke!')));
  await chat(['odette', L('Batmadım! Ben, Odette, batmadım! Bu geceyi şarkı yapacağım.', 'I didn\'t sink! I, Odette, didn\'t sink! I\'ll write a song about it.')]); rel('odette', 20); G.fl.odswim = 1;
}, { after: 1 });

// 8) Salgın korkusu
ev(8, 'Revirde ateş', 'Fever in the infirmary');
step_(8, 3, 'hale', ['Revirde bir hastalık söylentisi var. Doktora koş.', 'There\'s talk of sickness. Run to the doctor.'], async () => {
  await chat(['hale', L('Üç çocuk ateşlendi. Salgın derlerse panik olur. Temiz çarşaf ve sıcak su lazım. Çamaşırhane!', 'Three children have a fever. If anyone says epidemic there\'ll be panic. I need clean sheets and hot water. The laundry!')]);
});
step_(8, 3, [4, 2870], ['Çamaşırhaneden sıcak su ve çarşaf al.', 'Fetch hot water and sheets from the laundry.'], async () => {
  await play(timing(L('Kazan başında', 'At the boiler'), L('Suyu taşırmadan doldur.', 'Fill without spilling.'), L('Doldur!', 'Pour!'))); G.fl.sheets = 1;
}, { after: 1 });
step_(8, 3, 'hale', ['Malzemeleri doktora götür.', 'Take the supplies to the doctor.'], async () => {
  await chat(['hale', L('Ateş düşüyor. Salgın değilmiş: fazla pasta yemişler! Yine de sen harikaydın.', 'The fever is falling. No epidemic: too much cake! Still, you were wonderful.')]); rel('hale', 25);
}, { after: 2 });

// 9) Ateşçilerin hakkı
ev(9, 'Ateşçilerin hakkı', 'The stokers\' due');
step_(9, 2, 'burke', ['Kazan dairesinde kavga çıkacak gibi.', 'Trouble is brewing in the boiler room.'], async () => {
  await chat(['burke', L('İki vardiyadır su molası yok. Adamlar küreği bırakacak. Köprüye biri gitmeli, ateşçiyi dinlemezler.', 'Two shifts without a water break. The men will down shovels. Someone must go to the bridge, they won\'t hear a stoker.')]);
});
step_(9, 2, [0, 470], ['Köprüde ateşçilerin derdini anlat.', 'Speak for the stokers on the bridge.'], async () => {
  await choose(OFFICER, L('Ateşçiler mi? Ne istiyorlar?', 'The stokers? What do they want?'), [[L('"Sadece su ve on dakika. Gemi onlarla yürüyor."', '"Only water and ten minutes. The ship runs on them."'), L('Haklı bir istek. Emri veriyorum.', 'A fair request. I\'ll give the order.'), { rel: { burke: 12, kaptan: 6 } }], [L('"Vermezseniz gemi durur!"', '"Give it or the ship stops!"'), L('Tehdit mi? ... Peki, bu seferlik.', 'A threat? ... Fine, this once.'), { rel: { burke: 8 } }]]);
}, { after: 1 });

// 10) Aşk hikâyesi
ev(10, 'Güvertede bir bakış', 'A glance on deck');
step_(10, 2, [1, 500], ['Gezinti güvertesinde biri şapkasını rüzgâra kaptırdı.', 'Someone on the promenade lost a hat to the wind.'], async () => {
  const b = beau(); await play(mash(L('Uçan şapka', 'Runaway hat'), L('Şapka denize düşmeden yakala!', 'Catch the hat before it hits the sea!'), L('Koş!', 'Run!')));
  await chat([b, L('Şapkamı kurtardın! Ya da denedin. Ben bunu kahraman sayarım.', 'You saved my hat! Or tried to. That makes you a hero to me.')]);
}, { ch: () => beau().look });
step_(10, 3, [1, 1200], ['Okuma salonunda o yolcu seni bekliyor.', 'That passenger is waiting in the reading room.'], async () => {
  await choose(beau(), L('New York\'a varınca ne yapacağını düşündün mü? Yalnız mı?', 'Have you thought about what you\'ll do in New York? Alone?'), [[L('"Belki yalnız değilimdir."', '"Maybe not alone."'), L('Belki... Bu kelimeyi sevdim.', 'Maybe... I like that word.')], [L('"Önce ayaklarımın üstünde durmalıyım."', '"First I must stand on my own feet."'), L('Buna saygı duyarım. Beklemeyi bilirim.', 'I respect that. I know how to wait.')]]);
}, { ch: () => beau().look });
step_(10, 4, [1, 3600], ['Gün batarken arka güverteye git.', 'Go to the aft deck at sunset.'], async () => {
  const b = beau(); await chat([b, L('Bak, güneş denize iniyor. Bu anı saklayalım.', 'Look, the sun is sinking into the sea. Let\'s keep this moment.')], [b, L('Ne olursa olsun, New York rıhtımında saat on ikide beklerim.', 'Whatever happens, I\'ll wait at the New York pier at twelve.')]); G.fl.love = 1;
}, { ch: () => beau().look });

// 11) Kayıp mektup
ev(11, 'Kayıp mektup', 'The lost letter');
step_(11, 1, [4, 2250], ['Posta odasında çuvallar devrilmiş. Yardım et.', 'Mail sacks have toppled in the mail room. Help out.'], async () => {
  await play(timing(L('Mektup ayıklama', 'Sorting mail'), L('Zarfı doğru göze at.', 'Toss each letter in the right slot.'), L('At!', 'Toss!')));
  await chat(['me', L('Bir mektup yere düşmüş: "Bayan Price, 2. sınıf. Acil."', 'One letter fell: "Mrs. Price, 2nd class. Urgent."')]);
});
step_(11, 1, [2, 2950], ['Mektubu Bayan Price\'a ulaştır.', 'Deliver the letter to Mrs. Price.'], async () => {
  await chat([OLD, L('Torunum doğmuş! Bu mektubu kaybolsun istemezdim. Al şu parayı.', 'My grandchild is born! I\'d hate to have lost this. Take these coins.')]); earn(3);
}, { after: 1, ch: LOOK.lady });

// 12) Sahte subay
ev(12, 'Sahte subay', 'The false officer');
step_(12, 4, [0, 2000], ['Bir subay filika listelerini değiştiriyor. Tuhaf.', 'An officer is changing the lifeboat lists. Strange.'], async () => {
  await chat([FAKE, L('Ne bakıyorsun? Yerler parayla. Herkes yüzemez, herkes binemez.', 'What are you looking at? Seats cost money. Not everyone swims, not everyone boards.')], ['me', L('Ceketi ona büyük. Bu adam subay değil!', 'His jacket is too big. This man is no officer!')]);
}, { ch: LOOK.grant });
step_(12, 4, [1, 2400], ['Sahte subayı sigara salonunda takip et.', 'Follow the false officer to the smoking room.'], async () => {
  const w = await play(timing(L('Gizli takip', 'Shadowing'), L('Arkasını dönünce saklan.', 'Hide when he turns around.'), L('Saklan!', 'Hide!')));
  await chat(['me', w ? L('Listeyi cebinden aldım. Kanıt elimde!', 'I got the list from his pocket. I have proof!') : L('Beni gördü ama listeyi düşürdü. Aldım!', 'He saw me but dropped the list. Got it!')]);
}, { after: 1 });
step_(12, 5, 'kaptan', ['Sahte listeyi kaptana teslim et.', 'Hand the false list to the captain.'], async () => {
  await chat(['kaptan', L('Gemimde bilet satan bir sahtekâr! Onu hemen kilitliyorum. Gözün keskinmiş.', 'A fraud selling seats on my ship! I\'ll have him locked up. You have sharp eyes.')]); rel('kaptan', 8); G.fl.fake = 1;
});

// 13) Hileci
ev(13, 'Kart hilesi', 'The card cheat');
step_(13, 2, [1, 2300], ['Sigara salonunda biri hep kazanıyor.', 'Someone in the smoking room never loses.'], async () => {
  await chat(['whitlock', L('Üç elde on sterlin kaybettim. Ya şeytan bu adam ya hileci. Bileğine bak.', 'Ten pounds gone in three hands. He\'s the devil or a cheat. Watch his wrist.')]);
  const w = await play(timing(L('Hileyi yakala', 'Catch the cheat'), L('Kart kolundan çıkarken bas.', 'Press as the card leaves his sleeve.'), L('Yakala!', 'Caught!'), { zone: .17 }));
  await chat(['whitlock', w ? L('Kolundan as çıktı! Seni yanıma muhasebeci alacağım.', 'An ace up his sleeve! I should hire you as my bookkeeper.') : L('Kaçtı ama kartları kaldı: beş as! Yine de sağ ol.', 'He got away but left the cards: five aces! Thanks anyway.')]); rel('whitlock', 12);
});

// 14) Gizlenen yangın
ev(14, 'Gizli yangın', 'The hidden fire');
step_(14, 1, [5, 3500], ['Kömürlüğün duvarı sıcak. Bir bak.', 'The bunker wall is hot. Look into it.'], async () => {
  await chat(['me', L('Demir kıpkırmızı... İçeride kömür için için yanıyor!', 'The iron is glowing... The coal is smouldering inside!')]);
});
step_(14, 1, 'burke', ['Burke\'e sıcak duvarı sor.', 'Ask Burke about the hot wall.'], async () => {
  await chat(['burke', L('Limandan beri yanıyor. Yolcu duymasın dediler. Sen de duymadın, tamam mı? Ama gözüm üstünde olacak.', 'It\'s burned since port. They said passengers mustn\'t know. You didn\'t hear it, right? But I\'ll keep watch.')]); rel('burke', 8);
}, { after: 1 });

// 15) Kayıp dürbün
ev(15, 'Kayıp dürbün', 'The missing binoculars');
step_(15, 3, [0, 1500], ['Gözcü güvertede telaşla bir şey arıyor.', 'A lookout is searching the deck in a hurry.'], async () => {
  await chat([LOOKOUT, L('Gözcü dürbünü kayıp! Onsuz karanlıkta buz görmek çok zor. Spor salonuna bak, oradaydım.', 'The lookout binoculars are gone! Ice is hard to see in the dark without them. Check the gym, I was there.')]);
}, { ch: LOOK.edgar });
step_(15, 3, [0, 3750], ['Spor salonunda dürbünü ara.', 'Search the gym for the binoculars.'], async () => {
  await chat(['me', L('Tahta atın altında! Camı sağlam.', 'Under the wooden horse! The lenses are fine.')]); G.fl.bino = 1;
}, { after: 1 });
step_(15, 3, [0, 1500], ['Dürbünü gözcüye ver.', 'Return the binoculars to the lookout.'], async () => {
  await chat([LOOKOUT, L('Sen bir melek misin? Kaptana senden söz edeceğim.', 'Are you an angel? I\'ll mention you to the captain.')]); rel('kaptan', 6);
}, { after: 2, ch: LOOK.edgar });

// 16) Kapı anahtarı
ev(16, 'Demir kapının anahtarı', 'The gate key');
step_(16, 5, 'nilsen', ['Bayan Nilsen kilitli kapılardan korkuyor.', 'Mrs. Nilsen is afraid of the locked gates.'], async () => {
  await chat(['nilsen', L('Dün gece kapı yine kilitliydi. Anahtar mürettebat koğuşunda asılı dururmuş...', 'The gate was locked again last night. They say the key hangs in the crew quarters...')]);
});
step_(16, 5, [4, 3600], ['Mürettebat koğuşundan anahtarı al.', 'Take the key from the crew quarters.'], async () => {
  const w = await play(timing(L('Sessiz adımlar', 'Silent steps'), L('Horlama yükselince bir adım at.', 'Step when the snoring is loud.'), L('Adım!', 'Step!')));
  await chat(['me', w ? L('Anahtar cebimde. Kimse uyanmadı.', 'The key is in my pocket. Nobody woke.') : L('Biri uyandı! Ama "çocuklar için" deyince anahtarı kendi verdi.', 'Someone woke! But when I said "for the children", he handed me the key.')]); G.fl.key = 1; toast(L('Aldın: kapı anahtarı', 'Got: gate key'));
}, { after: 1 });

// 17) Büyük balo
ev(17, 'Büyük balo', 'The grand ball');
step_(17, 4, [3, 1400], ['Büyük salonda balo var. Kapıdaki görevliyi aş.', 'There\'s a ball in the grand saloon. Get past the doorman.'], async () => {
  await choose(OFFICER, L('Davetiyeniz?', 'Your invitation?'), [[L('"Kont Bilmemne\'nin yeğeniyim."', '"I\'m Count Somebody\'s cousin."'), L('Ah, elbette! Buyrun, asalet belli oluyor.', 'Ah, of course! Nobility shows.')], [L('"Yok. Ama çok güzel dans ederim."', '"I have none. But I dance beautifully."'), L('Bunu görmem lazım. Geçin.', 'This I must see. Go in.')]]);
  const w = await play(() => mgDance(L('Büyük balo', 'The grand ball'), L('Nota altın çizgiye gelince o şeride bas.', 'Hit the lane when the note reaches the gold line.')));
  await chat([beau(), w ? L('Bütün salon sana bakıyor. Ben de.', 'The whole room is watching you. So am I.') : L('Ayağıma bastın. Zarifçe ama.', 'You stepped on my foot. Elegantly, though.')]);
}, { ch: () => beau().look });

// 18) Halat çekme
ev(18, 'Halat çekme', 'Tug of war');
step_(18, 1, [3, 3450], ['Yemekhanede halat çekme turnuvası var!', 'There\'s a tug of war in the mess hall!'], async () => {
  const w = await play(mash(L('Halat çekme', 'Tug of war'), L('Takımınla asıl!', 'Heave with your team!'), L('Çek!', 'Pull!')));
  await chat(['finn', w ? L('KAZANDIK! İrlanda seni evlat edindi!', 'WE WON! Ireland has adopted you!') : L('Kaybettik ama güzel yuvarlandık!', 'We lost, but we fell beautifully!')]); rel('finn', 8); if (w) earn(2);
});

// 19) Aşçılar ve ateşçiler
ev(19, 'Ateşçiler aşçılara karşı', 'Stokers versus cooks');
step_(19, 3, [3, 2300], ['Mutfakta patates soyma yarışı kızışıyor.', 'A potato peeling race is heating up in the galley.'], async () => {
  await chat(['margit', L('Burke\'ün adamları bizden hızlı olduklarını söylüyor. Bizim takıma geç!', 'Burke\'s lads say they\'re faster than us. Join our side!')]);
  const w = await play(mash(L('Patates yarışı', 'Potato race'), L('Bıçak durmasın!', 'Keep that knife moving!'), L('Soy!', 'Peel!')));
  await chat(['burke', w ? L('Yenildik... Margit, bu yolcuyu nereden buldun?', 'Beaten... Margit, where did you find this one?') : L('Kazandık! Ama teselli ödülü: bir tabak patates.', 'We won! Consolation prize: a plate of potatoes.')]); rel('margit', 10); rel('burke', 6);
});

// 20) Kaptanın akşam yemeği
ev(20, 'Kaptanın sofrası', 'The captain\'s table');
step_(20, 4, 'kaptan', ['Köprüye uğra, kaptanın bir daveti var.', 'Stop by the bridge, the captain has an invitation.'], async () => {
  await chat(['kaptan', L('Bu akşam soframa gel. Büyük salonda. Bir kaptan da sohbet arar.', 'Join my table tonight, in the grand saloon. Even a captain likes company.')]);
});
step_(20, 4, [3, 1750], ['Kaptanın sofrasına otur.', 'Take a seat at the captain\'s table.'], async () => {
  await choose('kaptan', L('Bay Whitlock daha hızlı gidelim diyor. Sen ne dersin?', 'Mr. Whitlock says we should go faster. What do you say?'), [[L('"Geç varmak, hiç varmamaktan iyidir."', '"Better late than never arriving."'), L('Bunu seyir defterime yazacağım.', 'I\'ll write that in my log.'), { rel: { kaptan: 10 }, food: 50 }], [L('"Siz bilirsiniz, kaptan."', '"You know best, captain."'), L('Keşke hep öyle olsa. Buyur, ye.', 'I wish that were always so. Eat up.'), { rel: { kaptan: 3 }, food: 50 }]]);
}, { after: 1 });

const extra = [ // batış gecesi olayları
  [21, L('Kilitli koridor', 'The locked corridor')], [22, L('Son imdat mesajı', 'The last distress call')], [23, L('Su basan kamara', 'The flooded cabin')], [24, L('Ters dönen filika', 'The overturned boat')], [25, L('Sabaha kadar', 'Until dawn')]];
for (const [n, t] of extra) TITLE[n] = t;

// ---------- Motor ----------
const lookOf = s => typeof s.ch === 'function' ? s.ch() : s.ch;
const dayList = () => G ? ST_.filter(s => s.day === G.day && (!s.for || s.for === G.g)) : [];
const done = s => !!G.ev?.[s.id];
function open_(s) { if (done(s)) return false; const same = dayList().filter(x => x.no === s.no); return same.slice(0, same.indexOf(s)).every(done); }
const pendingList = () => dayList().filter(open_);
const pending = () => !!G && dayList().some(s => !done(s));
const posOf = s => Array.isArray(s.at) ? s.at : [NPC[s.at].d, NPC[s.at].x];
const dist = s => { const [d, x] = posOf(s); return Math.abs(d - p.d) * 900 + Math.abs(x - p.x); };
const tasksOf = () => { const m = new Map(); for (const s of dayList()) m.set(s.no, (m.get(s.no) ?? true) && done(s)); return [...m]; };
async function runStep(s) {
  if (s.busy) return; s.busy = 1;
  try { G.way = null; await s.run(); (G.ev ||= {})[s.id] = 1; pass(10); if (dayList().filter(x => x.no === s.no).every(done)) { sfx('good'); toast(`Görev tamam: ${TITLE[s.no]}`); } else toast(L('Görev ilerledi', 'Quest updated')); save(); G.evPos = [p.d, p.x]; }
  finally { s.busy = 0; }
}
RX.push([/^Görev tamam: (.+)$/, a => `Quest complete: ${tr(a)}`], [/^Görev \((\d+)\/(\d+)\):$/, (a, b) => `Quest (${a}/${b}):`]);

const quest0 = quest;
const mainLeft = () => /İnsan|dans|Nilsen|Elsie|çığlık|Hırsız|Şüpheli|Kolye|Duman|Rüyan|Kamaranı/.test(quest0().x);
quest = function () {
  if (mainLeft()) return quest0();
  const l = pendingList().sort((a, b) => dist(a) - dist(b)); if (!l.length) return quest0();
  const t = tasksOf(), [d, a] = posOf(l[0]); return { x: `<b>Görev (${t.filter(x => x[1]).length + 1}/${t.length}):</b> ${l[0].goal}`, d, a };
};
const talk0 = talk;
talk = async function (k) {
  if (!SK2 && !(k === 'kaptan' && G.day === 5 && !G.fl.told) && !(G.day === 2 && k === 'nilsen') && !(G.day === 3 && k === 'ashford' && !G.fl.jewel) && !(G.day === 4 && k === 'burke' && !G.fl.fire)) {
    const s = pendingList().find(x => x.at === k); if (s) { if (!G.met[k]) { G.met[k] = 1; rel(k, 5); } return runStep(s); }
  }
  return talk0(k);
};
const things0 = things;
things = function () {
  const a = things0(); if (SK2) return a;
  for (const s of pendingList()) if (Array.isArray(s.at)) a.push({ d: s.at[0], x: s.at[1], n: TITLE[s.no], pr: 3, f: () => runStep(s) });
  return a;
};
const bed0 = bed;
bed = async function () {
  if (G.fl.cabin && (G.day < 5 || G.fl.told) && (mainLeft() && G.day < 5 || pending())) {
    await say(null, L('Uyumadan önce bugünün görevlerini bitirmelisin. Defter\'de her görevin yolunu görebilirsin.', 'You must finish today\'s quests before you can sleep. Your Journal shows the way to each one.')); return openJournal();
  }
  return bed0();
};

// defter: bugünün görevleri
const journal1 = openJournal;
openJournal = function () {
  if (busy) return; journal1();
  const h = $('box').querySelector('h2'); if (!h || !G || MODE !== 'ship') return;
  const box = document.createElement('div'); box.className = 'tasks';
  const line = (text, ok, go) => { const r = document.createElement('div'); r.className = 'task' + (ok ? ' ok' : ''); const s = document.createElement('span'); s.textContent = text; const m = document.createElement('i'); m.textContent = ok ? '✓' : '○'; r.append(m, s); if (go) { const b = document.createElement('button'); b.className = 'alt'; b.textContent = L('Yolu göster', 'Show way'); b.onclick = () => { $('box').querySelector('.go').click(); G.way = go; }; r.append(b); } box.append(r); };
  const title = document.createElement('h3'); title.textContent = L('Bugünün görevleri', 'Today\'s quests'); box.append(title);
  if (SK2) { for (const [n] of extra) line(TITLE[n], !!G.fl['n' + n]); }
  else {
    if (mainLeft()) { const q = quest0(); line(G.day === 1 && !G.fl.cabin ? L('Kamaranı bul', 'Find your cabin') : DAYT[G.day], false, { d: q.d ?? p.d, a: q.a ?? p.x, n: DAYT[G.day] }); }
    else line(DAYT[G.day], true);
    for (const [no, ok] of tasksOf()) { const s = pendingList().find(x => x.no === no); line(TITLE[no], ok, s && { d: posOf(s)[0], a: posOf(s)[1], n: TITLE[no] }); }
  }
  h.after(box);
};
$('bjour').onclick = () => openJournal();
const diaryPage0 = diaryPage;
diaryPage = function () { const d = diaryPage0(); for (const [no, ok] of tasksOf()) if (ok) d.l.splice(d.l.length - 1, 0, TITLE[no]); return d; };

// ---------- Batış gecesi ----------
const sink0 = sinkThings;
sinkThings = function () {
  const a = sink0(), add = (n, d, x, run) => { if (!G.fl['n' + n] && depth(d, x) < 70) a.push({ d, x, n: TITLE[n], pr: 3, f: async () => { if (G.fl['n' + n]) return; G.fl['n' + n] = 1; await run(); toast(`Görev tamam: ${TITLE[n]}`); } }); };
  add(21, 3, 1500, async () => {
    await say(null, L('Demir kapının ardında bir aile sıkışmış!', 'A family is trapped behind the iron gate!'));
    const w = G.fl.key || await play(timing(L('Kilidi zorla', 'Force the lock'), L('Doğru anda asıl.', 'Heave at the right moment.'), L('Asıl!', 'Heave!')));
    if (G.fl.key) await say(null, L('Cebindeki anahtar! Kapı tek hamlede açıldı.', 'The key in your pocket! The gate swings open at once.'));
    if (w) { G.saved.x21 = 1; await say(OLD, L('Çocuklarımız... Tanrı seni korusun! Yukarı, koşun!', 'Our children... God bless you! Up, run!')); } else { SK2.t += .02; await say(null, L('Kapı zor açıldı. Çok zaman kaybettin.', 'The gate barely gave way. You lost a lot of time.')); G.saved.x21 = 1; }
  });
  add(22, 0, 790, async () => {
    await say('edgar', L('Ellerim dondu! SOS\'u sen gönder: üç kısa, üç uzun, üç kısa!', 'My hands are frozen! You send the SOS: three short, three long, three short!'));
    const w = await play(timing(L('SOS', 'SOS'), L('Tuşa tam zamanında bas.', 'Tap the key in time.'), L('Bip!', 'Beep!'), { rounds: 5, need: 3 }));
    await say('edgar', w ? L('Carpathia cevap verdi! Geliyorlar!', 'The Carpathia answered! They\'re coming!') : L('Parazit çok... ama biri duydu sanırım.', 'So much static... but I think someone heard.')); if (w) G.fl.sos = 1;
  });
  add(23, 2, 1100, async () => {
    await say(null, L('Kamaranın kapısı sıkışmış, içeriden düdük sesi geliyor!', 'A cabin door is jammed, and there\'s a whistle inside!'));
    await play(mash(L('Sıkışan kapı', 'Jammed door'), L('Omuz ver, kapıyı kır!', 'Shoulder the door!'), L('Vur!', 'Ram!')));
    G.saved.x23 = 1; await say(SAM, G.fl.sam ? L('Beni buldun! Dinle, filikaların orada duydum...', 'You found me! Listen, I heard something by the boats...') : L('Sağ ol! Filikaların orada bir şey duydum...', 'Thank you! I heard something by the boats...'));
    SK2.hints = Math.min(4, SK2.hints + (G.fl.sam ? 2 : 1)); await say(SAM, hintText());
  });
  return a;
};
const ending0 = ending;
ending = async function (k) {
  if (k !== 'lost' && SK2 && !G.fl.n24) {
    MODE = 'wait'; G.fl.n24 = 1;
    await say(null, L('Karanlıkta bir filika ters dönmüş! İnsanlar suda çırpınıyor.', 'A boat has flipped in the dark! People are struggling in the water.'));
    const a = await play(mash(L('Ters dönen filika', 'The overturned boat'), L('Hep birlikte çevirin!', 'Flip it together!'), L('Çevir!', 'Flip!')));
    await say(null, a ? L('Filika doğruldu! Bir düzine insan tırmanıyor.', 'The boat is upright! A dozen people climb in.') : L('Filika dönmedi ama herkes gövdesine tutundu.', 'It wouldn\'t turn, but everyone clings to the hull.'));
    if (a) G.saved.x24 = 1; G.fl.n25 = 1;
    await say(null, L('Soğuk dayanılmaz. Uyursan uyanamazsın. Herkesi uyanık tut.', 'The cold is unbearable. Sleep and you won\'t wake. Keep everyone awake.'));
    const b = await play(timing(L('Sabaha kadar', 'Until dawn'), L('Kalp atışını yakala, şarkıyı sürdür.', 'Catch the heartbeat and keep singing.'), L('Söyle!', 'Sing!'), { rounds: 5, need: 3 }));
    await say(null, b ? L('Ufukta bir ışık. Herkes hâlâ uyanık.', 'A light on the horizon. Everyone is still awake.') : L('Ufukta bir ışık. Titriyorsun ama dayandın.', 'A light on the horizon. You\'re shaking, but you made it.'));
    if (G.fl.love) await say(null, L('Rıhtımda saat on ikide biri seni bekleyecek.', 'Someone will be waiting on the pier at twelve.'));
    if (G.fl.sam) await say(SAM, L('Teyzemi bulunca seni de yemeğe çağıracağız. Söz!', 'When I find my aunt, you\'re coming to dinner. Promise!'));
  }
  return ending0(k);
};

// ---------- Batış şarkısı ----------
const SONG = new Audio('music/fading-into-dawn.mp3'); SONG.loop = true; SONG.preload = 'auto';
let songOn = false, songPrimed = false;
const prime = () => { if (songPrimed) return; songPrimed = true; if (songOn) return; SONG.muted = true; SONG.play().then(() => { if (!songOn) SONG.pause(); SONG.muted = false; }).catch(() => { songPrimed = false; SONG.muted = false; }); };
addEventListener('pointerdown', prime); addEventListener('keydown', prime);
function songTick() {
  if (!songOn) { if (!SONG.paused && !SONG.muted) SONG.pause(); return; }
  musicMode = ''; SONG.muted = muted || !CFG.mus; SONG.volume = CFG.mus / 100 * .8;
  if (document.hidden) SONG.pause(); else if (SONG.paused) SONG.play().catch(() => { });
}
setInterval(songTick, 250);
const startSink0 = startSink; startSink = function () { songOn = true; SONG.currentTime = 0; songTick(); return startSink0(); };
const beginSink0 = beginSink; beginSink = function () { beginSink0(); songOn = true; songTick(); };
const toTitle0 = toTitle; toTitle = function () { songOn = false; toTitle0(); songTick(); };

// görev karakterleri gemide görünsün
setInterval(() => {
  if (!G || MODE !== 'ship' || !p) return;
  EX = EX.filter(e => !e.ev); if (SK2) return;
  for (const s of pendingList()) if (s.ch) { const [d, x] = posOf(s); EX.push({ ev: 1, k: lookOf(s), d, x: x + 42, a: x, b: x, v: 0, f: -1 }); }
}, 200);
