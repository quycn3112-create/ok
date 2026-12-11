import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Archive,
  BookOpen,
  Check,
  ClipboardCheck,
  Download,
  Edit3,
  FileText,
  Film,
  FolderKanban,
  HelpCircle,
  Music,
  Play,
  Plus,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { type EditorTab, useApp } from '../context/AppContext';
import { loadVideoBlobFromIDB, saveVideoBlobToIDB } from '../database/indexedDbStorage';
import { downloadWordTemplate, parseQuestionsImportFile } from '../services/dataTransferService';
import type {
  Category,
  ExamResult,
  Lesson,
  OptionLabel,
  Question,
  QuestionImportRow,
  SongItem,
  VideoItem,
} from '../types/domain';
import { formatDateTimeVi, formatDurationVietnamese } from '../utils/formatters';
import { AdminBackupScreen } from './AdminBackupScreen';
import { AdminQuestionsScreen } from './AdminQuestionsScreen';

const TOPIC_TILE_GRADIENTS = [
  'from-[#14532D] via-[#166534] to-[#0F2D1E]',
  'from-[#991B1B] via-[#B91C1C] to-[#7F1D1D]',
  'from-[#1E3A8A] via-[#1D4ED8] to-[#172554]',
  'from-[#0F766E] via-[#0D9488] to-[#115E59]',
  'from-[#92400E] via-[#B45309] to-[#78350F]',
  'from-[#312E81] via-[#3730A3] to-[#1E1B4B]',
];

