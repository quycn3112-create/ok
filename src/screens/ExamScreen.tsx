import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckSquare,
  Clock,
  Play,
  Send,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import type { ExamQuestionItem, OptionLabel } from '../types/domain';
import { buildExamQuestionItems, formatCountdown } from '../utils/formatters';
import { playTapSound } from '../utils/soundEffects';

const FIXED_QUESTION_COUNT = 30;
const FIXED_DURATION_MINUTES = 45;
const RECENT_QIDS_STORAGE_KEY = 'sotay_recent_exam_question_ids_v1';

function readRecentQuestionIds(): number[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_QIDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n): n is number => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

function saveRecentQuestionIds(ids: number[], totalBankSize: number): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = readRecentQuestionIds();
    const combined = [...existing, ...ids];
    // Keep cycling through all unseen questions before repeating, and always exclude at least the latest exam
    const unique = Array.from(new Set(combined));
    const nextStored =
      unique.length >= totalBankSize ? ids : unique.slice(-Math.max(ids.length, totalBankSize - ids.length));
    window.localStorage.setItem(RECENT_QIDS_STORAGE_KEY, JSON.stringify(nextStored));
  } catch {
    // ignore storage failures
  }
}

export const ExamScreen: React.FC = () => {
  const {
    repo,
    lessons,
    questions,
    activeUser,
    setScreen,
    setSelectedResultId,
    setActiveExamScope,
    activeExamInProgress,
    setActiveExamInProgress,
    examBackSignal,
    refreshData,
  } = useApp();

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

  // Listen to top-bar "Hủy bài thi" signal
  useEffect(() => {
    if (examBackSignal !== lastBackSignalRef.current) {
      lastBackSignalRef.current = examBackSignal;
      if (activeExamInProgress) {
        setConfirmCancelOpen(true);
      }
    }
  }, [examBackSignal, activeExamInProgress]);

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

      const totalAllowedSeconds = FIXED_DURATION_MINUTES * 60;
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
          mode: 'mixed',
          durationMinutes: FIXED_DURATION_MINUTES,
          shuffleQuestions: true,
          shuffleAnswers: true,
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
      remainingSeconds,
      examItems,
      answersMap,
      examTitle,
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

  const handleStartExam = async () => {
    if (!repo || questions.length === 0) return;

    playTapSound();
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

    const effectiveCount = Math.min(FIXED_QUESTION_COUNT, questions.length);
    const recentIds = readRecentQuestionIds();
    const built = buildExamQuestionItems(
      questions,
      effectiveCount,
      true,
      true,
      true,
      recentIds
    );

    saveRecentQuestionIds(
      built.map((item) => item.question.id),
      questions.length
    );

    const title = `Kiểm tra giáo dục chính trị (${effectiveCount} câu ngẫu nhiên · ${FIXED_DURATION_MINUTES} phút)`;
    setActiveExamScope({ mode: 'mixed' });
    setExamTitle(title);
    setExamItems(built);
    setCurrentIdx(0);
    setAnswersMap({});
    setRemainingSeconds(FIXED_DURATION_MINUTES * 60);
    setStartedAtIso(new Date().toISOString());
    setActiveExamInProgress(true);
  };

  // ==================== VIEW 1: FIXED 30 QUESTIONS / 45 MINUTES RANDOM EXAM START ====================
  if (!activeExamInProgress) {
    const effectiveCount = Math.min(FIXED_QUESTION_COUNT, questions.length);

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="overflow-hidden rounded-2xl border-2 border-[#C8A446] bg-white shadow-lg">
          <div className="bg-gradient-to-r from-[#7F1D1D] via-[#9E1616] to-[#1B3B2B] px-5 py-6 text-center text-white sm:px-8 sm:py-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#F2C94C] bg-black/20 text-[#FFE999] shadow-md">
              <Sparkles className="h-7 w-7" />
            </div>
            <h1 className="mt-3 text-xl font-extrabold tracking-wide text-[#FFFDF2] sm:text-2xl">
              KIỂM TRA GIÁO DỤC CHÍNH TRỊ
            </h1>
            <p className="mt-1.5 text-xs text-[#FDE68A] sm:text-sm">
              Đề kiểm tra trộn ngẫu nhiên từ toàn bộ {lessons.length} bài học ({questions.length} câu hỏi)
            </p>
          </div>

          <div className="space-y-6 p-5 sm:p-8">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="rounded-xl border border-[#DDE2DC] bg-[#F8FAF8] p-4 text-center">
                <p className="text-xs font-semibold text-[#4B5B51] uppercase">Số lượng câu hỏi</p>
                <p className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-[#991B1B] sm:text-3xl">
                  {effectiveCount} câu
                </p>
                <p className="mt-1 text-xs text-[#4B5B51]">Trộn ngẫu nhiên từ {lessons.length} bài</p>
              </div>

              <div className="rounded-xl border border-[#DDE2DC] bg-[#F8FAF8] p-4 text-center">
                <p className="text-xs font-semibold text-[#4B5B51] uppercase">Thời gian làm bài</p>
                <p className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-[#1B3B2B] sm:text-3xl">
                  {FIXED_DURATION_MINUTES} phút
                </p>
                <p className="mt-1 text-xs text-[#4B5B51]">Tự động nộp bài khi hết giờ</p>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-[#E7EDE9] bg-[#FAFBFA] p-4 text-sm text-[#25332A]">
              <div className="flex items-start gap-2.5">
                <Shuffle className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
                <span>
                  Mỗi lần bắt đầu kiểm tra, hệ thống tự động tạo bộ <strong>{effectiveCount} câu hỏi ngẫu nhiên khác nhau</strong> phân bổ đều từ các bài học.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3B2B]" />
                <span>
                  Thứ tự câu hỏi và các phương án trả lời <strong>A, B, C, D</strong> được xáo trộn tự động; không hiển thị đáp án trong quá trình làm bài.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                <span>
                  Hệ thống tự động chấm điểm theo thang 100 và lưu vào mục <strong>6. Lưu trữ kết quả</strong> ngay sau khi nộp bài.
                </span>
              </div>
            </div>

            {questions.length === 0 && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-[#B45309]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                Ngân hàng câu hỏi hiện chưa sẵn sàng.
              </div>
            )}

            <button
              type="button"
              disabled={questions.length === 0}
              onClick={handleStartExam}
              className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#8B1111] via-[#A61717] to-[#8B1111] px-6 py-3.5 text-base font-bold text-[#FFFDF2] shadow-lg transition hover:brightness-110 disabled:opacity-40"
            >
              <Play className="h-5 w-5" />
              Bắt đầu kiểm tra ({effectiveCount} câu · {FIXED_DURATION_MINUTES} phút)
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ==================== VIEW 2: ACTIVE EXAM WORKSPACE ====================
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
            onClick={() => {
              playTapSound();
              setConfirmSubmitOpen(true);
            }}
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
                    onClick={() => {
                      playTapSound();
                      setAnswersMap((prev) => ({
                        ...prev,
                        [currentItem.question.id]: opt.displayLabel,
                      }));
                    }}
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
                onClick={() => {
                  playTapSound();
                  setCurrentIdx((i) => i - 1);
                }}
                className="flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#DDE2DC] bg-white px-4 py-2 text-sm font-semibold text-[#334139] hover:bg-[#F5F6F3] disabled:opacity-40 sm:flex-initial"
              >
                <ArrowLeft className="h-4 w-4" />
                Câu trước
              </button>

              <button
                type="button"
                disabled={currentIdx >= examItems.length - 1}
                onClick={() => {
                  playTapSound();
                  setCurrentIdx((i) => i + 1);
                }}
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
                    onClick={() => {
                      playTapSound();
                      setCurrentIdx(idx);
                    }}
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
                onClick={() => {
                  playTapSound();
                  setConfirmSubmitOpen(true);
                }}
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
          setActiveExamScope(null);
        }}
        onCancel={() => setConfirmCancelOpen(false)}
      />
    </div>
  );
};
