import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckSquare,
  ClipboardCheck,
  Clock,
  Layers,
  Play,
  Send,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import type { ExamQuestionItem, OptionLabel } from '../types/domain';
import { buildExamQuestionItems, formatCountdown } from '../utils/formatters';

const TILE_PALETTES = [
  {
    bg: 'from-[#991B1B] via-[#B91C1C] to-[#7F1D1D]',
    border: 'border-[#F2C94C]',
    badge: 'bg-[#FEF2F2] text-[#991B1B]',
  },
  {
    bg: 'from-[#14532D] via-[#166534] to-[#0F2D1E]',
    border: 'border-[#F2C94C]',
    badge: 'bg-[#FEF3C7] text-[#14532D]',
  },
  {
    bg: 'from-[#1E3A8A] via-[#1D4ED8] to-[#172554]',
    border: 'border-[#F2C94C]',
    badge: 'bg-[#EFF6FF] text-[#1E3A8A]',
  },
  {
    bg: 'from-[#0F766E] via-[#0D9488] to-[#115E59]',
    border: 'border-[#FDE68A]',
    badge: 'bg-[#CCFBF1] text-[#115E59]',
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

export const ExamScreen: React.FC = () => {
  const {
    repo,
    categories,
    lessons,
    questions,
    activeUser,
    setScreen,
    setSelectedResultId,
    activeExamScope,
    setActiveExamScope,
    activeExamInProgress,
    setActiveExamInProgress,
    examBackSignal,
    refreshData,
  } = useApp();

  const [filterCategoryId, setFilterCategoryId] = useState<number>(0);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number>(0);
  const [mixedLessonIds, setMixedLessonIds] = useState<number[]>([]);
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [durationMinutes, setDurationMinutes] = useState<number>(15);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleAnswers, setShuffleAnswers] = useState(true);

  const [examTitle, setExamTitle] = useState('');
  const [examItems, setExamItems] = useState<ExamQuestionItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answersMap, setAnswersMap] = useState<Record<number, OptionLabel>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [startedAtIso, setStartedAtIso] = useState('');
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const lastBackSignalRef = useRef(examBackSignal);

  useEffect(() => {
    if (categories.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(categories[0].id);
    }
    if (lessons.length > 0 && mixedLessonIds.length === 0) {
      setMixedLessonIds(lessons.map((l) => l.id));
    }
  }, [categories, lessons, selectedCategoryId, mixedLessonIds.length]);

  // Listen to single top-bar "Hủy bài kiểm tra" signal
  useEffect(() => {
    if (examBackSignal !== lastBackSignalRef.current) {
      lastBackSignalRef.current = examBackSignal;
      if (activeExamInProgress) {
        setConfirmCancelOpen(true);
      }
    }
  }, [examBackSignal, activeExamInProgress]);

  const visibleLessons = useMemo(
    () =>
      filterCategoryId === 0
        ? lessons
        : lessons.filter((l) => l.categoryId === filterCategoryId),
    [lessons, filterCategoryId]
  );

  const selectedLesson = useMemo(() => {
    if (activeExamScope?.mode !== 'lesson' || !activeExamScope.lessonId) return null;
    return lessons.find((l) => l.id === activeExamScope.lessonId) ?? null;
  }, [lessons, activeExamScope]);

  const availableQuestions = useMemo(() => {
    if (!activeExamScope) return [];
    if (activeExamScope.mode === 'lesson' && activeExamScope.lessonId) {
      return questions.filter((q) => q.lessonId === activeExamScope.lessonId);
    }
    if (activeExamScope.mode === 'category') {
      const catId = activeExamScope.categoryId ?? selectedCategoryId;
      return questions.filter((q) => q.categoryId === catId);
    }
    return questions.filter((q) => mixedLessonIds.includes(q.lessonId));
  }, [activeExamScope, questions, selectedCategoryId, mixedLessonIds]);

  useEffect(() => {
    if (availableQuestions.length > 0) {
      setQuestionCount((prev) => {
        if (prev < 1) return Math.min(10, availableQuestions.length);
        if (prev > availableQuestions.length) return availableQuestions.length;
        return prev;
      });
    }
  }, [availableQuestions.length]);

  const finishAndSubmitExam = useCallback(
    async (timedOut: boolean) => {
      if (!repo || submittingRef.current) return;
      const submittingUser =
        activeUser ??
        repo.getActiveUser() ??
        (await repo.saveUserProfile({
          fullName: 'Học viên',
          rank: 'Chiến sĩ',
          position: 'Học viên chính trị',
          unit: 'Đơn vị',
        }));
      submittingRef.current = true;
      setSubmitting(true);
      setConfirmSubmitOpen(false);

      const totalAllowedSeconds = durationMinutes * 60;
      const elapsedSeconds = timedOut
        ? totalAllowedSeconds
        : Math.max(1, totalAllowedSeconds - remainingSeconds);

      const items = examItems.map((item) => {
        const chosenDisplay = answersMap[item.question.id] ?? null;
        const chosenOriginal = chosenDisplay
          ? item.displayOptions.find((o) => o.displayLabel === chosenDisplay)?.originalLabel ?? null
          : null;

        return {
          questionId: item.question.id,
          questionText: item.question.content,
          selectedOption: chosenOriginal,
          correctOption: item.question.correctOption,
          options: item.question.options,
          explanation: item.question.explanation,
        };
      });

      try {
        const result = await repo.saveExamSubmission({
          userId: submittingUser.id,
          title: examTitle,
          mode: activeExamScope?.mode ?? 'lesson',
          durationMinutes,
          shuffleQuestions,
          shuffleAnswers,
          startedAt: startedAtIso,
          elapsedSeconds,
          timedOut,
          items,
        });

        refreshData();
        setActiveExamInProgress(false);
        setActiveExamScope(null);
        setSelectedResultId(result.id);
        setScreen('learner_result');
      } finally {
        submittingRef.current = false;
        setSubmitting(false);
      }
    },
    [
      repo,
      activeUser,
      durationMinutes,
      remainingSeconds,
      examItems,
      answersMap,
      examTitle,
      activeExamScope,
      shuffleQuestions,
      shuffleAnswers,
      startedAtIso,
      refreshData,
      setActiveExamInProgress,
      setActiveExamScope,
      setSelectedResultId,
      setScreen,
    ]
  );

  useEffect(() => {
    if (!activeExamInProgress) return;
    if (remainingSeconds <= 0) {
      finishAndSubmitExam(true);
      return;
    }
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => prev - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeExamInProgress, remainingSeconds, finishAndSubmitExam]);

  const handleSelectLessonTile = (lessonId: number) => {
    const count = questions.filter((q) => q.lessonId === lessonId).length;
    setQuestionCount(Math.max(1, Math.min(10, count)));
    setActiveExamScope({ mode: 'lesson', lessonId });
  };

  const handleSelectMixedTile = () => {
    const allIds = lessons.map((l) => l.id);
    setMixedLessonIds(allIds);
    setQuestionCount(Math.max(1, Math.min(15, questions.length)));
    setActiveExamScope({ mode: 'mixed' });
  };

  const handleSelectCategoryTile = () => {
    const defaultCat = categories[0]?.id ?? 0;
    setSelectedCategoryId(defaultCat);
    const count = questions.filter((q) => q.categoryId === defaultCat).length;
    setQuestionCount(Math.max(1, Math.min(10, count)));
    setActiveExamScope({ mode: 'category', categoryId: defaultCat });
  };

  const handleStartExam = async () => {
    if (!repo || !activeExamScope || availableQuestions.length === 0) return;

    let user = activeUser;
    if (!user) {
      user = await repo.saveUserProfile({
        fullName: 'Học viên',
        rank: 'Chiến sĩ',
        position: 'Học viên chính trị',
        unit: 'Đơn vị',
      });
      refreshData();
    }

    let title = 'Bài kiểm tra tổng hợp';
    if (activeExamScope.mode === 'lesson' && selectedLesson) {
      title = `Kiểm tra: ${selectedLesson.title}`;
    } else if (activeExamScope.mode === 'category') {
      const cat = categories.find((c) => c.id === (activeExamScope.categoryId ?? selectedCategoryId));
      title = cat ? `Kiểm tra chủ đề: ${cat.name}` : 'Kiểm tra theo chủ đề';
    } else {
      title = `Kiểm tra tổng hợp (${mixedLessonIds.length} bài học)`;
    }

    const built = buildExamQuestionItems(
      availableQuestions,
      Math.max(1, Math.min(questionCount, availableQuestions.length)),
      shuffleQuestions,
      shuffleAnswers
    );

    setExamTitle(title);
    setExamItems(built);
    setCurrentIdx(0);
    setAnswersMap({});
    setRemainingSeconds(Math.max(1, durationMinutes) * 60);
    setStartedAtIso(new Date().toISOString());
    setActiveExamInProgress(true);
  };

  const toggleMixedLesson = (id: number) => {
    setMixedLessonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // ==================== VIEW 1: LESSON & MODE TILES GRID ====================
  if (!activeExamScope && !activeExamInProgress) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-lg font-bold text-[#142018] sm:text-xl">
                2. Kiểm tra theo các bài học
              </h1>
              <p className="text-xs text-[#4B5B51]">
                Chọn ô bài học bên dưới để làm bài kiểm tra tính điểm (Thêm/sửa câu hỏi tại mục 6. Chỉnh sửa)
              </p>
            </div>

            <button
              type="button"
              onClick={() => setScreen('editor_hub')}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#312E81] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1E1B4B]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Thêm / Sửa câu hỏi (Mục 6)
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#E7EDE9] pt-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4B5B51]">
              <Layers className="h-4 w-4 text-[#991B1B]" />
              Lọc theo chủ đề:
            </div>
            <select
              value={filterCategoryId}
              onChange={(e) => setFilterCategoryId(Number(e.target.value))}
              className="max-w-md rounded-lg border border-[#CED6CE] bg-white px-3 py-1.5 text-xs font-medium text-[#142018] focus:border-[#991B1B] focus:outline-none sm:text-sm"
            >
              <option value={0}>Tất cả các bài học ({lessons.length} bài)</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.lessonCount ?? 0} bài)
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Special Aggregate Exam Tiles + Per-Lesson Tiles */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Mixed Exam Tile */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.28 }}
            whileHover={{ y: -6, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSelectMixedTile}
            className="group relative flex min-h-[196px] flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-br from-[#7F1D1D] via-[#A31616] to-[#5F0B0B] p-5 text-left text-white shadow-lg transition-shadow hover:shadow-2xl"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-150"
            />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFE999] px-2.5 py-1 text-xs font-bold text-[#7F1D1D] shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                Tổng hợp
              </span>
              <span className="rounded-lg bg-black/25 px-2.5 py-1 text-[11px] font-semibold text-[#FFE999]">
                Nhiều bài
              </span>
            </div>
            <div className="relative z-10 my-3">
              <h2 className="text-base font-bold leading-snug text-[#FFFDF2] sm:text-lg">
                Kiểm tra tổng hợp nhiều bài học
              </h2>
              <p className="mt-1 text-xs text-white/80">
                Kết hợp câu hỏi từ nhiều bài học tự chọn
              </p>
            </div>
            <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-white/85">
              <span>Ngân hàng chung</span>
              <span className="font-mono font-bold text-[#FFE999]">{questions.length} câu</span>
            </div>
          </motion.button>

          {/* Topic Exam Tile */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.28, delay: 0.04 }}
            whileHover={{ y: -6, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSelectCategoryTile}
            className="group relative flex min-h-[196px] flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#F2C94C] bg-gradient-to-br from-[#312E81] via-[#3730A3] to-[#1E1B4B] p-5 text-left text-white shadow-lg transition-shadow hover:shadow-2xl"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-150"
            />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EEF2FF] px-2.5 py-1 text-xs font-bold text-[#312E81] shadow-sm">
                <Layers className="h-3.5 w-3.5" />
                Chủ đề
              </span>
              <span className="rounded-lg bg-black/25 px-2.5 py-1 text-[11px] font-semibold text-[#FFE999]">
                {categories.length} chủ đề
              </span>
            </div>
            <div className="relative z-10 my-3">
              <h2 className="text-base font-bold leading-snug text-[#FFFDF2] sm:text-lg">
                Kiểm tra theo chuyên đề / chủ đề
              </h2>
              <p className="mt-1 text-xs text-white/80">
                Chọn 1 chủ đề chính trị để kiểm tra tổng quát
              </p>
            </div>
            <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-white/85">
              <span>Lựa chọn theo chủ đề</span>
              <span className="font-mono font-bold text-[#FFE999]">{questions.length} câu</span>
            </div>
          </motion.button>

          {/* Individual Lesson Tiles */}
          {visibleLessons.map((lesson, idx) => {
            const palette = TILE_PALETTES[idx % TILE_PALETTES.length];
            const qCount = lesson.questionCount ?? 0;
            return (
              <motion.button
                key={lesson.id}
                type="button"
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.04 * (idx + 2) }}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleSelectLessonTile(lesson.id)}
                className={`group relative flex min-h-[196px] flex-col justify-between overflow-hidden rounded-2xl border-2 bg-gradient-to-br p-5 text-left text-white shadow-lg transition-shadow hover:shadow-2xl ${palette.bg} ${palette.border}`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-150"
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold shadow-sm ${palette.badge}`}
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    Kiểm tra Bài {idx + 1}
                  </span>

                  <span className="rounded-lg bg-black/25 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#FFE999]">
                    {qCount} câu
                  </span>
                </div>

                <div className="relative z-10 my-3">
                  <h2 className="line-clamp-3 text-base font-bold leading-snug text-[#FFFDF2] sm:text-lg">
                    {lesson.title}
                  </h2>
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-white/85">
                  <span className="truncate pr-2">{lesson.categoryName}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[#FFE999]">
                    <BookOpen className="h-3.5 w-3.5" />
                    Vào thi
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== VIEW 2: SETUP PANEL FOR CHOSEN TILE ====================
  if (!activeExamInProgress && activeExamScope) {
    const scopeHeading =
      activeExamScope.mode === 'lesson'
        ? selectedLesson?.title ?? 'Kiểm tra theo bài học'
        : activeExamScope.mode === 'category'
          ? 'Kiểm tra theo chuyên đề / chủ đề'
          : 'Kiểm tra tổng hợp nhiều bài học';

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-6 sm:p-8">
          <div className="border-b border-[#E7EDE9] pb-4">
            <span className="inline-block rounded-md bg-[#FEF2F2] px-2.5 py-1 text-xs font-bold text-[#991B1B]">
              THIẾT LẬP ĐỀ KIỂM TRA
            </span>
            <h1 className="mt-2 text-xl font-bold text-[#142018]">{scopeHeading}</h1>
            <p className="mt-1 text-sm text-[#4B5B51]">
              Trong quá trình làm bài không hiển thị đáp án. Hệ thống tự động chấm điểm và lưu vào mục 5. Lưu trữ kết quả.
            </p>
          </div>

          {activeExamScope.mode === 'category' && (
            <div className="mt-6">
              <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                Chọn Chủ đề kiểm tra
              </label>
              <select
                value={activeExamScope.categoryId ?? selectedCategoryId}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setSelectedCategoryId(id);
                  setActiveExamScope({ mode: 'category', categoryId: id });
                }}
                className="w-full rounded-lg border border-[#CED6CE] bg-white px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.questionCount ?? 0} câu hỏi)
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeExamScope.mode === 'mixed' && (
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-[#142018]">
                  Chọn các bài học đưa vào đề thi ({mixedLessonIds.length} bài đã chọn)
                </label>
                <div className="flex gap-3 text-xs font-semibold text-[#1B3B2B]">
                  <button
                    type="button"
                    onClick={() => setMixedLessonIds(lessons.map((l) => l.id))}
                    className="hover:underline"
                  >
                    Chọn tất cả
                  </button>
                  <button
                    type="button"
                    onClick={() => setMixedLessonIds([])}
                    className="text-[#4B5B51] hover:underline"
                  >
                    Bỏ chọn
                  </button>
                </div>
              </div>
              <div className="max-h-56 divide-y divide-[#E7EDE9] overflow-y-auto rounded-xl border border-[#DDE2DC]">
                {lessons.map((l) => {
                  const isChecked = mixedLessonIds.includes(l.id);
                  return (
                    <label
                      key={l.id}
                      className="flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 hover:bg-[#FAFBFA]"
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleMixedLesson(l.id)}
                          className="h-4 w-4 accent-[#1B3B2B]"
                        />
                        <div>
                          <p className="text-sm font-medium text-[#142018]">{l.title}</p>
                          <p className="text-xs text-[#4B5B51]">{l.categoryName}</p>
                        </div>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[#4B5B51]">
                        {l.questionCount ?? 0} câu
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                Số lượng câu hỏi (Tối đa:{' '}
                <span className="font-mono tabular-nums">{availableQuestions.length}</span>)
              </label>
              <input
                type="number"
                min={1}
                max={Math.max(1, availableQuestions.length)}
                value={questionCount}
                onChange={(e) => setQuestionCount(Math.max(1, Number(e.target.value)))}
                className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#142018] focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                Thời gian làm bài (phút)
              </label>
              <input
                type="number"
                min={1}
                max={180}
                value={durationMinutes}
                onChange={(e) =>
                  setDurationMinutes(Math.max(1, Math.min(180, Number(e.target.value))))
                }
                className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#142018] focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-6 border-t border-[#E7EDE9] pt-5">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#142018]">
              <input
                type="checkbox"
                checked={shuffleQuestions}
                onChange={(e) => setShuffleQuestions(e.target.checked)}
                className="h-4 w-4 accent-[#1B3B2B]"
              />
              <Shuffle className="h-4 w-4 text-[#1B3B2B]" />
              Trộn thứ tự câu hỏi
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#142018]">
              <input
                type="checkbox"
                checked={shuffleAnswers}
                onChange={(e) => setShuffleAnswers(e.target.checked)}
                className="h-4 w-4 accent-[#1B3B2B]"
              />
              <CheckSquare className="h-4 w-4 text-[#1B3B2B]" />
              Trộn phương án trả lời (A, B, C, D)
            </label>
          </div>

          {availableQuestions.length === 0 && (
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-[#B45309]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              Bài học này hiện chưa có câu hỏi nào. Đồng chí có thể vào mục 6. Chỉnh sửa để bổ sung câu hỏi.
            </div>
          )}

          <div className="mt-6 flex items-center justify-end">
            <button
              type="button"
              disabled={availableQuestions.length === 0}
              onClick={handleStartExam}
              className="flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#991B1B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#7F1D1D] disabled:opacity-40"
            >
              <Play className="h-4 w-4" />
              Bắt đầu làm bài kiểm tra
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ==================== VIEW 3: ACTIVE EXAM WORKSPACE ====================
  const currentItem = examItems[currentIdx];
  const answeredCount = Object.keys(answersMap).length;
  const isTimeCritical = remainingSeconds <= 60;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1B3B2B] bg-[#1B3B2B] px-3.5 py-3 text-white sm:px-5 sm:py-4">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-[#D9B44A] sm:text-xs">ĐANG LÀM BÀI KIỂM TRA</p>
          <h1 className="truncate text-sm font-bold text-white sm:text-lg">{examTitle}</h1>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <div
            className={`flex min-h-[42px] items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-sm font-semibold tabular-nums sm:text-base ${
              isTimeCritical ? 'bg-[#B91C1C] text-white' : 'bg-white/10 text-[#D9B44A]'
            }`}
          >
            <Clock className="h-4 w-4" />
            {formatCountdown(remainingSeconds)}
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={() => setConfirmSubmitOpen(true)}
            className="flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#D9B44A] px-3.5 py-2 text-xs font-bold text-[#132A1E] transition hover:bg-[#e3c264] sm:px-4 sm:text-sm"
          >
            <Send className="h-4 w-4" />
            Nộp bài
          </button>
        </div>
      </div>

      {currentItem && (
        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
          <section className="rounded-xl border border-[#DDE2DC] bg-white p-4 sm:p-6 lg:col-span-8">
            <div className="flex items-center justify-between border-b border-[#E7EDE9] pb-4">
              <span className="font-mono text-sm font-semibold tabular-nums text-[#1B3B2B]">
                Câu {currentIdx + 1} / {examItems.length}
              </span>
              <span className="text-xs text-[#4B5B51]">
                Đã chọn:{' '}
                <strong className="font-mono tabular-nums text-[#142018]">
                  {answeredCount}/{examItems.length}
                </strong>{' '}
                câu
              </span>
            </div>

            <h2 className="mt-5 text-lg font-semibold leading-relaxed text-[#142018]">
              {currentItem.question.content}
            </h2>

            <div className="mt-6 space-y-3">
              {currentItem.displayOptions.map((opt) => {
                const isSelected = answersMap[currentItem.question.id] === opt.displayLabel;
                return (
                  <button
                    key={opt.displayLabel}
                    type="button"
                    onClick={() =>
                      setAnswersMap((prev) => ({
                        ...prev,
                        [currentItem.question.id]: opt.displayLabel,
                      }))
                    }
                    className={`flex min-h-[52px] w-full items-start gap-3 rounded-xl border p-3.5 text-left transition sm:gap-3.5 sm:p-4 ${
                      isSelected
                        ? 'border-[#1B3B2B] bg-[#E7EDE9]/70 text-[#142018]'
                        : 'border-[#DDE2DC] bg-white text-[#142018] hover:border-[#1B3B2B] hover:bg-[#FAFBFA]'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${
                        isSelected
                          ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white'
                          : 'border-[#CED6CE] bg-[#F5F6F3] text-[#142018]'
                      }`}
                    >
                      {opt.displayLabel}
                    </span>
                    <span className="flex-1 pt-0.5 text-[15px] leading-relaxed sm:text-sm">
                      {opt.content}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E7EDE9] pt-4 sm:mt-6 sm:pt-5">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => i - 1)}
                className="flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#DDE2DC] bg-white px-4 py-2 text-sm font-semibold text-[#334139] hover:bg-[#F5F6F3] disabled:opacity-40 sm:flex-initial"
              >
                <ArrowLeft className="h-4 w-4" />
                Câu trước
              </button>

              <button
                type="button"
                disabled={currentIdx >= examItems.length - 1}
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#1B3B2B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#132A1E] disabled:opacity-40 sm:flex-initial"
              >
                Câu tiếp theo
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>

          <aside className="rounded-xl border border-[#DDE2DC] bg-white p-4 sm:p-5 lg:col-span-4">
            <h3 className="text-sm font-bold text-[#142018]">Bảng theo dõi câu hỏi</h3>
            <p className="mt-1 text-xs text-[#4B5B51]">
              Ô màu xanh là câu đã chọn phương án trả lời
            </p>

            <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-8 lg:grid-cols-5">
              {examItems.map((item, idx) => {
                const answered = Boolean(answersMap[item.question.id]);
                const isCurrent = idx === currentIdx;
                return (
                  <button
                    key={item.question.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`min-h-[44px] rounded-lg border font-mono text-xs font-semibold tabular-nums transition ${
                      answered
                        ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white'
                        : 'border-[#DDE2DC] bg-[#F5F6F3] text-[#334139] hover:border-[#1B3B2B]'
                    } ${isCurrent ? 'ring-2 ring-[#D9B44A] ring-offset-1' : ''}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 border-t border-[#E7EDE9] pt-4">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmSubmitOpen(true)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B3B2B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#132A1E]"
              >
                <Send className="h-4 w-4" />
                Nộp bài kiểm tra
              </button>
            </div>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={confirmSubmitOpen}
        title="Xác nhận nộp bài kiểm tra"
        message={
          answeredCount < examItems.length
            ? `Đồng chí đã trả lời ${answeredCount}/${examItems.length} câu (còn ${
                examItems.length - answeredCount
              } câu chưa chọn đáp án). Bạn có chắc chắn muốn nộp bài ngay bây giờ không?`
            : `Đồng chí đã hoàn thành toàn bộ ${examItems.length}/${examItems.length} câu hỏi. Xác nhận nộp bài để chấm điểm?`
        }
        confirmLabel="Xác nhận nộp bài"
        cancelLabel="Tiếp tục làm bài"
        onConfirm={() => finishAndSubmitExam(false)}
        onCancel={() => setConfirmSubmitOpen(false)}
      />

      <ConfirmDialog
        open={confirmCancelOpen}
        title="Hủy bài kiểm tra đang làm?"
        message="Bài kiểm tra hiện tại chưa được nộp. Nếu quay lại, kết quả làm bài này sẽ không được lưu."
        confirmLabel="Hủy bài kiểm tra"
        cancelLabel="Tiếp tục làm bài"
        onConfirm={() => {
          setConfirmCancelOpen(false);
          setActiveExamInProgress(false);
        }}
        onCancel={() => setConfirmCancelOpen(false)}
      />
    </div>
  );
};
