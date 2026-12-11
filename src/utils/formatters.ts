import type { ExamQuestionItem, OptionLabel, Question, ShuffledOptionView } from '../types/domain';

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildExamQuestionItems(
  questions: Question[],
  count: number,
  shuffleQuestions: boolean,
  shuffleAnswers: boolean
): ExamQuestionItem[] {
  const pool = shuffleQuestions ? shuffleArray(questions) : [...questions];
  const selected = pool.slice(0, Math.min(count, pool.length));
  const labels: OptionLabel[] = ['A', 'B', 'C', 'D'];

  return selected.map((question) => {
    const orderedOrigLabels = shuffleAnswers ? shuffleArray(labels) : [...labels];
    const displayOptions: ShuffledOptionView[] = orderedOrigLabels.map((origLabel, idx) => ({
      displayLabel: labels[idx],
      originalLabel: origLabel,
      content: question.options[origLabel],
    }));

    return {
      question,
      displayOptions,
    };
  });
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationVietnamese(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  if (mins === 0) return `${secs} giây`;
  if (secs === 0) return `${mins} phút`;
  return `${mins} phút ${secs} giây`;
}

export function formatDateTimeVi(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
