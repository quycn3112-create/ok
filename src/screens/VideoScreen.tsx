import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Film,
  FolderPlus,
  Play,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { loadVideoBlobFromIDB, saveVideoBlobToIDB } from '../database/indexedDbStorage';
import type { VideoItem } from '../types/domain';

const VIDEO_TILE_PALETTES = [
  {
    bg: 'from-[#1E3A8A] via-[#1D4ED8] to-[#172554]',
    border: 'border-[#F2C94C]',
    badge: 'bg-[#EFF6FF] text-[#1E3A8A]',
  },
  {
    bg: 'from-[#14532D] via-[#166534] to-[#0F2D1E]',
    border: 'border-[#F2C94C]',
    badge: 'bg-[#FEF3C7] text-[#14532D]',
  },
  {
    bg: 'from-[#991B1B] via-[#B91C1C] to-[#7F1D1D]',
    border: 'border-[#F2C94C]',
    badge: 'bg-[#FEF2F2] text-[#991B1B]',
  },
  {
    bg: 'from-[#0F766E] via-[#0D9488] to-[#115E59]',
    border: 'border-[#FDE68A]',
    badge: 'bg-[#CCFBF1] text-[#115E59]',
  },
  {
    bg: 'from-[#312E81] via-[#3730A3] to-[#1E1B4B]',
    border: 'border-[#F2C94C]',
    badge: 'bg-[#EEF2FF] text-[#312E81]',
  },
  {
    bg: 'from-[#92400E] via-[#B45309] to-[#78350F]',
    border: 'border-[#FDE68A]',
    badge: 'bg-[#FFFBEB] text-[#92400E]',
  },
];

interface VideoScreenProps {
  embedded?: boolean;
}

