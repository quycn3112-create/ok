import type { ExamQuestionItem, OptionLabel, Question, ShuffledOptionView } from '../types/domain';

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickBalancedByLesson(pool: Question[], count: number): Question[] {
  if (count <= 0 || pool.length === 0) return [];
  const byLesson = new Map<number, Question[]>();
  for (const q of pool) {
    const bucket = byLesson.get(q.lessonId);
    if (bucket) {
      bucket.push(q);
    } else {
      byLesson.set(q.lessonId, [q]);
    }
  }

  const lessonQueues = shuffleArray(Array.from(byLesson.values())).map((bucket) =>
    shuffleArray(bucket)
  );
  const picked: Question[] = [];
  let round = 0;

  while (picked.length < count) {
    let addedInRound = false;
    const roundOrder = round === 0 ? lessonQueues : shuffleArray(lessonQueues);
    for (const queue of roundOrder) {
      if (picked.length >= count) break;
      const nextQuestion = queue.pop();
      if (nextQuestion) {
        picked.push(nextQuestion);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    round += 1;
  }

  return shuffleArray(picked);
}

export function buildExamQuestionItems(
  questions: Question[],
  count: number,
  shuffleQuestions: boolean,
  shuffleAnswers: boolean,
  balancedByLesson = false,
  excludeQuestionIds: number[] = []
): ExamQuestionItem[] {
  const targetCount = Math.max(0, Math.min(count, questions.length));
  let selected: Question[];

  if (balancedByLesson && shuffleQuestions && targetCount > 0) {
    if (excludeQuestionIds.length > 0) {
      const excludedSet = new Set(excludeQuestionIds);
      const freshPool = questions.filter((q) => !excludedSet.has(q.id));
      const pickedFresh = pickBalancedByLesson(freshPool, targetCount);

      if (pickedFresh.length < targetCount) {
        const alreadyPickedIds = new Set(pickedFresh.map((q) => q.id));
        const fallbackPool = questions.filter((q) => !alreadyPickedIds.has(q.id));
        const extra = pickBalancedByLesson(fallbackPool, targetCount - pickedFresh.length);
        selected = shuffleArray([...pickedFresh, ...extra]);
      } else {
        selected = pickedFresh;
      }
    } else {
      selected = pickBalancedByLesson(questions, targetCount);
    }
  } else {
    const pool = shuffleQuestions ? shuffleArray(questions) : [...questions];
    selected = pool.slice(0, targetCount);
  }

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
