import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  Edit2,
  FileSpreadsheet,
  FileText,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import {
  downloadExcelTemplate,
  downloadWordTemplate,
  exportQuestionsToExcel,
  exportQuestionsToJson,
  parseQuestionsImportFile,
} from '../services/dataTransferService';
import type { OptionLabel, Question, QuestionImportRow } from '../types/domain';

export const AdminQuestionsScreen: React.FC = () => {
  const { repo, categories, lessons, questions, refreshData } = useApp();

  const [search, setSearch] = useState('');
  const [filterCatId, setFilterCatId] = useState<number>(0);
  const [filterLessonId, setFilterLessonId] = useState<number>(0);

  // Add/Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Question | null>(null);
  const [qCategoryId, setQCategoryId] = useState<number>(0);
  const [qLessonId, setQLessonId] = useState<number>(0);
  const [qContent, setQContent] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOpt, setCorrectOpt] = useState<OptionLabel>('A');
  const [explanation, setExplanation] = useState('');
  const [difficulty, setDifficulty] = useState<Question['difficulty']>('Cơ bản');
  const [formError, setFormError] = useState('');

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<Question | null>(null);

  // Bulk import state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importPreview, setImportPreview] = useState<{
    rows: QuestionImportRow[];
    errors: string[];
    fileName: string;
  } | null>(null);
  const [fallbackCatId, setFallbackCatId] = useState<number>(0);
  const [fallbackLessonId, setFallbackLessonId] = useState<number>(0);
  const [statusNotice, setStatusNotice] = useState('');

  const filterLessonsList = useMemo(() => {
    if (!filterCatId) return lessons;
    return lessons.filter((l) => l.categoryId === filterCatId);
  }, [lessons, filterCatId]);

  const modalLessonsList = useMemo(
    () => lessons.filter((l) => l.categoryId === qCategoryId),
    [lessons, qCategoryId]
  );

  const filteredQuestions = useMemo(() => {
    const qTerm = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (filterCatId && q.categoryId !== filterCatId) return false;
      if (filterLessonId && q.lessonId !== filterLessonId) return false;
      if (
        qTerm &&
        !q.content.toLowerCase().includes(qTerm) &&
        !q.explanation.toLowerCase().includes(qTerm)
      ) {
        return false;
      }
      return true;
    });
  }, [questions, filterCatId, filterLessonId, search]);

  const openCreate = () => {
    const initCat = filterCatId || categories[0]?.id || 0;
    const catLessons = lessons.filter((l) => l.categoryId === initCat);
    const initLesson = filterLessonId || catLessons[0]?.id || 0;
    setEditing(null);
    setQCategoryId(initCat);
    setQLessonId(initLesson);
    setQContent('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectOpt('A');
    setExplanation('');
    setDifficulty('Cơ bản');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (q: Question) => {
    setEditing(q);
    setQCategoryId(q.categoryId);
    setQLessonId(q.lessonId);
    setQContent(q.content);
    setOptA(q.options.A);
    setOptB(q.options.B);
    setOptC(q.options.C);
    setOptD(q.options.D);
    setCorrectOpt(q.correctOption);
    setExplanation(q.explanation);
    setDifficulty(q.difficulty);
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo) return;
    if (!qCategoryId || !qLessonId) {
      setFormError('Vui lòng chọn Chủ đề và Bài học.');
      return;
    }
    if (!qContent.trim() || !optA.trim() || !optB.trim() || !optC.trim() || !optD.trim()) {
      setFormError('Vui lòng nhập đầy đủ nội dung câu hỏi và cả 4 phương án A, B, C, D.');
      return;
    }

    const payload = {
      categoryId: qCategoryId,
      lessonId: qLessonId,
      content: qContent,
      options: { A: optA, B: optB, C: optC, D: optD },
      correctOption: correctOpt,
      explanation,
      difficulty,
    };

    if (editing) {
      await repo.updateQuestion(editing.id, payload);
      setStatusNotice('Đã cập nhật câu hỏi vào SQLite.');
    } else {
      await repo.createQuestion(payload);
      setStatusNotice('Đã thêm câu hỏi mới vào ngân hàng.');
    }
    refreshData();
    setModalOpen(false);
  };

  const handleDuplicate = async (q: Question) => {
    if (!repo) return;
    await repo.duplicateQuestion(q.id);
    setStatusNotice('Đã sao chép câu hỏi thành công.');
    refreshData();
  };

  const handleConfirmDelete = async () => {
    if (!repo || !deleteTarget) return;
    await repo.deleteQuestion(deleteTarget.id);
    setDeleteTarget(null);
    setStatusNotice('Đã xóa câu hỏi.');
    refreshData();
  };

  const handlePickImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const parsed = await parseQuestionsImportFile(file);
    setFallbackCatId(categories[0]?.id ?? 0);
    setFallbackLessonId(lessons[0]?.id ?? 0);
    setImportPreview({
      rows: parsed.rows,
      errors: parsed.errors,
      fileName: file.name,
    });
  };

  const handleConfirmBulkImport = async () => {
    if (!repo || !importPreview || importPreview.rows.length === 0) return;
    const summary = await repo.bulkImportQuestions(
      importPreview.rows,
      fallbackCatId || undefined,
      fallbackLessonId || undefined
    );
    setImportPreview(null);
    refreshData();
    setStatusNotice(
      `Đã nhập ${summary.inserted} câu hỏi (${summary.createdCategories} chủ đề mới, ${summary.createdLessons} bài học mới).`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#142018]">Quản lý Ngân hàng Câu hỏi</h1>
          <p className="text-sm text-[#4B5B51]">
            Tìm kiếm, lọc theo bài học, sao chép hoặc nhập/xuất hàng loạt qua Word (.docx), Excel và JSON
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void downloadWordTemplate()}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE2DC] bg-white px-3 py-2 text-xs font-semibold text-[#334139] hover:bg-[#F5F6F3]"
          >
            <FileText className="h-3.5 w-3.5" />
            Tải mẫu Word
          </button>

          <button
            type="button"
            onClick={downloadExcelTemplate}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE2DC] bg-white px-3 py-2 text-xs font-semibold text-[#334139] hover:bg-[#F5F6F3]"
          >
            <Download className="h-3.5 w-3.5" />
            Tải mẫu Excel
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#1B3B2B] bg-white px-3.5 py-2 text-xs font-semibold text-[#1B3B2B] hover:bg-[#E7EDE9]"
          >
            <Upload className="h-3.5 w-3.5" />
            Nhập Word / Excel / JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".docx,.doc,.xlsx,.xls,.csv,.json"
            onChange={handlePickImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => exportQuestionsToExcel(filteredQuestions)}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE2DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#334139] hover:bg-[#F5F6F3]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Xuất Excel
          </button>

          <button
            type="button"
            onClick={() => exportQuestionsToJson(filteredQuestions)}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE2DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#334139] hover:bg-[#F5F6F3]"
          >
            <Download className="h-3.5 w-3.5" />
            Xuất JSON
          </button>

          <button
            type="button"
            disabled={lessons.length === 0}
            onClick={openCreate}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#1B3B2B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#132A1E] disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
            Thêm câu hỏi
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="flex items-center justify-between rounded-lg border border-[#15803D]/30 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-[#15803D]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {statusNotice}
          </span>
          <button
            type="button"
            onClick={() => setStatusNotice('')}
            className="text-xs underline"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#DDE2DC] bg-white p-4 md:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-[#6C7A71]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm nội dung câu hỏi..."
            className="w-full rounded-lg border border-[#CED6CE] py-2 pr-3.5 pl-9 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none"
          />
        </div>

        <select
          value={filterCatId}
          onChange={(e) => {
            setFilterCatId(Number(e.target.value));
            setFilterLessonId(0);
          }}
          className="rounded-lg border border-[#CED6CE] bg-white px-3.5 py-2 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none"
        >
          <option value={0}>Tất cả chủ đề</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={filterLessonId}
          onChange={(e) => setFilterLessonId(Number(e.target.value))}
          className="rounded-lg border border-[#CED6CE] bg-white px-3.5 py-2 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none"
        >
          <option value={0}>Tất cả bài học ({filteredQuestions.length} câu)</option>
          {filterLessonsList.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title}
            </option>
          ))}
        </select>
      </div>

      {/* Question List */}
      <div className="overflow-hidden rounded-xl border border-[#DDE2DC] bg-white">
        {filteredQuestions.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#4B5B51]">
            Không tìm thấy câu hỏi nào khớp điều kiện lọc.
          </div>
        ) : (
          <div className="divide-y divide-[#E7EDE9]">
            {filteredQuestions.map((q, idx) => (
              <div key={q.id} className="p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5B51]">
                      <span className="font-mono font-bold tabular-nums text-[#1B3B2B]">
                        #{idx + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#142018]">{q.categoryName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.lessonTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.difficulty}</span>
                    </div>

                    <h3 className="text-base font-semibold text-[#142018]">{q.content}</h3>

                    <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                      {(['A', 'B', 'C', 'D'] as OptionLabel[]).map((lbl) => (
                        <div
                          key={lbl}
                          className={`rounded-lg border px-3 py-2 text-xs ${
                            q.correctOption === lbl
                              ? 'border-[#15803D] bg-emerald-50/70 font-semibold text-[#15803D]'
                              : 'border-[#E7EDE9] bg-[#FAFBFA] text-[#334139]'
                          }`}
                        >
                          <span className="mr-1.5 font-mono font-bold">{lbl}.</span>
                          {q.options[lbl]}
                        </div>
                      ))}
                    </div>

                    {q.explanation && (
                      <p className="text-xs leading-relaxed text-[#4B5B51]">
                        <strong className="text-[#142018]">Giải thích:</strong> {q.explanation}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDuplicate(q)}
                      className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#DDE2DC] px-2.5 py-1.5 text-xs font-medium text-[#334139] hover:bg-[#F5F6F3]"
                      title="Sao chép câu hỏi"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Sao chép
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(q)}
                      className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#DDE2DC] px-2.5 py-1.5 text-xs font-semibold text-[#1B3B2B] hover:bg-[#E7EDE9]"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(q)}
                      className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Question Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1E15]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#DDE2DC] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E7EDE9] pb-4">
              <h3 className="text-lg font-bold text-[#142018]">
                {editing ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi mới'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                    Chủ đề <span className="text-[#B91C1C]">*</span>
                  </label>
                  <select
                    value={qCategoryId}
                    onChange={(e) => {
                      const nextCat = Number(e.target.value);
                      setQCategoryId(nextCat);
                      const firstL = lessons.find((l) => l.categoryId === nextCat);
                      setQLessonId(firstL?.id ?? 0);
                    }}
                    className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                    Bài học <span className="text-[#B91C1C]">*</span>
                  </label>
                  <select
                    value={qLessonId}
                    onChange={(e) => setQLessonId(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm"
                  >
                    {modalLessonsList.length === 0 ? (
                      <option value={0}>Chủ đề chưa có bài học</option>
                    ) : (
                      modalLessonsList.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.title}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                  Nội dung câu hỏi <span className="text-[#B91C1C]">*</span>
                </label>
                <textarea
                  rows={3}
                  value={qContent}
                  onChange={(e) => setQContent(e.target.value)}
                  className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#142018]">
                    Phương án A *
                  </label>
                  <input
                    type="text"
                    value={optA}
                    onChange={(e) => setOptA(e.target.value)}
                    className="w-full rounded-lg border border-[#CED6CE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#142018]">
                    Phương án B *
                  </label>
                  <input
                    type="text"
                    value={optB}
                    onChange={(e) => setOptB(e.target.value)}
                    className="w-full rounded-lg border border-[#CED6CE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#142018]">
                    Phương án C *
                  </label>
                  <input
                    type="text"
                    value={optC}
                    onChange={(e) => setOptC(e.target.value)}
                    className="w-full rounded-lg border border-[#CED6CE] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#142018]">
                    Phương án D *
                  </label>
                  <input
                    type="text"
                    value={optD}
                    onChange={(e) => setOptD(e.target.value)}
                    className="w-full rounded-lg border border-[#CED6CE] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                    Đáp án đúng
                  </label>
                  <select
                    value={correctOpt}
                    onChange={(e) => setCorrectOpt(e.target.value as OptionLabel)}
                    className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm font-semibold text-[#15803D]"
                  >
                    <option value="A">Phương án A</option>
                    <option value="B">Phương án B</option>
                    <option value="C">Phương án C</option>
                    <option value="D">Phương án D</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                    Mức độ
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as Question['difficulty'])}
                    className="w-full rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-sm"
                  >
                    <option value="Cơ bản">Cơ bản</option>
                    <option value="Trung bình">Trung bình</option>
                    <option value="Nâng cao">Nâng cao</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                  Giải thích đáp án
                </label>
                <textarea
                  rows={2}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Giải thích căn cứ lý luận hoặc điều lệnh để học viên nắm rõ..."
                  className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2 text-sm"
                />
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-[#B91C1C]">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#DDE2DC] px-4 py-2 text-sm font-medium text-[#334139]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1B3B2B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#132A1E]"
                >
                  {editing ? 'Cập nhật câu hỏi' : 'Lưu câu hỏi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import Preview Modal */}
      {importPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1E15]/65 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#DDE2DC] bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#142018]">
              Kiểm tra dữ liệu trước khi nhập hàng loạt
            </h3>
            <p className="mt-1 text-xs text-[#4B5B51]">Tệp: {importPreview.fileName}</p>

            <div className="mt-4 rounded-lg border border-[#DDE2DC] bg-[#F5F6F3] p-4 text-sm">
              <p>
                Số câu hỏi hợp lệ sẵn sàng nhập:{' '}
                <strong className="font-mono text-[#15803D]">
                  {importPreview.rows.length} câu
                </strong>
              </p>
              {importPreview.errors.length > 0 && (
                <div className="mt-2 space-y-1 text-xs text-[#B91C1C]">
                  <p className="font-semibold">
                    Phát hiện {importPreview.errors.length} dòng lỗi (sẽ bỏ qua):
                  </p>
                  <ul className="list-disc pl-4">
                    {importPreview.errors.slice(0, 5).map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {importPreview.rows.length > 0 && (
              <div className="mt-4 space-y-3">
                <p className="text-xs font-medium text-[#4B5B51]">
                  Nếu tệp không ghi tên Chủ đề / Bài học, gán mặc định vào:
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <select
                    value={fallbackCatId}
                    onChange={(e) => setFallbackCatId(Number(e.target.value))}
                    className="rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-xs"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={fallbackLessonId}
                    onChange={(e) => setFallbackLessonId(Number(e.target.value))}
                    className="rounded-lg border border-[#CED6CE] bg-white px-3 py-2 text-xs"
                  >
                    {lessons.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="rounded-lg border border-[#DDE2DC] px-4 py-2 text-sm font-medium text-[#334139]"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={importPreview.rows.length === 0}
                onClick={handleConfirmBulkImport}
                className="rounded-lg bg-[#1B3B2B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#132A1E] disabled:opacity-40"
              >
                Xác nhận nhập {importPreview.rows.length} câu hỏi
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xác nhận xóa câu hỏi"
        danger
        message="Bạn có chắc chắn muốn xóa câu hỏi này khỏi ngân hàng câu hỏi?"
        confirmLabel="Xóa câu hỏi"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
