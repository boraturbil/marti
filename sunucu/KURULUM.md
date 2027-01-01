# Sıralama sunucusunu kurma (sunucuya erişimi olan kişi yapar)

Gereken: Node 22.13 ya da üstü. Ek paket yok, tek dosya: `siralama.mjs`. Yalnız `127.0.0.1:5178` dinler.

1. `siralama.mjs` dosyasını `/srv/pusulla/api/` içine koy. `pusulla` adında yetkisiz bir kullanıcı aç, `/srv/pusulla/veri` klasörünü ona ver.
2. `/etc/systemd/system/pusulla-siralama.service`:
```
[Unit]
Description=Pusulla siralama
After=network.target
[Service]
User=pusulla
Environment=PORT=5178 VERI=/srv/pusulla/veri/siralama.db
ExecStart=/usr/bin/node --no-warnings /srv/pusulla/api/siralama.mjs
Restart=always
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/srv/pusulla/veri
[Install]
WantedBy=multi-user.target
```
   Sonra `systemctl daemon-reload && systemctl enable --now pusulla-siralama`.
3. Caddy'de pusulla.com bloğuna, dosya sunumundan önce:
```
handle /api/* {
	reverse_proxy 127.0.0.1:5178
}
```
   Dosya sunumu (`root`, `file_server`) ayrı bir `handle { ... }` içinde olmalı. `/api` isteklerini erişim günlüğüne yazma: gizlilik sayfası IP adresi saklamadığımızı söylüyor. Önce `caddy validate`, sonra yalnız `systemctl reload caddy` (İzmir oyunu aynı Caddy'de, restart YOK). İzmir'in `kur.sh` betiği Caddyfile'ı baştan yazar; bu blok da silinir.
4. Denetim: `curl https://pusulla.com/api/saglik` cevabı `{"iyi":true}` olmalı.
5. `yayin/ayar.json` içinde `"siralama": true` yap, paketi yeniden üret, web'i yükle, telefon paketlerini yeniden derle. Bu adım yapılana kadar yayın paketinde sıralama düğmesi GÖRÜNMEZ (bozuk ekran çıkmasın).

Yedek: `sqlite3 siralama.db ".backup yedek.db"`. Test: `node sunucu/dene.mjs`.
Yerelde denemek: `YEREL=1 node sunucu/siralama.mjs`, oyunu `localhost`tan aç.

Saklanan: rastgele oyuncu numarası, anahtarın özeti, oyunun verdiği ad, günlük puan (90 gün), son oynama günü (1 yıl kullanılmazsa silinir). IP yalnız bellekte hız sınırı için, en çok bir dakika.
Bilinen sınır: cevaplar telefonda puanlanır, sunucu yalnız katmanlardan puanı hesaplar. Değiştirilmiş bir istemci uydurma sonuç gönderebilir; ödüllü yarışma yapılacaksa puanlama sunucuya taşınmalı.
