import 'package:flutter/material.dart';
import '../database/database_helper.dart';
import '../models/models.dart';

class HistoryScreen extends StatefulWidget {
  const HistoryScreen({super.key});

  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  List<ExamResultModel> _results = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final rows = await DatabaseHelper.instance.getExamResults();
    if (mounted) setState(() => _results = rows);
  }

  @override
  Widget build(BuildContext context) {
    if (_results.isEmpty) {
      return const Center(child: Text('Chưa có lịch sử làm bài kiểm tra.'));
    }
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _results.length,
      itemBuilder: (context, idx) {
        final r = _results[idx];
        return Card(
          child: ListTile(
            title: Text(r.examTitle),
            subtitle: Text('${r.correctCount}/${r.totalQuestions} câu · ${r.submittedAt}'),
            trailing: Text(
              '${r.score100}/100',
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
          ),
        );
      },
    );
  }
}
