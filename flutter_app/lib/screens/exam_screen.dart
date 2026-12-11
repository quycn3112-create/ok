import 'dart:async';
import 'package:flutter/material.dart';
import '../database/database_helper.dart';
import '../models/models.dart';
import '../utils/exam_utils.dart';

class ExamScreen extends StatefulWidget {
  const ExamScreen({super.key});

  @override
  State<ExamScreen> createState() => _ExamScreenState();
}

class _ExamScreenState extends State<ExamScreen> {
  List<QuestionModel> _examQuestions = [];
  final Map<int, String> _answers = {};
  int _remainingSeconds = 900;
  Timer? _timer;
  bool _started = false;

  Future<void> _startExam() async {
    final all = await DatabaseHelper.instance.getQuestions();
    final shuffled = ExamUtils.shuffleList(all);
    setState(() {
      _examQuestions = shuffled.take(10).toList();
      _answers.clear();
      _remainingSeconds = 15 * 60;
      _started = true;
    });
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (_remainingSeconds <= 1) {
        t.cancel();
        _submitExam();
      } else {
        setState(() => _remainingSeconds--);
      }
    });
  }

  void _submitExam() {
    _timer?.cancel();
    var correct = 0;
    for (final q in _examQuestions) {
      if (_answers[q.id] == q.correctOption) correct++;
    }
    final score = ExamUtils.calculateScore100(correct, _examQuestions.length);
    setState(() => _started = false);
    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Kết quả kiểm tra'),
        content: Text('Đúng $correct/${_examQuestions.length} câu · Điểm: $score/100'),
        actions: [
          FilledButton(onPressed: () => Navigator.pop(ctx), child: const Text('Đóng')),
        ],
      ),
    );
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (!_started) {
      return Center(
        child: FilledButton.icon(
          onPressed: _startExam,
          icon: const Icon(Icons.play_arrow),
          label: const Text('Bắt đầu thi kiểm tra (15 phút)'),
        ),
      );
    }

    return Column(
      children: [
        Container(
          color: const Color(0xFF1B3B2B),
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Thời gian: ${ExamUtils.formatCountdown(_remainingSeconds)}',
                style: const TextStyle(color: Color(0xFFD9B44A), fontWeight: FontWeight.bold),
              ),
              FilledButton(onPressed: _submitExam, child: const Text('Nộp bài')),
            ],
          ),
        ),
        Expanded(
          child: ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: _examQuestions.length,
            itemBuilder: (context, idx) {
              final q = _examQuestions[idx];
              return Card(
                margin: const EdgeInsets.only(bottom: 12),
                child: Padding(
                  padding: const EdgeInsets.all(12),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Câu ${idx + 1}: ${q.content}', style: const TextStyle(fontWeight: FontWeight.bold)),
                      ...['A', 'B', 'C', 'D'].map((lbl) => RadioListTile<String>(
                            value: lbl,
                            groupValue: _answers[q.id],
                            title: Text('$lbl. ${q.options[lbl] ?? ''}'),
                            onChanged: (v) => setState(() {
                              if (q.id != null && v != null) _answers[q.id!] = v;
                            }),
                          )),
                    ],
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