export const VideoScreen: React.FC<VideoScreenProps> = ({ embedded = false }) => {
  const {
    repo,
    videos,
    categories,
    activeVideoId,
    setActiveVideoId,
    setScreen,
    refreshData,
  } = useApp();

  const [embeddedSelectedId, setEmbeddedSelectedId] = useState<number>(0);
  const currentSelectedId = embedded ? embeddedSelectedId : activeVideoId;
  const setCurrentSelectedId = embedded ? setEmbeddedSelectedId : setActiveVideoId;

  const [activeSrc, setActiveSrc] = useState<string>('');
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('');
  const [newDesc, setNewDesc] = useState<string>('');
  const [uploading, setUploading] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!newCategory && categories.length > 0) {
      setNewCategory(categories[0].name);
    }
  }, [categories, newCategory]);

  const activeVideo: VideoItem | undefined =
    currentSelectedId > 0 ? videos.find((v) => v.id === currentSelectedId) : undefined;

  useEffect(() => {
    let cancelled = false;

    const cleanupObjectUrl = () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };

    if (!activeVideo) {
      cleanupObjectUrl();
      setActiveSrc('');
      return () => cleanupObjectUrl();
    }

    if (activeVideo.sourceType === 'builtin') {
      cleanupObjectUrl();
      setActiveSrc(activeVideo.sourceUrl);
      return () => cleanupObjectUrl();
    }

    if (activeVideo.blobKey) {
      loadVideoBlobFromIDB(activeVideo.blobKey).then((blob) => {
        if (cancelled) return;
        cleanupObjectUrl();
        if (blob) {
          const url = URL.createObjectURL(blob);
          objectUrlRef.current = url;
          setActiveSrc(url);
        } else {
          setActiveSrc('');
        }
      });
    }

    return () => {
      cancelled = true;
      cleanupObjectUrl();
    };
  }, [activeVideo]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, activeSrc]);

  const handleImportLocalVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !repo) return;

    setUploading(true);
    setStatusMessage('');
    try {
      const blobKey = `vid_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      await saveVideoBlobToIDB(blobKey, file);

      const defaultTitle = file.name.replace(/\.[^/.]+$/, '');
      const title = newTitle.trim() || defaultTitle;
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);

      const insertedId = await repo.addLocalVideo({
        title,
        categoryName: newCategory || 'Video đơn vị bổ sung',
        description:
          newDesc.trim() || `Tệp video lưu ngoại tuyến trên thiết bị (${sizeMb} MB).`,
        durationLabel: `${sizeMb} MB`,
        blobKey,
      });

      refreshData();
      setCurrentSelectedId(insertedId);
      setNewTitle('');
      setNewDesc('');
      setShowAddForm(false);
      setStatusMessage(`Đã thêm video "${title}" vào kho lưu trữ offline.`);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? `Không thể lưu video: ${err.message}` : 'Không thể lưu video.'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteVideo = async (vid: VideoItem) => {
    if (!repo) return;
    await repo.deleteVideo(vid.id);
    if (currentSelectedId === vid.id) {
      setCurrentSelectedId(0);
    }
    refreshData();
    setStatusMessage(`Đã xóa video "${vid.title}" khỏi danh sách.`);
  };

  // ==================== VIEW 1: VIDEO TILES GRID ====================
  if (!activeVideo) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-lg font-bold text-[#142018] sm:text-xl">
                4. Xem video bổ trợ
              </h1>
              <p className="text-xs text-[#4B5B51]">
                Chọn một ô video bên dưới để phát toàn màn hình offline hoặc nạp thêm tệp video (.mp4, .webm, .mov) từ máy tính
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1E3A8A]"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                Thêm video từ máy tính
              </button>
              {!embedded && (
                <button
                  type="button"
                  onClick={() => setScreen('editor_hub')}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#312E81] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1E1B4B]"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Quản lý (Mục 6)
                </button>
              )}
            </div>
          </div>
        </section>

        {statusMessage && (
          <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm font-medium text-[#166534]">
            {statusMessage}
          </div>
        )}

        {showAddForm && (
          <section className="rounded-xl border border-[#CBD5E1] bg-white p-5">
            <h2 className="text-base font-bold text-[#142018]">
              Nạp video bài giảng mới từ thiết bị (Lưu offline vào máy)
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                  Tiêu đề video (tùy chọn — để trống sẽ lấy tên tệp)
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ví dụ: Phóng sự truyền thống đơn vị..."
                  className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2 text-sm text-[#142018] focus:border-[#1E40AF] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                  Chủ đề liên quan
                </label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Nhận thức chính trị / Điều lệnh..."
                  className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2 text-sm text-[#142018] focus:border-[#1E40AF] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3">
              <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                Mô tả ngắn (tùy chọn)
              </label>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Nội dung tóm tắt hoặc ghi chú phục vụ học tập..."
                className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2 text-sm text-[#142018] focus:border-[#1E40AF] focus:outline-none"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/*"
                onChange={handleImportLocalVideo}
                className="text-sm text-[#334139] file:mr-3 file:rounded-lg file:border-0 file:bg-[#1E40AF] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#1E3A8A]"
              />
              {uploading && (
                <span className="text-xs font-semibold text-[#1E40AF]">
                  Đang lưu video vào bộ nhớ offline...
                </span>
              )}
            </div>
          </section>
        )}

        {videos.length === 0 ? (
          <section className="rounded-xl border border-[#DDE2DC] bg-white p-12 text-center">
            <Film className="mx-auto h-10 w-10 text-[#9CA3AF]" />
            <p className="mt-3 text-base font-bold text-[#142018]">
              Chưa có video nào trong thư viện offline
            </p>
            <p className="mt-1 text-sm text-[#4B5B51]">
              Nhấn &quot;Thêm video từ máy tính&quot; để chọn tệp video bài giảng lưu vào máy.
            </p>
          </section>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((vid, idx) => {
              const palette = VIDEO_TILE_PALETTES[idx % VIDEO_TILE_PALETTES.length];
              return (
                <motion.div
                  key={vid.id}
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.04 * idx }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setCurrentSelectedId(vid.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setCurrentSelectedId(vid.id);
                    }
                  }}
                  className={`group relative flex min-h-[164px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border-2 bg-gradient-to-br p-4 text-left text-white shadow-lg transition-shadow hover:shadow-2xl sm:min-h-[200px] sm:p-5 ${palette.bg} ${palette.border}`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-150"
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold shadow-sm ${palette.badge}`}
                    >
                      <Film className="h-3.5 w-3.5" />
                      Video {idx + 1}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span className="rounded-lg bg-black/25 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#FFE999]">
                        {vid.durationLabel}
                      </span>
                      {vid.sourceType === 'local' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteVideo(vid);
                          }}
                          className="rounded-lg bg-black/30 p-1.5 text-red-200 transition hover:bg-red-700 hover:text-white"
                          title="Xóa video khỏi máy"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 my-3">
                    <h2 className="line-clamp-2 text-base font-bold leading-snug text-[#FFFDF2] sm:text-lg">
                      {vid.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs text-white/80">
                      {vid.description || 'Video phục vụ công tác học tập chính trị tại đơn vị.'}
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-white/85">
                    <span className="truncate pr-2">{vid.categoryName}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[#FFE999]">
                      <Play className="h-3.5 w-3.5" />
                      Xem video
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ==================== VIEW 2: FULL-WIDTH VIDEO THEATER ====================
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#DDE2DC] bg-white p-3 sm:p-6">
        {embedded && (
          <div className="mb-4">
            <button
              type="button"
              onClick={() => setCurrentSelectedId(0)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE2DC] bg-[#F5F6F3] px-3 py-1.5 text-xs font-semibold text-[#1B3B2B] hover:bg-[#E7EDE9]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Danh sách video
            </button>
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-[#142018] bg-black">
          {activeSrc ? (
            <video
              ref={videoRef}
              key={activeSrc}
              src={activeSrc}
              controls
              playsInline
              preload="metadata"
              className="aspect-video w-full bg-black"
            />
          ) : (
            <div className="flex aspect-video items-center justify-center text-sm text-white/75">
              Đang tải dữ liệu video offline...
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E7EDE9] pb-4">
          <div>
            <span className="text-xs font-semibold text-[#1E40AF]">
              {activeVideo.categoryName}
            </span>
            <h1 className="mt-0.5 text-xl font-bold text-[#142018]">
              {activeVideo.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-[#4B5B51]">Tốc độ:</span>
              {[1, 1.25, 1.5].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setPlaybackRate(rate)}
                  className={`min-h-[38px] rounded-md border px-3 py-1 font-mono text-xs font-semibold ${
                    playbackRate === rate
                      ? 'border-[#1E40AF] bg-[#1E40AF] text-white'
                      : 'border-[#DDE2DC] bg-[#F5F6F3] text-[#334139] hover:bg-[#E7EDE9]'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            {activeVideo.sourceType === 'local' && (
              <button
                type="button"
                onClick={() => handleDeleteVideo(activeVideo)}
                className="flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Xóa khỏi máy
              </button>
            )}
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#4B5B51]">
          {activeVideo.description || 'Video phục vụ công tác học tập chính trị tại đơn vị.'}
        </p>
      </section>
    </div>
  );
};
