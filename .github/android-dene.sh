#!/usr/bin/env bash
# Sahte telefonda: aç, oyunu başlat, klavyeyle yaz, geri tuşu, arkaya alma. Uçak modunda (internetsiz) çalışır.
set -u
K=/tmp/kare; mkdir -p $K; P=io.pusulla.app
kare() { adb exec-out screencap -p > $K/$1.png; }
adb install -r mobil/android/app/build/outputs/apk/release/app-release.apk || exit 1
adb shell cmd connectivity airplane-mode enable
adb shell settings put secure show_ime_with_hard_keyboard 1
adb shell settings put global hide_error_dialogs 1; adb shell input keyevent 3; sleep 15 # sahte telefonun kendi uyarıları oyunu örtmesin
adb logcat -c
adb shell am start -W -n $P/.MainActivity
sleep 4; kare 01_acilis; sleep 20; kare 02_menu
read -r W H < <(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1 | tr x ' ')
adb shell input tap $((W/2)) $((H*427/1000)); sleep 5; kare 03_oyna; sleep 4; kare 04_soru
adb shell input tap $((W*35/100)) $((H*93/100)); sleep 3; kare 05_klavye
adb shell input text keman; sleep 1; kare 06_yazi; adb shell input keyevent 66; sleep 4; kare 07_sonuc
adb shell input keyevent 4; sleep 2; kare 08_geri1; adb shell input keyevent 4; sleep 3; kare 09_geri2
adb shell input keyevent 3; sleep 2; adb shell am start -n $P/.MainActivity; sleep 3; kare 10_donus
adb logcat -d | grep -E "FATAL EXCEPTION|AndroidRuntime|ANR in" | head -20 > $K/hata.txt
adb shell dumpsys meminfo $P | grep -E "TOTAL PSS|TOTAL:" > $K/bellek.txt; cat $K/bellek.txt
if grep -q "FATAL EXCEPTION\|ANR in $P" $K/hata.txt; then cat $K/hata.txt; exit 1; fi
adb shell pidof $P || { echo "Uygulama kapanmış"; exit 1; }
