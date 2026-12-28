'use strict';
// ---------- İçerik: gemi planı, insanlar, konuşmalar ----------
const CITY = 'Liverpool';            // başlangıç limanı
const DH = 230;                      // kat yüksekliği
const SX = [900, 2000, 3200];        // merdivenler
const DECKS = ['Filika Güvertesi', 'A Güvertesi', 'B Güvertesi', 'D Güvertesi', 'F Güvertesi', 'Kazan Katı'];
const MAP = [ // [tür, ad, x, genişlik]
  [['bridge', 'Kaptan Köşkü', 300, 340], ['telsiz', 'Telsiz Odası', 640, 240], ['gym', 'Spor Salonu', 3620, 280]],
  [['gezinti', 'Gezinti Güvertesi', 300, 500], ['okuma', 'Okuma Salonu', 1000, 450], ['salon', 'Müzik Salonu', 1450, 450], ['sigara', 'Sigara Salonu', 2100, 500], ['kafe', 'Palmiyeli Kafe', 2600, 500], ['gezinti', 'Arka Gezinti', 3300, 600]],
  [['suit', 'Ashford Süiti', 300, 500], ['kamara1', '1. Sınıf Kamaralar', 1000, 400], ['restoran', 'Restoran', 1400, 500], ['magaza', 'Mağaza', 2100, 450], ['kamara2', '2. Sınıf Kamaralar', 2550, 550], ['kutuphane', 'Kütüphane', 3300, 600]],
  [['ortak', '3. Sınıf Ortak Salon', 300, 500], ['yemek', 'Büyük Yemek Salonu', 1000, 900], ['mutfak', 'Mutfak', 2100, 500], ['revir', 'Revir', 2600, 500], ['yemek3', 'Yemekhane', 3300, 600]],
  [['kamara3', '3. Sınıf Kamaralar', 300, 500], ['havuz', 'Yüzme Havuzu', 1000, 500], ['hamam', 'Türk Hamamı', 1500, 400], ['posta', 'Posta Odası', 2100, 500], ['camasir', 'Çamaşırhane', 2600, 500], ['kogus', 'Mürettebat Koğuşu', 3300, 600]],
  [['kargo', 'Kargo Ambarı', 300, 500], ['kazan', 'Kazan Dairesi', 1000, 900], ['makine', 'Makine Dairesi', 2100, 1000], ['komur', 'Kömürlük', 3300, 600]],
];
const DAYS = ['', '10 Nisan, Çarşamba', '11 Nisan, Perşembe', '12 Nisan, Cuma', '13 Nisan, Cumartesi', '14 Nisan, Pazar'];
const DAYT = ['', 'Yola Çıkış', 'Kayıp Çocuk', 'Kolye Hırsızı', 'Kömürlükte Yangın', 'Son Gün'];

