@echo off
chcp 65001 >nul
echo ============================================================
echo   DONG GOI FILE ANDROID APK - ON LUYEN HOC TAP CHINH TRI
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [LOI] Chua cai Node.js 20/22 LTS. Tai tai: https://nodejs.org
    pause
    exit /b 1
)

where java >nul 2>nul
if errorlevel 1 (
    echo [LOI] Chua cai Java JDK 17. Tai tai: https://adoptium.net
    pause
    exit /b 1
)

if "%ANDROID_HOME%"=="" (
    if exist "%LOCALAPPDATA%\Android\Sdk" (
        set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
        set "ANDROID_SDK_ROOT=%LOCALAPPDATA%\Android\Sdk"
        echo [INFO] Tu dong phat hien Android SDK: %LOCALAPPDATA%\Android\Sdk
    )
)

echo [1/4] Cai dat thu vien Node.js...
call npm install --legacy-peer-deps
if errorlevel 1 (
    echo [LOI] npm install that bai.
    pause
    exit /b 1
)

echo [2/4] Build giao dien Web + 15 bai hat karaoke + 5 vu dieu offline...
call npm run build
if errorlevel 1 (
    echo [LOI] npm run build that bai.
    pause
    exit /b 1
)

echo [3/4] Dong bo du lieu vao du an Android...
call npx cap sync android
if errorlevel 1 (
    echo [LOI] npx cap sync android that bai.
    pause
    exit /b 1
)

echo [4/4] Bien dich file APK bang Gradle...
pushd android
call gradlew.bat assembleDebug
set BUILD_ERR=%errorlevel%
popd

if not "%BUILD_ERR%"=="0" (
    echo [LOI] Bien dich Gradle that bai. Hay kiem tra da cai Android Studio / Android SDK chua.
    pause
    exit /b 1
)

copy /Y "android\app\build\outputs\apk\debug\app-debug.apk" "SoTayDienTu.apk" >nul
echo.
echo ============================================================
echo   HOAN TAT! File APK da duoc tao tai:
echo   %CD%\SoTayDienTu.apk
echo   Chep file nay sang dien thoai Android de cai dat offline!
echo ============================================================
pause
