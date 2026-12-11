import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  FileText,
  FolderKanban,
  PlayCircle,
  Plus,
  RotateCcw,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadWordTemplate, parseQuestionsImportFile } from '../services/dataTransferService';
import type { OptionLabel, QuestionImportRow } from '../types/domain';

const TILE_PALETTES = [
  {
    bg: 'from-[#14532D] via-[#166534] to-[#0F2D1E]',
    border: 'border-[#F2C94C]',
    badge: 'bg-[#FEF3C7] text-[#14532D]',
  },
  {
    bg: 'from-[#991B1B] via-[#B91C1C] to-[#7F1D1D]',
    border: 'border-[#F2C94C]',
    badge: 'bg-[#FEF2F2] text-[#991B1B]',
  },
  {
    bg: 'from-[#0F766E] via-[#0D9488] to-[#115E59]',
    border: 'border-[#FDE68A]',
    badge: 'bg-[#CCFBF1] text-[#115E59]',
  },
  {
    bg: 'from-[#1E3A8A] via-[#1D4ED8] to-[#172554]',
    border: 'border-[#F2C94C]',
    badge: 'bg-[#EFF6FF] text-[#1E3A8A]',
  },
  {
    bg: 'from-[#92400E] via-[#B45309] to-[#78350F]',
    border: 'border-[#FDE68A]',
    badge: 'bg-[#FFFBEB] text-[#92400E]',
  },
  {
    bg: 'from-[#312E81] via-[#3730A3] to-[#1E1B4B]',
    border: 'border-[#F2C94C]',
    badge: 'bg-[#EEF2FF] text-[#312E81]',
  },
];

const ALL_TOPIC_QUESTIONS_MODE = -1;