// konuşma: {t: metin, o: [[seçenek, cevap, ilişki, {money,food,energy}]]}
const NPC = {
  kaptan: { n: 'Kaptan', d: 0, x: 430, r: 'Geminin kaptanı', small: ['Dümeni bırakamam, sonra yine konuşuruz.', 'Deniz bugün çarşaf gibi.'], talks: [
    { t: 'Köprüye yolcu pek uğramaz. Seni buraya hangi rüzgâr attı?', o: [['Gemiyi gerçekten merak ediyorum.', 'Merak iyi şeydir. Gel, dümene yakından bak.', 13], ['Siz dünyanın en büyük kaptanısınız!', 'Hm. İltifat duymaktan yoruldum, evlat.', 2], ['Burası yasak mı ki?', 'Yasak. Ama kovmayacağım, bu seferlik.', -4]] },
    { t: 'Otuz yılı aşkın süredir denizdeyim. Sence bir kaptanı iyi yapan nedir?', o: [['Yanıldığını kabul edebilmesi.', 'Bunu bana daha önce kimse söylemedi. Haklısın.', 14], ['Hiç korkmaması.', 'Korkmayan kaptan, erken ölen kaptandır.', 0], ['Hızlı gitmesi!', 'Gazeteciler gibi konuştun.', -4]] },
    { t: 'Şirket gemiyi erken vardırmamı istiyor. Sen olsan ne yapardın?', o: [['Yolcuları düşünür, yavaş giderdim.', 'İçimden geçen de bu. Söyleyen birini duymak iyi geldi.', 14], ['Şirket ne derse o.', 'Kolay cevap. Ama denizin umurunda değil şirket.', 1], ['Rekor kırardım.', 'Rekorlar kimseyi suyun üstünde tutmaz.', -5]] },
    { t: 'Çay demledim. Bana kendinden bahset. Amerika\'da ne yapacaksın?', o: [['Doğruyu söyle: "Bilmiyorum, korkuyorum da."', 'Ben de ilk seferimde öyleydim. Dürüstlüğün için sağ ol.', 14, { food: 8 }], ['"Zengin olacağım, görürsünüz."', 'Umarım olursun. Çayın soğumasın.', 3, { food: 8 }], ['"Sizi ilgilendirmez."', 'Peki. Kapı orada.', -7]] }] },
  edgar: { n: 'Edgar', d: 0, x: 730, r: 'Telsizci', small: ['Bip bip biip... Pardon, hat meşgul.', 'Bugün 80 yolcu telgrafı var!'], talks: [
    { t: 'Şu kutunun içinden bin kilometre öteye konuşuyorum. İnanılmaz, değil mi?', o: [['Bana nasıl çalıştığını göster!', 'Kısa, uzun, kısa... Hey, kulağın iyi!', 17], ['Postacı gibi yani.', 'Postacının yıldırım kullananı!', 6]] },
    { t: 'İki gecedir uyumadım. Mesajlar bitmiyor.', o: [['Sana kahve getireyim. (1 şilin)', 'Hayatımı kurtardın. Ciddiyim.', 20, { money: -1 }], ['Dayan biraz.', 'Dayanıyorum... sanırım.', 5]] },
    { t: 'Başka gemilerden buz uyarıları geliyor. Köprüye ilettim ama kimse aldırmıyor.', o: [['Birinin kopyasını bana verir misin?', 'Al. Bir gün lazım olursa... elinde kanıt olsun.', 18, { item: 'telgraf' }], ['Nisanda buz mu olurmuş?', 'Olur. Hem de dağ gibi.', 2]] }] },
  finn: { n: 'Finn O\'Shea', d: 3, x: 545, r: 'İrlandalı kemancı', small: ['Ayakların ritim tutuyor, gördüm!', 'Bu akşam bir şarkı daha çalarım.'], talks: [
    { t: 'Hoş geldin aşağı kata! Burada para az, müzik çok. Ne çalayım?', o: [['En hızlısını çal!', 'İşte benim gibi biri!', 17], ['Hüzünlü bir şey.', 'Annem için çalayım o zaman.', 14], ['Biraz sessizlik olsa?', 'Sessizlik mi? Yukarı katta bol bol var.', -4]] },
    { t: 'New York\'ta bir sahne hayalim var. Sence gülünç mü?', o: [['Gülünç değil, ilk biletini ben alırım.', 'Söz verdin! İlk sıra senin.', 18], ['Önce karnını doyur.', 'Keman karın doyurur, yavaş yavaş.', 5]] },
    { t: 'Kemanımın teli koptu. Yenisi iki şilin.', o: [['Al, benden olsun. (2 şilin)', 'Bunu unutmam. Asla.', 24, { money: -2 }], ['Üç telle de çalarsın.', 'Çalarım tabii... biraz topal.', 3]] }] },
  burke: { n: 'Burke', d: 5, x: 1360, r: 'Baş ateşçi', small: ['Kürek boşta kalmasın!', 'Yukarıda dans ederler, biz burada terleriz.'], talks: [
    { t: 'Buraya yolcu inmez. Üstün başın kirlenir.', o: [['Kir çıkar, emek kalır.', 'Hah! Seni sevdim.', 18], ['Sadece bakıyordum.', 'Bak bak. Geminin kalbi burası.', 8]] },
    { t: 'Günde 600 ton kömür atıyoruz. Kimse adımızı bilmez.', o: [['Ben bilirim: Burke.', 'Sesini duyan olsa utanırdım, evlat. Sağ ol.', 18], ['Zor işmiş.', 'Zor. Ama ekmek parası.', 8]] },
    { t: 'Şu perdeler var ya, su geçirmez diyorlar. Ama yukarıya kadar çıkmıyorlar.', o: [['Yani su üstünden aşabilir mi?', 'Aklın çalışıyor. Bir şey olursa arka merdivene koş.', 18], ['Bu gemi batmaz.', 'Herkes öyle diyor...', 2]] }] },
  hale: { n: 'Doktor Hale', d: 3, x: 2930, r: 'Gemi doktoru', small: ['Bol su iç, güvertede yürü.', 'Deniz tutması bugün de bir numara.'], talks: [
    { t: 'Rengin biraz soluk. Kahvaltı ettin mi?', o: [['Doğrusu... param azaldı.', 'Şu çorbayı iç. Doktor emri.', 14, { food: 25 }], ['İyiyim, teşekkürler.', 'Peki. Ama gözüm üstünde.', 8]] },
    { t: 'Bütün gün hasta bakıyorum. Bana iyi bir haber ver.', o: [['Aşağıda bir bebek ilk adımını attı!', 'Bugünün en iyi reçetesi buydu.', 18], ['Hava güzel.', 'O da bir şeydir.', 7]] },
    { t: 'Soğuk suda insan on beş dakikadan fazla dayanamaz, biliyor muydun?', o: [['Peki nasıl hayatta kalınır?', 'Sudan çık. Bir kapı, bir tahta, ne bulursan. Ve yelek giy.', 18], ['Ne neşeli konu!', 'Meslek hastalığı, affet.', 7]] }] },
  margit: { n: 'Margit', d: 3, x: 2260, r: 'Aşçı', small: ['Tencereye dokunma, elin yanar!', 'Tarçınlı çörek kokusunu aldın, değil mi?'], talks: [
    { t: 'Mutfağıma giren ya çalışır ya yer. Sen hangisisin?', o: [['İkisi de!', 'Cevap doğru. Al bir çörek.', 17, { food: 18 }], ['Sadece selam verecektim.', 'Selam karın doyurmaz ama aldım.', 7]] },
    { t: 'Kız kardeşim Boston\'da. Onu sekiz yıldır görmedim.', o: [['Sarılınca ilk ne diyeceksin?', '"Hâlâ boyun kısa" diyeceğim. Ah, beni ağlattın.', 18], ['Zaman çabuk geçer.', 'Mutfakta geçmez.', 5]] },
    { t: 'Fazla kalan ekmekleri çöpe atacaklar. Kimse görmeden al.', o: [['Aşağıdaki çocuklara dağıtayım.', 'Altın kalplisin. Birazı da sana.', 20, { food: 20 }], ['Hepsini ben yerim!', 'Hah, afiyet olsun.', 8, { food: 30 }]] }] },
  whitlock: { n: 'Bay Whitlock', d: 1, x: 2275, r: 'Fabrikatör', small: ['Puromu gördün mü?', 'Vakit nakittir.'], talks: [
    { t: 'Sen birinci sınıftan değilsin. Belli oluyor.', o: [['Doğru. Ama elim temiz, başım dik.', 'Ha! Bu cevabı satın alırdım.', 16], ['Siz de pek kibar değilsiniz.', 'Beni terslediler. Yıllar sonra ilk kez!', 9], ['Özür dilerim...', 'Özür dileme, sıkıcı oluyor.', 1]] },
    { t: 'Herkes benden para ister. Sen ne istiyorsun?', o: [['Bir öğüt.', 'Parayı sayma, insanı say. Geç öğrendim.', 18], ['Üç şilin olsa fena olmaz.', 'Hiç değilse açık sözlüsün. Al.', 5, { money: 3 }]] },
    { t: 'Oğlumla beş yıldır konuşmuyorum.', o: [['Ona bir mektup yazın. Bugün.', 'Posta odası neredeydi? ... Teşekkür ederim.', 20], ['Belki o arar.', 'Belki.', 4]] }] },
  odette: { n: 'Madam Odette', d: 1, x: 1740, r: 'Şarkıcı', small: ['La la laa... Sesimi ısıtıyorum, canım.', 'Bu deniz havası sese iyi gelir.'], talks: [
    { t: 'Paris beni alkışladı, Londra uyudu. Sen hangisisin?', o: [['Ayakta alkışlayanım!', 'Ah, sonunda zevk sahibi biri!', 17], ['Uyursam horlamam.', 'Ha ha! Seni ön sıraya oturtacağım.', 12]] },
    { t: 'Sahnede gülerim. İnince kimse sormaz nasılım diye.', o: [['Nasılsın, Odette?', '... Yorgun. Ama şimdi biraz daha iyi.', 20], ['Ünlü olmak zor tabii.', 'Zor, evet.', 5]] },
    { t: 'Sana bir sır: yüzme bilmiyorum.', o: [['Bir şey olursa seni bulurum.', 'Bunu söz sayıyorum.', 20], ['Bu gemi batmaz ki.', 'Öyle diyorlar, değil mi?', 4]] }] },
  ashford: { n: 'Leydi Ashford', d: 2, x: 500, r: 'Zengin aile', small: ['Çocuklar yine nerede?', 'Bu gemide her şey biraz fazla parlak.'], talks: [
    { t: 'Çocuklarım bütün gün koşuyor. Yetişemiyorum.', o: [['Onlarla biraz oynarım.', 'Çok naziksin. Al, bu senin hakkın.', 16, { money: 2, energy: -8 }], ['Çocuk bu, koşar.', 'Haklısın galiba.', 6]] },
    { t: 'Bu elbiselerle nefes alamıyorum. Bazen kaçasım geliyor.', o: [['Aşağıda dans var. Gelin!', 'Ben mi? ... Belki bir şarkılığına.', 18], ['Size çok yakışmış.', 'Hep bunu derler.', 4]] },
    { t: 'Dürüst birini bulmak zor. Sana güvenebilir miyim?', o: [['Güvenebilirsiniz. Çocuklar için de.', 'Bunu aklımda tutacağım.', 18], ['Ücretine bağlı.', 'Anlıyorum...', -3]] }] },
  henry: { n: 'Henry ve Lily', d: 1, x: 520, r: 'Ashford çocukları', kids: 1, small: ['Yakalayamazsın!', 'Bir korsan gemisi gördük! Yani... bulut.'], talks: [
    { t: 'Biz korsanız! Sen kimsin?', o: [['Kaptan Kara Çorap!', 'HA HA HA! Kara Çorap!', 18], ['Büyüklerden biriyim.', 'Off, sıkıcı.', 3]] },
    { t: 'Lily karanlıktan korkuyor. Ben korkmuyorum. ... Biraz.', o: [['Ben de korkarım. El ele tutuşuruz.', 'Tamam. Ama kimseye söyleme.', 20], ['Korkacak bir şey yok.', 'Emin misin?', 6]] },
    { t: 'Bize gizli bir şey öğret!', o: [['SOS ıslığı: üç kısa, üç uzun, üç kısa.', 'Fiyuu! Bunu hep hatırlayacağız!', 20], ['Uslu durmayı.', 'Onu biliyoruz, yapmıyoruz.', 5]] }] },
  nilsen: { n: 'Bayan Nilsen', d: 4, x: 400, r: 'Göçmen anne', small: ['Elsie, uzaklaşma!', 'Kocam bizi New York\'ta bekliyor.'], talks: [
    { t: 'Kocam iki yıl önce gitti. Elsie babasını fotoğraftan tanıyor.', o: [['Kavuşmanıza beş gün kaldı!', 'Günleri sayıyoruz, inan ki.', 17], ['Uzun zamanmış.', 'Çok uzun.', 7]] },
    { t: 'Kızım seni çok sevdi. Yanımızda kimsemiz yok.', o: [['Bana güvenin, komşuyuz artık.', 'Tanrı seni korusun.', 18], ['Alışırsınız.', 'Umarım.', 5]] },
    { t: 'Bu kapıları geceleri neden kilitliyorlar?', o: [['Arka merdiven hep açık. Unutmayın.', 'Arka merdiven. Aklımda.', 20], ['Kural öyle.', 'Kurallar hep bize.', 3]] }] },
};
const FRIENDS = ['edgar', 'finn', 'burke', 'hale', 'margit', 'whitlock', 'odette', 'ashford', 'henry', 'nilsen'];
const ELSIE = [ // saklanma yerleri
  [5, 610, 'Aşağıda, çok aşağıda... Kırmızı bir otomobilden söz ediyordu.'], [3, 2140, 'Tarçın kokusunun peşinden gitti sanırım.'],
  [2, 3460, 'Resimli kitap arıyordu.'], [0, 3830, 'Tahta ata binmek istediğini duydum. En üst katta!'], [4, 1850, 'Sıcak, buharlı bir yere saklandığını söylediler.']];
const REFUSE = ['"Önce kadınlar ve çocuklar! Geri çekil!"', '"Bu filika dolu. Bir kişi daha alırsak devriliriz."', '"Listede adın yok. Sıradaki!"', '"İpler sıkıştı, bu filika inmiyor!"', '"Kaptandan emir var mı? Yoksa bekle!"', '"Burası birinci sınıf yolcularına ayrıldı."', '"Hayır dedim! Arkadakileri itme!"', 'Subay sana bakmıyor bile. Filika sensiz iniyor.'];
const REFUSEF = ['"Aile listesinde adın yok. Bekle!"', '"Hizmetliler sonra! Geri çekil!"', ...REFUSE.slice(1)];
