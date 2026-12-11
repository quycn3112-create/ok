import 'package:flutter/material.dart';
import '../services/transfer_service.dart';

class SettingsBackupScreen extends StatelessWidget {
  const SettingsBackupScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        const Text(
          'Cài đặt & Sao lưu dữ liệu Offline',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 16),
        Card(
          child: ListTile(
            leading: const Icon(Icons.archive_outlined),
            title: const Text('Xuất gói dữ liệu ZIP'),
            subtitle: const Text('Đóng gói toàn bộ chủ đề, bài học, câu hỏi để chép qua USB/Bluetooth'),
            onTap: () async {
              final path = await TransferService.exportZipPackage();
              if (context.mounted && path != null) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Đã lưu gói ZIP tại: $path')),
                );
              }
            },
          ),
        ),
        Card(
          child: ListTile(
            leading: const Icon(Icons.unarchive_outlined),
            title: const Text('Nhập gói dữ liệu ZIP'),
            subtitle: const Text('Kiểm tra hợp lệ dữ liệu trước khi xác nhận cập nhật'),
            onTap: () async {
              final data = await TransferService.inspectZipPackage();
              if (context.mounted && data != null) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Gói dữ liệu ZIP hợp lệ và sẵn sàng nhập.')),
                );
              }
            },
          ),
        ),
      ],
    );
  }
}
