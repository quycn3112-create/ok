# HƯỚNG DẪN CÀI ĐẶT VÀ ĐÓNG GÓI WINDOWS EXE / ANDROID APK

## 1. Yêu cầu môi trường
- Flutter SDK >= 3.19 (Dart >= 3.3)
- Trên Windows 10/11: Cài đặt Visual Studio 2022 với workload **Desktop development with C++** (để biên dịch Windows EXE).
- Cho Android: Cài đặt Android Studio + Android SDK (API 24+).

## 2. Khởi tạo thư mục nền tảng (nếu chưa có thư mục `windows/` hoặc `android/`)
Chạy lệnh trong thư mục `flutter_app`:
```bash
flutter create --platforms=windows,android .
flutter pub get
```

## 3. Chạy kiểm thử cục bộ
```bash
flutter test
flutter run -d windows
```

## 4. Xuất bản file cài đặt Windows (.exe)
```bash
flutter build windows --release
```
Thư mục thành phẩm tại: `build/windows/x64/runner/Release/`.
Có thể nén toàn bộ thư mục `Release` hoặc dùng Inno Setup để đóng gói thành 1 bộ cài `OnLuyenChinhTri_Setup.exe`.

## 5. Xuất bản file cài đặt Android (.apk)
```bash
flutter build apk --release
```
File APK hoàn chỉnh tại: `build/app/outputs/flutter-apk/app-release.apk`.
Chép file APK qua USB hoặc Bluetooth sang điện thoại/máy tính bảng Android để cài đặt trực tiếp không cần Internet.

## 6. Mật khẩu Quản trị mặc định
- Mật khẩu ban đầu: `admin123` (có thể đổi trong màn hình **Cài đặt & sao lưu**).
