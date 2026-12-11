import 'package:flutter/material.dart';
import '../database/database_helper.dart';
import '../models/models.dart';

class QuestionManagementScreen extends StatefulWidget {
  const QuestionManagementScreen({super.key});

  @override
  State<QuestionManagementScreen> createState() => _QuestionManagementScreenState();
}

class _QuestionManagementScreenState extends State<QuestionManagementScreen> {
  List<QuestionModel> _questions = [];
  String _search = '';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final list = await DatabaseHelper.instance.getQuestions(search: _search);
    if (mounted) setState(() => _questions = list);
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.all(16),
          child: TextField(
            decoration: const InputDecoration(
              prefixIcon: Icon(Icons.search),
              hintText: 'Tìm kiếm câu hỏi...',
              border: OutlineInputBorder(),
            ),
            onChanged: (v) {
              _search = v;
              _load();
            },
          ),
        ),
        Expanded(
          child: ListView.builder(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            itemCount: _questions.length,
            itemBuilder: (context, idx) {
              final q = _questions[idx];
              return Card(
                child: ListTile(
                  title: Text(q.content),
                  subtitle: Text('${q.lessonTitle ?? ''} · Đáp án đúng: ${q.correctOption}'),
                  trailing: IconButton(
                    icon: const Icon(Icons.delete_outline, color: Colors.red),
                    onPressed: () async {
                      if (q.id != null) {
                        await DatabaseHelper.instance.deleteQuestion(q.id!);
                        await _load();
                      }
                    },
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}
