import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../database/database_helper.dart';
import '../providers/app_provider.dart';
import '../services/transfer_service.dart';

class AdminDashboardScreen extends StatelessWidget {
  const AdminDashboardScreen({super.key});

  Future<void> _addCategoryDialog(BuildContext context, AppProvider provider) async {
    final nameCtrl = TextEditingController();
    final descCtrl = TextEditingController();
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Thêm chủ đề mới'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: nameCtrl,
              decoration: const InputDecoration(labelText: 'Tên chủ đề'),
            ),
            TextField(
              controller: descCtrl,
              decoration: const InputDecoration(labelText: 'Mô tả'),
            ),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Hủy')),
          FilledButton(
            onPressed: () async {
              if (nameCtrl.text.trim().isNotEmpty) {
                await DatabaseHelper.instance.insertCategory(
                  nameCtrl.text,
                  descCtrl.text,
                );
                await provider.refresh();
              }
              if (ctx.mounted) Navigator.pop(ctx);
            },
            child: const Text('Lưu'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();

    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        const Text(
          'Bảng điều khiển Quản trị viên',
          style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 16),
        Wrap(
          spacing: 12,
          runSpacing: 12,
          children: [
            FilledButton.icon(
              onPressed: () => _addCategoryDialog(context, provider),
              icon: const Icon(Icons.add),
              label: const Text('Thêm chủ đề'),
            ),
            OutlinedButton.icon(
              onPressed: () async {
                final path = await TransferService.exportZipPackage();
                if (context.mounted && path != null) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('Đã xuất gói ZIP tại: $path')),
                  );
                }
              },
              icon: const Icon(Icons.archive_outlined),
              label: const Text('Xuất gói dữ liệu ZIP'),
            ),
            OutlinedButton.icon(
              onPressed: () async {
                final rows = await TransferService.pickExcelQuestions();
                if (context.mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('Đã đọc ${rows.length} câu hỏi từ tệp')),
                  );
                }
              },
              icon: const Icon(Icons.table_chart_outlined),
              label: const Text('Nhập câu hỏi Excel/JSON'),
            ),
          ],
        ),
      ],
    );
  }
}
