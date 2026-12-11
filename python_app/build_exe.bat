@echo off
chcp 65001 >nul
echo === CAI DAT THU VIEN VA DONG GOI FILE EXE ===
pip install -r requirements.txt
pyinstaller --noconfirm build_exe.spec
echo.
echo Hoan thanh! File EXE nam tai: dist\OnLuyenChinhTri.exe
pause
