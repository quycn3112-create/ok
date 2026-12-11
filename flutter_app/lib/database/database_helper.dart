import 'dart:convert';
import 'package:crypto/crypto.dart';
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';
import 'package:sqflite/sqflite.dart';
import '../models/models.dart';

class DatabaseHelper {
  static final DatabaseHelper instance = DatabaseHelper._internal();
  DatabaseHelper._internal();

  Database? _db;

  Future<Database> get database async {
    if (_db != null) return _db!;
    final dir = await getApplicationDocumentsDirectory();
    final dbPath = p.join(dir.path, 'on_luyen_chinh_tri.db');
    _db = await openDatabase(
      dbPath,
      version: 1,
      onConfigure: (db) async {
        await db.execute('PRAGMA foreign_keys = ON');
      },
      onCreate: _onCreate,
    );
    return _db!;
  }

  Future<void> _onCreate(Database db, int version) async {
    await db.execute('''
      CREATE TABLE categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    ''');
    await db.execute('''
      CREATE TABLE lessons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 1,
        is_studied INTEGER NOT NULL DEFAULT 0,
        studied_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
      );
    ''');
    await db.execute('''
      CREATE TABLE questions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_id INTEGER NOT NULL,
        lesson_id INTEGER NOT NULL,
        content TEXT NOT NULL,
        explanation TEXT NOT NULL DEFAULT '',
        difficulty TEXT NOT NULL DEFAULT 'Cơ bản',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
        FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
      );
    ''');
    await db.execute('''
      CREATE TABLE answers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        question_id INTEGER NOT NULL,
        option_label TEXT NOT NULL CHECK(option_label IN ('A','B','C','D')),
        content TEXT NOT NULL,
        is_correct INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
      );
    ''');
    await db.execute('''
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        rank TEXT NOT NULL,
        position TEXT NOT NULL,
        unit TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    ''');
    await db.execute('''
      CREATE TABLE exam_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        mode TEXT NOT NULL,
        total_questions INTEGER NOT NULL,
        duration_minutes INTEGER NOT NULL,
        shuffle_questions INTEGER NOT NULL DEFAULT 1,
        shuffle_answers INTEGER NOT NULL DEFAULT 1,
        started_at TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'in_progress',
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    ''');
    await db.execute('''
      CREATE TABLE exam_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        total_questions INTEGER NOT NULL,
        correct_count INTEGER NOT NULL,
        wrong_count INTEGER NOT NULL,
        score_100 REAL NOT NULL,
        accuracy_percent REAL NOT NULL,
        elapsed_seconds INTEGER NOT NULL,
        submitted_at TEXT NOT NULL,
        FOREIGN KEY (session_id) REFERENCES exam_sessions(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    ''');
    await db.execute('''
      CREATE TABLE exam_details (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        result_id INTEGER NOT NULL,
        question_id INTEGER NOT NULL,
        question_text TEXT NOT NULL,
        selected_option TEXT,
        correct_option TEXT NOT NULL,
        options_json TEXT NOT NULL,
        explanation TEXT NOT NULL DEFAULT '',
        is_correct INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (result_id) REFERENCES exam_results(id) ON DELETE CASCADE
      );
    ''');
    await db.execute('''
      CREATE TABLE app_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    ''');

    await db.execute('CREATE INDEX idx_lessons_cat ON lessons(category_id, sort_order);');
    await db.execute('CREATE INDEX idx_questions_lesson ON questions(lesson_id);');
    await db.execute('CREATE INDEX idx_answers_question ON answers(question_id);');
    await db.execute('CREATE INDEX idx_results_user ON exam_results(user_id, submitted_at DESC);');

    final defaultHash = sha256.convert(utf8.encode('admin123')).toString();
    await db.insert('app_settings', {
      'key': 'admin_password_hash',
      'value': defaultHash,
      'updated_at': DateTime.now().toIso8601String(),
    });
  }

  Future<bool> verifyAdminPassword(String password) async {
    final db = await database;
    final rows = await db.query(
      'app_settings',
      where: 'key = ?',
      whereArgs: ['admin_password_hash'],
    );
    if (rows.isEmpty) return password == 'admin123';
    final hashed = sha256.convert(utf8.encode(password)).toString();
    return rows.first['value'] == hashed;
  }

