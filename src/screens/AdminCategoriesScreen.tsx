import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Edit2, Plus, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import type { Category } from '../types/domain';

export const AdminCategoriesScreen: React.FC = () => {
  const { repo, categories, refreshData } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo) return;
    if (!name.trim()) {
      setFormError('Vui lòng nhập tên chủ đề.');
      return;
    }

    if (editing) {
      await repo.updateCategory(editing.id, name, description);
    } else {
      await repo.createCategory(name, description);
    }
    refreshData();
    setModalOpen(false);
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    if (!repo) return;
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const nextOrder = categories.map((c) => c.id);
    [nextOrder[index], nextOrder[targetIdx]] = [nextOrder[targetIdx], nextOrder[index]];
    await repo.reorderCategories(nextOrder);
    refreshData();
  };

  const handleConfirmDelete = async () => {
    if (!repo || !deleteTarget) return;
    await repo.deleteCategory(deleteTarget.id);
    setDeleteTarget(null);
    refreshData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#142018]">Quản lý Chủ đề học tập</h1>
          <p className="text-sm text-[#4B5B51]">
            Thêm, sửa, xóa và sắp xếp thứ tự hiển thị các chủ đề giáo dục chính trị
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#1B3B2B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#132A1E]"
        >
          <Plus className="h-4 w-4" />
          Thêm chủ đề mới
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#DDE2DC] bg-white">
        {categories.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#4B5B51]">
            Chưa có chủ đề nào. Nhấn &quot;Thêm chủ đề mới&quot; để khởi tạo.
          </div>
        ) : (
          <div className="divide-y divide-[#E7EDE9]">
            {categories.map((cat, idx) => (
              <div
                key={cat.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#4B5B51]">
                    <span className="font-mono font-bold tabular-nums text-[#1B3B2B]">
                      Thứ tự #{idx + 1}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{cat.lessonCount ?? 0} bài học</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{cat.questionCount ?? 0} câu hỏi</span>
                  </div>
                  <h2 className="text-base font-bold text-[#142018]">{cat.name}</h2>
                  {cat.description && (
                    <p className="text-sm text-[#4B5B51]">{cat.description}</p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    className="rounded-lg border border-[#DDE2DC] p-2 text-[#334139] hover:bg-[#F5F6F3] disabled:opacity-30"
                    title="Chuyển lên"
                    aria-label="Chuyển chủ đề lên"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    className="rounded-lg border border-[#DDE2DC] p-2 text-[#334139] hover:bg-[#F5F6F3] disabled:opacity-30"
                    title="Chuyển xuống"
                    aria-label="Chuyển chủ đề xuống"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDE2DC] px-3 py-2 text-xs font-semibold text-[#1B3B2B] hover:bg-[#E7EDE9]"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Sửa
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1E15]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#DDE2DC] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E7EDE9] pb-4">
              <h3 className="text-lg font-bold text-[#142018]">
                {editing ? 'Chỉnh sửa chủ đề' : 'Thêm chủ đề mới'}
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
                  Tên chủ đề <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nhập tên chủ đề chính trị..."
                  className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                  Mô tả tóm tắt
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mô tả mục tiêu, nội dung chính của chủ đề..."
                  className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none"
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
                  {editing ? 'Lưu thay đổi' : 'Thêm chủ đề'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xác nhận xóa chủ đề"
        danger
        message={`Xóa chủ đề "${deleteTarget?.name}" sẽ xóa toàn bộ ${
          deleteTarget?.lessonCount ?? 0
        } bài học và ${
          deleteTarget?.questionCount ?? 0
        } câu hỏi thuộc chủ đề này. Thao tác không thể hoàn tác.`}
        confirmLabel="Xóa chủ đề"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
