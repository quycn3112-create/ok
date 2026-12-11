import React, { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardCheck, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { OptionLabel } from '../types/domain';
import { formatDateTimeVi, formatDurationVietnamese } from '../utils/formatters';

export const ExamResultScreen: React.FC = () => {
  const { repo, selectedResultId, examResults, setScreen } = useApp();
  const [filterMode, setFilterMode] = useState<'wrong' | 'all'>('wrong');

  const result = useMemo(() => {
    if (!repo) return null;
    const targetId = selectedResultId ?? examResults[0]?.id;
    if (!targetId) return null;
    return repo.getExamResultById(targetId);
  }, [repo, selectedResultId, examResults]);

  if (!result) {
    return (
      <div className="rounded-xl border border-[#DDE2DC] bg-white p-10 text-center">
        <p className="text-base font-semibold text-[#142018]">
          Chưa có kết quả bài kiểm tra nào để hiển thị.
        </p>
        <button
          type="button"
          onClick={() => setScreen('learner_exam')}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1B3B2B] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ClipboardCheck className="h-4 w-4" />
          Làm bài kiểm tra mới
        </button>
      </div>
    );
  }

  const wrongItems = (result.details ?? []).filter((d) => !d.isCorrect);
  const visibleDetails = filterMode === 'wrong' ? wrongItems : result.details ?? [];
  const passed = result.score100 >= 50;

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <section className="rounded-xl border border-[#DDE2DC] bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#E7EDE9] pb-6 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5B51]">
              <span className="font-semibold text-[#1B3B2B]">KẾT QUẢ KIỂM TRA</span>
              <span aria-hidden="true">·</span>
              <span>{formatDateTimeVi(result.submittedAt)}</span>
            </div>
            <h1 className="text-2xl font-bold text-[#142018]">{result.examTitle}</h1>
            <p className="text-sm text-[#334139]">
              Họ và tên:{' '}
              <strong className="font-semibold text-[#142018]">
                {result.userRank} {result.userFullName}
              </strong>{' '}
              · Đơn vị: {result.userUnit}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="rounded-xl border border-[#DDE2DC] bg-[#F5F6F3] px-6 py-4 text-center">
              <p className="text-xs font-medium text-[#4B5B51]">Điểm số (thang 100)</p>
              <p
                className={`mt-1 font-mono text-4xl font-bold tabular-nums ${
                  passed ? 'text-[#15803D]' : 'text-[#B91C1C]'
                }`}
              >
                {result.score100}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[#334139]">
                {passed ? 'Đạt yêu cầu' : 'Chưa đạt yêu cầu'}
              </p>
            </div>
          </div>
        </div>

        {/* Metrics grid */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
          <div className="rounded-lg bg-[#F5F6F3] p-4">
            <p className="text-xs text-[#4B5B51]">Tổng số câu hỏi</p>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#142018]">
              {result.totalQuestions}
            </p>
          </div>
          <div className="rounded-lg bg-[#F5F6F3] p-4">
            <p className="text-xs text-[#4B5B51]">Số câu đúng</p>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#15803D]">
              {result.correctCount}
            </p>
          </div>
          <div className="rounded-lg bg-[#F5F6F3] p-4">
            <p className="text-xs text-[#4B5B51]">Số câu sai</p>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#B91C1C]">
              {result.wrongCount}
            </p>
          </div>
          <div className="rounded-lg bg-[#F5F6F3] p-4">
            <p className="text-xs text-[#4B5B51]">Tỷ lệ trả lời đúng</p>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#1B3B2B]">
              {result.accuracyPercent}%
            </p>
          </div>
          <div className="col-span-2 rounded-lg bg-[#F5F6F3] p-4 sm:col-span-1">
            <p className="text-xs text-[#4B5B51]">Thời gian hoàn thành</p>
            <p className="mt-1 text-base font-bold tabular-nums text-[#142018]">
              {formatDurationVietnamese(result.elapsedSeconds)}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-[#F5F6F3] p-1">
            <button
              type="button"
              onClick={() => setFilterMode('wrong')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                filterMode === 'wrong'
                  ? 'bg-white text-[#142018] shadow-xs'
                  : 'text-[#4B5B51] hover:text-[#142018]'
              }`}
            >
              Câu trả lời sai ({wrongItems.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                filterMode === 'all'
                  ? 'bg-white text-[#142018] shadow-xs'
                  : 'text-[#4B5B51] hover:text-[#142018]'
              }`}
            >
              Toàn bộ bài thi ({result.details?.length ?? 0})
            </button>
          </div>
        </div>
      </section>

      {/* Detailed Answers Review */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#142018]">
          {filterMode === 'wrong'
            ? 'Danh sách câu trả lời sai và đáp án chính xác'
            : 'Chi tiết toàn bộ câu hỏi trong bài kiểm tra'}
        </h2>

        {visibleDetails.length === 0 ? (
          <div className="rounded-xl border border-[#15803D]/30 bg-emerald-50/50 p-8 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-[#15803D]" />
            <p className="mt-2 text-base font-bold text-[#15803D]">
              Tuyệt đối chính xác! Không có câu trả lời sai nào.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E7EDE9] overflow-hidden rounded-xl border border-[#DDE2DC] bg-white">
            {visibleDetails.map((d, idx) => (
              <div key={d.id} className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-base font-semibold text-[#142018]">
                    <span className="mr-2 font-mono text-sm text-[#4B5B51]">
                      #{idx + 1}
                    </span>
                    {d.questionText}
                  </h3>
                  {d.isCorrect ? (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#15803D]">
                      <CheckCircle2 className="h-4 w-4" />
                      Đúng
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#B91C1C]">
                      <XCircle className="h-4 w-4" />
                      Sai
                    </span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(['A', 'B', 'C', 'D'] as OptionLabel[]).map((label) => {
                    const isCorrectOpt = d.correctOption === label;
                    const isUserSelected = d.selectedOption === label;
                    let cls = 'border-[#E7EDE9] bg-[#FAFBFA] text-[#334139]';
                    if (isCorrectOpt) {
                      cls = 'border-[#15803D] bg-emerald-50 text-[#142018] font-medium';
                    } else if (isUserSelected && !d.isCorrect) {
                      cls = 'border-[#B91C1C] bg-red-50 text-[#B91C1C]';
                    }
                    return (
                      <div key={label} className={`rounded-lg border px-3.5 py-2.5 text-sm ${cls}`}>
                        <span className="mr-2 font-mono font-bold">{label}.</span>
                        {d.options[label]}
                        {isCorrectOpt && (
                          <span className="ml-2 text-xs font-semibold text-[#15803D]">
                            (Đáp án đúng)
                          </span>
                        )}
                        {isUserSelected && !isCorrectOpt && (
                          <span className="ml-2 text-xs font-semibold text-[#B91C1C]">
                            (Bạn đã chọn)
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!d.selectedOption && (
                  <p className="mt-2 text-xs font-medium text-[#B45309]">
                    Chưa chọn phương án trả lời trước khi hết giờ.
                  </p>
                )}

                {d.explanation && (
                  <p className="mt-3 text-sm leading-relaxed text-[#334139]">
                    <strong className="font-semibold text-[#142018]">Giải thích: </strong>
                    {d.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