  Future<void> updateAdminPassword(String newPassword) async {
    final db = await database;
    final hashed = sha256.convert(utf8.encode(newPassword)).toString();
    await db.insert(
      'app_settings',
      {
        'key': 'admin_password_hash',
        'value': hashed,
        'updated_at': DateTime.now().toIso8601String(),
      },
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  // CATEGORIES
  Future<List<CategoryModel>> getCategories() async {
    final db = await database;
    final rows = await db.rawQuery('''
      SELECT c.*,
        (SELECT COUNT(*) FROM lessons l WHERE l.category_id = c.id) AS lesson_count,
        (SELECT COUNT(*) FROM questions q WHERE q.category_id = c.id) AS question_count
      FROM categories c
      ORDER BY c.sort_order ASC, c.id ASC
    ''');
    return rows.map(CategoryModel.fromMap).toList();
  }

  Future<int> insertCategory(String name, String description) async {
    final db = await database;
    final now = DateTime.now().toIso8601String();
    final maxOrder = Sqflite.firstIntValue(
            await db.rawQuery('SELECT COALESCE(MAX(sort_order), 0) FROM categories')) ??
        0;
    return db.insert('categories', {
      'name': name.trim(),
      'description': description.trim(),
      'sort_order': maxOrder + 1,
      'created_at': now,
      'updated_at': now,
    });
  }

  Future<void> updateCategory(int id, String name, String description) async {
    final db = await database;
    await db.update(
      'categories',
      {
        'name': name.trim(),
        'description': description.trim(),
        'updated_at': DateTime.now().toIso8601String(),
      },
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  Future<void> deleteCategory(int id) async {
    final db = await database;
    await db.delete('categories', where: 'id = ?', whereArgs: [id]);
  }

  // LESSONS
  Future<List<LessonModel>> getLessons({int? categoryId}) async {
    final db = await database;
    final rows = await db.rawQuery('''
      SELECT l.*, c.name AS category_name,
        (SELECT COUNT(*) FROM questions q WHERE q.lesson_id = l.id) AS question_count
      FROM lessons l
      INNER JOIN categories c ON c.id = l.category_id
      ${categoryId != null ? 'WHERE l.category_id = ?' : ''}
      ORDER BY c.sort_order ASC, l.sort_order ASC, l.id ASC
    ''', categoryId != null ? [categoryId] : null);
    return rows.map(LessonModel.fromMap).toList();
  }

  Future<int> insertLesson(int categoryId, String title, String content) async {
    final db = await database;
    final now = DateTime.now().toIso8601String();
    final maxOrder = Sqflite.firstIntValue(await db.rawQuery(
            'SELECT COALESCE(MAX(sort_order), 0) FROM lessons WHERE category_id = ?',
            [categoryId])) ??
        0;
    return db.insert('lessons', {
      'category_id': categoryId,
      'title': title.trim(),
      'content': content.trim(),
      'sort_order': maxOrder + 1,
      'is_studied': 0,
      'created_at': now,
      'updated_at': now,
    });
  }

  Future<void> markLessonStudied(int lessonId, bool studied) async {
    final db = await database;
    final now = DateTime.now().toIso8601String();
    await db.update(
      'lessons',
      {'is_studied': studied ? 1 : 0, 'studied_at': studied ? now : null, 'updated_at': now},
      where: 'id = ?',
      whereArgs: [lessonId],
    );
  }

  Future<void> deleteLesson(int id) async {
    final db = await database;
    await db.delete('lessons', where: 'id = ?', whereArgs: [id]);
  }

  // QUESTIONS & ANSWERS
  Future<List<QuestionModel>> getQuestions({int? lessonId, String? search}) async {
    final db = await database;
    final where = <String>[];
    final args = <Object?>[];
    if (lessonId != null) {
      where.add('q.lesson_id = ?');
      args.add(lessonId);
    }
    if (search != null && search.trim().isNotEmpty) {
      where.add('LOWER(q.content) LIKE ?');
      args.add('%${search.trim().toLowerCase()}%');
    }
    final whereSql = where.isEmpty ? '' : 'WHERE ${where.join(' AND ')}';
    final qRows = await db.rawQuery('''
      SELECT q.*, c.name AS category_name, l.title AS lesson_title
      FROM questions q
      INNER JOIN categories c ON c.id = q.category_id
      INNER JOIN lessons l ON l.id = q.lesson_id
      $whereSql
      ORDER BY q.id DESC
    ''', args);

    final result = <QuestionModel>[];
    for (final q in qRows) {
      final qId = q['id'] as int;
      final aRows = await db.query('answers', where: 'question_id = ?', whereArgs: [qId]);
      final options = <String, String>{'A': '', 'B': '', 'C': '', 'D': ''};
      var correct = 'A';
      for (final a in aRows) {
        final lbl = a['option_label'] as String;
        options[lbl] = a['content'] as String;
        if ((a['is_correct'] as int) == 1) correct = lbl;
      }
      result.add(QuestionModel(
        id: qId,
        categoryId: q['category_id'] as int,
        lessonId: q['lesson_id'] as int,
        categoryName: q['category_name'] as String?,
        lessonTitle: q['lesson_title'] as String?,
        content: q['content'] as String,
        explanation: (q['explanation'] as String?) ?? '',
        difficulty: (q['difficulty'] as String?) ?? 'Cơ bản',
        options: options,
        correctOption: correct,
      ));
    }
    return result;
  }

  Future<int> insertQuestion({
    required int categoryId,
    required int lessonId,
    required String content,
    required Map<String, String> options,
    required String correctOption,
    String explanation = '',
  }) async {
    final db = await database;
    final now = DateTime.now().toIso8601String();
    return db.transaction((txn) async {
      final qId = await txn.insert('questions', {
        'category_id': categoryId,
        'lesson_id': lessonId,
        'content': content.trim(),
        'explanation': explanation.trim(),
        'difficulty': 'Cơ bản',
        'created_at': now,
        'updated_at': now,
      });
      for (final lbl in ['A', 'B', 'C', 'D']) {
        await txn.insert('answers', {
          'question_id': qId,
          'option_label': lbl,
          'content': (options[lbl] ?? '').trim(),
          'is_correct': correctOption == lbl ? 1 : 0,
        });
      }
      return qId;
    });
  }

  Future<void> deleteQuestion(int id) async {
    final db = await database;
    await db.delete('questions', where: 'id = ?', whereArgs: [id]);
  }

  // USERS & EXAM RESULTS
  Future<UserProfileModel?> getActiveUser() async {
    final db = await database;
    final rows = await db.query('users', orderBy: 'id ASC', limit: 1);
    if (rows.isEmpty) return null;
    return UserProfileModel.fromMap(rows.first);
  }

  Future<void> saveUserProfile(UserProfileModel user) async {
    final db = await database;
    final now = DateTime.now().toIso8601String();
    if (user.id != null) {
      await db.update(
        'users',
        {
          'full_name': user.fullName,
          'rank': user.rank,
          'position': user.position,
          'unit': user.unit,
          'updated_at': now,
        },
        where: 'id = ?',
        whereArgs: [user.id],
      );
    } else {
      await db.insert('users', {
        'full_name': user.fullName,
        'rank': user.rank,
        'position': user.position,
        'unit': user.unit,
        'created_at': now,
        'updated_at': now,
      });
    }
  }

  Future<List<ExamResultModel>> getExamResults() async {
    final db = await database;
    final rows = await db.rawQuery('''
      SELECT er.*, es.title AS exam_title,
             u.full_name AS user_full_name, u.rank AS user_rank, u.unit AS user_unit
      FROM exam_results er
      INNER JOIN exam_sessions es ON es.id = er.session_id
      INNER JOIN users u ON u.id = er.user_id
      ORDER BY er.submitted_at DESC, er.id DESC
    ''');
    return rows
        .map((r) => ExamResultModel(
              id: r['id'] as int,
              sessionId: r['session_id'] as int,
              examTitle: r['exam_title'] as String,
              userFullName: r['user_full_name'] as String,
              userRank: r['user_rank'] as String,
              userUnit: r['user_unit'] as String,
              totalQuestions: r['total_questions'] as int,
              correctCount: r['correct_count'] as int,
              wrongCount: r['wrong_count'] as int,
              score100: (r['score_100'] as num).toDouble(),
              accuracyPercent: (r['accuracy_percent'] as num).toDouble(),
              elapsedSeconds: r['elapsed_seconds'] as int,
              submittedAt: r['submitted_at'] as String,
            ))
        .toList();
  }
}
