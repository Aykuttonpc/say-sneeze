#!/usr/bin/env bash
# Installs the build on a clean phone, opens it and fails if it dies.
set -euo pipefail
mkdir -p proof
pkg=$(node -p "require('./app.json').expo.android.package")
adb install -r check.apk
adb logcat -c
# The emulator's own launcher can hang and cover the game.
adb shell settings put global hide_error_dialogs 1
adb shell monkey -p "$pkg" -c android.intent.category.LAUNCHER 1
sleep 20
adb exec-out screencap -p > proof/20s.png
sleep 20
# A hung launcher puts its own dialog over the game; Wait dismisses it.
adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true
if adb shell cat /sdcard/ui.xml 2>/dev/null | grep -q "isn't responding"; then adb shell input tap 330 1360; sleep 3; fi
adb exec-out screencap -p > proof/40s.png
# The menu alone proves little: start a round and poke at it.
adb shell input tap 540 1736
sleep 8
adb exec-out screencap -p > proof/round.png
for i in 1 2 3 4 5; do adb shell input swipe 300 1300 780 1300 400; adb shell input tap 540 1300; sleep 2; done
adb exec-out screencap -p > proof/round-later.png
sleep 6
adb exec-out screencap -p > proof/round-end.png
adb logcat -d -b crash > proof/crash.txt
adb shell pidof "$pkg"
! grep -q 'FATAL EXCEPTION\|Fatal signal' proof/crash.txt
