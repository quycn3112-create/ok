import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { OptionLabel } from '../types/domain';
import { playTapSound } from '../utils/soundEffects';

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

export const StudyPracticeScreen: React.FC = () => {
  const {
    repo,
    lessons,
    questions,
    studyTarget,
    setStudyTarget,
    activeStudyLessonId: selectedLessonId,
    setActiveStudyLessonId: setSelectedLessonId,
    refreshData,
  } = useApp();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<OptionLabel | null>(null);
  const [checked, setChecked] = useState(false);
  const [sessionAnswered, setSessionAnswered] = useState<
    Record<number, { selected: OptionLabel; isCorrect: boolean }>
  >({});

  useEffect(() => {
    if (studyTarget?.lessonId) {
      setSelectedLessonId(studyTarget.lessonId);
      setStudyTarget(null);
    } else if (studyTarget?.categoryId) {
      setSelectedLessonId(0);
      setStudyTarget(null);
    }
  }, [studyTarget, setStudyTarget, setSelectedLessonId]);

  const currentLesson = useMemo(
    () => (selectedLessonId > 0 ? lessons.find((l) => l.id === selectedLessonId) ?? null : null),
    [lessons, selectedLessonId]
  );

  const activeQuestions = useMemo(() => {
    if (selectedLessonId > 0) {
      return questions.filter((q) => q.lessonId === selectedLessonId);
    }
    return [];
  }, [questions, selectedLessonId]);

  useEffect(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setChecked(false);
    setSessionAnswered({});
  }, [selectedLessonId]);

  const safeIndex =
    activeQuestions.length > 0 ? Math.min(currentIndex, activeQuestions.length - 1) : 0;
  const currentQuestion = activeQuestions[safeIndex] ?? null;

  const handleSelectOption = async (label: OptionLabel) => {
    if (!currentQuestion || checked) return;
    playTapSound();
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
    playTapSound();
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
    playTapSound();
    await repo.markLessonStudied(currentLesson.id, !currentLesson.isStudied);
    refreshData();
  };

  const handleResetPractice = () => {
    playTapSound();
    setSessionAnswered({});
    setCurrentIndex(0);
    setSelectedOption(null);
    setChecked(false);
  };

  // ==================== LEVEL 1: DIRECT LIST OF ALL LESSONS (NO TOPICS) ====================
  if (!currentLesson) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-5 shadow-xs">
          <div className="flex items-start gap-2.5">
            <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#14532D]" />
            <div>
              <h1 className="text-lg font-bold text-[#142018] sm:text-xl">
                2. Ôn tập giáo dục chính trị ({lessons.length} bài học · {questions.length} câu hỏi)
              </h1>
              <p className="mt-0.5 text-xs text-[#4B5B51] sm:text-sm">
                Chọn trực tiếp từng bài học bên dưới để luyện trắc nghiệm có đáp án và giải thích chi tiết
              </p>
            </div>
          </div>
        </section>

        {lessons.length === 0 ? (
          <section className="rounded-xl border border-[#DDE2DC] bg-white p-12 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-[#9CA3AF]" />
            <p className="mt-3 text-base font-bold text-[#142018]">Chưa có bài học nào</p>
          </section>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {lessons.map((lesson, idx) => {
              const palette = TILE_PALETTES[idx % TILE_PALETTES.length];
              return (
                <motion.button
                  key={lesson.id}
                  type="button"
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 320,
                    damping: 25,
                    delay: Math.min(0.28, 0.03 * idx),
                  }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    playTapSound();
                    setSelectedLessonId(lesson.id);
                  }}
                  className={`gpu-layer app-tile group relative flex min-h-[186px] flex-col justify-between overflow-hidden rounded-2xl border-2 bg-gradient-to-br p-5 text-left text-white shadow-lg hover:shadow-2xl ${palette.bg} ${palette.border}`}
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
                    <h2 className="line-clamp-3 text-base font-bold leading-snug text-[#FFFDF2] sm:text-lg">
                      {lesson.title}
                    </h2>
                  </div>

                  <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-white/85">
                    <span>Ôn luyện trắc nghiệm</span>
                    <span className="shrink-0 font-mono font-bold text-[#FFE999]">
                      {lesson.questionCount ?? 0} câu →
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

  // ==================== LEVEL 2: LESSON READING & MULTIPLE-CHOICE PRACTICE ====================
  const answeredCount = Object.keys(sessionAnswered).length;
  const correctCount = Object.values(sessionAnswered).filter((x) => x.isCorrect).length;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#DDE2DC] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-bold text-[#142018] sm:text-lg">
              {currentLesson.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleStudied}
              className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE2DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#334139] hover:bg-[#F5F6F3]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {currentLesson.isStudied ? 'Đánh dấu chưa ôn' : 'Đánh dấu đã ôn'}
            </button>
            <button
              type="button"
              onClick={handleResetPractice}
              className="flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#334139] hover:bg-[#F5F6F3]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Làm lại
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#E7EDE9] pt-3 text-xs text-[#4B5B51]">
          <span className="tabular-nums">
            Tiến độ phiên ôn: {answeredCount}/{activeQuestions.length} câu (Đúng {correctCount})
          </span>
          <span aria-hidden="true">·</span>
          <span
            className={`inline-flex items-center gap-1 font-semibold ${
              currentLesson.isStudied ? 'text-[#15803D]' : 'text-[#9A7210]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {currentLesson.isStudied ? 'Đã hoàn thành ôn luyện' : 'Đang ôn luyện'}
          </span>
        </div>
      </section>

      {!currentQuestion ? (
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-10 text-center">
          <p className="text-base font-semibold text-[#142018]">
            Bài học này hiện chưa có câu hỏi ôn luyện.
          </p>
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
    </div>
  );
};
