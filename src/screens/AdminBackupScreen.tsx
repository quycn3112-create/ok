import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  KeyRound,
  Package,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useApp } from '../context/AppContext';
import {
  downloadBlob,
  exportPackageAsZip,
  inspectZipPackage,
} from '../services/dataTransferService';
import type { ZipPackagePreview } from '../types/domain';
import { formatDateTimeVi } from '../utils/formatters';

export const AdminBackupScreen: React.FC = () => {
  const { repo, unitTitle, stats, refreshData } = useApp();

  const zipInputRef = useRef<HTMLInputElement>(null);
  const sqliteInputRef = useRef<HTMLInputElement>(null);

  const [zipPreview, setZipPreview] = useState<ZipPackagePreview | null>(null);
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace');

  const [sqliteBytesPending, setSqliteBytesPending] = useState<Uint8Array | null>(null);
  const [sqliteFileName, setSqliteFileName] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [unitInput, setUnitInput] = useState(unitTitle);

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleExportZip = async () => {
    if (!repo) return;
    const pkg = repo.exportContentPackage();
    await exportPackageAsZip(pkg);
    setFeedback({
      type: 'success',
      text: `Đã xuất gói dữ liệu ZIP (${pkg.categories.length} chủ đề, ${pkg.lessons.length} bài học, ${pkg.questions.length} câu hỏi).`,
    });
  };

  const handleSelectZip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const preview = await inspectZipPackage(file);
    setZipPreview(preview);
  };

  const handleConfirmZipImport = async () => {
    if (!repo || !zipPreview?.valid || !zipPreview.payload) return;
    await repo.importContentPackage(zipPreview.payload, importMode);
    refreshData();
    setZipPreview(null);
    setFeedback({
      type: 'success',
      text:
        importMode === 'replace'
          ? 'Đã thay thế toàn bộ dữ liệu học tập từ gói ZIP.'
          : 'Đã gộp thêm nội dung từ gói ZIP vào dữ liệu hiện có.',
    });
  };

  const handleBackupSqlite = () => {
    if (!repo) return;
    const bytes = repo.exportRawSqliteBytes();
    const copy = new Uint8Array(bytes);
    const blob = new Blob([copy.buffer], { type: 'application/x-sqlite3' });
    const dateTag = new Date().toISOString().slice(0, 10);
    downloadBlob(blob, `sao-luu-chinh-tri-${dateTag}.sqlite`);
    setFeedback({
      type: 'success',
      text: 'Đã xuất tệp sao lưu cơ sở dữ liệu SQLite (.sqlite).',
    });
  };

  const handleSelectSqliteRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const buf = await file.arrayBuffer();
    setSqliteBytesPending(new Uint8Array(buf));
    setSqliteFileName(file.name);
  };

  const handleConfirmSqliteRestore = async () => {
    if (!repo || !sqliteBytesPending) return;
    const res = await repo.validateAndRestoreRawSqlite(sqliteBytesPending);
    setSqliteBytesPending(null);
    if (res.valid) {
      refreshData();
      setFeedback({
        type: 'success',
        text: `Khôi phục thành công (${res.counts?.categories} chủ đề, ${res.counts?.lessons} bài học, ${res.counts?.questions} câu hỏi, ${res.counts?.results} kết quả thi).`,
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error ?? 'Không thể khôi phục tệp sao lưu.',
      });
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo) return;
    if (newPassword.length < 4) {
      setFeedback({ type: 'error', text: 'Mật khẩu quản trị phải có ít nhất 4 ký tự.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({ type: 'error', text: 'Xác nhận mật khẩu không trùng khớp.' });
      return;
    }
    await repo.updateAdminPassword(newPassword);
    setNewPassword('');
    setConfirmPassword('');
    setFeedback({ type: 'success', text: 'Đã cập nhật mật khẩu Quản trị viên.' });
  };

  const handleSaveUnitTitle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo || !unitInput.trim()) return;
    await repo.setSetting('unit_title', unitInput.trim());
    refreshData();
    setFeedback({ type: 'success', text: 'Đã lưu tên đơn vị hiển thị.' });
  };

  const handleResetSampleData = async () => {
    if (!repo) return;
    await repo.seedSampleData();
    refreshData();
    setConfirmResetOpen(false);
    setFeedback({
      type: 'success',
      text: 'Đã khôi phục bộ dữ liệu mẫu chuẩn giáo dục chính trị.',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#142018]">Cài đặt &amp; Sao lưu dữ liệu Offline</h1>
        <p className="text-sm text-[#4B5B51]">
          Đóng gói phân phối qua USB/Bluetooth, sao lưu SQLite và quản lý mật khẩu Quản trị
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'success'
              ? 'border-[#15803D]/30 bg-emerald-50 text-[#15803D]'
              : 'border-[#B91C1C]/30 bg-red-50 text-[#B91C1C]'
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            {feedback.text}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Offline Distribution ZIP Package */}
      <section className="rounded-xl border border-[#DDE2DC] bg-white p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1B3B2B] text-[#D9B44A]">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#142018]">
              Gói phân phối nội dung Offline (ZIP)
            </h2>
            <p className="mt-1 text-sm text-[#4B5B51]">
              Máy quản trị xuất toàn bộ Chủ đề, Bài học và Ngân hàng câu hỏi thành 1 tệp ZIP duy nhất để chép qua USB/Bluetooth sang các máy Windows và Android khác.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportZip}
            className="flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#1B3B2B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#132A1E]"
          >
            <Download className="h-4 w-4" />
            Xuất gói dữ liệu ZIP
          </button>

          <button
            type="button"
            onClick={() => zipInputRef.current?.click()}
            className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#1B3B2B] bg-white px-4 py-2.5 text-sm font-semibold text-[#1B3B2B] hover:bg-[#E7EDE9]"
          >
            <Upload className="h-4 w-4" />
            Nhập gói dữ liệu ZIP
          </button>
          <input
            ref={zipInputRef}
            type="file"
            accept=".zip"
            onChange={handleSelectZip}
            className="hidden"
          />
        </div>
      </section>

      {/* Raw SQLite Backup & Restore */}
      <section className="rounded-xl border border-[#DDE2DC] bg-white p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F5F6F3] text-[#1B3B2B]">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#142018]">
              Sao lưu &amp; Khôi phục toàn bộ cơ sở dữ liệu SQLite
            </h2>
            <p className="mt-1 text-sm text-[#4B5B51]">
              Bao gồm toàn bộ nội dung bài học, ngân hàng câu hỏi, hồ sơ học viên và lịch sử kết quả thi ({stats.totalExams} bài thi đã lưu).
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleBackupSqlite}
            className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#DDE2DC] bg-[#F5F6F3] px-4 py-2.5 text-sm font-semibold text-[#142018] hover:bg-[#E7EDE9]"
          >
            <Download className="h-4 w-4" />
            Sao lưu toàn bộ dữ liệu (.sqlite)
          </button>

          <button
            type="button"
            onClick={() => sqliteInputRef.current?.click()}
            className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#DDE2DC] bg-white px-4 py-2.5 text-sm font-semibold text-[#334139] hover:bg-[#F5F6F3]"
          >
            <Upload className="h-4 w-4" />
            Khôi phục dữ liệu (.sqlite)
          </button>
          <input
            ref={sqliteInputRef}
            type="file"
            accept=".sqlite,.db"
            onChange={handleSelectSqliteRestore}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-[#9A7210] hover:bg-amber-100"
          >
            <RefreshCw className="h-4 w-4" />
            Nạp lại bộ dữ liệu mẫu
          </button>
        </div>
      </section>

      {/* Admin Security & Unit Title */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#1B3B2B]" />
            <h2 className="text-base font-bold text-[#142018]">Đổi mật khẩu Quản trị viên</h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                Mật khẩu mới
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Ít nhất 4 ký tự"
                className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                Xác nhận mật khẩu mới
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#1B3B2B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#132A1E]"
            >
              Cập nhật mật khẩu
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-[#DDE2DC] bg-white p-6">
          <h2 className="mb-4 text-base font-bold text-[#142018]">Thông tin đơn vị lưu trữ</h2>
          <form onSubmit={handleSaveUnitTitle} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                Tên đơn vị / Tiêu đề gói dữ liệu
              </label>
              <input
                type="text"
                value={unitInput}
                onChange={(e) => setUnitInput(e.target.value)}
                className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg border border-[#1B3B2B] bg-white px-4 py-2 text-sm font-semibold text-[#1B3B2B] hover:bg-[#E7EDE9]"
            >
              Lưu tên đơn vị
            </button>
          </form>
        </section>
      </div>

      {/* ZIP Validation & Confirmation Modal */}
      {zipPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1E15]/65 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#DDE2DC] bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-[#142018]">
              Kiểm tra gói dữ liệu ZIP trước khi nhập
            </h3>

            {!zipPreview.valid ? (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-[#B91C1C]">
                <p className="font-bold">Gói dữ liệu không hợp lệ:</p>
                <ul className="mt-2 list-disc pl-5">
                  {zipPreview.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="rounded-lg border border-[#DDE2DC] bg-[#F5F6F3] p-4 text-sm">
                  <p className="font-semibold text-[#15803D]">
                    Gói dữ liệu hợp lệ · Sẵn sàng nhập
                  </p>
                  <div className="mt-2 space-y-1 text-xs text-[#334139]">
                    <p>Đơn vị biên soạn: {zipPreview.unitTitle}</p>
                    <p>Thời điểm xuất: {formatDateTimeVi(zipPreview.exportedAt)}</p>
                    <p className="font-mono tabular-nums">
                      Nội dung: {zipPreview.categoryCount} chủ đề · {zipPreview.lessonCount} bài học ·{' '}
                      {zipPreview.questionCount} câu hỏi
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <p className="font-semibold text-[#142018]">Chọn phương thức nhập:</p>
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#DDE2DC] p-3">
                    <input
                      type="radio"
                      name="zipImportMode"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                      className="mt-0.5 accent-[#1B3B2B]"
                    />
                    <div>
                      <p className="font-semibold text-[#142018]">
                        Thay thế toàn bộ nội dung học tập hiện tại
                      </p>
                      <p className="text-xs text-[#4B5B51]">
                        Ghi đè Chủ đề, Bài học, Câu hỏi cũ (giữ nguyên Lịch sử thi cá nhân).
                      </p>
                    </div>
                  </label>

                  <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#DDE2DC] p-3">
                    <input
                      type="radio"
                      name="zipImportMode"
                      checked={importMode === 'merge'}
                      onChange={() => setImportMode('merge')}
                      className="mt-0.5 accent-[#1B3B2B]"
                    />
                    <div>
                      <p className="font-semibold text-[#142018]">
                        Gộp thêm vào dữ liệu hiện có
                      </p>
                      <p className="text-xs text-[#4B5B51]">
                        Giữ nguyên dữ liệu hiện tại và bổ sung thêm nội dung từ gói ZIP.
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setZipPreview(null)}
                className="rounded-lg border border-[#DDE2DC] px-4 py-2 text-sm font-medium text-[#334139]"
              >
                Hủy bỏ
              </button>
              {zipPreview.valid && (
                <button
                  type="button"
                  onClick={handleConfirmZipImport}
                  className="rounded-lg bg-[#1B3B2B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#132A1E]"
                >
                  Xác nhận nhập dữ liệu
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(sqliteBytesPending)}
        title="Xác nhận khôi phục cơ sở dữ liệu SQLite"
        danger
        message={`Bạn chuẩn bị khôi phục toàn bộ cơ sở dữ liệu từ tệp "${sqliteFileName}". Toàn bộ dữ liệu hiện tại trên thiết bị sẽ bị thay thế sau khi kiểm tra tính hợp lệ.`}
        confirmLabel="Xác nhận khôi phục"
        onConfirm={handleConfirmSqliteRestore}
        onCancel={() => setSqliteBytesPending(null)}
      />

      <ConfirmDialog
        open={confirmResetOpen}
        title="Nạp lại bộ dữ liệu mẫu"
        danger
        message="Thao tác này sẽ thay thế Chủ đề, Bài học và Câu hỏi hiện tại bằng bộ dữ liệu mẫu chuẩn ban đầu. Bạn có chắc chắn muốn thực hiện?"
        confirmLabel="Nạp dữ liệu mẫu"
        onConfirm={handleResetSampleData}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
};
