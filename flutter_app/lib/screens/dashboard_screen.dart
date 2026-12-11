import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_provider.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();

    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: const Color(0xFF1B3B2B),
            borderRadius: BorderRadius.circular(12),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'HỆ THỐNG ÔN LUYỆN GIÁO DỤC CHÍNH TRỊ OFFLINE',
                style: TextStyle(
                  color: Color(0xFFD9B44A),
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                provider.activeUser != null
                    ? '${provider.activeUser!.rank} ${provider.activeUser!.fullName} - ${provider.activeUser!.unit}'
                    : 'Chưa khai báo thông tin học viên',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 20),
        const Text(
          'Danh sách chủ đề học tập',
          style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 12),
        if (provider.categories.isEmpty)
          const Card(
            child: Padding(
              padding: EdgeInsets.all(20),
              child: Text(
                'Chưa có chủ đề nào. Vào chế độ Quản trị để thêm dữ liệu hoặc nhập gói ZIP.',
              ),
            ),
          )
        else
          ...provider.categories.map(
            (cat) => Card(
              margin: const EdgeInsets.only(bottom: 10),
              child: ListTile(
                title: Text(cat.name, style: const TextStyle(fontWeight: FontWeight.w600)),
                subtitle: Text('${cat.lessonCount} bài học · ${cat.questionCount} câu hỏi'),
                trailing: const Icon(Icons.chevron_right),
              ),
            ),
          ),
      ],
    );
  }
}
