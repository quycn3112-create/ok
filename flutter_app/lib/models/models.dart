class CategoryModel {
  final int? id;
  final String name;
  final String description;
  final int sortOrder;
  final String createdAt;
  final String updatedAt;
  final int lessonCount;
  final int questionCount;

  CategoryModel({
    this.id,
    required this.name,
    this.description = '',
    this.sortOrder = 1,
    required this.createdAt,
    required this.updatedAt,
    this.lessonCount = 0,
    this.questionCount = 0,
  });

  factory CategoryModel.fromMap(Map<String, dynamic> map) => CategoryModel(
        id: map['id'] as int?,
        name: map['name'] as String,
        description: (map['description'] as String?) ?? '',
        sortOrder: (map['sort_order'] as int?) ?? 1,
        createdAt: map['created_at'] as String,
        updatedAt: map['updated_at'] as String,
        lessonCount: (map['lesson_count'] as int?) ?? 0,
        questionCount: (map['question_count'] as int?) ?? 0,
      );
}

class LessonModel {
  final int? id;
  final int categoryId;
  final String? categoryName;
  final String title;
  final String content;
  final int sortOrder;
  final bool isStudied;
  final String? studiedAt;
  final String createdAt;
  final String updatedAt;
  final int questionCount;

  LessonModel({
    this.id,
    required this.categoryId,
    this.categoryName,
    required this.title,
    this.content = '',
    this.sortOrder = 1,
    this.isStudied = false,
    this.studiedAt,
    required this.createdAt,
    required this.updatedAt,
    this.questionCount = 0,
  });

  factory LessonModel.fromMap(Map<String, dynamic> map) => LessonModel(
        id: map['id'] as int?,
        categoryId: map['category_id'] as int,
        categoryName: map['category_name'] as String?,
        title: map['title'] as String,
        content: (map['content'] as String?) ?? '',
        sortOrder: (map['sort_order'] as int?) ?? 1,
        isStudied: (map['is_studied'] as int? ?? 0) == 1,
        studiedAt: map['studied_at'] as String?,
        createdAt: map['created_at'] as String,
        updatedAt: map['updated_at'] as String,
        questionCount: (map['question_count'] as int?) ?? 0,
      );
}

class QuestionModel {
  final int? id;
  final int categoryId;
  final int lessonId;
  final String? categoryName;
  final String? lessonTitle;
  final String content;
  final String explanation;
  final String difficulty;
  final Map<String, String> options;
  final String correctOption;

  QuestionModel({
    this.id,
    required this.categoryId,
    required this.lessonId,
    this.categoryName,
    this.lessonTitle,
    required this.content,
    this.explanation = '',
    this.difficulty = 'Cơ bản',
    required this.options,
    required this.correctOption,
  });
}

class UserProfileModel {
  final int? id;
  final String fullName;
  final String rank;
  final String position;
  final String unit;

  UserProfileModel({
    this.id,
    required this.fullName,
    required this.rank,
    required this.position,
    required this.unit,
  });

  factory UserProfileModel.fromMap(Map<String, dynamic> map) => UserProfileModel(
        id: map['id'] as int?,
        fullName: map['full_name'] as String,
        rank: map['rank'] as String,
        position: map['position'] as String,
        unit: map['unit'] as String,
      );
}

class ExamResultModel {
  final int id;
  final int sessionId;
  final String examTitle;
  final String userFullName;
  final String userRank;
  final String userUnit;
  final int totalQuestions;
  final int correctCount;
  final int wrongCount;
  final double score100;
  final double accuracyPercent;
  final int elapsedSeconds;
  final String submittedAt;

  ExamResultModel({
    required this.id,
    required this.sessionId,
    required this.examTitle,
    required this.userFullName,
    required this.userRank,
    required this.userUnit,
    required this.totalQuestions,
    required this.correctCount,
    required this.wrongCount,
    required this.score100,
    required this.accuracyPercent,
    required this.elapsedSeconds,
    required this.submittedAt,
  });
}
