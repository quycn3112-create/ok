import 'package:flutter/material.dart';
import '../database/database_helper.dart';
import '../models/models.dart';

class PracticeScreen extends StatefulWidget {
  const PracticeScreen({super.key});

  @override
  State<PracticeScreen> createState() => _PracticeScreenState();
}

class _PracticeScreenState extends State<PracticeScreen> {
  List<QuestionModel> _questions = [];
  int _index = 0;
  String? _selected;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final data = await DatabaseHelper.instance.getQuestions();
    if (mounted) setState(() => _questions = data);
  }

  @override
  Widget build(BuildContext context) {
    if (_questions.isEmpty) {
      return const Center(child: Text('Chưa có câu hỏi ôn luyện trong SQLite.'));
    }
    final q = _questions[_index];
    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text('Câu ${_index + 1}/${_questions.length}', style: const TextStyle(fontWeight: FontWeight.bold)),
          const SizedBox(height: 12),
          Text(q.content, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w600)),
          const SizedBox(height: 16),
          ...['A', 'B', 'C', 'D'].map((lbl) {
            final isCorrect = q.correctOption == lbl;
            final isChosen = _selected == lbl;
            Color? bg;
            if (_selected != null) {
              if (isCorrect) bg = Colors.green.shade50;
              if (isChosen && !isCorrect) bg = Colors.red.shade50;
            }
            return Card(
              color: bg,
              child: ListTile(
                leading: CircleAvatar(child: Text(lbl)),
                title: Text(q.options[lbl] ?? ''),
                onTap: _selected == null ? () => setState(() => _selected = lbl) : null,
              ),
            );
          }),
          if (_selected != null && q.explanation.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(top: 12),
              child: Text('Giải thích: ${q.explanation}'),
            ),
          const Spacer(),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              OutlinedButton(
                onPressed: _index > 0 ? () => setState(() { _index--; _selected = null; }) : null,
                child: const Text('Câu trước'),
              ),
              FilledButton(
                onPressed: _index < _questions.length - 1
                    ? () => setState(() { _index++; _selected = null; })
                    : null,
                child: const Text('Câu tiếp theo'),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