// ==================== 1. ÔN TẬP EDITOR (CHỦ ĐỀ -> NỘI DUNG ÔN TẬP & CÂU HỎI TRẮC NGHIỆM) ====================
const StudyContentEditor: React.FC = () => {
  const {
    repo,
    categories,
    lessons,
    questions,
    selectedEditorCategoryId,
    setSelectedEditorCategoryId,
    refreshData,
  } = useApp();

  // Level 1: Category CRUD
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catMessage, setCatMessage] = useState('');
  const [deleteCatTarget, setDeleteCatTarget] = useState<Category | null>(null);

  // Level 2: Inside a selected Category -> Lesson CRUD + Multiple-Choice Question CRUD
  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedEditorCategoryId) ?? null,
    [categories, selectedEditorCategoryId]
  );

  const topicLessons = useMemo(
    () => (selectedCategory ? lessons.filter((l) => l.categoryId === selectedCategory.id) : []),
    [lessons, selectedCategory]
  );

  const [activeLessonId, setActiveLessonId] = useState<number>(0);
  const [isCreatingLesson, setIsCreatingLesson] = useState<boolean>(false);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonNotice, setLessonNotice] = useState('');
  const [deleteLessonTarget, setDeleteLessonTarget] = useState<Lesson | null>(null);

  // Question form inside selected topic + active lesson
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [qContent, setQContent] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOpt, setCorrectOpt] = useState<OptionLabel>('A');
  const [explanation, setExplanation] = useState('');
  const [qNotice, setQNotice] = useState('');
  const [qError, setQError] = useState('');
  const [deleteQTarget, setDeleteQTarget] = useState<Question | null>(null);
  const wordInputRef = useRef<HTMLInputElement | null>(null);
  const [wordImportPreview, setWordImportPreview] = useState<{
    rows: QuestionImportRow[];
    errors: string[];
    fileName: string;
  } | null>(null);

  // Sync active lesson when entering a topic or when lessons change
  useEffect(() => {
    if (!selectedCategory) {
      setActiveLessonId(0);
      setIsCreatingLesson(false);
      setLessonTitle('');
      setLessonContent('');
      setLessonNotice('');
      setQNotice('');
      setQError('');
      setEditingQuestion(null);
      return;
    }

    if (isCreatingLesson) return;

    const current = topicLessons.find((l) => l.id === activeLessonId);
    if (current) {
      setLessonTitle(current.title);
      setLessonContent(current.content);
    } else if (topicLessons.length > 0) {
      const first = topicLessons[0];
      setActiveLessonId(first.id);
      setLessonTitle(first.title);
      setLessonContent(first.content);
    } else {
      setActiveLessonId(0);
      setLessonTitle('');
      setLessonContent('');
    }
  }, [selectedCategory, topicLessons, activeLessonId, isCreatingLesson]);

  const activeLesson = useMemo(
    () => topicLessons.find((l) => l.id === activeLessonId) ?? null,
    [topicLessons, activeLessonId]
  );

  const activeLessonQuestions = useMemo(
    () => (activeLesson ? questions.filter((q) => q.lessonId === activeLesson.id) : []),
    [questions, activeLesson]
  );

  const resetQuestionForm = () => {
    setEditingQuestion(null);
    setQContent('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectOpt('A');
    setExplanation('');
    setQError('');
  };

  // Category Handlers
  const openAddCategory = () => {
    setEditingCat(null);
    setCatName('');
    setCatDesc('');
    setCatFormOpen(true);
    setCatMessage('');
  };

  const openEditCategory = (cat: Category) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatDesc(cat.description);
    setCatFormOpen(true);
    setCatMessage('');
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo || !catName.trim()) return;
    if (editingCat) {
      await repo.updateCategory(editingCat.id, catName, catDesc);
      setCatMessage(`Đã cập nhật chủ đề "${catName.trim()}".`);
      refreshData();
      setCatFormOpen(false);
      setEditingCat(null);
    } else {
      const newCatId = await repo.createCategory(catName, catDesc);
      setCatMessage(`Đã thêm chủ đề mới "${catName.trim()}".`);
      refreshData();
      setCatFormOpen(false);
      setCatName('');
      setCatDesc('');
      setSelectedEditorCategoryId(newCatId);
    }
  };

  const handleConfirmDeleteCategory = async () => {
    if (!repo || !deleteCatTarget) return;
    await repo.deleteCategory(deleteCatTarget.id);
    setCatMessage(`Đã xóa chủ đề "${deleteCatTarget.name}".`);
    setDeleteCatTarget(null);
    refreshData();
  };

  // Lesson Handlers (inside selected topic)
  const handleSelectLesson = (lesson: Lesson) => {
    setIsCreatingLesson(false);
    setActiveLessonId(lesson.id);
    setLessonTitle(lesson.title);
    setLessonContent(lesson.content);
    setLessonNotice('');
    resetQuestionForm();
  };

  const handleStartNewLesson = () => {
    setIsCreatingLesson(true);
    setActiveLessonId(0);
    setLessonTitle('');
    setLessonContent('');
    setLessonNotice('');
    resetQuestionForm();
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo || !selectedCategory || !lessonTitle.trim()) return;

    if (!isCreatingLesson && activeLesson) {
      await repo.updateLesson(activeLesson.id, selectedCategory.id, lessonTitle, lessonContent);
      setLessonNotice(`Đã lưu nội dung bài "${lessonTitle.trim()}".`);
      refreshData();
    } else {
      const newLessonId = await repo.createLesson(selectedCategory.id, lessonTitle, lessonContent);
      setIsCreatingLesson(false);
      setActiveLessonId(newLessonId);
      setLessonNotice(`Đã thêm bài "${lessonTitle.trim()}". Có thể nhập câu hỏi trắc nghiệm ngay bên dưới.`);
      refreshData();
    }
  };

  const handleConfirmDeleteLesson = async () => {
    if (!repo || !deleteLessonTarget) return;
    await repo.deleteLesson(deleteLessonTarget.id);
    if (activeLessonId === deleteLessonTarget.id) {
      setActiveLessonId(0);
      setLessonTitle('');
      setLessonContent('');
    }
    setLessonNotice(`Đã xóa bài "${deleteLessonTarget.title}".`);
    setDeleteLessonTarget(null);
    refreshData();
  };

  // Question Handlers (inside selected topic + lesson)
  const handleEditQuestion = (q: Question) => {
    setEditingQuestion(q);
    setQContent(q.content);
    setOptA(q.options.A);
    setOptB(q.options.B);
    setOptC(q.options.C);
    setOptD(q.options.D);
    setCorrectOpt(q.correctOption);
    setExplanation(q.explanation);
    setQError('');
    setQNotice('');
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo || !selectedCategory || !activeLesson) return;
    if (!qContent.trim() || !optA.trim() || !optB.trim() || !optC.trim() || !optD.trim()) {
      setQError('Vui lòng nhập đầy đủ câu hỏi và cả 4 đáp án A, B, C, D.');
      return;
    }

    const payload = {
      categoryId: selectedCategory.id,
      lessonId: activeLesson.id,
      content: qContent,
      options: { A: optA, B: optB, C: optC, D: optD },
      correctOption: correctOpt,
      explanation,
      difficulty: 'Cơ bản' as const,
    };

    if (editingQuestion) {
      await repo.updateQuestion(editingQuestion.id, payload);
      setQNotice('Đã cập nhật câu hỏi trắc nghiệm.');
    } else {
      await repo.createQuestion(payload);
      setQNotice(`Đã thêm câu hỏi trắc nghiệm mới vào "${activeLesson.title}".`);
    }
    resetQuestionForm();
    refreshData();
  };

  const handleConfirmDeleteQuestion = async () => {
    if (!repo || !deleteQTarget) return;
    await repo.deleteQuestion(deleteQTarget.id);
    if (editingQuestion?.id === deleteQTarget.id) resetQuestionForm();
    setQNotice('Đã xóa câu hỏi trắc nghiệm.');
    setDeleteQTarget(null);
    refreshData();
  };

  const handlePickWordFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const parsed = await parseQuestionsImportFile(file);
    setWordImportPreview({
      rows: parsed.rows,
      errors: parsed.errors,
      fileName: file.name,
    });
  };

  const handleConfirmWordImport = async () => {
    if (!repo || !selectedCategory || !activeLesson || !wordImportPreview) return;
    if (wordImportPreview.rows.length === 0) return;

    const scopedRows = wordImportPreview.rows.map((r) => ({
      ...r,
      categoryName: selectedCategory.name,
      lessonTitle: activeLesson.title,
    }));
    const summary = await repo.bulkImportQuestions(
      scopedRows,
      selectedCategory.id,
      activeLesson.id
    );
    setWordImportPreview(null);
    setQError('');
    setQNotice(
      `Đã nhập ${summary.inserted} câu hỏi từ file Word vào bài "${activeLesson.title}".`
    );
    refreshData();
  };

  // ==================== VIEW A: TOPIC LIST (+ THÊM CHỦ ĐỀ) ====================
  if (!selectedCategory) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <FolderKanban className="h-5 w-5 text-[#14532D]" />
                <h2 className="text-lg font-bold text-[#142018]">
                  1. Ôn tập — Chủ đề học tập ({categories.length})
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#4B5B51]">
                Thêm chủ đề mới hoặc ấn trực tiếp vào từng chủ đề bên dưới để thêm nội dung ôn tập và nhập câu hỏi trắc nghiệm
              </p>
            </div>

            <button
              type="button"
              onClick={() => (catFormOpen ? setCatFormOpen(false) : openAddCategory())}
              className="flex shrink-0 items-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0F2D1E]"
            >
              <Plus className="h-4 w-4" />
              {catFormOpen ? 'Đóng khung nhập' : 'Thêm chủ đề mới'}
            </button>
          </div>

          {catMessage && (
            <div className="mt-4 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 text-xs font-medium text-[#166534]">
              {catMessage}
            </div>
          )}

          {catFormOpen && (
            <form
              onSubmit={handleSaveCategory}
              className="mt-4 space-y-3 rounded-xl border border-[#CBE0D2] bg-[#F7FAF8] p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#14532D]">
                  {editingCat ? `Sửa chủ đề: ${editingCat.name}` : 'Thêm chủ đề ôn tập mới'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setCatFormOpen(false);
                    setEditingCat(null);
                  }}
                  className="text-xs font-semibold text-[#4B5B51] hover:underline"
                >
                  Hủy
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                    Tên chủ đề *
                  </label>
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="Ví dụ: Lịch sử truyền thống Lữ đoàn 214..."
                    className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm text-[#142018] focus:border-[#14532D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                    Mô tả ngắn
                  </label>
                  <input
                    type="text"
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="Tóm tắt nội dung chuyên đề..."
                    className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm text-[#142018] focus:border-[#14532D] focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F2D1E]"
                >
                  <Check className="h-4 w-4" />
                  {editingCat ? 'Lưu thay đổi chủ đề' : 'Tạo chủ đề & mở thêm bài'}
                </button>
              </div>
            </form>
          )}
        </section>

        {categories.length === 0 ? (
          <section className="rounded-xl border border-[#DDE2DC] bg-white p-10 text-center text-sm text-[#4B5B51]">
            Chưa có chủ đề nào. Nhấn &quot;Thêm chủ đề mới&quot; để bắt đầu tạo nội dung ôn tập.
          </section>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, idx) => {
              const gradient = TOPIC_TILE_GRADIENTS[idx % TOPIC_TILE_GRADIENTS.length];
              return (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.28, delay: 0.04 * idx }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setSelectedEditorCategoryId(cat.id);
                    setIsCreatingLesson(false);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedEditorCategoryId(cat.id);
                      setIsCreatingLesson(false);
                    }
                  }}
                  className={`group relative flex min-h-[200px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-br p-5 text-left text-white shadow-lg transition-shadow hover:shadow-2xl ${gradient}`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-150"
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-black/25 px-2.5 py-1 font-mono text-xs font-bold text-[#FFE999]">
                      Chủ đề {idx + 1} · {cat.lessonCount ?? 0} bài · {cat.questionCount ?? 0} câu
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditCategory(cat);
                        }}
                        className="rounded-lg bg-black/25 p-1.5 text-[#FFE999] transition hover:bg-black/45"
                        title="Đổi tên chủ đề"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteCatTarget(cat);
                        }}
                        className="rounded-lg bg-black/25 p-1.5 text-red-200 transition hover:bg-red-700 hover:text-white"
                        title="Xóa chủ đề"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="relative z-10 my-3">
                    <h3 className="line-clamp-2 text-lg font-bold leading-snug text-[#FFFDF2]">
                      {cat.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-white/80">
                      {cat.description || 'Ấn vào để thêm bài học ôn tập và nhập câu hỏi trắc nghiệm.'}
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-3 text-xs font-semibold text-[#FFE999]">
                    <span>Thêm nội dung &amp; trắc nghiệm</span>
                    <span>→</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        <ConfirmDialog
          open={Boolean(deleteCatTarget)}
          danger
          title="Xóa chủ đề ôn tập"
          message={`Xóa chủ đề "${deleteCatTarget?.name ?? ''}" sẽ xóa toàn bộ bài học và câu hỏi trắc nghiệm thuộc chủ đề này.`}
          confirmLabel="Xóa chủ đề"
          onConfirm={handleConfirmDeleteCategory}
          onCancel={() => setDeleteCatTarget(null)}
        />
      </div>
    );
  }

  // ==================== VIEW B: INSIDE SELECTED TOPIC (NỘI DUNG ÔN TẬP + CÂU HỎI TRẮC NGHIỆM) ====================
  const totalTopicQuestions = topicLessons.reduce(
    (sum, l) => sum + (l.questionCount ?? 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Selected Topic Header */}
      <section className="rounded-xl border border-[#DDE2DC] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-block rounded-md bg-[#E7EDE9] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#14532D]">
              Chủ đề đang chỉnh sửa
            </span>
            <h2 className="mt-1 text-lg font-bold text-[#142018] sm:text-xl">
              {selectedCategory.name}
            </h2>
            {selectedCategory.description && (
              <p className="mt-0.5 text-xs text-[#4B5B51]">{selectedCategory.description}</p>
            )}
          </div>
          <div className="rounded-lg bg-[#F5F6F3] px-3.5 py-2 text-right font-mono text-xs font-bold text-[#14532D]">
            {topicLessons.length} bài ôn tập · {totalTopicQuestions} câu trắc nghiệm
          </div>
        </div>
      </section>

      {/* SECTION 1: NỘI DUNG ÔN TẬP (LESSONS IN THIS TOPIC) */}
      <section className="rounded-xl border border-[#DDE2DC] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7EDE9] pb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#14532D]" />
            <div>
              <h3 className="text-base font-bold text-[#142018]">
                Phần 1. Nội dung ôn tập (Bài học trong chủ đề)
              </h3>
              <p className="text-xs text-[#4B5B51]">
                Chọn bài để sửa nội dung hoặc bấm &quot;+ Thêm bài ôn tập mới&quot;
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartNewLesson}
            className="flex items-center gap-1.5 rounded-lg bg-[#14532D] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0F2D1E]"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm bài ôn tập mới
          </button>
        </div>

        {lessonNotice && (
          <div className="mt-3 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2 text-xs font-medium text-[#166534]">
            {lessonNotice}
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Lesson list in topic */}
          <div className="space-y-2 lg:col-span-5">
            {topicLessons.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#CED6CE] bg-[#F9FAF8] p-5 text-center text-xs text-[#4B5B51]">
                Chủ đề này chưa có bài ôn tập nào. Nhập tiêu đề và nội dung ở khung bên phải để thêm bài đầu tiên.
              </div>
            ) : (
              topicLessons.map((lesson, idx) => {
                const isSelected = !isCreatingLesson && activeLesson?.id === lesson.id;
                return (
                  <div
                    key={lesson.id}
                    onClick={() => handleSelectLesson(lesson)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectLesson(lesson);
                      }
                    }}
                    className={`flex cursor-pointer items-start justify-between gap-2 rounded-xl border p-3.5 transition ${
                      isSelected
                        ? 'border-[#14532D] bg-[#F0FDF4] ring-1 ring-[#14532D]'
                        : 'border-[#DDE2DC] bg-white hover:bg-[#F9FAF8]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#14532D]">
                        Bài {idx + 1} · {lesson.questionCount ?? 0} câu trắc nghiệm
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-[#142018]">{lesson.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-[#4B5B51]">
                        {lesson.content || 'Chưa có nội dung tóm tắt.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteLessonTarget(lesson);
                      }}
                      className="shrink-0 rounded-lg p-1.5 text-[#B91C1C] hover:bg-red-50"
                      title="Xóa bài ôn tập"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Lesson content editor form */}
          <form
            onSubmit={handleSaveLesson}
            className="space-y-3 rounded-xl border border-[#DDE2DC] bg-[#FAFBFA] p-4 lg:col-span-7"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-[#142018]">
                {isCreatingLesson || !activeLesson
                  ? 'Thêm bài ôn tập mới vào chủ đề'
                  : `Đang sửa: ${activeLesson.title}`}
              </h4>
              {isCreatingLesson && topicLessons.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleSelectLesson(topicLessons[0])}
                  className="text-xs font-semibold text-[#14532D] hover:underline"
                >
                  Hủy thêm mới
                </button>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                Tiêu đề bài ôn tập *
              </label>
              <input
                type="text"
                required
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="Ví dụ: Bài 1: Nội dung trọng tâm..."
                className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm text-[#142018] focus:border-[#14532D] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                Nội dung kiến thức ôn tập
              </label>
              <textarea
                rows={6}
                value={lessonContent}
                onChange={(e) => setLessonContent(e.target.value)}
                placeholder="Nhập nội dung kiến thức để chiến sĩ đọc ôn tập..."
                className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm leading-relaxed text-[#142018] focus:border-[#14532D] focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F2D1E]"
              >
                {isCreatingLesson || !activeLesson ? (
                  <>
                    <Plus className="h-4 w-4" />
                    Thêm bài ôn tập
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    Lưu nội dung ôn tập
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* SECTION 2: NHẬP CÂU HỎI TRẮC NGHIỆM CHO BÀI TRONG CHỦ ĐỀ */}
      <section className="rounded-xl border border-[#DDE2DC] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7EDE9] pb-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#991B1B]" />
            <div>
              <h3 className="text-base font-bold text-[#142018]">
                Phần 2. Nhập câu hỏi trắc nghiệm
              </h3>
              <p className="text-xs text-[#4B5B51]">
                {activeLesson
                  ? `Đang nhập câu hỏi cho: ${activeLesson.title} (${activeLessonQuestions.length} câu)`
                  : 'Hãy thêm ít nhất 1 bài ôn tập ở Phần 1 trước khi nhập câu hỏi trắc nghiệm'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void downloadWordTemplate()}
              className="flex items-center gap-1.5 rounded-lg border border-[#CED6CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#334139] hover:bg-[#F5F6F3]"
              title="Tải file Word (.docx) mẫu để soạn câu hỏi trắc nghiệm"
            >
              <Download className="h-3.5 w-3.5" />
              Tải mẫu Word
            </button>

            <button
              type="button"
              disabled={!activeLesson}
              onClick={() => wordInputRef.current?.click()}
              className="flex items-center gap-1.5 rounded-lg border border-[#991B1B] bg-white px-3 py-1.5 text-xs font-semibold text-[#991B1B] hover:bg-red-50 disabled:opacity-40"
            >
              <FileText className="h-3.5 w-3.5" />
              Nhập từ file Word (.docx)
            </button>
            <input
              ref={wordInputRef}
              type="file"
              accept=".docx,.doc"
              onChange={handlePickWordFile}
              className="hidden"
            />

            {topicLessons.length > 0 && (
              <select
                value={activeLesson?.id ?? 0}
                onChange={(e) => {
                  const chosen = topicLessons.find((l) => l.id === Number(e.target.value));
                  if (chosen) handleSelectLesson(chosen);
                }}
                className="rounded-lg border border-[#CED6CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#142018] focus:border-[#991B1B] focus:outline-none"
              >
                {topicLessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title} ({l.questionCount ?? 0} câu)
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {!activeLesson ? (
          <div className="mt-4 rounded-lg border border-dashed border-[#CED6CE] bg-[#F9FAF8] p-6 text-center text-sm text-[#4B5B51]">
            Vui lòng tạo bài ôn tập ở Phần 1 phía trên để bắt đầu nhập câu hỏi trắc nghiệm cho chủ đề này.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Multiple-Choice Question Input Form */}
            <form
              onSubmit={handleSaveQuestion}
              className="space-y-3 rounded-xl border border-[#DDE2DC] bg-[#FAFBFA] p-4 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#991B1B]">
                  {editingQuestion ? 'Sửa câu hỏi trắc nghiệm' : 'Thêm câu hỏi trắc nghiệm mới'}
                </h4>
                {editingQuestion && (
                  <button
                    type="button"
                    onClick={resetQuestionForm}
                    className="text-xs font-semibold text-[#991B1B] hover:underline"
                  >
                    Hủy sửa
                  </button>
                )}
              </div>

              {qNotice && (
                <div className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-xs font-medium text-[#166534]">
                  {qNotice}
                </div>
              )}
              {qError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#B91C1C]">
                  {qError}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                  Nội dung câu hỏi *
                </label>
                <textarea
                  rows={3}
                  value={qContent}
                  onChange={(e) => setQContent(e.target.value)}
                  placeholder="Nhập câu hỏi trắc nghiệm..."
                  className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm text-[#142018] focus:border-[#991B1B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {(
                  [
                    ['A', optA, setOptA],
                    ['B', optB, setOptB],
                    ['C', optC, setOptC],
                    ['D', optD, setOptD],
                  ] as const
                ).map(([lbl, val, setter]) => (
                  <div key={lbl} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCorrectOpt(lbl)}
                      title={`Chọn ${lbl} làm đáp án đúng`}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition ${
                        correctOpt === lbl
                          ? 'border-[#15803D] bg-[#15803D] text-white'
                          : 'border-[#CED6CE] bg-white text-[#4B5B51] hover:bg-[#F5F6F3]'
                      }`}
                    >
                      {lbl}
                    </button>
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => setter(e.target.value)}
                      placeholder={`Nhập phương án ${lbl}...`}
                      className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-1.5 text-sm text-[#142018] focus:border-[#991B1B] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
              <p className="text-[11px] font-medium text-[#15803D]">
                Đáp án đúng đang chọn: Phương án {correctOpt} (nhấn vào chữ A/B/C/D để đổi đáp án đúng)
              </p>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                  Giải thích đáp án (tùy chọn)
                </label>
                <input
                  type="text"
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Ghi chú căn cứ hoặc lý giải ngắn..."
                  className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm text-[#142018] focus:border-[#991B1B] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#991B1B] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#7F1D1D]"
              >
                <Plus className="h-4 w-4" />
                {editingQuestion ? 'Lưu cập nhật câu hỏi' : 'Thêm câu hỏi trắc nghiệm'}
              </button>
            </form>

            {/* Existing Questions List for active lesson */}
            <div className="space-y-3 lg:col-span-7">
              <h4 className="text-sm font-bold text-[#142018]">
                Danh sách câu hỏi của bài ({activeLessonQuestions.length})
              </h4>

              {activeLessonQuestions.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[#DDE2DC] bg-[#F9FAF8] p-8 text-center text-xs text-[#4B5B51]">
                  Bài học này chưa có câu hỏi trắc nghiệm nào. Hãy nhập câu hỏi ở khung bên trái.
                </div>
              ) : (
                <div className="divide-y divide-[#E7EDE9] rounded-xl border border-[#DDE2DC]">
                  {activeLessonQuestions.map((q, idx) => (
                    <div key={q.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-[#142018]">
                          <span className="mr-1.5 font-mono text-[#991B1B]">Câu {idx + 1}:</span>
                          {q.content}
                        </p>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditQuestion(q)}
                            className="rounded-lg border border-[#DDE2DC] px-2.5 py-1 text-xs font-semibold text-[#1B3B2B] hover:bg-[#F5F6F3]"
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteQTarget(q)}
                            className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-[#B91C1C] hover:bg-red-50"
                          >
                            Xóa
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {(['A', 'B', 'C', 'D'] as OptionLabel[]).map((lbl) => (
                          <div
                            key={lbl}
                            className={`rounded-md border px-2.5 py-1.5 text-xs ${
                              q.correctOption === lbl
                                ? 'border-[#15803D] bg-emerald-50 font-semibold text-[#15803D]'
                                : 'border-[#E7EDE9] bg-[#FAFBFA] text-[#334139]'
                            }`}
                          >
                            <span className="mr-1 font-mono font-bold">{lbl}.</span>
                            {q.options[lbl]}
                          </div>
                        ))}
                      </div>
                      {q.explanation && (
                        <p className="mt-1.5 text-xs text-[#4B5B51]">
                          <strong>Giải thích:</strong> {q.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteLessonTarget)}
        danger
        title="Xóa bài ôn tập"
        message={`Xóa bài "${deleteLessonTarget?.title ?? ''}" sẽ xóa kèm toàn bộ câu hỏi trắc nghiệm của bài này.`}
        confirmLabel="Xóa bài"
        onConfirm={handleConfirmDeleteLesson}
        onCancel={() => setDeleteLessonTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteQTarget)}
        danger
        title="Xóa câu hỏi trắc nghiệm"
        message="Bạn có chắc chắn muốn xóa câu hỏi này?"
        confirmLabel="Xóa câu hỏi"
        onConfirm={handleConfirmDeleteQuestion}
        onCancel={() => setDeleteQTarget(null)}
      />

      {wordImportPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1E15]/65 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#DDE2DC] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[#142018]">
                  Nhập câu hỏi trắc nghiệm từ file Word
                </h3>
                <p className="mt-1 text-xs text-[#4B5B51]">
                  Tệp: {wordImportPreview.fileName} · Nhập vào bài &quot;{activeLesson?.title ?? ''}&quot;
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWordImportPreview(null)}
                className="rounded-lg p-1 text-[#4B5B51] hover:bg-[#F5F6F3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-lg border border-[#DDE2DC] bg-[#F5F6F3] p-4 text-sm">
              <p>
                Số câu hỏi hợp lệ đọc được:{' '}
                <strong className="font-mono text-[#15803D]">
                  {wordImportPreview.rows.length} câu
                </strong>
              </p>

              {wordImportPreview.errors.length > 0 && (
                <div className="mt-2 space-y-1 text-xs text-[#B91C1C]">
                  <p className="font-semibold">
                    Lưu ý ({wordImportPreview.errors.length}):
                  </p>
                  <ul className="list-disc pl-4">
                    {wordImportPreview.errors.slice(0, 6).map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {wordImportPreview.rows.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold text-[#4B5B51]">
                  Xem trước tối đa 3 câu đầu tiên:
                </p>
                <div className="space-y-2">
                  {wordImportPreview.rows.slice(0, 3).map((row, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-[#E7EDE9] bg-[#FAFBFA] p-3 text-xs"
                    >
                      <p className="font-semibold text-[#142018]">
                        Câu {idx + 1}: {row.content}
                      </p>
                      <p className="mt-1 text-[#4B5B51]">
                        Đáp án đúng: <strong className="text-[#15803D]">{row.correctOption}</strong>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setWordImportPreview(null)}
                className="rounded-lg border border-[#DDE2DC] px-4 py-2 text-sm font-medium text-[#334139]"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={wordImportPreview.rows.length === 0 || !activeLesson}
                onClick={handleConfirmWordImport}
                className="rounded-lg bg-[#991B1B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-40"
              >
                Xác nhận nhập {wordImportPreview.rows.length} câu hỏi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ==================== 3. HÁT CÙNG CHIẾN SĨ EDITOR ====================
const SongsContentEditor: React.FC = () => {
  const { repo, songs, refreshData } = useApp();
  const [editingSong, setEditingSong] = useState<SongItem | null>(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [categoryName, setCategoryName] = useState('15 bài hát quy định trong Quân đội');
  const [lyrics, setLyrics] = useState('');
  const [pendingAudioFile, setPendingAudioFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<SongItem | null>(null);

  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const resetForm = () => {
    setEditingSong(null);
    setTitle('');
    setAuthor('');
    setCategoryName('15 bài hát quy định trong Quân đội');
    setLyrics('');
    setPendingAudioFile(null);
    if (audioInputRef.current) audioInputRef.current.value = '';
  };

  const handleEdit = (s: SongItem) => {
    setEditingSong(s);
    setTitle(s.title);
    setAuthor(s.author);
    setCategoryName(s.categoryName);
    setLyrics(s.lyrics);
    setPendingAudioFile(null);
    if (audioInputRef.current) audioInputRef.current.value = '';
    setMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo || !title.trim()) return;

    setSaving(true);
    try {
      let blobKey: string | undefined;
      let durationLabel: string | undefined;

      if (pendingAudioFile) {
        blobKey = `song_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        await saveVideoBlobToIDB(blobKey, pendingAudioFile);
        const sizeMb = (pendingAudioFile.size / (1024 * 1024)).toFixed(1);
        durationLabel = `${sizeMb} MB`;
      }

      if (editingSong) {
        await repo.updateSong(editingSong.id, {
          title,
          author,
          categoryName,
          lyrics,
          ...(blobKey ? { blobKey, durationLabel } : {}),
        });
        setMessage(`Đã cập nhật bài hát "${title.trim()}".`);
      } else {
        await repo.addSong({
          title,
          author,
          categoryName,
          lyrics,
          blobKey: blobKey ?? null,
          durationLabel,
        });
        setMessage(`Đã thêm bài hát mới "${title.trim()}".`);
      }
      refreshData();
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!repo || !deleteTarget) return;
    await repo.deleteSong(deleteTarget.id);
    if (editingSong?.id === deleteTarget.id) resetForm();
    setMessage(`Đã xóa bài hát "${deleteTarget.title}".`);
    setDeleteTarget(null);
    refreshData();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#DDE2DC] bg-white p-4">
        <h2 className="text-base font-bold text-[#142018]">
          Chỉnh sửa nội dung 3. Hát cùng chiến sĩ
        </h2>
        <p className="text-xs text-[#4B5B51]">
          Thêm bài hát mới, cập nhật lời ca và thay thế tệp nhạc đệm (.mp3, .wav, .ogg) lưu offline
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-[#DDE2DC] bg-white p-5 lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#142018]">
              {editingSong ? 'Cập nhật bài hát' : 'Thêm bài hát mới'}
            </h3>
            {editingSong && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-[#1B3B2B] hover:underline"
              >
                Hủy sửa
              </button>
            )}
          </div>

          {message && (
            <div className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-xs font-medium text-[#166534]">
              {message}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
              Tên bài hát *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nhập tên bài hát..."
              className="w-full rounded-lg border border-[#CED6CE] px-3 py-2 text-sm text-[#142018] focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                Tác giả / Nhạc sĩ
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Tên nhạc sĩ..."
                className="w-full rounded-lg border border-[#CED6CE] px-3 py-2 text-sm text-[#142018] focus:border-[#0F766E] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                Nhóm bài hát
              </label>
              <input
                type="text"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="Nhóm bài hát..."
                className="w-full rounded-lg border border-[#CED6CE] px-3 py-2 text-sm text-[#142018] focus:border-[#0F766E] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
              Tệp nhạc đệm MP3 / WAV hoặc Video Karaoke MP4 (tùy chọn)
            </label>
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*,video/mp4,video/webm,.mp3,.wav,.ogg,.m4a,.mp4,.webm"
              onChange={(e) => setPendingAudioFile(e.target.files?.[0] ?? null)}
              className="w-full text-xs text-[#334139] file:mr-3 file:rounded-lg file:border-0 file:bg-[#0F766E] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#115E59]"
            />
            {pendingAudioFile && (
              <p className="mt-1 text-[11px] font-medium text-[#0F766E]">
                Đã chọn tệp mới: {pendingAudioFile.name}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
              Lời bài hát
            </label>
            <textarea
              rows={7}
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
              placeholder="Nhập lời bài hát..."
              className="w-full rounded-lg border border-[#CED6CE] px-3 py-2 text-sm leading-relaxed text-[#142018] focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {saving
              ? 'Đang lưu bài hát...'
              : editingSong
                ? 'Lưu thay đổi bài hát'
                : 'Thêm vào danh sách bài hát'}
          </button>
        </form>

        <div className="rounded-xl border border-[#DDE2DC] bg-white p-5 lg:col-span-7">
          <h3 className="text-base font-bold text-[#142018]">
            Danh sách bài hát chiến sĩ ({songs.length})
          </h3>
          <div className="mt-4 divide-y divide-[#E7EDE9]">
            {songs.map((s) => (
              <div key={s.id} className="flex items-start justify-between gap-4 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#142018]">{s.title}</p>
                  <p className="mt-0.5 text-xs text-[#4B5B51]">
                    {s.author || 'Quân đội nhân dân VN'} · {s.categoryName} · {s.durationLabel}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(s)}
                    className="flex items-center gap-1 rounded-lg border border-[#DDE2DC] px-2.5 py-1.5 text-xs font-semibold text-[#1B3B2B] hover:bg-[#F5F6F3]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Sửa
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(s)}
                    className="flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        danger
        title="Xóa bài hát"
        message={`Bạn có chắc chắn muốn xóa bài hát "${deleteTarget?.title ?? ''}" khỏi mục 3. Hát cùng chiến sĩ?`}
        confirmLabel="Xóa bài hát"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

// ==================== 4. XEM VIDEO BỔ TRỢ EDITOR ====================
const VideosContentEditor: React.FC = () => {
  const { repo, videos, categories, refreshData } = useApp();
  const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null);
  const [title, setTitle] = useState('');
  const [categoryName, setCategoryName] = useState(
    categories[0]?.name ?? 'Nhận thức về Đảng, Tổ quốc và Quân đội'
  );
  const [description, setDescription] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<VideoItem | null>(null);

  const [previewVideo, setPreviewVideo] = useState<VideoItem | null>(null);
  const [previewSrc, setPreviewSrc] = useState('');
  const objectUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const cleanup = () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };

    if (!previewVideo) {
      cleanup();
      setPreviewSrc('');
      return () => cleanup();
    }

    if (previewVideo.sourceType === 'builtin') {
      cleanup();
      setPreviewSrc(previewVideo.sourceUrl);
      return () => cleanup();
    }

    if (previewVideo.blobKey) {
      loadVideoBlobFromIDB(previewVideo.blobKey).then((blob) => {
        if (cancelled) return;
        cleanup();
        if (blob) {
          const url = URL.createObjectURL(blob);
          objectUrlRef.current = url;
          setPreviewSrc(url);
        } else {
          setPreviewSrc('');
        }
      });
    }

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [previewVideo]);

  const resetForm = () => {
    setEditingVideo(null);
    setTitle('');
    setCategoryName(categories[0]?.name ?? 'Video bổ trợ');
    setDescription('');
    setPendingFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleEdit = (v: VideoItem) => {
    setEditingVideo(v);
    setTitle(v.title);
    setCategoryName(v.categoryName);
    setDescription(v.description);
    setPendingFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo) return;

    if (editingVideo) {
      if (!title.trim()) return;
      setSaving(true);
      try {
        await repo.updateVideo(editingVideo.id, {
          title,
          categoryName,
          description,
        });
        refreshData();
        setMessage(`Đã cập nhật thông tin video "${title.trim()}".`);
        resetForm();
      } finally {
        setSaving(false);
      }
      return;
    }

    if (!pendingFile) {
      setMessage('Vui lòng chọn tệp video (.mp4, .webm, .mov) từ máy tính để thêm mới.');
      return;
    }

    setSaving(true);
    try {
      const blobKey = `vid_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      await saveVideoBlobToIDB(blobKey, pendingFile);
      const sizeMb = (pendingFile.size / (1024 * 1024)).toFixed(1);
      const resolvedTitle = title.trim() || pendingFile.name.replace(/\.[^/.]+$/, '');

      await repo.addLocalVideo({
        title: resolvedTitle,
        categoryName: categoryName.trim() || 'Video đơn vị bổ sung',
        description:
          description.trim() || `Tệp video lưu ngoại tuyến trên thiết bị (${sizeMb} MB).`,
        durationLabel: `${sizeMb} MB`,
        blobKey,
      });

      refreshData();
      setMessage(`Đã thêm video "${resolvedTitle}" vào mục 4. Xem video bổ trợ.`);
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!repo || !deleteTarget) return;
    await repo.deleteVideo(deleteTarget.id);
    if (editingVideo?.id === deleteTarget.id) resetForm();
    if (previewVideo?.id === deleteTarget.id) setPreviewVideo(null);
    setMessage(`Đã xóa video "${deleteTarget.title}".`);
    setDeleteTarget(null);
    refreshData();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#DDE2DC] bg-white p-4">
        <h2 className="text-base font-bold text-[#142018]">
          Chỉnh sửa nội dung 4. Xem video bổ trợ
        </h2>
        <p className="text-xs text-[#4B5B51]">
          Nạp video bài giảng từ máy tính lưu offline, đổi tiêu đề/chủ đề/mô tả hoặc xóa video không còn sử dụng
        </p>
      </div>

      {previewVideo && (
        <div className="rounded-xl border border-[#DDE2DC] bg-white p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-[#B45309]">{previewVideo.categoryName}</span>
              <h3 className="text-sm font-bold text-[#142018]">{previewVideo.title}</h3>
            </div>
            <button
              type="button"
              onClick={() => setPreviewVideo(null)}
              className="rounded-lg border border-[#DDE2DC] px-2.5 py-1 text-xs font-semibold text-[#334139] hover:bg-[#F5F6F3]"
            >
              Đóng xem thử
            </button>
          </div>
          {previewSrc ? (
            <video
              key={previewSrc}
              src={previewSrc}
              controls
              playsInline
              className="aspect-video max-h-[340px] w-full rounded-lg bg-black"
            />
          ) : (
            <div className="flex aspect-video max-h-[240px] items-center justify-center rounded-lg bg-black text-xs text-white/75">
              Đang tải dữ liệu video offline...
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-[#DDE2DC] bg-white p-5 lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#142018]">
              {editingVideo ? 'Cập nhật thông tin video' : 'Thêm video mới từ máy tính'}
            </h3>
            {editingVideo && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-[#92400E] hover:underline"
              >
                Hủy sửa
              </button>
            )}
          </div>

          {message && (
            <div className="rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-xs font-medium text-[#166534]">
              {message}
            </div>
          )}

          {!editingVideo && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                Chọn tệp video (.mp4, .webm, .mov) *
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/*"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  setPendingFile(file);
                  if (file && !title.trim()) {
                    setTitle(file.name.replace(/\.[^/.]+$/, ''));
                  }
                }}
                className="w-full text-xs text-[#334139] file:mr-3 file:rounded-lg file:border-0 file:bg-[#92400E] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#78350F]"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
              Tiêu đề video {editingVideo ? '*' : '(tùy chọn)'}
            </label>
            <input
              type="text"
              required={Boolean(editingVideo)}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Bài giảng truyền thống Lữ đoàn..."
              className="w-full rounded-lg border border-[#CED6CE] px-3 py-2 text-sm text-[#142018] focus:border-[#92400E] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
              Chủ đề / Nhóm bài giảng
            </label>
            <input
              type="text"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="Nhập tên chủ đề..."
              className="w-full rounded-lg border border-[#CED6CE] px-3 py-2 text-sm text-[#142018] focus:border-[#92400E] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
              Mô tả nội dung
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tóm tắt nội dung video phục vụ học tập..."
              className="w-full rounded-lg border border-[#CED6CE] px-3 py-2 text-sm leading-relaxed text-[#142018] focus:border-[#92400E] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#92400E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#78350F] disabled:opacity-60"
          >
            {editingVideo ? <Check className="h-4 w-4" /> : <Upload className="h-4 w-4" />}
            {saving
              ? 'Đang xử lý...'
              : editingVideo
                ? 'Lưu thay đổi video'
                : 'Lưu video vào thư viện offline'}
          </button>
        </form>

        <div className="rounded-xl border border-[#DDE2DC] bg-white p-5 lg:col-span-7">
          <h3 className="text-base font-bold text-[#142018]">
            Danh sách video bổ trợ ({videos.length})
          </h3>
          <div className="mt-4 divide-y divide-[#E7EDE9]">
            {videos.map((v) => (
              <div key={v.id} className="flex items-start justify-between gap-4 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#142018]">{v.title}</p>
                  <p className="mt-0.5 text-xs text-[#4B5B51]">
                    {v.categoryName} · {v.durationLabel}
                  </p>
                  {v.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#64748B]">{v.description}</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewVideo(v)}
                    className="flex items-center gap-1 rounded-lg border border-[#DDE2DC] px-2.5 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-[#F5F6F3]"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Xem
                  </button>
                  <button
                    type="button"
                    onClick={() => handleEdit(v)}
                    className="flex items-center gap-1 rounded-lg border border-[#DDE2DC] px-2.5 py-1.5 text-xs font-semibold text-[#1B3B2B] hover:bg-[#F5F6F3]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Sửa
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(v)}
                    className="flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        danger
        title="Xóa video bổ trợ"
        message={`Bạn có chắc chắn muốn xóa video "${deleteTarget?.title ?? ''}" khỏi mục 4. Xem video bổ trợ?`}
        confirmLabel="Xóa video"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

// ==================== 5. LƯU TRỮ KẾT QUẢ & SAO LƯU EDITOR ====================
const ResultsContentEditor: React.FC = () => {
  const { repo, examResults, refreshData } = useApp();
  const [editingResultId, setEditingResultId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ExamResult | null>(null);
  const [clearAllOpen, setClearAllOpen] = useState(false);
  const [message, setMessage] = useState('');

  const handleStartEdit = (r: ExamResult) => {
    setEditingResultId(r.id);
    setEditingTitle(r.examTitle);
    setMessage('');
  };

  const handleSaveTitle = async (r: ExamResult) => {
    if (!repo || !editingTitle.trim()) return;
    await repo.updateExamResultTitle(r.sessionId, editingTitle);
    setEditingResultId(null);
    refreshData();
    setMessage(`Đã đổi tên bài kiểm tra thành "${editingTitle.trim()}".`);
  };

  const handleConfirmDelete = async () => {
    if (!repo || !deleteTarget) return;
    await repo.deleteExamResult(deleteTarget.id);
    setMessage(`Đã xóa kết quả "${deleteTarget.examTitle}".`);
    setDeleteTarget(null);
    refreshData();
  };

  const handleConfirmClearAll = async () => {
    if (!repo) return;
    await repo.clearAllExamResults();
    setClearAllOpen(false);
    setMessage('Đã xóa toàn bộ lịch sử kết quả kiểm tra.');
    refreshData();
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#DDE2DC] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#142018]">
              Quản lý &amp; Chỉnh sửa kết quả đã lưu ({examResults.length})
            </h2>
            <p className="text-xs text-[#4B5B51]">
              Đổi tên bài kiểm tra, xóa từng bản ghi điểm hoặc làm sạch lịch sử thi trong mục 5. Lưu trữ kết quả
            </p>
          </div>
          {examResults.length > 0 && (
            <button
              type="button"
              onClick={() => setClearAllOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xóa toàn bộ kết quả
            </button>
          )}
        </div>

        {message && (
          <div className="mt-3 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-xs font-medium text-[#166534]">
            {message}
          </div>
        )}

        {examResults.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-[#DDE2DC] bg-[#F9FAF8] p-8 text-center text-sm text-[#4B5B51]">
            Chưa có bài kiểm tra nào được lưu.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#E7EDE9]">
            {examResults.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div className="min-w-0 flex-1">
                  {editingResultId === r.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        className="w-full max-w-md rounded-lg border border-[#1B3B2B] px-3 py-1.5 text-sm font-semibold text-[#142018] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveTitle(r)}
                        className="flex items-center gap-1 rounded-lg bg-[#1B3B2B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#132A1E]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Lưu
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingResultId(null)}
                        className="flex items-center gap-1 rounded-lg border border-[#DDE2DC] px-2.5 py-1.5 text-xs font-semibold text-[#334139]"
                      >
                        <X className="h-3.5 w-3.5" />
                        Hủy
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm font-bold text-[#142018]">{r.examTitle}</p>
                      <p className="mt-0.5 text-xs text-[#4B5B51]">
                        {r.userRank ? `${r.userRank} ` : ''}
                        {r.userFullName} · {r.correctCount}/{r.totalQuestions} câu đúng (
                        <span className="font-mono font-bold text-[#1B3B2B]">{r.score100}/100</span>
                        ) · {formatDurationVietnamese(r.elapsedSeconds)} · {formatDateTimeVi(r.submittedAt)}
                      </p>
                    </>
                  )}
                </div>

                {editingResultId !== r.id && (
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(r)}
                      className="flex items-center gap-1 rounded-lg border border-[#DDE2DC] px-2.5 py-1.5 text-xs font-semibold text-[#1B3B2B] hover:bg-[#F5F6F3]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Đổi tên
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(r)}
                      className="flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <AdminBackupScreen />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        danger
        title="Xóa kết quả kiểm tra"
        message={`Bạn có chắc chắn muốn xóa bản ghi điểm "${deleteTarget?.examTitle ?? ''}"?`}
        confirmLabel="Xóa kết quả"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={clearAllOpen}
        danger
        title="Xóa toàn bộ lịch sử kết quả"
        message="Toàn bộ các bài kiểm tra đã lưu trên thiết bị sẽ bị xóa vĩnh viễn. Bạn có chắc chắn muốn tiếp tục?"
        confirmLabel="Xóa toàn bộ"
        onConfirm={handleConfirmClearAll}
        onCancel={() => setClearAllOpen(false)}
      />
    </div>
  );
};

// ==================== MAIN 6. CHỈNH SỬA HUB ====================
export const EditorHubScreen: React.FC = () => {
  const { stats, videos, songs, examResults, activeEditorTab, setActiveEditorTab } = useApp();

  const tiles: Array<{
    id: EditorTab;
    badge: string;
    label: string;
    desc: string;
    countLabel: string;
    icon: React.FC<{ className?: string }>;
    gradient: string;
  }> = [
    {
      id: 'study',
      badge: 'Mục 1',
      label: '1. ÔN TẬP',
      desc: 'Thêm chủ đề mới, ấn vào từng chủ đề để thêm nội dung ôn tập và nhập câu hỏi trắc nghiệm',
      countLabel: `${stats.totalCategories} chủ đề · ${stats.totalLessons} bài`,
      icon: BookOpen,
      gradient: 'from-[#14532D] via-[#166534] to-[#0F2D1E]',
    },
    {
      id: 'exam',
      badge: 'Mục 2',
      label: '2. KIỂM TRA THEO CÁC BÀI',
      desc: 'Biên soạn ngân hàng câu hỏi trắc nghiệm, đáp án và nhập từ Excel/JSON',
      countLabel: `${stats.totalQuestions} câu hỏi`,
      icon: ClipboardCheck,
      gradient: 'from-[#991B1B] via-[#B91C1C] to-[#7F1D1D]',
    },
    {
      id: 'songs',
      badge: 'Mục 3',
      label: '3. HÁT CÙNG CHIẾN SĨ',
      desc: 'Chỉnh sửa lời bài hát, thêm bài hát mới và nạp nhạc đệm MP3/WAV',
      countLabel: `${songs.length} bài hát`,
      icon: Music,
      gradient: 'from-[#0F766E] via-[#0D9488] to-[#115E59]',
    },
    {
      id: 'videos',
      badge: 'Mục 4',
      label: '4. XEM VIDEO BỔ TRỢ',
      desc: 'Thêm video bài giảng từ máy tính, đổi tiêu đề và mô tả video offline',
      countLabel: `${videos.length} video`,
      icon: Film,
      gradient: 'from-[#1E3A8A] via-[#1D4ED8] to-[#172554]',
    },
    {
      id: 'results',
      badge: 'Mục 5',
      label: '5. LƯU TRỮ KẾT QUẢ',
      desc: 'Quản lý bảng điểm đã lưu, đổi tên/xóa kết quả và sao lưu dữ liệu ZIP/SQLite',
      countLabel: `${examResults.length} kết quả`,
      icon: Archive,
      gradient: 'from-[#92400E] via-[#B45309] to-[#78350F]',
    },
  ];

  // ==================== VIEW 1: 5 FUNCTION EDITOR TILES ====================
  if (activeEditorTab === null) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-[#312E81]" />
            <h1 className="text-lg font-bold text-[#142018] sm:text-xl">
              6. Chỉnh sửa nội dung 5 chức năng
            </h1>
          </div>
          <p className="mt-1 text-xs text-[#4B5B51]">
            Chọn đúng chức năng cần chỉnh sửa bên dưới để thêm, sửa hoặc xóa nội dung tương ứng
          </p>
        </section>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map((tile, idx) => {
            const Icon = tile.icon;
            return (
              <motion.button
                key={tile.id}
                type="button"
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.04 * idx }}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveEditorTab(tile.id)}
                className={`group relative flex min-h-[196px] flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-br p-5 text-left text-white shadow-lg transition-shadow hover:shadow-2xl ${tile.gradient}`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-150"
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/25 text-[#FFE999] ring-1 ring-white/20">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="rounded-lg bg-black/25 px-2.5 py-1 font-mono text-xs font-bold text-[#FFE999]">
                    {tile.countLabel}
                  </span>
                </div>

                <div className="relative z-10 my-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFE999]">
                    Chỉnh sửa {tile.badge}
                  </p>
                  <h2 className="mt-0.5 text-lg font-bold leading-snug text-[#FFFDF2]">
                    {tile.label}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs text-white/80">{tile.desc}</p>
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-3 text-xs font-semibold text-[#FFE999]">
                  <span>Mở chỉnh sửa nội dung</span>
                  <span>→</span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== VIEW 2: SELECTED FUNCTION EDITOR ====================
  return (
    <div className="space-y-6">
      {activeEditorTab === 'study' && <StudyContentEditor />}
      {activeEditorTab === 'exam' && <AdminQuestionsScreen />}
      {activeEditorTab === 'songs' && <SongsContentEditor />}
      {activeEditorTab === 'videos' && <VideosContentEditor />}
      {activeEditorTab === 'results' && <ResultsContentEditor />}
    </div>
  );
};
