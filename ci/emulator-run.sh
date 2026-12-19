#!/usr/bin/env bash
# 에뮬레이터 안에서: 앱 설치 → 켜기 → WebView 원격 디버깅으로 화면 찍기
# 에뮬레이터가 멈춰도 단계가 끝나도록 adb 명령마다 시간 제한을 둬요.
set -u
mkdir -p app-screens
timeout 180 adb install -r apk/app-debug.apk
timeout 30 adb logcat -c || true
# 처음부터 기록을 파일로 계속 받아 둬요(나중에 adb가 멈춰도 그때까지는 남아요).
adb logcat -v time > app-screens/logcat-all.txt 2>&1 &
LOGPID=$!
timeout 30 adb shell am start -n com.plannedhappenstance.app/.MainActivity
sleep 25
timeout 600 node ci/app-screens.mjs app-screens || timeout 30 adb exec-out screencap -p > app-screens/fail.png
timeout 30 adb logcat -d -b crash > app-screens/logcat-crash.txt || true
timeout 30 adb shell dumpsys meminfo com.plannedhappenstance.app | head -40 > app-screens/meminfo.txt || true
kill $LOGPID 2>/dev/null || true
grep -iE "AiLecture|kimjingu|chromium|cr_|Capacitor/Console|ActivityManager.*(died|kill|crash|ANR)|lowmemory|lmkd|FATAL|watchdog" app-screens/logcat-all.txt | grep -v "Handling local request" | tail -400 > app-screens/logcat-app.txt || true
tail -c 3000000 app-screens/logcat-all.txt > app-screens/logcat-tail.txt || true
rm -f app-screens/logcat-all.txt
exit 0
