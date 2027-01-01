// Yeni soruların "geçersiz cevap" açıklamaları (sık karıştırılanlar).
const fs=require('fs');const G={
alisveris_sitesi:[[['Yemeksepeti','Getir','Glovo'],'Bu bir yemek veya market siparişi uygulaması.'],[['PayPal','Papara','iyzico'],'Bu bir ödeme hizmeti, alışveriş sitesi değil.']],
mesajlasma:[[['Instagram','Facebook','TikTok','Twitter','X'],'Bu bir sosyal medya uygulaması; soru mesajlaşma ve görüşme uygulamalarını kapsar.'],[['Gmail','Outlook','Hotmail'],'Bu bir e-posta hizmeti.']],
yemek_uygulamasi:[[['Trendyol','Hepsiburada','Amazon'],'Bu bir alışveriş sitesi; yemek siparişi hizmetinin adı istenir.'],[["McDonald's",'Burger King',"Domino's"],'Bu bir restoran zinciri, sipariş uygulaması değil.']],
kahve_zinciri:[[['Latte','Espresso','Cappuccino','Türk kahvesi'],'Bu bir kahve çeşidi, marka değil.'],[['Simit Sarayı','Mado'],'Bu marka kahveci olarak değil, simit veya tatlıyla bilinir.']],
otel_zinciri:[[['Booking','Booking.com','Airbnb','Trivago','Tatilsepeti','Jolly Tur','ETS Tur'],'Bu bir rezervasyon veya tur şirketi, otel zinciri değil.'],[['Pera Palas','Çırağan Sarayı','Ciragan'],'Bu tek bir otel, zincir değil.']],
polisiye_dizi:[[['Kurtlar Vadisi','Çukur','Ezel','Eşkıya Dünyaya Hükümdar Olmaz'],'Bu bir mafya veya aksiyon dizisi; burada polisiye ve suç soruşturması dizileri sayılır.'],[['Recep İvedik','Hababam Sınıfı'],'Bu bir film, dizi değil.']],
komedi_dizisi:[[['Recep İvedik','Hababam Sınıfı','Eyyvah Eyvah','Düğün Dernek'],'Bu bir komedi filmi, dizi değil.'],[['Güldür Güldür','Çok Güzel Hareketler Bunlar','Komedi Dükkanı'],'Bu bir skeç veya tiyatro programı, dizi değil.']],
animasyon_filmi:[[['Pepee','Niloya','Caillou','Tom ve Jerry','Şirinler dizisi'],'Bu bir çizgi dizi; soru sinema filmlerini kapsar.'],[['Mickey Mouse','Donald Duck','SpongeBob'],'Bu bir çizgi karakter, film adı değil.']],
korku_filmi:[[['Stranger Things','The Walking Dead','Wednesday'],'Bu bir dizi, film değil.'],[['Dracula romanı','Stephen King'],'Bu bir yazar veya kitap, film değil.']],
biyografi_filmi:[[['Forrest Gump','Titanik','Titanic'],'Bu film kurmaca bir karakteri anlatır.'],[['The Crown','Muhteşem Yüzyıl','Payitaht Abdülhamid'],'Bu bir dizi, film değil.']],
tv_yarismasi:[[['Beyaz Show','Müge Anlı ile Tatlı Sert'],'Bu bir sohbet veya gündüz programı, yarışma değil.'],[['Trivial Pursuit','Monopoly'],'Bu bir kutu oyunu.']],
cocuk_kitabi:[[['Suç ve Ceza','Sefiller','Kürk Mantolu Madonna'],'Bu kitap çocuk veya gençlik kitabı sayılmaz.'],[['Pamuk Prenses','Kırmızı Başlıklı Kız','Hansel ve Gretel'],'Bu bir halk masalı; soru yazarı belli kitapları kapsar.']],
oto_modeli:[[['Toyota','Renault','Fiat','BMW','Mercedes','Audi','Volkswagen','Honda','Ford'],'Bu bir marka; model adı söylemelisin.'],[['Vespa','Honda Goldwing'],'Bu bir motosiklet, otomobil değil.']],
yabanci_grup:[[['Mor ve Ötesi','Duman','Athena','maNga','MFÖ'],'Bu bir Türk grubu; soru yabancı grupları kapsar.'],[['Michael Jackson','Madonna','Eminem','Rihanna'],'Bu tek başına bir sanatçı, grup değil.']],
nisanci_oyunu:[[['GTA','GTA 5','Grand Theft Auto V','Red Dead Redemption'],'Bu açık dünya oyunu nişancı oyunu olarak sayılmaz.'],[['FIFA','PES'],'Bu bir spor oyunu.']],
strateji_oyunu:[[['Satranç','Monopoly','Risk','Dama'],'Bu bir masa oyunu; soru video oyunlarını kapsar.'],[['GTA','Minecraft','Counter-Strike'],'Bu oyun strateji türünde değil.']],
spor_oyunu:[[['Futbol','Basketbol','Tenis'],'Bu bir spor dalı; video oyunu adı söylemelisin.'],[['GTA','Counter-Strike','Fortnite'],'Bu oyun spor veya yarış türünde değil.']],
spor_turnuvasi:[[['Galatasaray','Fenerbahçe','Beşiktaş','Trabzonspor','Real Madrid'],'Bu bir takım, lig veya turnuva değil.'],[['Futbol','Basketbol','Tenis'],'Bu bir spor dalı; lig veya turnuva adı söylemelisin.']],
devlet:[[['Türkiye','Almanya','Fransa','İtalya','Rusya','Çin'],'Bu devlet hâlâ var; soru tarihte kalmış devletleri kapsar.'],[['İstanbul','Atina','Bağdat'],'Bu bir şehir, devlet değil.']]};
let s=fs.readFileSync('data/q_new100.js','utf8');global.window=global;const {normFold}=require('../../matcher');
for(const p in G){require('../../data/pool/'+p+'.js');const ad=new Set(PUSULLA_POOLS[p].rows.flatMap(r=>[r[0],...r[1].map(a=>a.replace(/^!/,''))]).map(normFold));const c=G[p].flatMap(g=>g[0]).filter(a=>ad.has(normFold(a)));if(c.length)console.log('ÇAKIŞMA',p,c);
 const inv=JSON.stringify(G[p].map(([aliases,reason])=>({aliases:aliases.filter(a=>!ad.has(normFold(a))),reason})));const re=new RegExp('("id":"'+p+'_01".*?"invalid":)\\[.*\\](\\}\\);)');if(!re.test(s))console.log('YOK',p);s=s.replace(re,(m,a,b)=>a+inv+b)}
fs.writeFileSync('data/q_new100.js',s);
