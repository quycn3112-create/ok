import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Calendar,
  ClipboardCheck,
  Clock,
  Eye,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateTimeVi, formatDurationVietnamese } from '../utils/formatters';

export const HistoryScreen: React.FC = () => {
  const { examResults, stats, setSelectedResultId, setScreen } = useApp();

  const chartData = useMemo(() => {
    return [...examResults].slice(0, 12).reverse();
  }, [examResults]);

  return (
    <div className="space-y-6">
      {/* Statistics Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#DDE2DC] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5B51]">Tổng số lần làm bài</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#142018]">
            {stats.totalExams}
          </p>
        </div>

        <div className="rounded-xl border border-[#DDE2DC] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5B51]">Điểm trung bình</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#1B3B2B]">
            {stats.averageScore}
            <span className="text-base font-medium text-[#6C7A71]">/100</span>
          </p>
        </div>

        <div className="rounded-xl border border-[#DDE2DC] bg-white p-5">
          <p className="text-xs font-medium text-[#4B5B51]">Điểm cao nhất đạt được</p>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#9A7210]">
            {stats.highestScore}
            <span className="text-base font-medium text-[#6C7A71]">/100</span>
          </p>
        </div>
      </section>

      {/* Progress Trend Chart */}
      {chartData.length > 0 && (
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-[#142018]">
                <TrendingUp className="h-4 w-4 text-[#1B3B2B]" />
                Biểu đồ tiến bộ học tập (12 lần thi gần nhất)
              </h2>
              <p className="text-xs text-[#4B5B51]">
                Nhấn vào từng cột điểm để xem lại chi tiết bài làm
              </p>
            </div>
          </div>

          <div className="flex h-44 items-end gap-3 border-b border-[#E7EDE9] px-2 pt-4 pb-2">
            {chartData.map((r, i) => {
              const barHeight = Math.max(8, Math.round((r.score100 / 100) * 130));
              const passed = r.score100 >= 50;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setSelectedResultId(r.id);
                    setScreen('learner_result');
                  }}
                  className="group flex flex-1 flex-col items-center justify-end gap-1.5"
                  title={`${r.examTitle}: ${r.score100}/100`}
                >
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#142018]">
                    {r.score100}
                  </span>
                  <div
                    className={`w-full max-w-[44px] rounded-t-md transition group-hover:opacity-85 ${
                      passed ? 'bg-[#1B3B2B]' : 'bg-[#B91C1C]'
                    }`}
                    style={{ height: `${barHeight}px` }}
                  />
                  <span className="font-mono text-[11px] tabular-nums text-[#6C7A71]">
                    #{i + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Result Cards Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#DDE2DC] bg-white px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-[#142018] sm:text-lg">
              5. Kết quả kiểm tra đã lưu ({examResults.length})
            </h2>
            <p className="text-xs text-[#4B5B51]">
              Chọn một ô kết quả bên dưới để xem chi tiết đáp án đúng và các câu sai
            </p>
          </div>
          <button
            type="button"
            onClick={() => setScreen('learner_exam')}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#991B1B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#7F1D1D]"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            Làm bài kiểm tra mới
          </button>
        </div>

        {examResults.length === 0 ? (
          <div className="rounded-xl border border-[#DDE2DC] bg-white p-12 text-center">
            <Award className="mx-auto h-10 w-10 text-[#9CA3AF]" />
            <p className="mt-3 text-base font-bold text-[#142018]">
              Chưa có kết quả bài kiểm tra nào được lưu
            </p>
            <p className="mt-1 text-sm text-[#4B5B51]">
              Hãy vào mục 2. Kiểm tra theo các bài để làm bài kiểm tra và lưu kết quả tại đây.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {examResults.map((res, idx) => {
              const passed = res.score100 >= 50;
              return (
                <motion.button
                  key={res.id}
                  type="button"
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.28, delay: 0.04 * idx }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setSelectedResultId(res.id);
                    setScreen('learner_result');
                  }}
                  className={`group relative flex min-h-[196px] flex-col justify-between overflow-hidden rounded-2xl border-2 p-5 text-left text-white shadow-lg transition-shadow hover:shadow-2xl ${
                    passed
                      ? 'border-[#F2C94C] bg-gradient-to-br from-[#14532D] via-[#166534] to-[#0F2D1E]'
                      : 'border-[#FDE68A] bg-gradient-to-br from-[#92400E] via-[#B45309] to-[#78350F]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-150"
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFE999] px-2.5 py-1 font-mono text-xs font-extrabold text-[#142018] shadow-sm">
                      {res.score100}/100 điểm
                    </span>
                    <span className="rounded-lg bg-black/25 px-2.5 py-1 text-[11px] font-semibold text-[#FFFDF2]">
                      {passed ? 'Đạt yêu cầu' : 'Chưa đạt'}
                    </span>
                  </div>

                  <div className="relative z-10 my-3">
                    <h3 className="line-clamp-2 text-base font-bold leading-snug text-[#FFFDF2] sm:text-lg">
                      {res.examTitle}
                    </h3>
                    <p className="mt-1 truncate text-xs text-white/85">
                      {res.userRank} {res.userFullName} · {res.userUnit}
                    </p>
                  </div>

                  <div className="relative z-10 space-y-1.5 border-t border-white/15 pt-3 text-xs text-white/85">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDateTimeVi(res.submittedAt)}
                      </span>
                      <span className="font-mono font-bold text-[#FFE999]">
                        Đúng {res.correctCount}/{res.totalQuestions}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-white/75">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDurationVietnamese(res.elapsedSeconds)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#FFE999]">
                        <Eye className="h-3.5 w-3.5" />
                        Xem chi tiết
                      </span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
