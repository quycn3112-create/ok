# HƯỚNG DẪN BUILD FILE ANDROID `.APK` VÀ WINDOWS `.EXE` (100% OFFLINE)

Dự án đã được tích hợp sẵn cả **Capacitor Android** (`android/`) và **Electron Windows Desktop** (`electron/`), đóng gói trọn bộ dữ liệu học tập, kiểm tra trắc nghiệm, **đủ 15 bài hát quy định karaoke** và **đủ 5 điệu vũ sinh hoạt tập thể** để chạy hoàn toàn không cần Internet.

---

## Cách 1: Build tự động cả `.APK` và `.EXE` trên đám mây (KHÔNG cần cài Android Studio) — Khuyên dùng

1. Trong AI Studio, bấm **Export to GitHub** để đẩy mã nguồn lên kho GitHub của bạn.
2. Mở kho GitHub đó → chọn tab **Actions** → chọn workflow **Build Android APK & Windows EXE** → bấm **Run workflow**.
3. Chờ khoảng 4–6 phút để GitHub tự động biên dịch song song cả 2 bản.
4. Cuộn xuống mục **Artifacts** ở cuối trang chạy workflow và tải về:
   - **`SoTayDienTu-Android-APK`** → giải nén lấy **`SoTayDienTu.apk`** để cài trên điện thoại / máy tính bảng Android.
   - **`SoTayDienTu-Windows-EXE`** → giải nén lấy **`SoTayDienTu-Setup.exe`** để cài trên máy tính Windows (64-bit).

---

## Cách 2: Build trực tiếp trên máy tính Windows

### A. Build file Windows `.EXE` (`SoTayDienTu-Setup.exe`)
- **Yêu cầu**: Chỉ cần cài **Node.js 20 hoặc 22 LTS** (https://nodejs.org).
- **Cách chạy**: Giải nén mã nguồn và bấm đúp file **`build_exe.bat`**.
- **Kết quả**: File cài đặt **`SoTayDienTu-Setup.exe`** xuất ra ngay tại thư mục gốc.

### B. Build file Android `.APK` (`SoTayDienTu.apk`)
- **Yêu cầu**: Cài **Node.js 20/22 LTS**, **Java JDK 17** (https://adoptium.net) và **Android Studio** (Android SDK API 34).
- **Cách chạy**:
  - Trên Windows: bấm đúp file **`build_apk.bat`**.
  - Trên macOS / Linux: chạy `chmod +x build_apk.sh && ./build_apk.sh`.
- **Kết quả**: File cài đặt **`SoTayDienTu.apk`** xuất ra ngay tại thư mục gốc.
