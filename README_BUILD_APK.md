# HƯỚNG DẪN BUILD FILE ANDROID `.APK` (HOÀN TOÀN OFFLINE, ĐỦ 15 BÀI HÁT KARAOKE)

Dự án đã được tích hợp sẵn **Capacitor Android** (`android/`, `capacitor.config.json`) với cấu hình:
- Đóng gói sẵn toàn bộ cơ sở dữ liệu ôn luyện, bài giảng, đề thi, video và **đủ 15 video karaoke bài hát quy định** (không nén MP4 để phát mượt và tua ngay trên điện thoại).
- Tự động bật phát tiếng ngay khi bấm chọn bài hát trên Android WebView.
- Hoạt động **100% không cần Internet** sau khi cài đặt.

---

## Cách 1: Build tự động trên đám mây (KHÔNG cần cài Android Studio) — Khuyên dùng

1. Trong AI Studio, bấm nút **Export to GitHub** (đẩy mã nguồn lên kho GitHub của bạn).
2. Mở kho GitHub đó → chọn tab **Actions** → chọn workflow **Build Android APK** → bấm **Run workflow**.
3. Chờ khoảng 3–5 phút để GitHub tự động biên dịch.
4. Vào mục **Artifacts** ở cuối trang chạy workflow và tải về file **`OnLuyenChinhTri-APK.zip`**, giải nén lấy file **`OnLuyenChinhTri.apk`** để chép sang điện thoại/máy tính bảng Android cài đặt trực tiếp.

---

## Cách 2: Build trực tiếp trên máy tính Windows / macOS / Linux

### Yêu cầu cài sẵn:
- **Node.js 20 hoặc 22 LTS** (https://nodejs.org)
- **Java JDK 17** (https://adoptium.net)
- **Android Studio** (có Android SDK API 34 và biến môi trường `ANDROID_HOME`)

### Cách chạy:
- **Trên Windows**: Giải nén mã nguồn và bấm đúp file **`build_apk.bat`**.
- **Trên macOS / Linux**: Mở Terminal tại thư mục dự án và chạy:
  ```bash
  chmod +x build_apk.sh && ./build_apk.sh
  ```

### Kết quả:
- File cài đặt hoàn chỉnh sẽ xuất ra ngay tại thư mục gốc: **`OnLuyenChinhTri.apk`**.
- Chép file sang điện thoại Android qua USB/Zalo/Bluetooth, bật *Cài đặt ứng dụng từ nguồn không xác định* và cài đặt bình thường.
