export type OptionLabel = 'A' | 'B' | 'C' | 'D';

export interface Category {
  id: number;
  name: string;
  description: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  lessonCount?: number;
  questionCount?: number;
  studiedCount?: number;
}

export interface Lesson {
  id: number;
  categoryId: number;
  categoryName?: string;
  title: string;
  content: string;
  sortOrder: number;
  isStudied: boolean;
  studiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  questionCount?: number;
}

export interface AnswerOption {
  id: number;
  questionId: number;
  optionLabel: OptionLabel;
  content: string;
  isCorrect: boolean;
}

export interface Question {
  id: number;
  categoryId: number;
  lessonId: number;
  categoryName?: string;
  lessonTitle?: string;
  content: string;
  explanation: string;
  difficulty: 'Cơ bản' | 'Trung bình' | 'Nâng cao';
  createdAt: string;
  updatedAt: string;
  options: Record<OptionLabel, string>;
  correctOption: OptionLabel;
}

export interface UserProfile {
  id: number;
  fullName: string;
  rank: string;
  position: string;
  unit: string;
  createdAt: string;
  updatedAt: string;
}

export type ExamMode = 'lesson' | 'category' | 'mixed';

export interface ExamConfig {
  title: string;
  mode: ExamMode;
  categoryId?: number;
  lessonIds: number[];
  questionCount: number;
  durationMinutes: number;
  shuffleQuestions: boolean;
  shuffleAnswers: boolean;
}

export interface ShuffledOptionView {
  displayLabel: OptionLabel;
  originalLabel: OptionLabel;
  content: string;
}

export interface ExamQuestionItem {
  question: Question;
  displayOptions: ShuffledOptionView[];
}

export interface ExamSession {
  id: number;
  userId: number;
  title: string;
  mode: ExamMode;
  totalQuestions: number;
  durationMinutes: number;
  shuffleQuestions: boolean;
  shuffleAnswers: boolean;
  startedAt: string;
  status: 'in_progress' | 'completed' | 'timeout';
}

export interface ExamDetail {
  id: number;
  resultId: number;
  questionId: number;
  questionText: string;
  selectedOption: OptionLabel | null;
  correctOption: OptionLabel;
  options: Record<OptionLabel, string>;
  explanation: string;
  isCorrect: boolean;
}

export interface ExamResult {
  id: number;
  sessionId: number;
  userId: number;
  userFullName: string;
  userRank: string;
  userUnit: string;
  examTitle: string;
  mode: ExamMode;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  score100: number;
  accuracyPercent: number;
  elapsedSeconds: number;
  submittedAt: string;
  details?: ExamDetail[];
}

export interface DashboardStats {
  totalCategories: number;
  totalLessons: number;
  totalQuestions: number;
  studiedLessons: number;
  totalExams: number;
  averageScore: number;
  highestScore: number;
  latestResult: ExamResult | null;
}

export interface ZipPackageContent {
  formatVersion: string;
  exportedAt: string;
  appName: string;
  unitTitle: string;
  categories: Array<{
    id: number;
    name: string;
    description: string;
    sortOrder: number;
  }>;
  lessons: Array<{
    id: number;
    categoryId: number;
    title: string;
    content: string;
    sortOrder: number;
  }>;
  questions: Array<{
    id: number;
    categoryId: number;
    lessonId: number;
    content: string;
    explanation: string;
    difficulty: 'Cơ bản' | 'Trung bình' | 'Nâng cao';
    options: Record<OptionLabel, string>;
    correctOption: OptionLabel;
  }>;
}

export interface ZipPackagePreview {
  valid: boolean;
  errors: string[];
  exportedAt: string;
  unitTitle: string;
  categoryCount: number;
  lessonCount: number;
  questionCount: number;
  payload: ZipPackageContent | null;
}

export interface QuestionImportRow {
  categoryName: string;
  lessonTitle: string;
  content: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: OptionLabel;
  explanation: string;
  difficulty?: 'Cơ bản' | 'Trung bình' | 'Nâng cao';
}

export interface VideoItem {
  id: number;
  title: string;
  categoryName: string;
  description: string;
  durationLabel: string;
  sourceType: 'builtin' | 'local';
  sourceUrl: string;
  blobKey: string | null;
  createdAt: string;
}

export interface SongItem {
  id: number;
  title: string;
  author: string;
  categoryName: string;
  lyrics: string;
  durationLabel: string;
  sourceType: 'builtin' | 'local';
  audioUrl: string;
  blobKey: string | null;
  createdAt: string;
}


