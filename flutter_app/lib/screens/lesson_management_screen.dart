import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../database/database_helper.dart';
import '../models/models.dart';
import '../providers/app_provider.dart';

class LessonManagementScreen extends StatefulWidget {
  const LessonManagementScreen({super.key});

  @override
  State<LessonManagementScreen> createState() => _LessonManagementScreenState();
}

class _LessonManagementScreenState extends State<LessonManagementScreen> {
  List<LessonModel> _lessons = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final data = await DatabaseHelper.instance.getLessons();
    if (mounted) setState(() => _lessons = data);
  }

  Future<void> _openAddLesson(AppProvider provider) async {
    if (provider.categories.isEmpty) return;
    int selectedCatId = provider.categories.first.id!;
    final titleCtrl = TextEditingController();
    final contentCtrl = TextEditingController();

    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Thêm bài học mới'),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              DropdownButtonFormField<int>(
                initialValue: selectedCatId,
                items: provider.categories
                    .map((c) => DropdownMenuItem(value: c.id, child: Text(c.name)))
                    .toList(),
                onChanged: (v) {
                  if (v != null) selectedCatId = v;
                },
                decoration: const InputDecoration(labelText: 'Chủ đề'),
              ),
              TextField(controller: titleCtrl, decoration: const InputDecoration(labelText: 'Tên bài học')),
              TextField(
                controller: contentCtrl,
                maxLines: 5,
                decoration: const InputDecoration(labelText: 'Nội dung bài học'),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Hủy')),
          FilledButton(
            onPressed: () async {
              if (titleCtrl.text.trim().isNotEmpty) {
                await DatabaseHelper.instance.insertLesson(
                  selectedCatId,
                  titleCtrl.text,
                  contentCtrl.text,
                );
                await provider.refresh();
                await _load();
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
    return Scaffold(
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _openAddLesson(provider),
        icon: const Icon(Icons.add),
        label: const Text('Thêm bài học'),
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _lessons.length,
        itemBuilder: (context, idx) {
          final lesson = _lessons[idx];
          return Card(
            child: ListTile(
              title: Text(lesson.title, style: const TextStyle(fontWeight: FontWeight.w600)),
              subtitle: Text('${lesson.categoryName ?? ''} · ${lesson.questionCount} câu hỏi'),
              trailing: IconButton(
                icon: const Icon(Icons.delete_outline, color: Colors.red),
                onPressed: () async {
                  if (lesson.id != null) {
                    await DatabaseHelper.instance.deleteLesson(lesson.id!);
                    await _load();
                  }
                },
              ),
            ),
          );
        },
      ),
    );
  }
}