export const StudyPracticeScreen: React.FC = () => {
  const {
    repo,
    categories,
    lessons,
    questions,
    studyTarget,
    setStudyTarget,
    activeStudyCategoryId: selectedCategoryId,
    setActiveStudyCategoryId: setSelectedCategoryId,
    activeStudyLessonId: selectedLessonId,
    setActiveStudyLessonId: setSelectedLessonId,
    refreshData,
  } = useApp();

  // Topic creation state (Level 1)
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Quick lesson creation state (Level 2)
  const [lessonFormOpen, setLessonFormOpen] = useState(false);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonContent, setNewLessonContent] = useState('');

  // File import state (Word / Excel / JSON inside a Topic or Lesson)
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importPreview, setImportPreview] = useState<{
    rows: QuestionImportRow[];
    errors: string[];
    fileName: string;
  } | null>(null);
  const [importTargetLessonId, setImportTargetLessonId] = useState<number>(0); // 0 = auto create lesson from file name
  const [importNotice, setImportNotice] = useState('');

  // Practice state (Level 3)
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<OptionLabel | null>(null);
  const [checked, setChecked] = useState(false);
  const [showLessonReading, setShowLessonReading] = useState(true);
  const [sessionAnswered, setSessionAnswered] = useState<
    Record<number, { selected: OptionLabel; isCorrect: boolean }>
  >({});

  useEffect(() => {
    if (studyTarget?.lessonId) {
      const targetLesson = lessons.find((l) => l.id === studyTarget.lessonId);
      if (targetLesson) {
        setSelectedCategoryId(targetLesson.categoryId);
      }
      setSelectedLessonId(studyTarget.lessonId);
      setStudyTarget(null);
    } else if (studyTarget?.categoryId) {
      setSelectedCategoryId(studyTarget.categoryId);
      setSelectedLessonId(0);
      setStudyTarget(null);
    }
  }, [studyTarget, lessons, setStudyTarget, setSelectedCategoryId, setSelectedLessonId]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId]
  );

  const topicLessons = useMemo(
    () => (selectedCategory ? lessons.filter((l) => l.categoryId === selectedCategory.id) : []),
    [lessons, selectedCategory]
  );

  const topicQuestions = useMemo(
    () => (selectedCategory ? questions.filter((q) => q.categoryId === selectedCategory.id) : []),
    [questions, selectedCategory]
  );

  const currentLesson = useMemo(
    () => (selectedLessonId > 0 ? lessons.find((l) => l.id === selectedLessonId) ?? null : null),
    [lessons, selectedLessonId]
  );

  const isTopicAllPractice = selectedLessonId === ALL_TOPIC_QUESTIONS_MODE && Boolean(selectedCategory);

  const activeQuestions = useMemo(() => {
    if (isTopicAllPractice && selectedCategory) {
      return questions.filter((q) => q.categoryId === selectedCategory.id);
    }
    if (selectedLessonId > 0) {
      return questions.filter((q) => q.lessonId === selectedLessonId);
    }
    return [];
  }, [questions, isTopicAllPractice, selectedCategory, selectedLessonId]);

  useEffect(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setChecked(false);
    setSessionAnswered({});
  }, [selectedLessonId, selectedCategoryId]);

  useEffect(() => {
    setImportNotice('');
    setLessonFormOpen(false);
  }, [selectedCategoryId]);

  const safeIndex =
    activeQuestions.length > 0 ? Math.min(currentIndex, activeQuestions.length - 1) : 0;
  const currentQuestion = activeQuestions[safeIndex] ?? null;

  // Handlers: Add Topic
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo || !newCatName.trim()) return;
    const newId = await repo.createCategory(newCatName.trim(), newCatDesc.trim());
    setNewCatName('');
    setNewCatDesc('');
    setCatFormOpen(false);
    refreshData();
    setSelectedCategoryId(newId);
    setSelectedLessonId(0);
  };

  // Handlers: Quick Add Lesson inside Topic
  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo || !selectedCategory || !newLessonTitle.trim()) return;
    await repo.createLesson(selectedCategory.id, newLessonTitle.trim(), newLessonContent.trim());
    setNewLessonTitle('');
    setNewLessonContent('');
    setLessonFormOpen(false);
    setImportNotice(`Đã thêm bài học "${newLessonTitle.trim()}" vào chủ đề.`);
    refreshData();
  };

  // Handlers: Import Multiple-Choice Questions from Word / Excel / JSON
  const handlePickQuestionFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const parsed = await parseQuestionsImportFile(file);
    if (selectedLessonId > 0) {
      setImportTargetLessonId(selectedLessonId);
    } else if (topicLessons.length > 0) {
      setImportTargetLessonId(topicLessons[0].id);
    } else {
      setImportTargetLessonId(0);
    }
    setImportPreview({
      rows: parsed.rows,
      errors: parsed.errors,
      fileName: file.name,
    });
  };

  const handleConfirmFileImport = async () => {
    if (!repo || !selectedCategory || !importPreview || importPreview.rows.length === 0) return;

    let targetLessonId = importTargetLessonId;
    let targetLessonTitle =
      topicLessons.find((l) => l.id === targetLessonId)?.title ?? '';

    if (!targetLessonId) {
      const baseName = importPreview.fileName.replace(/\.[^.]+$/, '').trim();
      targetLessonTitle = baseName || `Câu hỏi ôn tập — ${selectedCategory.name}`;
      targetLessonId = await repo.createLesson(
        selectedCategory.id,
        targetLessonTitle,
        `Bộ câu hỏi trắc nghiệm được nhập từ tệp "${importPreview.fileName}".`
      );
    }

    const scopedRows = importPreview.rows.map((r) => ({
      ...r,
      categoryName: selectedCategory.name,
      lessonTitle: targetLessonTitle,
    }));

    const summary = await repo.bulkImportQuestions(
      scopedRows,
      selectedCategory.id,
      targetLessonId
    );
    setImportPreview(null);
    refreshData();
    setImportNotice(
      `Đã nhập thành công ${summary.inserted} câu hỏi trắc nghiệm từ "${importPreview.fileName}" vào "${targetLessonTitle}".`
    );
  };

  // Handlers: Practice Workspace
  const handleSelectOption = async (label: OptionLabel) => {
    if (!currentQuestion || checked) return;
    setSelectedOption(label);
    setChecked(true);
    const isCorrect = label === currentQuestion.correctOption;
    setSessionAnswered((prev) => ({
      ...prev,
      [currentQuestion.id]: { selected: label, isCorrect },
    }));

    if (repo && currentLesson && !currentLesson.isStudied) {
      await repo.markLessonStudied(currentLesson.id, true);
      refreshData();
    }
  };

  const handleJumpQuestion = (idx: number) => {
    setCurrentIndex(idx);
    const targetQ = activeQuestions[idx];
    const prior = targetQ ? sessionAnswered[targetQ.id] : undefined;
    if (prior) {
      setSelectedOption(prior.selected);
      setChecked(true);
    } else {
      setSelectedOption(null);
      setChecked(false);
    }
  };

  const handleToggleStudied = async () => {
    if (!repo || !currentLesson) return;
    await repo.markLessonStudied(currentLesson.id, !currentLesson.isStudied);
    refreshData();
  };

  const handleResetPractice = () => {
    setSessionAnswered({});
    setCurrentIndex(0);
    setSelectedOption(null);
    setChecked(false);
  };

  // Shared Import Preview Modal
  const renderImportModal = () => (
    <AnimatePresence>
      {importPreview && selectedCategory && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="app-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#0E1E15]/65 p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="gpu-layer max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border-2 border-[#F2C94C] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[#142018]">
                  Nhập câu hỏi trắc nghiệm từ file
                </h3>
                <p className="mt-1 text-xs text-[#4B5B51]">
                  Tệp: <strong>{importPreview.fileName}</strong> · Chủ đề:{' '}
                  <strong>{selectedCategory.name}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="rounded-lg p-1 text-[#4B5B51] hover:bg-[#F5F6F3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-[#DDE2DC] bg-[#F5F6F3] p-4 text-sm">
              <p>
                Số câu hỏi hợp lệ đọc được:{' '}
                <strong className="font-mono text-[#15803D]">
                  {importPreview.rows.length} câu
                </strong>
              </p>

              {importPreview.errors.length > 0 && (
                <div className="mt-2 space-y-1 text-xs text-[#B91C1C]">
                  <p className="font-semibold">
                    Lưu ý ({importPreview.errors.length}):
                  </p>
                  <ul className="list-disc pl-4">
                    {importPreview.errors.slice(0, 6).map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {importPreview.rows.length > 0 && (
              <>
                <div className="mt-4">
                  <label className="mb-1.5 block text-xs font-bold text-[#334139]">
                    Lưu các câu hỏi này vào bài học nào trong chủ đề?
                  </label>
                  <select
                    value={importTargetLessonId}
                    onChange={(e) => setImportTargetLessonId(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-xs font-medium text-[#142018] focus:border-[#14532D] focus:outline-none sm:text-sm"
                  >
                    <option value={0}>
                      + Tạo bài ôn tập mới theo tên file ({importPreview.fileName.replace(/\.[^.]+$/, '')})
                    </option>
                    {topicLessons.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title} (hiện có {l.questionCount ?? 0} câu)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-4 space-y-2">
                  <p className="text-xs font-semibold text-[#4B5B51]">
                    Xem trước tối đa 3 câu đầu tiên:
                  </p>
                  <div className="space-y-2">
                    {importPreview.rows.slice(0, 3).map((row, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-[#E7EDE9] bg-[#FAFBFA] p-3 text-xs"
                      >
                        <p className="font-semibold text-[#142018]">
                          Câu {idx + 1}: {row.content}
                        </p>
                        <p className="mt-1 text-[#4B5B51]">
                          Đáp án đúng:{' '}
                          <strong className="text-[#15803D]">{row.correctOption}</strong>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="rounded-lg border border-[#DDE2DC] px-4 py-2 text-sm font-medium text-[#334139] hover:bg-[#F5F6F3]"
              >
                Hủy bỏ
              </button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                disabled={importPreview.rows.length === 0}
                onClick={handleConfirmFileImport}
                className="rounded-lg bg-[#14532D] px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#0F2D1E] disabled:opacity-40"
              >
                Xác nhận nhập {importPreview.rows.length} câu hỏi
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // ==================== LEVEL 1: TOPIC TILES GRID (+ THÊM CHỦ ĐỀ) ====================
  if (!selectedCategory) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <FolderKanban className="mt-0.5 h-5 w-5 shrink-0 text-[#14532D]" />
              <div>
                <h1 className="text-lg font-bold text-[#142018] sm:text-xl">
                  1. Ôn tập — Các chủ đề học tập ({categories.length})
                </h1>
                <p className="mt-0.5 text-xs text-[#4B5B51]">
                  Chọn một chủ đề bên dưới để ôn luyện bài học hoặc nhập thêm câu hỏi trắc nghiệm từ file Word / Excel / JSON
                </p>
              </div>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setCatFormOpen((v) => !v)}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#14532D] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0F2D1E] sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              {catFormOpen ? 'Đóng khung thêm' : 'Thêm chủ đề mới'}
            </motion.button>
          </div>

          <AnimatePresence>
            {catFormOpen && (
              <motion.form
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                onSubmit={handleCreateCategory}
                className="gpu-layer mt-4 space-y-3 rounded-xl border border-[#CBE0D2] bg-[#F7FAF8] p-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#334139]">
                      Tên chủ đề ôn tập *
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="Ví dụ: Chuyên đề Giáo dục chính trị Quý II..."
                      className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm text-[#142018] focus:border-[#14532D] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#334139]">
                      Mô tả ngắn
                    </label>
                    <input
                      type="text"
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                      placeholder="Nội dung tóm tắt của chủ đề..."
                      className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm text-[#142018] focus:border-[#14532D] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setCatFormOpen(false)}
                    className="rounded-lg border border-[#DDE2DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#4B5B51] hover:bg-[#F5F6F3]"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F2D1E]"
                  >
                    <Check className="h-4 w-4" />
                    Tạo chủ đề &amp; mở ngay
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </section>

        {categories.length === 0 ? (
          <section className="rounded-xl border border-[#DDE2DC] bg-white p-12 text-center">
            <FolderKanban className="mx-auto h-10 w-10 text-[#9CA3AF]" />
            <p className="mt-3 text-base font-bold text-[#142018]">Chưa có chủ đề ôn tập nào</p>
            <p className="mt-1 text-sm text-[#4B5B51]">
              Nhấn nút <strong>&quot;Thêm chủ đề mới&quot;</strong> ở trên để tạo chủ đề và nhập câu hỏi trắc nghiệm từ file.
            </p>
          </section>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, idx) => {
              const palette = TILE_PALETTES[idx % TILE_PALETTES.length];
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  initial={{ opacity: 0, y: 18, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 320,
                    damping: 25,
                    delay: 0.045 * idx,
                  }}
                  whileHover={{ y: -6, scale: 1.025 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setSelectedCategoryId(cat.id);
                    setSelectedLessonId(0);
                  }}
                  className={`gpu-layer app-tile group relative flex min-h-[205px] flex-col justify-between overflow-hidden rounded-2xl border-2 bg-gradient-to-br p-5 text-left text-white shadow-lg hover:shadow-2xl ${palette.bg} ${palette.border}`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-150"
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold shadow-sm ${palette.badge}`}
                    >
                      <FolderKanban className="h-3.5 w-3.5" />
                      Chủ đề {idx + 1}
                    </span>

                    <span className="rounded-lg bg-black/25 px-2.5 py-1 font-mono text-[11px] font-bold text-[#FFE999]">
                      {cat.questionCount ?? 0} câu
                    </span>
                  </div>

                  <div className="relative z-10 my-3">
                    <h2 className="line-clamp-2 text-lg font-bold leading-snug text-[#FFFDF2]">
                      {cat.name}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs text-white/80">
                      {cat.description || 'Ấn vào chủ đề để ôn tập bài học và nhập câu hỏi trắc nghiệm từ file.'}
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-3 text-xs font-semibold text-[#FFE999]">
                    <span>{cat.lessonCount ?? 0} bài ôn tập</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-1">
                      Mở chủ đề →
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ==================== LEVEL 2: INSIDE SELECTED TOPIC (LESSONS + IMPORT QUESTIONS FROM FILE) ====================
  if (!currentLesson && !isTopicAllPractice) {
    return (
      <div className="space-y-6">
        <input
          ref={fileInputRef}
          type="file"
          accept=".docx,.doc,.xlsx,.xls,.csv,.json"
          onChange={handlePickQuestionFile}
          className="hidden"
        />

        {/* Topic Header + File Import Controls */}
        <section className="rounded-2xl border border-[#DDE2DC] bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#E7EDE9] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#14532D]">
                <FolderKanban className="h-3.5 w-3.5" />
                Chủ đề ôn tập
              </span>
              <h1 className="mt-1.5 text-lg font-bold text-[#142018] sm:text-xl">
                {selectedCategory.name}
              </h1>
              {selectedCategory.description && (
                <p className="mt-1 text-xs text-[#4B5B51]">{selectedCategory.description}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => void downloadWordTemplate()}
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-xs font-semibold text-[#334139] transition hover:bg-[#F5F6F3]"
                title="Tải file Word (.docx) mẫu để soạn câu hỏi trắc nghiệm"
              >
                <Download className="h-3.5 w-3.5" />
                Tải mẫu Word
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => fileInputRef.current?.click()}
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#991B1B] px-3.5 py-2 text-xs font-bold text-[#FFE999] shadow-sm transition hover:bg-[#7F1D1D]"
              >
                <Upload className="h-3.5 w-3.5" />
                Nhập câu hỏi từ file (Word / Excel / JSON)
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setLessonFormOpen((v) => !v)}
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#14532D] bg-white px-3 py-2 text-xs font-bold text-[#14532D] transition hover:bg-[#F0FDF4]"
              >
                <Plus className="h-3.5 w-3.5" />
                {lessonFormOpen ? 'Đóng' : 'Thêm bài học'}
              </motion.button>
            </div>
          </div>

          {importNotice && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-xs font-semibold text-[#166534]"
            >
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {importNotice}
              </span>
              {topicQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedLessonId(ALL_TOPIC_QUESTIONS_MODE)}
                  className="rounded-md bg-[#14532D] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#0F2D1E]"
                >
                  Ôn tập ngay →
                </button>
              )}
            </motion.div>
          )}

          <AnimatePresence>
            {lessonFormOpen && (
              <motion.form
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                onSubmit={handleCreateLesson}
                className="gpu-layer mt-4 space-y-3 rounded-xl border border-[#CBE0D2] bg-[#F7FAF8] p-4"
              >
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#334139]">
                    Tiêu đề bài học mới *
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={newLessonTitle}
                    onChange={(e) => setNewLessonTitle(e.target.value)}
                    placeholder="Ví dụ: Bài 1: Nội dung trọng tâm..."
                    className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm text-[#142018] focus:border-[#14532D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#334139]">
                    Nội dung tóm tắt kiến thức (tùy chọn)
                  </label>
                  <textarea
                    rows={3}
                    value={newLessonContent}
                    onChange={(e) => setNewLessonContent(e.target.value)}
                    placeholder="Nhập nội dung kiến thức để chiến sĩ đọc trước khi làm câu hỏi..."
                    className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm text-[#142018] focus:border-[#14532D] focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setLessonFormOpen(false)}
                    className="rounded-lg border border-[#DDE2DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#4B5B51]"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F2D1E]"
                  >
                    <Check className="h-4 w-4" />
                    Lưu bài học
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </section>

        {/* Quick Practice All Questions in Topic Banner */}
        {topicQuestions.length > 0 && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -3, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedLessonId(ALL_TOPIC_QUESTIONS_MODE)}
            className="gpu-layer app-tile group relative flex w-full items-center justify-between gap-4 overflow-hidden rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-r from-[#14532D] via-[#166534] to-[#0F2D1E] p-5 text-left text-white shadow-lg hover:shadow-xl"
          >
            <span
              aria-hidden="true"
              className="animate-gold-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/15 to-transparent"
            />
            <div className="relative z-10 flex items-center gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#14532D] shadow-sm transition-transform duration-300 group-hover:scale-110">
                <PlayCircle className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#FFFDF2] sm:text-base">
                  Ôn tập trắc nghiệm toàn bộ chủ đề
                </p>
                <p className="mt-0.5 text-xs text-white/80">
                  Luyện ngay tất cả {topicQuestions.length} câu hỏi trắc nghiệm thuộc chủ đề này với đáp án và giải thích chi tiết
                </p>
              </div>
            </div>
            <span className="relative z-10 shrink-0 rounded-xl bg-black/25 px-3.5 py-2 font-mono text-xs font-bold text-[#FFE999]">
              {topicQuestions.length} câu →
            </span>
          </motion.button>
        )}

        {/* Lesson Tiles inside Topic */}
        {topicLessons.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-[#CED6CE] bg-white p-10 text-center">
            <FileText className="mx-auto h-10 w-10 text-[#991B1B]" />
            <p className="mt-3 text-base font-bold text-[#142018]">
              Chủ đề này chưa có bài học hoặc câu hỏi ôn tập nào
            </p>
            <p className="mt-1 text-sm text-[#4B5B51]">
              Nhấn nút bên dưới để nhập ngay bộ câu hỏi trắc nghiệm từ file Word (.docx), Excel hoặc JSON.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#991B1B] px-5 py-2.5 text-xs font-bold text-[#FFE999] shadow-md hover:bg-[#7F1D1D]"
              >
                <Upload className="h-4 w-4" />
                Nhập câu hỏi từ file (Word / Excel / JSON)
              </motion.button>
              <button
                type="button"
                onClick={() => void downloadWordTemplate()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CED6CE] bg-[#F5F6F3] px-4 py-2.5 text-xs font-semibold text-[#334139] hover:bg-[#E7EDE9]"
              >
                <Download className="h-4 w-4" />
                Tải file Word mẫu (.docx)
              </button>
            </div>
          </section>
        ) : (
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#334139]">
              Các bài học trong chủ đề ({topicLessons.length})
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {topicLessons.map((lesson, idx) => {
                const palette = TILE_PALETTES[idx % TILE_PALETTES.length];
                return (
                  <motion.button
                    key={lesson.id}
                    type="button"
                    initial={{ opacity: 0, y: 18, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 320,
                      damping: 25,
                      delay: 0.045 * idx,
                    }}
                    whileHover={{ y: -6, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setSelectedLessonId(lesson.id)}
                    className={`gpu-layer app-tile group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border-2 bg-gradient-to-br p-5 text-left text-white shadow-lg hover:shadow-2xl ${palette.bg} ${palette.border}`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-150"
                    />

                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold shadow-sm ${palette.badge}`}
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        Bài {idx + 1}
                      </span>

                      {lesson.isStudied && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-black/25 px-2.5 py-1 text-[11px] font-semibold text-[#A7F3D0]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Đã ôn
                        </span>
                      )}
                    </div>

                    <div className="relative z-10 my-3">
                      <h3 className="line-clamp-3 text-base font-bold leading-snug text-[#FFFDF2] sm:text-lg">
                        {lesson.title}
                      </h3>
                    </div>

                    <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-white/85">
                      <span>Ôn nội dung &amp; trắc nghiệm</span>
                      <span className="shrink-0 font-mono font-bold text-[#FFE999]">
                        {lesson.questionCount ?? 0} câu →
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {renderImportModal()}
      </div>
    );
  }

  // ==================== LEVEL 3: STUDY & MULTIPLE-CHOICE PRACTICE WORKSPACE ====================
  const answeredCount = Object.keys(sessionAnswered).length;
  const correctCount = Object.values(sessionAnswered).filter((x) => x.isCorrect).length;

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".docx,.doc,.xlsx,.xls,.csv,.json"
        onChange={handlePickQuestionFile}
        className="hidden"
      />

      {/* Top Bar inside selected lesson or full-topic practice */}
      <section className="rounded-xl border border-[#DDE2DC] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#4B5B51]">{selectedCategory.name}</p>
            <h1 className="text-base font-bold text-[#142018] sm:text-lg">
              {currentLesson ? currentLesson.title : 'Ôn tập trắc nghiệm toàn bộ chủ đề'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => fileInputRef.current?.click()}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#991B1B] px-3 py-1.5 text-xs font-bold text-[#FFE999] shadow-xs transition hover:bg-[#7F1D1D]"
            >
              <Upload className="h-3.5 w-3.5" />
              Nhập thêm câu hỏi từ file
            </motion.button>

            {currentLesson && (
              <>
                <button
                  type="button"
                  onClick={() => setShowLessonReading((v) => !v)}
                  className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE2DC] bg-[#F5F6F3] px-3 py-1.5 text-xs font-semibold text-[#1B3B2B] hover:bg-[#E7EDE9]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {showLessonReading ? 'Ẩn tài liệu' : 'Hiện tài liệu'}
                </button>
                <button
                  type="button"
                  onClick={handleToggleStudied}
                  className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE2DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#334139] hover:bg-[#F5F6F3]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {currentLesson.isStudied ? 'Đánh dấu chưa ôn' : 'Đánh dấu đã ôn'}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleResetPractice}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#334139] hover:bg-[#F5F6F3]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Làm lại
            </button>
          </div>
        </div>

        {importNotice && (
          <div className="mt-3 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2 text-xs font-semibold text-[#166534]">
            {importNotice}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#E7EDE9] pt-3 text-xs text-[#4B5B51]">
          <span className="tabular-nums">
            Tiến độ phiên ôn: {answeredCount}/{activeQuestions.length} câu (Đúng {correctCount})
          </span>
          {currentLesson && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  currentLesson.isStudied ? 'text-[#15803D]' : 'text-[#9A7210]'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {currentLesson.isStudied ? 'Đã hoàn thành ôn luyện' : 'Đang ôn luyện'}
              </span>
            </>
          )}
        </div>
      </section>

      {/* Lesson Reading Material */}
      {currentLesson && showLessonReading && (
        <section className="animate-subtle-pop rounded-xl border border-[#DDE2DC] bg-white p-6">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#1B3B2B]">
            <BookOpen className="h-4 w-4" />
            Nội dung trọng tâm bài học
          </div>
          <div className="max-w-4xl whitespace-pre-line text-sm leading-7 text-[#25332A]">
            {currentLesson.content || 'Bài học này chưa có nội dung tóm tắt.'}
          </div>
        </section>
      )}

      {/* Interactive Practice Stage */}
      {!currentQuestion ? (
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-10 text-center">
          <p className="text-base font-semibold text-[#142018]">
            Bài học này chưa có câu hỏi ôn luyện.
          </p>
          <p className="mt-1 text-sm text-[#4B5B51]">
            Nhấn nút bên dưới để nhập câu hỏi trắc nghiệm từ file Word (.docx), Excel hoặc JSON.
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#991B1B] px-5 py-2.5 text-xs font-bold text-[#FFE999] hover:bg-[#7F1D1D]"
          >
            <Upload className="h-4 w-4" />
            Nhập câu hỏi từ file (Word / Excel / JSON)
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
          <section className="rounded-xl border border-[#DDE2DC] bg-white p-4 shadow-xs sm:p-6 lg:col-span-8">
            <div className="flex items-center justify-between border-b border-[#E7EDE9] pb-4">
              <span className="font-mono text-sm font-semibold tabular-nums text-[#1B3B2B]">
                Câu hỏi {safeIndex + 1} / {activeQuestions.length}
              </span>
              <span className="text-xs font-medium text-[#4B5B51]">
                Mức độ: {currentQuestion.difficulty}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="gpu-layer"
              >
                <h2 className="mt-5 text-lg font-semibold leading-relaxed text-[#142018]">
                  {currentQuestion.content}
                </h2>

                <div className="mt-6 space-y-3">
                  {(['A', 'B', 'C', 'D'] as OptionLabel[]).map((label) => {
                    const isSelected = selectedOption === label;
                    const isCorrectAnswer = currentQuestion.correctOption === label;

                    let containerCls =
                      'border-[#DDE2DC] bg-white text-[#142018] hover:border-[#1B3B2B] hover:bg-[#FAFBFA]';
                    let labelBoxCls = 'border-[#CED6CE] bg-[#F5F6F3] text-[#142018]';

                    if (checked) {
                      if (isCorrectAnswer) {
                        containerCls = 'border-[#15803D] bg-emerald-50/70 text-[#142018]';
                        labelBoxCls = 'border-[#15803D] bg-[#15803D] text-white';
                      } else if (isSelected && !isCorrectAnswer) {
                        containerCls = 'border-[#B91C1C] bg-red-50/70 text-[#142018]';
                        labelBoxCls = 'border-[#B91C1C] bg-[#B91C1C] text-white';
                      } else {
                        containerCls = 'border-[#E7EDE9] bg-white text-[#6C7A71] opacity-75';
                      }
                    }

                    return (
                      <motion.button
                        key={label}
                        type="button"
                        disabled={checked}
                        whileTap={checked ? undefined : { scale: 0.985 }}
                        onClick={() => handleSelectOption(label)}
                        className={`gpu-layer flex min-h-[52px] w-full items-start gap-3 rounded-xl border p-3.5 text-left transition sm:gap-3.5 sm:p-4 ${containerCls}`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${labelBoxCls}`}
                        >
                          {label}
                        </span>
                        <span className="flex-1 pt-0.5 text-[15px] leading-relaxed sm:text-sm">
                          {currentQuestion.options[label]}
                        </span>
                        {checked && isCorrectAnswer && (
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#15803D]">
                            <CheckCircle2 className="h-4 w-4" />
                            Đúng
                          </span>
                        )}
                        {checked && isSelected && !isCorrectAnswer && (
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#B91C1C]">
                            <XCircle className="h-4 w-4" />
                            Sai
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {checked && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className={`gpu-layer mt-6 rounded-xl border p-5 ${
                        selectedOption === currentQuestion.correctOption
                          ? 'border-[#15803D]/30 bg-emerald-50/50'
                          : 'border-[#B91C1C]/30 bg-red-50/50'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-sm font-bold">
                        {selectedOption === currentQuestion.correctOption ? (
                          <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                            <CheckCircle2 className="h-5 w-5" />
                            Chính xác! Đáp án đúng là phương án {currentQuestion.correctOption}.
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[#B91C1C]">
                            <XCircle className="h-5 w-5" />
                            Chưa chính xác. Đáp án đúng là phương án {currentQuestion.correctOption}.
                          </span>
                        )}
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#25332A]">
                        <strong className="font-semibold text-[#142018]">Giải thích: </strong>
                        {currentQuestion.explanation || 'Chưa có giải thích chi tiết cho câu hỏi này.'}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </AnimatePresence>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E7EDE9] pt-4 sm:mt-6 sm:pt-5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                disabled={safeIndex === 0}
                onClick={() => handleJumpQuestion(safeIndex - 1)}
                className="flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#DDE2DC] bg-white px-4 py-2 text-sm font-semibold text-[#334139] transition hover:bg-[#F5F6F3] disabled:opacity-40 sm:flex-initial"
              >
                <ArrowLeft className="h-4 w-4" />
                Câu trước
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                disabled={safeIndex >= activeQuestions.length - 1}
                onClick={() => handleJumpQuestion(safeIndex + 1)}
                className="flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#1B3B2B] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#132A1E] disabled:opacity-40 sm:flex-initial"
              >
                Câu tiếp theo
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
          </section>

          <aside className="rounded-xl border border-[#DDE2DC] bg-white p-4 shadow-xs sm:p-5 lg:col-span-4">
            <h3 className="text-sm font-bold text-[#142018]">Danh sách câu hỏi</h3>
            <p className="mt-1 text-xs text-[#4B5B51]">
              Chọn số thứ tự để chuyển nhanh đến câu hỏi
            </p>

            <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-8 lg:grid-cols-5">
              {activeQuestions.map((q, idx) => {
                const ans = sessionAnswered[q.id];
                const isCurrent = idx === safeIndex;
                let cls = 'border-[#DDE2DC] bg-[#F5F6F3] text-[#334139] hover:border-[#1B3B2B]';
                if (ans?.isCorrect) {
                  cls = 'border-[#15803D] bg-emerald-50 text-[#15803D] font-bold';
                } else if (ans && !ans.isCorrect) {
                  cls = 'border-[#B91C1C] bg-red-50 text-[#B91C1C] font-bold';
                }
                if (isCurrent) {
                  cls += ' ring-2 ring-[#1B3B2B] ring-offset-1';
                }
                return (
                  <motion.button
                    key={q.id}
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => handleJumpQuestion(idx)}
                    className={`min-h-[44px] rounded-lg border font-mono text-xs tabular-nums transition ${cls}`}
                  >
                    {idx + 1}
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-5 space-y-2 border-t border-[#E7EDE9] pt-4 text-xs text-[#4B5B51]">
              <div className="flex items-center justify-between">
                <span>Đã trả lời</span>
                <span className="font-mono font-semibold tabular-nums text-[#142018]">
                  {answeredCount}/{activeQuestions.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Trả lời đúng</span>
                <span className="font-mono font-semibold tabular-nums text-[#15803D]">
                  {correctCount}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Trả lời sai</span>
                <span className="font-mono font-semibold tabular-nums text-[#B91C1C]">
                  {answeredCount - correctCount}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}

      {renderImportModal()}
    </div>
  );
};
