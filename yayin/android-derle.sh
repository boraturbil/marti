#!/usr/bin/env bash
# İmzalı Android paketi (Play için .aab, telefona elle kurmak için .apk). Git Bash: bash yayin/android-derle.sh
# Anahtar depoda DURMAZ. Klasörü değiştirmek için PUSULLA_ANAHTAR_KLASOR.
set -euo pipefail
cd "$(dirname "$0")/.."
T="${ANDROID_ARACLAR:-D:/tools/android}"
export JAVA_HOME="${JAVA_HOME:-$(ls -d "$T"/jdk/jdk-21* | head -1)}" ANDROID_HOME="${ANDROID_HOME:-$T/sdk}" GRADLE_USER_HOME="${GRADLE_USER_HOME:-$T/gradle}"
A="${PUSULLA_ANAHTAR_KLASOR:-$USERPROFILE/pusulla-anahtar}"; A="${A//\\//}"
if [ ! -f "$A/pusulla-yukleme.jks" ]; then
  mkdir -p "$A"
  node -e "process.stdout.write(require('crypto').randomBytes(24).toString('base64url'))" > "$A/parola.txt"
  P="$(cat "$A/parola.txt")" "$JAVA_HOME/bin/keytool" -genkeypair -keystore "$A/pusulla-yukleme.jks" -storetype PKCS12 -alias pusulla -keyalg RSA -keysize 4096 -validity 10950 -storepass:env P -keypass:env P -dname "CN=Pusulla, C=TR" 2>/dev/null
  echo "YENİ YÜKLEME ANAHTARI: $A (bu klasörü yedekle)"
fi
export PUSULLA_ANAHTAR="$A/pusulla-yukleme.jks" PUSULLA_ANAHTAR_PAROLA="$(cat "$A/parola.txt")"
node yayin/paketle.mjs
(cd mobil && npx cap sync android | tail -2)
(cd mobil/android && ./gradlew --no-daemon -q bundleRelease assembleRelease)
S=$(node -p "const a=require('./yayin/ayar.json');a.surum+'-'+a.yapi")
mkdir -p yayin/dist/android
cp mobil/android/app/build/outputs/bundle/release/app-release.aab "yayin/dist/android/pusulla-$S.aab"
cp mobil/android/app/build/outputs/apk/release/app-release.apk "yayin/dist/android/pusulla-$S.apk"
ls -l yayin/dist/android
