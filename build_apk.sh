#!/usr/bin/env bash
set -euo pipefail

echo "============================================================"
echo "  DONG GOI FILE ANDROID APK - ON LUYEN HOC TAP CHINH TRI"
echo "============================================================"

echo "[1/4] Cai dat thu vien Node.js..."
npm install --legacy-peer-deps

echo "[2/4] Build giao dien Web + 15 bai hat karaoke + 5 vu dieu offline..."
npm run build

echo "[3/4] Dong bo du lieu vao du an Android..."
npx cap sync android

echo "[4/4] Bien dich file APK bang Gradle..."
chmod +x android/gradlew
(cd android && ./gradlew assembleDebug)

cp -f android/app/build/outputs/apk/debug/app-debug.apk SoTayDienTu.apk
echo ""
echo "============================================================"
echo "  HOAN TAT! File APK: $(pwd)/SoTayDienTu.apk"
echo "============================================================"
