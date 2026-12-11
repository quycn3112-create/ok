import 'package:flutter_test/flutter_test.dart';
import 'package:on_luyen_chinh_tri/utils/exam_utils.dart';

void main() {
  test('Chấm điểm thang 100 chính xác', () {
    expect(ExamUtils.calculateScore100(8, 10), 80.0);
    expect(ExamUtils.calculateScore100(0, 10), 0.0);
    expect(ExamUtils.calculateScore100(10, 10), 100.0);
  });

  test('Trộn câu hỏi giữ nguyên đủ số lượng phần tử', () {
    final input = [1, 2, 3, 4, 5];
    final shuffled = ExamUtils.shuffleList(input);
    expect(shuffled.length, 5);
    expect(shuffled.toSet(), input.toSet());
  });

  test('Định dạng đồng hồ đếm ngược chuẩn MM:SS', () {
    expect(ExamUtils.formatCountdown(90), '01:30');
    expect(ExamUtils.formatCountdown(0), '00:00');
  });
}
