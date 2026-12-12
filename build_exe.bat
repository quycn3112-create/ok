@echo off
chcp 65001 >nul
echo ============================================================
echo   DONG GOI FILE WINDOWS EXE - SO TAY DIEN TU HSQ-BS
echo ============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [LOI] Chua cai Node.js 20/22 LTS. Tai tai: https://nodejs.org
    pause
    exit /b 1
)

echo [1/4] Cai dat thu vien Web...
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

echo [3/4] Chuan bi tai nguyen Electron Desktop...
if exist "electron\web-dist" rmdir /S /Q "electron\web-dist"
xcopy /E /I /Y /Q "dist" "electron\web-dist" >nul
copy /Y "public\pwa-512x512.png" "electron\icon.png" >nul

echo [4/4] Cai dat Electron va dong goi file cai dat .EXE...
pushd electron
call npm install
if errorlevel 1 (
    popd
    echo [LOI] Cai dat Electron that bai.
    pause
    exit /b 1
)
call npm run dist:win
set BUILD_ERR=%errorlevel%
popd

if not "%BUILD_ERR%"=="0" (
    echo [LOI] Dong goi file EXE that bai.
    pause
    exit /b 1
)

copy /Y "electron\release\SoTayDienTu-Setup.exe" "SoTayDienTu-Setup.exe" >nul
echo.
echo ============================================================
echo   HOAN TAT! File cai dat Windows EXE da duoc tao tai:
echo   %CD%\SoTayDienTu-Setup.exe
echo   Chay file nay tren may tinh Windows de cai dat offline!
echo ============================================================
pause
