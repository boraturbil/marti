#!/usr/bin/env bash
# Tarayıcı paketini kendi sunucumuza koyar. Önce: node yayin/paketle.mjs
#   PUSULLA_SUNUCU=kullanici@sunucu PUSULLA_ANAHTAR=~/.ssh/anahtar bash yayin/sunucu-yukle.sh
# Yeni klasöre açar, dosya sayısı ve toplam boyut tutarsa "guncel" bağını ona çevirir. Eski sürümler silinmez.
# Geri alma (sunucuda): ln -sfn /srv/pusulla/surumler/ESKI /srv/pusulla/yeni && mv -T /srv/pusulla/yeni /srv/pusulla/guncel
set -euo pipefail
: "${PUSULLA_SUNUCU:?kullanici@sunucu gerekli}"
WEB="$(cd "$(dirname "$0")" && pwd)/dist/web"
[ -f "$WEB/index.html" ] && [ -f "$WEB/sw.js" ] || { echo "Paket yok: node yayin/paketle.mjs"; exit 1; }
BAG=(ssh -o BatchMode=yes -o ConnectTimeout=10); [ -z "${PUSULLA_ANAHTAR:-}" ] || BAG+=(-o IdentitiesOnly=yes -i "$PUSULLA_ANAHTAR")
S=$(date +%Y%m%d-%H%M%S); SAY=$(find "$WEB" -type f | wc -l | tr -d ' '); BOY=$(find "$WEB" -type f -printf '%s\n' | awk '{t+=$1} END{print t}')
tar -C "$WEB" -cf - . | "${BAG[@]}" "$PUSULLA_SUNUCU" "set -e; K=/srv/pusulla; Y=\$K/surumler/$S; mkdir -p \$Y; tar -xf - --no-same-owner -C \$Y
chmod -R u=rwX,go=rX \$K; n=\$(find \$Y -type f | wc -l); b=\$(find \$Y -type f -printf '%s\n' | awk '{t+=\$1} END{print t}')
[ \"\$n \$b\" = '$SAY $BOY' ] || { echo \"Aktarım eksik: \$n \$b, beklenen $SAY $BOY\"; exit 1; }
ln -sfn \$Y \$K/yeni; mv -T \$K/yeni \$K/guncel; echo \"Yüklendi: $S, \$n dosya, \$b bayt\""
