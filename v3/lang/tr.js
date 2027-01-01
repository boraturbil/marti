/* PUSULLA v3 — Türkçe arayüz metni. Anahtarlar en.js ile birebir aynı olmalı (tools/i18n_test.js denetler). */
(function (root) {
  'use strict';
  var d = {
    // katmanlar
    'tier.tam': 'TAM İSABET', 'tier.cokyakin': 'ÇOK YAKIN', 'tier.yakin': 'YAKIN', 'tier.uzak': 'UZAK', 'tier.zayif': 'ZAYIF', 'tier.pas': 'PAS', 'tier.sure': 'SÜRE DOLDU',
    // modlar
    'mode.yaygin.name': 'YAYGIN', 'mode.nadir.name': 'NADİR', 'mode.eski.name': 'EN ESKİ', 'mode.yeni.name': 'EN YENİ', 'mode.klasik.name': 'KLASİK',
    'mode.gundem.name': 'GÜNDEM', 'mode.antika.name': 'ANTİKA', 'mode.kesif.name': 'KEŞİF', 'mode.rota.name': 'OYNA',
    'mode.yaygin.hint': 'En çok yazılan cevabı söyle.',
    'mode.nadir.hint': 'En az yazılan ama geçerli cevabı söyle.',
    'mode.eski.hint': 'En erken tarihli cevabı söyle.',
    'mode.yeni.hint': 'En geç tarihli cevabı söyle.',
    'mode.klasik.hint': 'Hem eski hem yaygın cevabı söyle.',
    'mode.gundem.hint': 'Hem yeni hem yaygın cevabı söyle.',
    'mode.antika.hint': 'Hem eski hem nadir cevabı söyle.',
    'mode.kesif.hint': 'Hem yeni hem nadir cevabı söyle.',
    'mode.rota.hint': 'Pusulanın 8 yönünden 3’er soru: toplam 24 soru.',
    'mode.yaygin.desc': 'Çoğu insanın aklına ilk gelen cevabı yaz. Tahmini paylarda ne kadar üstteysen o kadar puan.',
    'mode.nadir.desc': 'Geçerli ama az kişinin söyleyeceği cevabı bul. Listede hiç olmayan geçerli bir cevap tam puan alır.',
    'mode.eski.desc': 'Kümedeki en eski olanı yaz. Hedefe yıl olarak ne kadar yakınsan o kadar puan.',
    'mode.yeni.desc': 'Kümedeki en yeni olanı yaz. Veriler belli bir tarihte donar; daha yenisini bildirebilirsin.',
    'mode.gundem.desc': 'Hem yeni hem yaygın olanı yaz. Puan iki ölçütün birleşimidir: ikisine de ne kadar yakınsan o kadar yüksek.',
    'mode.kesif.desc': 'Hem yeni hem nadir olanı yaz. Puan iki ölçütün birleşimidir: ikisine de ne kadar yakınsan o kadar yüksek.',
    'mode.antika.desc': 'Hem eski hem nadir olanı yaz. Puan iki ölçütün birleşimidir: ikisine de ne kadar yakınsan o kadar yüksek.',
    'mode.klasik.desc': 'Hem eski hem yaygın olanı yaz. Puan iki ölçütün birleşimidir: ikisine de ne kadar yakınsan o kadar yüksek.',
    'mode.rota.desc': 'Herkes için aynı gün: pusulanın 8 yönünden saat yönünde 3’er soru, toplam 24. Çıkarsan kaldığın yerden devam edersin.',
    // yönler
    'dir.yaygin': 'KUZEY', 'dir.gundem': 'KUZEYDOĞU', 'dir.yeni': 'DOĞU', 'dir.kesif': 'GÜNEYDOĞU', 'dir.nadir': 'GÜNEY', 'dir.antika': 'GÜNEYBATI', 'dir.eski': 'BATI', 'dir.klasik': 'KUZEYBATI',
    'rose.aria': 'Pusula: mod seç', 'rose.mode': '{name} modu', 'rose.play': 'Oyna: günün oyunu', 'rose.done': 'TAMAM',
    'spin.turns': 'tur', 'spin.record': 'REKOR!', 'spin.best': 'rekor {n}', 'spin.rpm': '{n} dev/dk',
    // dönemler
    'era.antik': 'Antik Çağ', 'era.ortacag': 'Orta Çağ', 'era.erken_modern': 'Erken Modern', 'era.sanayi': 'Sanayi Çağı', 'era.yy20_basi': '20. YY Başı',
    'era.elektronik': 'Elektronik', 'era.dijital': 'Dijital Çağ', 'era.akilli': 'Akıllı Çağ', 'era.simdi': 'Şimdi',
    'scene.bogaz': 'BOĞAZ', 'scene.gobeklitepe': 'GÖBEKLİTEPE', 'scene.ur_ziggurat': 'SÜMER UR', 'scene.misir': 'ESKİ MISIR', 'scene.hattusa': 'HİTİT HATTUŞA',
    'scene.truva': 'TRUVA', 'scene.babil': 'BABİL', 'scene.atina': 'ATİNA AKROPOLİS', 'scene.antik': 'HELENİSTİK ÇAĞ', 'scene.cin_seddi': 'ÇİN SEDDİ', 'scene.roma': 'ROMA KOLEZYUM',
    'scene.maya': 'MAYA TİKAL', 'scene.ayasofya': 'BİZANS AYASOFYA', 'scene.bagdat': 'ABBASİ BAĞDAT', 'scene.viking': 'VİKİNG FİYORDU', 'scene.hacli': 'HAÇLI SEFERLERİ',
    'scene.selcuklu': 'SELÇUKLU DÖNEMİ', 'scene.mogol': 'MOĞOL BOZKIRI', 'scene.bursa': 'OSMANLI KURULUŞU', 'scene.yasak_sehir': 'MİNG YASAK ŞEHİR', 'scene.fetih': 'FETİH DÖNEMİ',
    'scene.ronesans': 'RÖNESANS FLORANSA', 'scene.suleymaniye': 'OSMANLI KLASİK', 'scene.kesif': 'KEŞİFLER ÇAĞI', 'scene.tac_mahal': 'BABÜR TAC MAHAL',
    'scene.lale_devri': 'LALE DEVRİ', 'scene.abd_bagimsizlik': 'ABD BAĞIMSIZLIĞI', 'scene.fransiz_devrimi': 'FRANSIZ DEVRİMİ', 'scene.sanayi': 'SANAYİ DEVRİMİ',
    'scene.tanzimat': 'TANZİMAT', 'scene.londra': 'VİKTORYA LONDRASI', 'scene.eyfel': 'BELLE ÉPOQUE PARİS', 'scene.canakkale': 'ÇANAKKALE 1915',
    'scene.cumhuriyet': 'CUMHURİYET DÖNEMİ', 'scene.ikinci_dunya': 'II. DÜNYA SAVAŞI', 'scene.bm_newyork': 'SAVAŞ SONRASI NEW YORK', 'scene.uzay': 'UZAY ÇAĞI',
    'scene.ay_inisi': "AY'A İNİŞ", 'scene.tokyo_80': "TOKYO 80'LER", 'scene.berlin_duvari': 'BERLİN DUVARI', 'scene.dijital': 'DİJİTAL ÇAĞ', 'scene.silikon': 'WEB 2.0',
    'scene.kus_yuvasi': 'PEKİN 2008', 'scene.dubai': 'DUBAİ', 'scene.yeni_istanbul': 'YENİ İSTANBUL', 'scene.mars': 'MARS ÇAĞI', 'scene.metropol': 'AKILLI ÇAĞ',
    'scene.stadyum': 'AVRUPA STADYUMU', 'scene.milli_park': 'MİLLİ PARK', 'scene.karadeniz': 'KARADENİZ YAYLASI',
    // ortak
    'year.bc': 'MÖ {n}', 'btn.menu': 'MENÜ', 'key.menu': 'menü', 'key.selected': 'seçili düğme',
    'lang.aria': 'İngilizceye geç', 'streak.days': 'Seri {n} gün', 'best': 'En iyi {n}', 'total': 'Toplam',
    // menü
    'menu.center': 'Merkez · günlük', 'menu.diagonal': ' · çapraz', 'menu.play': 'Oyna', 'menu.today': 'Bugün', 'menu.streak': 'Seri', 'menu.daysUnit': 'gün',
    'menu.seeResult': 'Sonucu gör', 'menu.continue': 'Devam et',
    'menu.todayGame': 'Bugünün oyunu', 'menu.doneNext': 'Günün oyunu tamam. Yeni oyuna {t}', 'menu.howto': 'Nasıl oynanır', 'menu.stats': 'İstatistik', 'menu.about': 'Hakkında',
    'menu.sound': 'Ses', 'menu.soundTitle': 'Sesi aç/kapat (M)', 'menu.pick': 'Yön seç', 'menu.start': 'Başla', 'sound.on': 'Ses: açık', 'sound.off': 'Ses: kapalı',
    // geri sayım
    'cd.h': 'sa', 'cd.m': 'dk', 'cd.s': 'sn', 'cd.hours': '{n} saat ', 'cd.minutes': '{n} dakika', 'cd.toNew': 'Yeni oyuna {t}',
    // soru ekranı
    'q.daily': 'GÜNLÜK', 'q.pip': '{n}. soru', 'q.now': ' (şimdi)', 'q.here': 'BOĞAZ · ŞİMDİ', 'q.closed': 'Kapalı küme', 'q.open': 'Açık küme',
    'q.exit': 'Menüye dönülsün mü? İlerleme kaydedilir.', 'q.toMenu': 'MENÜYE DÖN', 'q.goOn': 'DEVAM ET',
    'q.key.toMenu': 'menüye dön', 'q.key.goOn': 'devam et', 'q.key.yes': 'evet', 'q.key.fix': 'hayır, düzelt', 'q.key.modeResult': 'mod sonucu', 'q.key.endRound': 'turu bitir', 'q.key.next': 'sonraki soru',
    'q.progress': 'Tur ilerlemesi', 'q.score': 'PUAN', 'q.timeLeft': 'Kalan süre', 'q.sec': 'sn', 'q.info': 'Soru bilgisi', 'q.answer': 'Cevabın', 'q.placeholder': 'Cevabını yaz…',
    'q.send': 'Gönder', 'q.sendTitle': 'Gönder (Enter)', 'q.pass': 'GEÇ',
    'q.invalid': 'Geçersiz cevap.', 'q.noneClosed': 'bu listede yok. Yazımı kontrol et.', 'q.none': 'havuzumda yok{asof}. Başka dene ya da bildir.', 'q.noneAsof': ' (veri: {d})',
    'q.newer': 'veri tarihimden daha yeni olabilir. Bildirirsen eklenebilir.', 'q.report': 'BİLDİR', 'q.typed': '“{s}” yazdın', 'q.didYouMean': 'Şunu mu demek istedin: ',
    'q.yes': 'EVET', 'q.no': 'HAYIR', 'q.reported': 'Bildirildi', 'q.reportedN': ' · toplam {n}',
    // sonuç
    'r.passed': 'GEÇİLDİ', 'r.pts': ' puan', 'r.youPassed': 'Geçtin', 'r.timeUp': 'Süre doldu', 'r.noAnswer': 'Bu soruda cevap yok', 'r.examples': ' — örnek cevaplar aşağıda.',
    'r.countedAs': ' olarak sayıldı.', 'r.target': 'Hedefteki cevap: ', 'r.modeResult': 'Mod sonucu', 'r.endRound': 'Turu bitir', 'r.next': 'Sonraki',
    'r.modeResultUp': 'MOD SONUCU', 'r.endRoundUp': 'TURU BİTİR', 'r.nextUp': 'SONRAKİ',
    't.head': 'Her katmandan bir örnek', 't.aria': 'Katman başına örnek cevaplar', 't.empty': 'bu katmanda cevap yok', 't.timeline': 'Dönem zaman çizelgesi: {list}',
    // grafikler
    'c.you': 'Senin cevabın', 'c.youLower': 'senin cevabın', 'c.youShort': 'Sen', 'c.target': 'Hedef', 'c.targetLower': 'hedef', 'c.approx': 'yaklaşık', 'c.shareWord': ' pay',
    'c.noShare': 'pay listesinde yok', 'c.source': 'Kaynak: {s}', 'c.noYears': 'Bu soruda gösterilecek yıl verisi yok.', 'c.noShares': 'Bu soruda gösterilecek pay verisi yok.', 'c.noBoth': 'Bu soruda gösterilecek iki eksenli veri yok.',
    'c.newer': 'daha yeni →', 'c.older': '← daha eski', 'c.time': 'Zaman şeridi', 'c.shown': 'grafikte {n}', 'c.noYearN': '{n} yılsız', 'c.rank': 'Pay sıralaması', 'c.rankRare': 'Pay sıralaması · en az yazılan kazanır',
    'c.axOld': '← eski', 'c.axNew': 'yeni →', 'c.axCommon': '↑ yaygın', 'c.axRare': 'nadir ↓', 'c.map': 'Çapraz harita',
    'src.wikidata': 'Vikiveri', 'src.wikipedia': 'Vikipedi: {s}', 'src.manual': 'elle derlendi', 'src.stub': 'deneme verisi',
    'yk.kurulus': 'kuruluş', 'yk.ilk-genel-surum': 'ilk genel sürüm', 'yk.vizyon': 'vizyon', 'yk.ilk-yayin': 'ilk yayın', 'yk.piyasa-cikisi': 'piyasaya çıkış', 'yk.kesif': 'keşif', 'yk.firlatma': 'fırlatma',
    'yk.tahta-cikis': 'tahta çıkış', 'yk.goreve-baslama': 'göreve başlama', 'yk.ilk-ev-sahipligi': 'ilk ev sahipliği', 'yk.ilk-sampiyonluk': 'ilk şampiyonluk', 'yk.icat-yaklasik': 'icat (yaklaşık)',
    'yk.ilk-duzenleme': "ilk düzenlenme", 'yk.dogum': "doğum", 'yk.olay': "olay", 'yk.yapim': "yapım", 'yk.bm-uyelik': "BM'ye katılış", 'yk.ab-uyelik': "AB'ye katılış", 'yk.bagimsizlik': "bağımsızlık", 'yk.olimpiyat-ilk': "Olimpiyat’ta ilk", 'yk.acilis': "açılış", 'yk.nobel': "ödül", 'yk.ilk-gorunus': "ilk görünüş", 'yk.ilk-ucus': "ilk uçuş",
    // özetler
    's.roundOver': 'TUR BİTTİ', 's.modeRoundOver': '{mode} · tur bitti', 's.roundTable': 'Tur özeti', 's.timeUp': 'süre doldu', 's.passed': 'geçildi',
    's.modeN': 'Mod {i} / {n}', 's.modeTable': 'Mod sonucu', 's.dayScore': 'Gün puanı', 's.nextMode': 'SONRAKİ MOD', 's.day': 'Günün sonucu', 's.dayGame': 'Günün oyunu', 's.streak': ' · seri {n} gün',
    's.ofPts': '/ {n} puan', 's.newGame': 'Yeni oyun', 's.midnight': 'Sorular her gece Türkiye saatiyle 00:00’da yenilenir.', 's.share': 'PAYLAŞ', 's.dayDone': 'GÜNÜN OYUNU TAMAM', 's.header': 'ÖZET',
    'st.header': 'İSTATİSTİK', 'st.title': 'İstatistik', 'st.played': 'Oynanan gün', 'st.streak': 'Seri', 'st.longest': 'En uzun seri', 'st.best': 'En iyi gün', 'st.modeAvg': 'Mod ortalaması (soru başı, /100)',
    'st.tiers': 'Katman dağılımı', 'st.empty': 'Mod ortalamaları ve katman dağılımı, oynadıkça burada görünür.', 'st.reports': 'BİLDİRİMLERİM',
    // paylaşım görseli
    'sh.points': 'puan', 'sh.streak': '  ·  seri {n} gün', 'sh.playToo': 'Sen de oyna: {site}', 'sh.preparing': 'Görsel hazırlanıyor…', 'sh.aria': 'Paylaşım görseli', 'sh.title': 'Hikâyende paylaş',
    'sh.sub': 'Puanın ve 24 karen; cevaplar görünmez.', 'sh.file': 'gun', 'sh.imgAria': 'Pusulla günün sonucu: {s} / {n} puan', 'sh.fileLocked': 'Görseli kaydetmek için oyunu bir web adresinden aç (dosyadan açınca tarayıcı izin vermiyor).',
    'sh.close': 'KAPAT', 'sh.download': 'İNDİR', 'sh.failed': 'Paylaşım açılamadı.', 'sh.downloaded': 'İndirildi: {f}', 'sh.shared': 'Paylaşıldı.', 'sh.tip': 'Görseli indirip Instagram hikâyene ekleyebilirsin.',
    // motor
    'g.timeUp': '(süre doldu)', 'g.passed': '(geçildi)', 'g.type': 'Bir şey yaz.', 'g.rejected': 'Öneri reddedildi, yeniden yaz.', 'g.sibling': '“{raw}” bir {other}; {subject} değil.',
    'm.generic': 'Belirli bir ad yazmalısın.', 'm.invalid': 'Bu cevap bu soru için geçerli değil.', 'e.noYear': 'Geçerli ama yılsız kayıt', 'e.noRow': 'Satır havuzda bulunamadı',
    // pencereler
    'o.close': 'Kapat', 'o.help': 'Nasıl oynanır', 'o.lead1': 'Her soru aynı kalıpta: ', 'o.lead2': 'Bir tane ___ söyle.', 'o.lead3': ' Aklına gelen cevabı yaz; puanını pusulada seçtiğin yön belirler.',
    'o.play': 'Oyna', 'o.playText': 'Pusulanın 8 yönünden saat yönünde 3’er soru, toplam 24. Günün oyunu herkes için aynıdır ve serini belirler; çıkarsan kaldığın yerden devam edersin. Yeni sorular her gece Türkiye saatiyle 00:00’da gelir. Bir yöne dokunursan o modun açıklamasını görürsün.',
    'o.time': 'Süre ve cevap', 'o.timeText': 'Her soruda 30 saniye. 10 saniye sonra GEÇ açılır. Yazım hatasında “Şunu mu demek istedin?” diye sorulur. Havuzda bulunmayan bir cevabı BİLDİR ile işaretleyebilirsin.',
    'o.points': 'Puan (soru başı)', 'o.pointsText': 'Günün oyunu en çok 2400 puan (8 mod x 3 soru). Her modda soru puanı katmana göre sabittir: 100, 70, 50, 30, 10. Yüzdeler tahmin değildir; gerçek arama ve ilgi verilerinden hesaplanır.',
    'o.keys': 'Klavye', 'o.kDir': 'yön (iki ok birlikte: çapraz)', 'o.kDir2': 'yön', 'o.kOr': 'ya da ', 'o.kPlay': 'oyna (günün oyunu)', 'o.kStart': 'başla / gönder', 'o.gotIt': 'Anladım',
    'o.about': 'Hakkında', 'o.aboutLead': ' — günlük yön bulmacası. Herkesin aklına gelen mi, kimsenin bilmediği mi? Bir yön seç, bir tane söyle.', 'o.data': 'Veri ve atıf',
    'o.attr': 'Soru adayları Vikiveri (CC0), Vikipedi (CC BY-SA 4.0) ve GeoNames (CC BY 4.0) verilerinden derlenmiştir.',
    'o.asof': 'Veri tarihi: {d}. Bu tarihten yeni cevaplar havuzda olmayabilir; BİLDİR ile işaretleyebilirsin.', 'o.privacy': 'Gizlilik',
    'o.privacyText': 'İlerlemen ve bildirimlerin yalnız bu cihazda saklanır. Sıralamaya katılırsan yalnız oyunun verdiği ad ve günlük puanın sunucumuza gider; oradan istediğin an çıkabilirsin.', 'o.version': 'Sürüm {v}', 'o.reportsN': 'Bildirimlerim ({n})',
    'o.policy': 'Gizlilik politikası', 'o.landing': 'Tanıtım sayfası', 'o.ok': 'Tamam', 'o.lang': 'English', 'url.privacy': 'gizlilik.html', 'url.landing': 'nasil-oynanir/',
    'rep.title': 'Bildirimlerim', 'rep.session': 'Bu oturumda {n} bildirim yapıldı, ama kalıcı kayıt bulunamadı (deneme modu ya da tarayıcı depolaması kapalı).',
    'rep.none': 'Henüz bildirim yok. Havuzda olmayan bir cevap yazdığında BİLDİR ile işaretleyebilirsin.', 'rep.count': '{n} kayıt. Panoya kopyalayıp geliştiriciye iletebilirsin; kimlik bilgisi içermez.',
    'rep.date': 'Tarih', 'rep.q': 'Soru', 'rep.typed': 'Yazdığın', 'rep.kind': 'Tür', 'rep.k.none': 'havuzda yok', 'rep.k.fuzzy': 'yanlış eşleşme şüphesi', 'rep.k.wrong': 'yanlış eşleşti',
    'rep.clear': 'Temizle', 'rep.sure': 'Emin misin? Temizle', 'rep.cleared': 'Bildirimler temizlendi.', 'rep.copy': 'Panoya kopyala (JSON)', 'rep.copied': 'Panoya kopyalandı.', 'rep.copyFail': 'Kopyalanamadı; tarayıcı izin vermedi.'
  };
  root.PUSULLA = root.PUSULLA || {};
  (root.PUSULLA.strings = root.PUSULLA.strings || {}).tr = d;
  if (typeof module !== 'undefined' && module.exports) module.exports = d;
})(typeof window !== 'undefined' ? window : globalThis);
