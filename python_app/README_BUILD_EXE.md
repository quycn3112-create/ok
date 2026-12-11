# HƯỚNG DẪN BUILD FILE .EXE TỪ MÃ NGUỒN PYTHON (HOÀN TOÀN OFFLINE)

## 1. Yêu cầu trên máy Windows 10/11
- Cài đặt **Python 3.10+** (tích chọn **Add Python to PATH** khi cài).

## 2. Cài thư viện và chạy thử
Mở Command Prompt hoặc PowerShell tại thư mục `python_app`:
```bat
pip install -r requirements.txt
python main.py
```

## 3. Đóng gói thành 1 file `.exe` độc lập
Chạy trực tiếp file `build_exe.bat` hoặc gõ lệnh:
```bat
pyinstaller --noconfirm --onefile --windowed --name "OnLuyenChinhTri" --add-data "assets;assets" main.py
```
Hoặc dùng file `.spec` đã cấu hình sẵn:
```bat
pyinstaller --noconfirm build_exe.spec
```

## 4. Kết quả
- File chạy độc lập được tạo tại: `dist\OnLuyenChinhTri.exe`
- Có thể chép file `.exe` sang bất kỳ máy Windows 10/11 nào qua USB mà **không cần cài Python, không cần Internet**.
- Cơ sở dữ liệu `chinh_tri_offline.db` tự động tạo và lưu ngay cạnh file `.exe`.
