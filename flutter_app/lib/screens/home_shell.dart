import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/app_provider.dart';
import '../widgets/military_emblem.dart';
import 'admin_dashboard_screen.dart';
import 'category_management_screen.dart';
import 'dashboard_screen.dart';
import 'exam_screen.dart';
import 'history_screen.dart';
import 'lesson_management_screen.dart';
import 'practice_screen.dart';
import 'question_management_screen.dart';
import 'result_screen.dart';
import 'settings_backup_screen.dart';

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _selectedIndex = 0;

  Future<void> _showAdminPasswordDialog(AppProvider provider) async {
    final controller = TextEditingController();
    String? errorMsg;

    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: const Text('Đăng nhập Quản trị (Admin)'),
          content: TextField(
            controller: controller,
            obscureText: true,
            decoration: InputDecoration(
              labelText: 'Mật khẩu quản trị',
              hintText: 'Mặc định: admin123',
              errorText: errorMsg,
            ),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Hủy')),
            FilledButton(
              onPressed: () async {
                final ok = await provider.loginAdmin(controller.text);
                if (ok && ctx.mounted) {
                  setState(() => _selectedIndex = 0);
                  Navigator.pop(ctx);
                } else {
                  setDialogState(() => errorMsg = 'Mật khẩu không chính xác');
                }
              },
              child: const Text('Xác nhận'),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<AppProvider>();

    final learnerScreens = const [
      DashboardScreen(),
      PracticeScreen(),
      ExamScreen(),
      ResultScreen(),
      HistoryScreen(),
    ];

    final adminScreens = const [
      AdminDashboardScreen(),
      CategoryManagementScreen(),
      LessonManagementScreen(),
      QuestionManagementScreen(),
      SettingsBackupScreen(),
    ];

    final destinations = provider.isAdminMode
        ? const [
            NavigationDestination(icon: Icon(Icons.dashboard_outlined), label: 'Quản trị'),
            NavigationDestination(icon: Icon(Icons.folder_outlined), label: 'Chủ đề'),
            NavigationDestination(icon: Icon(Icons.menu_book_outlined), label: 'Bài học'),
            NavigationDestination(icon: Icon(Icons.quiz_outlined), label: 'Câu hỏi'),
            NavigationDestination(icon: Icon(Icons.settings_backup_restore), label: 'Sao lưu'),
          ]
        : const [
            NavigationDestination(icon: Icon(Icons.home_outlined), label: 'Trang chủ'),
            NavigationDestination(icon: Icon(Icons.book_outlined), label: 'Ôn luyện'),
            NavigationDestination(icon: Icon(Icons.assignment_outlined), label: 'Kiểm tra'),
            NavigationDestination(icon: Icon(Icons.emoji_events_outlined), label: 'Kết quả'),
            NavigationDestination(icon: Icon(Icons.history), label: 'Lịch sử'),
          ];

    final activeList = provider.isAdminMode ? adminScreens : learnerScreens;
    final safeIdx = _selectedIndex.clamp(0, activeList.length - 1);

    return Scaffold(
      appBar: AppBar(
        title: const Row(
          children: [
            MilitaryEmblemWidget(size: 34),
            SizedBox(width: 12),
            Expanded(
              child: Text(
                'ÔN LUYỆN HỌC TẬP CHÍNH TRỊ',
                overflow: TextOverflow.ellipsis,
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
            ),
          ],
        ),
        actions: [
          if (provider.isAdminMode)
            TextButton.icon(
              onPressed: () {
                provider.logoutAdmin();
                setState(() => _selectedIndex = 0);
              },
              icon: const Icon(Icons.logout, color: Color(0xFFD9B44A), size: 18),
              label: const Text('Về Người học', style: TextStyle(color: Color(0xFFD9B44A))),
            )
          else
            TextButton.icon(
              onPressed: () => _showAdminPasswordDialog(provider),
              icon: const Icon(Icons.lock_outline, color: Color(0xFFD9B44A), size: 18),
              label: const Text('Quản trị', style: TextStyle(color: Color(0xFFD9B44A))),
            ),
          const SizedBox(width: 8),
        ],
      ),
      body: activeList[safeIdx],
      bottomNavigationBar: NavigationBar(
        selectedIndex: safeIdx,
        onDestinationSelected: (idx) => setState(() => _selectedIndex = idx),
        destinations: destinations,
      ),
    );
  }
}
