import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Edit2, Plus, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import type { Lesson } from '../types/domain';

export const AdminLessonsScreen: React.FC = () => {
  const { repo, categories, lessons, refreshData } = useApp();

  const [filterCatId, setFilterCatId] = useState<number>(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Lesson | null>(null);
  const [categoryId, setCategoryId] = useState<number>(0);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Lesson | null>(null);

  const visibleLessons = useMemo(() => {
    if (!filterCatId) return lessons;
    return lessons.filter((l) => l.categoryId === filterCatId);
  }, [lessons, filterCatId]);

  const openCreate = () => {
    setEditing(null);
    setCategoryId(filterCatId || categories[0]?.id || 0);
    setTitle('');
    setContent('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (lesson: Lesson) => {
    setEditing(lesson);
    setCategoryId(lesson.categoryId);
    setTitle(lesson.title);
    setContent(lesson.content);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo) return;
    if (!categoryId) {
      setFormError('Vui lòng chọn chủ đề cho bài học.');
      return;
    }
    if (!title.trim()) {
      setFormError('Vui lòng nhập tên bài học.');
      return;
    }

    if (editing) {
      await repo.updateLesson(editing.id, categoryId, title, content);
    } else {
      await repo.createLesson(categoryId, title, content);
    }
    refreshData();
    setModalOpen(false);
  };

  const handleMoveWithinCategory = async (lesson: Lesson, direction: -1 | 1) => {
    if (!repo) return;
    const sameCat = lessons.filter((l) => l.categoryId === lesson.categoryId);
    const idx = sameCat.findIndex((l) => l.id === lesson.id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= sameCat.length) return;
    const nextIds = sameCat.map((l) => l.id);
    [nextIds[idx], nextIds[targetIdx]] = [nextIds[targetIdx], nextIds[idx]];
    await repo.reorderLessons(nextIds);
    refreshData();
  };

  const handleConfirmDelete = async () => {
    if (!repo || !deleteTarget) return;
    await repo.deleteLesson(deleteTarget.id);
    setDeleteTarget(null);
    refreshData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#142018]">Quản lý Bài học chính trị</h1>
          <p className="text-sm text-[#4B5B51]">
            Soạn thảo nội dung bài giảng, gán vào chủ đề và sắp xếp thứ tự bài học
          </p>
        </div>

        <button
          type="button"
          disabled={categories.length === 0}
          onClick={openCreate}
          className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#1B3B2B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#132A1E] disabled:opacity-40"
        >
          <Plus className="h-4 w-4" />
          Thêm bài học mới
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#DDE2DC] bg-white p-4">
        <label className="text-xs font-semibold text-[#4B5B51]">Lọc theo chủ đề:</label>
        <select
          value={filterCatId}
          onChange={(e) => setFilterCatId(Number(e.target.value))}
          className="rounded-lg border border-[#CED6CE] bg-white px-3.5 py-2 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none"
        >
          <option value={0}>Tất cả chủ đề ({lessons.length} bài học)</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.lessonCount ?? 0} bài)
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#DDE2DC] bg-white">
        {visibleLessons.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#4B5B51]">
            Chưa có bài học nào phù hợp bộ lọc.
          </div>
        ) : (
          <div className="divide-y divide-[#E7EDE9]">
            {visibleLessons.map((lesson) => {
              const sameCat = lessons.filter((l) => l.categoryId === lesson.categoryId);
              const posInCat = sameCat.findIndex((l) => l.id === lesson.id);

              return (
                <div
                  key={lesson.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5B51]">
                      <span className="font-semibold text-[#1B3B2B]">{lesson.categoryName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">Bài #{posInCat + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {lesson.questionCount ?? 0} câu hỏi
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-[#142018]">{lesson.title}</h2>
                    <p className="line-clamp-2 text-sm text-[#4B5B51]">
                      {lesson.content || 'Chưa nhập nội dung bài học.'}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={posInCat <= 0}
                      onClick={() => handleMoveWithinCategory(lesson, -1)}
                      className="rounded-lg border border-[#DDE2DC] p-2 text-[#334139] hover:bg-[#F5F6F3] disabled:opacity-30"
                      title="Lên"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={posInCat >= sameCat.length - 1}
                      onClick={() => handleMoveWithinCategory(lesson, 1)}
                      className="rounded-lg border border-[#DDE2DC] p-2 text-[#334139] hover:bg-[#F5F6F3] disabled:opacity-30"
                      title="Xuống"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(lesson)}
                      className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE2DC] px-3 py-2 text-xs font-semibold text-[#1B3B2B] hover:bg-[#E7EDE9]"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Sửa bài
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(lesson)}
                      className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1E15]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#DDE2DC] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E7EDE9] pb-4">
              <h3 className="text-lg font-bold text-[#142018]">
                {editing ? 'Chỉnh sửa bài học' : 'Thêm bài học mới'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                  Thuộc chủ đề <span className="text-[#B91C1C]">*</span>
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#CED6CE] bg-white px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none"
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
                  Tên bài học <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Bài 1: Bản chất, truyền thống Quân đội nhân dân Việt Nam"
                  className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                  Nội dung bài học
                </label>
                <textarea
                  rows={8}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Nhập nội dung trọng tâm của bài học để học viên đọc trước khi ôn luyện..."
                  className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2.5 text-sm leading-relaxed text-[#142018] focus:border-[#1B3B2B] focus:outline-none"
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
                  {editing ? 'Lưu bài học' : 'Thêm bài học'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xác nhận xóa bài học"
        danger
        message={`Xóa bài học "${deleteTarget?.title}" sẽ xóa toàn bộ ${
          deleteTarget?.questionCount ?? 0
        } câu hỏi thuộc bài học này.`}
        confirmLabel="Xóa bài học"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
