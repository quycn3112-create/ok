import 'dart:convert';
import 'dart:io';
import 'package:archive/archive_io.dart';
import 'package:excel/excel.dart';
import 'package:file_picker/file_picker.dart';
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';
import '../database/database_helper.dart';

class TransferService {
  /// Xuất toàn bộ Chủ đề, Bài học, Câu hỏi thành gói ZIP offline
  static Future<String?> exportZipPackage() async {
    final db = await DatabaseHelper.instance.database;
    final categories = await db.query('categories', orderBy: 'sort_order ASC');
    final lessons = await db.query('lessons', orderBy: 'sort_order ASC');
    final questions = await db.query('questions');
    final answers = await db.query('answers');

    final payload = jsonEncode({
      'formatVersion': '1.0.0',
      'exportedAt': DateTime.now().toIso8601String(),
      'categories': categories,
      'lessons': lessons,
      'questions': questions,
      'answers': answers,
    });

    final archive = Archive();
    final bytes = utf8.encode(payload);
    archive.addFile(ArchiveFile('content.json', bytes.length, bytes));

    final zipData = ZipEncoder().encode(archive);
    if (zipData == null) return null;

    final dir = await getApplicationDocumentsDirectory();
    final outPath = p.join(
      dir.path,
      'chinh_tri_offline_${DateTime.now().millisecondsSinceEpoch}.zip',
    );
    final file = File(outPath);
    await file.writeAsBytes(zipData, flush: true);
    return outPath;
  }

  /// Kiểm tra hợp lệ gói ZIP trước khi nhập (không ghi đè nếu chưa xác nhận)
  static Future<Map<String, dynamic>?> inspectZipPackage() async {
    final result = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['zip'],
    );
    if (result == null || result.files.single.path == null) return null;

    final bytes = await File(result.files.single.path!).readAsBytes();
    final archive = ZipDecoder().decodeBytes(bytes);
    final contentFile = archive.findFile('content.json');
    if (contentFile == null) {
      throw const FormatException('Gói ZIP thiếu tệp content.json hợp lệ.');
    }

    final decoded = jsonDecode(utf8.decode(contentFile.content as List<int>))
        as Map<String, dynamic>;
    return decoded;
  }

  /// Đọc danh sách câu hỏi từ file Excel (.xlsx) hoặc JSON
  static Future<List<Map<String, dynamic>>> pickExcelQuestions() async {
    final result = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['xlsx', 'json'],
    );
    if (result == null || result.files.single.path == null) return [];

    final path = result.files.single.path!;
    if (path.endsWith('.json')) {
      final raw = await File(path).readAsString();
      return List<Map<String, dynamic>>.from(jsonDecode(raw) as List);
    }

    final bytes = await File(path).readAsBytes();
    final excel = Excel.decodeBytes(bytes);
    final rows = <Map<String, dynamic>>[];
    if (excel.tables.isEmpty) return rows;
    final sheet = excel.tables.values.first;
    for (var i = 1; i < sheet.rows.length; i++) {
      final r = sheet.rows[i];
      if (r.length < 8) continue;
      rows.add({
        'category': r[0]?.value?.toString() ?? '',
        'lesson': r[1]?.value?.toString() ?? '',
        'content': r[2]?.value?.toString() ?? '',
        'A': r[3]?.value?.toString() ?? '',
        'B': r[4]?.value?.toString() ?? '',
        'C': r[5]?.value?.toString() ?? '',
        'D': r[6]?.value?.toString() ?? '',
        'correct': (r[7]?.value?.toString() ?? 'A').trim().toUpperCase(),
        'explanation': r.length > 8 ? (r[8]?.value?.toString() ?? '') : '',
      });
    }
    return rows;
  }
}
