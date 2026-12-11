import React, { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const MILITARY_RANKS = [
  'Binh nhì',
  'Binh nhất',
  'Hạ sĩ',
  'Trung sĩ',
  'Thượng sĩ',
  'Thiếu úy QNCN',
  'Trung úy QNCN',
  'Thượng úy QNCN',
  'Đại úy QNCN',
  'Thiếu tá QNCN',
  'Trung tá QNCN',
  'Thượng tá QNCN',
  'Thiếu úy',
  'Trung úy',
  'Thượng úy',
  'Đại úy',
  'Thiếu tá',
  'Trung tá',
  'Thượng tá',
  'Đại tá',
  'Công nhân quốc phòng',
  'Viên chức quốc phòng',
];

export const OnboardingModal: React.FC = () => {
  const { repo, activeUser, showProfileModal, setShowProfileModal, refreshData } = useApp();
  const [fullName, setFullName] = useState('');
  const [rank, setRank] = useState('Trung úy');
  const [position, setPosition] = useState('');
  const [unit, setUnit] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (activeUser) {
      setFullName(activeUser.fullName);
      setRank(activeUser.rank);
      setPosition(activeUser.position);
      setUnit(activeUser.unit);
    } else {
      setFullName('');
      setRank('Thượng sĩ');
      setPosition('');
      setUnit('');
    }
    setError('');
  }, [activeUser, showProfileModal]);

  if (!showProfileModal) return null;

  const isFirstSetup = !activeUser;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo) return;
    if (!fullName.trim() || !rank.trim() || !position.trim() || !unit.trim()) {
      setError('Vui lòng điền đầy đủ Họ và tên, Cấp bậc, Chức vụ và Đơn vị.');
      return;
    }

    setSaving(true);
    try {
      await repo.saveUserProfile({
        id: activeUser?.id,
        fullName,
        rank,
        position,
        unit,
      });
      refreshData();
      setShowProfileModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể lưu thông tin.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1E15]/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#DDE2DC] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E7EDE9] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#1B3B2B] text-[#D9B44A]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 id="profile-modal-title" className="text-lg font-bold text-[#142018]">
                {isFirstSetup ? 'Khai báo thông tin học viên' : 'Cập nhật hồ sơ học viên'}
              </h2>
              <p className="text-xs text-[#4B5B51]">
                Lưu trực tiếp trên thiết bị · Không yêu cầu kết nối Internet
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowProfileModal(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#142018]">
              Họ và tên <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ví dụ: Nguyễn Văn An"
              className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                Cấp bậc <span className="text-[#B91C1C]">*</span>
              </label>
              <select
                value={MILITARY_RANKS.includes(rank) ? rank : 'custom'}
                onChange={(e) => {
                  if (e.target.value !== 'custom') setRank(e.target.value);
                }}
                className="w-full rounded-lg border border-[#CED6CE] bg-white px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15"
              >
                {MILITARY_RANKS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#142018]">
                Chức vụ <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Ví dụ: Trung đội trưởng"
                className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#142018]">
              Đơn vị <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="Ví dụ: Đại đội 1, Tiểu đoàn 2"
              className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2.5 text-sm text-[#142018] focus:border-[#1B3B2B] focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/15"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-sm text-[#B91C1C]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowProfileModal(false)}
              className="whitespace-nowrap rounded-lg border border-[#DDE2DC] px-4 py-2 text-sm font-medium text-[#334139] hover:bg-[#F5F6F3]"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={saving}
              className="whitespace-nowrap rounded-lg bg-[#1B3B2B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#132A1E] disabled:opacity-60"
            >
              {saving ? 'Đang lưu...' : 'Lưu thông tin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
