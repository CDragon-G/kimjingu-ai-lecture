#!/usr/bin/env bash
# 에뮬레이터 안에서: 앱 설치 → 켜기 → WebView 원격 디버깅 연결 → 화면 찍기
set -u
mkdir -p app-screens
adb install -r apk/app-debug.apk
adb shell am start -n com.kimjingu.ailecture/.MainActivity
sleep 30
PID=$(adb shell pidof com.kimjingu.ailecture | tr -d '\r')
echo "pid=$PID"
adb forward tcp:9222 "localabstract:webview_devtools_remote_$PID"
if ! node ci/app-screens.mjs app-screens; then
  adb exec-out screencap -p > app-screens/fail.png
  adb logcat -d | tail -300 > app-screens/logcat-tail.txt
fi
adb logcat -d | grep -iE "capacitor|chromium|console" | tail -200 > app-screens/logcat-app.txt || true
exit 0
