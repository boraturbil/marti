#!/usr/bin/env bash
# Sahte telefonda: aç, oyunu başlat, klavyeyle yaz, geri tuşu, arkaya alma. Uçak modunda (internetsiz) çalışır.
set -u
K=/tmp/kare; mkdir -p $K; P=com.pusulla.app
kare() { adb exec-out screencap -p > $K/$1.png; }
adb install -r mobil/android/app/build/outputs/apk/release/app-release.apk || exit 1
adb shell cmd connectivity airplane-mode enable
adb shell settings put secure show_ime_with_hard_keyboard 1
adb shell settings put global hide_error_dialogs 1; adb shell input keyevent 3; sleep 15 # sahte telefonun kendi uyarıları oyunu örtmesin
adb logcat -c
adb shell am start -W -n $P/.MainActivity
sleep 4; kare 01_acilis; sleep 6; kare 02_menu
# deneme-eki.js oyunu başlatır, süreyi durdurur, 45 sn sonra paylaşımı açar
sleep 16; kare 03_soru_klavye
adb shell input keyevent 4; sleep 3; kare 04_geri_klavye_kapandi
adb shell input keyevent 4; sleep 3; kare 05_geri_cikis_sorusu
for n in 1 2 3 4 5 6; do sleep 10; kare 06_paylas_$n; done
adb shell dumpsys activity activities | grep -iE "ResumedActivity|chooser" | head -4 > $K/paylas.txt; cat $K/paylas.txt
adb shell input keyevent 4; sleep 2; adb shell input keyevent 3; sleep 2; adb shell am start -n $P/.MainActivity; sleep 3; kare 07_donus
adb logcat -d | grep -E "FATAL EXCEPTION|AndroidRuntime|ANR in" | head -20 > $K/hata.txt
adb shell dumpsys meminfo $P | grep -E "TOTAL PSS|TOTAL:" > $K/bellek.txt; cat $K/bellek.txt
if grep -q "FATAL EXCEPTION\|ANR in $P" $K/hata.txt; then cat $K/hata.txt; exit 1; fi
adb shell pidof $P || { echo "Uygulama kapanmış"; exit 1; }
