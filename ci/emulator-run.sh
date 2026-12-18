#!/usr/bin/env bash
# 에뮬레이터 안에서: 앱 설치 → 켜기 → WebView 원격 디버깅으로 화면 찍기
set -u
mkdir -p app-screens
adb install -r apk/app-debug.apk
adb logcat -c || true
adb shell am start -n com.kimjingu.ailecture/.MainActivity
sleep 25
timeout 600 node ci/app-screens.mjs app-screens || adb exec-out screencap -p > app-screens/fail.png
adb logcat -d -b crash > app-screens/logcat-crash.txt || true
adb logcat -d | grep -iE "AiLecture|kimjingu|chromium|cr_|Capacitor/Console|ActivityManager.*(died|kill|crash)|lowmemory|lmkd" | grep -v "Handling local request" | tail -300 > app-screens/logcat-app.txt || true
adb shell dumpsys meminfo com.kimjingu.ailecture | head -40 > app-screens/meminfo.txt || true
exit 0
