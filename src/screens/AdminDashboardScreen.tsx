import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Database,
  FileSpreadsheet,
  FolderKanban,
  HelpCircle,
  PackageOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateTimeVi } from '../utils/formatters';

export const AdminDashboardScreen: React.FC = () => {
  const { stats, categories, examResults, setScreen } = useApp();

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <section className="rounded-xl border border-[#1B3B2B] bg-[#132A1E] p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#D9B44A]">
              CHẾ ĐỘ QUẢN TRỊ VIÊN · HỆ THỐNG OFFLINE
            </p>
            <h1 className="mt-1 text-2xl font-bold text-white">
              Quản lý nội dung học tập và phân phối dữ liệu
            </h1>
            <p className="mt-1 text-sm text-[#D8E2DC]">
              Biên soạn chủ đề, bài học, ngân hàng câu hỏi và đóng gói dữ liệu ZIP chuyển qua USB/Bluetooth.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setScreen('admin_backup')}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#D9B44A] px-4 py-2.5 text-sm font-semibold text-[#132A1E] transition hover:bg-[#e3c264]"
          >
            <PackageOpen className="h-4 w-4" />
            Xuất / Nhập gói ZIP
          </button>
        </div>
      </section>

      {/* 4-column Admin Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setScreen('admin_categories')}
          className="rounded-xl border border-[#DDE2DC] bg-white p-5 text-left transition hover:border-[#1B3B2B]"
        >
          <div className="flex items-center justify-between text-[#4B5B51]">
            <span className="text-xs font-medium">Chủ đề chính trị</span>
            <FolderKanban className="h-4 w-4 text-[#1B3B2B]" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#142018]">
            {stats.totalCategories}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#1B3B2B]">Quản lý chủ đề →</p>
        </button>

        <button
          type="button"
          onClick={() => setScreen('admin_lessons')}
          className="rounded-xl border border-[#DDE2DC] bg-white p-5 text-left transition hover:border-[#1B3B2B]"
        >
          <div className="flex items-center justify-between text-[#4B5B51]">
            <span className="text-xs font-medium">Tổng số bài học</span>
            <BookOpen className="h-4 w-4 text-[#1B3B2B]" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#142018]">
            {stats.totalLessons}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#1B3B2B]">Quản lý bài học →</p>
        </button>

        <button
          type="button"
          onClick={() => setScreen('admin_questions')}
          className="rounded-xl border border-[#DDE2DC] bg-white p-5 text-left transition hover:border-[#1B3B2B]"
        >
          <div className="flex items-center justify-between text-[#4B5B51]">
            <span className="text-xs font-medium">Ngân hàng câu hỏi</span>
            <HelpCircle className="h-4 w-4 text-[#1B3B2B]" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#142018]">
            {stats.totalQuestions}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#1B3B2B]">Quản lý câu hỏi →</p>
        </button>

        <button
          type="button"
          onClick={() => setScreen('admin_backup')}
          className="rounded-xl border border-[#DDE2DC] bg-white p-5 text-left transition hover:border-[#1B3B2B]"
        >
          <div className="flex items-center justify-between text-[#4B5B51]">
            <span className="text-xs font-medium">Kết quả thi đã lưu</span>
            <Database className="h-4 w-4 text-[#1B3B2B]" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#142018]">
            {stats.totalExams}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#1B3B2B]">Sao lưu & Khôi phục →</p>
        </button>
      </section>

      {/* Two-Column Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#142018]">Phân bổ nội dung theo chủ đề</h2>
            <button
              type="button"
              onClick={() => setScreen('admin_questions')}
              className="flex items-center gap-1 text-xs font-semibold text-[#1B3B2B] hover:underline"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Nhập Excel / JSON
            </button>
          </div>

          <div className="divide-y divide-[#E7EDE9]">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-3">
                <div className="min-w-0 pr-4">
                  <p className="truncate text-sm font-semibold text-[#142018]">{c.name}</p>
                  <p className="text-xs text-[#6C7A71]">Thứ tự #{c.sortOrder}</p>
                </div>
                <div className="shrink-0 text-right font-mono text-xs tabular-nums text-[#334139]">
                  <span>{c.lessonCount ?? 0} bài</span>
                  <span className="mx-1.5 text-[#9AA59E]">·</span>
                  <span className="font-semibold text-[#1B3B2B]">
                    {c.questionCount ?? 0} câu
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[#DDE2DC] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#142018]">Quy trình phân phối dữ liệu Offline</h2>
            <button
              type="button"
              onClick={() => setScreen('admin_backup')}
              className="flex items-center gap-1 text-xs font-semibold text-[#1B3B2B] hover:underline"
            >
              Mở công cụ ZIP
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <ol className="space-y-3 text-sm text-[#334139]">
            <li className="flex gap-3">
              <span className="font-mono font-bold text-[#1B3B2B]">01.</span>
              <span>Xây dựng chủ đề, soạn bài học và nhập ngân hàng câu hỏi (thủ công hoặc từ Excel/JSON).</span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono font-bold text-[#1B3B2B]">02.</span>
              <span>Vào mục <strong>Cài đặt &amp; Sao lưu</strong> → nhấn <strong>Xuất gói dữ liệu ZIP</strong>.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono font-bold text-[#1B3B2B]">03.</span>
              <span>Chép tệp ZIP sang USB hoặc gửi qua Bluetooth tới máy Windows / Android khác.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-mono font-bold text-[#1B3B2B]">04.</span>
              <span>Trên máy nhận: mở chế độ Quản trị → <strong>Nhập gói dữ liệu ZIP</strong>, kiểm tra trước khi xác nhận cập nhật.</span>
            </li>
          </ol>

          {examResults.length > 0 && (
            <div className="mt-5 border-t border-[#E7EDE9] pt-4 text-xs text-[#4B5B51]">
              Lần kiểm tra gần nhất trên thiết bị:{' '}
              <strong className="text-[#142018]">{examResults[0].examTitle}</strong> (
              {formatDateTimeVi(examResults[0].submittedAt)})
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
