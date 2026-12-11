import 'package:flutter/material.dart';
import '../models/models.dart';

class ResultScreen extends StatelessWidget {
  final ExamResultModel? result;
  const ResultScreen({super.key, this.result});

  @override
  Widget build(BuildContext context) {
    if (result == null) {
      return const Center(child: Text('Chưa có kết quả kiểm tra nào được chọn.'));
    }
    return Padding(
      padding: const EdgeInsets.all(20),
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(result!.examTitle, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Text('Học viên: ${result!.userRank} ${result!.userFullName} (${result!.userUnit})'),
              Text('Số câu đúng: ${result!.correctCount}/${result!.totalQuestions}'),
              Text('Điểm thang 100: ${result!.score100}'),
              Text('Tỷ lệ đúng: ${result!.accuracyPercent}%'),
            ],
          ),
        ),
      ),
    );
  }
}
