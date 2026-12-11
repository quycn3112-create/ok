import 'dart:math';
import '../models/models.dart';

class ExamUtils {
  static List<T> shuffleList<T>(List<T> input) {
    final list = List<T>.from(input);
    final rng = Random();
    for (var i = list.length - 1; i > 0; i--) {
      final j = rng.nextInt(i + 1);
      final tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  static double calculateScore100(int correctCount, int totalQuestions) {
    if (totalQuestions <= 0) return 0;
    return ((correctCount / totalQuestions) * 1000).round() / 10.0;
  }

  static String formatCountdown(int totalSeconds) {
    final clamped = totalSeconds < 0 ? 0 : totalSeconds;
    final mins = (clamped ~/ 60).toString().padLeft(2, '0');
    final secs = (clamped % 60).toString().padLeft(2, '0');
    return '$mins:$secs';
  }
}
