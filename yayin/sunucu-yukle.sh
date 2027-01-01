#!/usr/bin/env bash
# Tarayıcı paketini kendi sunucumuza koyar; yalnız değişen dosyalar gider. Önce: node yayin/paketle.mjs
#   PUSULLA_SUNUCU=kullanici@sunucu PUSULLA_ANAHTAR=~/.ssh/anahtar bash yayin/sunucu-yukle.sh
# Yeni klasörde kurar, bütün dosyaların özeti tutarsa "guncel" bağını ona çevirir. Eski sürümler silinmez.
# Geri alma (sunucuda): ln -sfn /srv/pusulla/surumler/ESKI /srv/pusulla/yeni && mv -T /srv/pusulla/yeni /srv/pusulla/guncel
set -euo pipefail
: "${PUSULLA_SUNUCU:?kullanici@sunucu gerekli}"
WEB="$(cd "$(dirname "$0")" && pwd)/dist/web"
[ -f "$WEB/index.html" ] && [ -f "$WEB/sw.js" ] || { echo "Paket yok: node yayin/paketle.mjs"; exit 1; }
BAG=(ssh -o BatchMode=yes -o ConnectTimeout=10); [ -z "${PUSULLA_ANAHTAR:-}" ] || BAG+=(-o IdentitiesOnly=yes -i "$PUSULLA_ANAHTAR")
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; S=$(date +%Y%m%d-%H%M%S)
(cd "$WEB" && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum | sed 's/ \*/  /') > "$T/yerel"
"${BAG[@]}" "$PUSULLA_SUNUCU" 'cd /srv/pusulla/guncel 2>/dev/null && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum || true' > "$T/uzak"
{ grep -vxFf "$T/uzak" "$T/yerel" || true; } | cut -c67- > "$T/degisen"
echo "Gönderilecek: $(wc -l < "$T/degisen") / $(wc -l < "$T/yerel") dosya"
cp "$T/yerel" "$T/.ozet"
tar -cf - -C "$T" .ozet -C "$WEB" -T "$T/degisen" | "${BAG[@]}" "$PUSULLA_SUNUCU" "set -e; K=/srv/pusulla; Y=\$K/surumler/$S; mkdir -p \$K/surumler
if [ -d \$K/guncel/ ]; then cp -al \$(readlink -f \$K/guncel) \$Y; else mkdir \$Y; fi
tar -xf - --no-same-owner --unlink-first -C \$Y; mv \$Y/.ozet \$K/ozet-$S; cd \$Y
cut -c67- \$K/ozet-$S | LC_ALL=C sort > \$K/liste-$S; find . -type f | LC_ALL=C sort | LC_ALL=C comm -23 - \$K/liste-$S | while IFS= read -r f; do rm -f \"\$f\"; done
sha256sum --quiet -c \$K/ozet-$S; rm -f \$K/ozet-$S \$K/liste-$S; chmod -R u=rwX,go=rX \$Y
ln -sfn \$Y \$K/yeni; mv -T \$K/yeni \$K/guncel; echo \"Yüklendi ve doğrulandı: $S, \$(find . -type f | wc -l) dosya\""
