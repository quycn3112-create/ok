import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Film, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { loadVideoBlobFromIDB } from '../database/indexedDbStorage';
import type { VideoItem } from '../types/domain';

const DANCE_TILE_PALETTES = [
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
    bg: 'from-[#92400E] via-[#B45309] to-[#78350F]',
    border: 'border-[#FDE68A]',
    badge: 'bg-[#FFFBEB] text-[#92400E]',
  },
  {
    bg: 'from-[#312E81] via-[#3730A3] to-[#1E1B4B]',
    border: 'border-[#F2C94C]',
    badge: 'bg-[#EEF2FF] text-[#312E81]',
  },
];

interface VideoScreenProps {
  embedded?: boolean;
}

export const VideoScreen: React.FC<VideoScreenProps> = ({ embedded = false }) => {
  const { videos, activeVideoId, setActiveVideoId } = useApp();

  const [embeddedSelectedId, setEmbeddedSelectedId] = useState<number>(0);
  const currentSelectedId = embedded ? embeddedSelectedId : activeVideoId;
  const setCurrentSelectedId = embedded ? setEmbeddedSelectedId : setActiveVideoId;

  const [activeSrc, setActiveSrc] = useState<string>('');
  const [playbackRate, setPlaybackRate] = useState<number>(1);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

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

    if (activeVideo.sourceType === 'builtin' && activeVideo.sourceUrl) {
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
    } else {
      cleanupObjectUrl();
      setActiveSrc('');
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

  // ==================== VIEW 1: 5 DANCES GRID ====================
  if (!activeVideo) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-4 sm:p-5">
          <div>
            <h1 className="text-base font-bold text-[#142018] sm:text-xl">
              5. 5 điệu vũ trong sinh hoạt tập thể
            </h1>
            <p className="mt-0.5 text-xs text-[#4B5B51]">
              Chọn một điệu vũ bên dưới để xem hướng dẫn động tác và phát video mẫu offline
            </p>
          </div>
        </section>

        {videos.length === 0 ? (
          <section className="rounded-xl border border-[#DDE2DC] bg-white p-10 text-center">
            <Film className="mx-auto h-10 w-10 text-[#9CA3AF]" />
            <p className="mt-3 text-base font-bold text-[#142018]">
              Chưa có điệu vũ nào trong danh sách
            </p>
          </section>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {videos.map((vid, idx) => {
              const palette = DANCE_TILE_PALETTES[idx % DANCE_TILE_PALETTES.length];
              const hasMedia = Boolean(vid.sourceUrl || vid.blobKey);
              return (
                <motion.div
                  key={vid.id}
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.25, delay: 0.035 * idx }}
                  whileHover={{ y: -5, scale: 1.02 }}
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
                  className={`gpu-layer app-tile group relative flex min-h-[164px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border-2 bg-gradient-to-br p-4 text-left text-white shadow-lg transition-shadow hover:shadow-2xl sm:min-h-[200px] sm:p-5 ${palette.bg} ${palette.border}`}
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
                      Điệu vũ {idx + 1}
                    </span>

                    <span className="rounded-lg bg-black/25 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#FFE999]">
                      {vid.durationLabel}
                    </span>
                  </div>

                  <div className="relative z-10 my-3">
                    <h2 className="line-clamp-2 text-base font-bold leading-snug text-[#FFFDF2] sm:text-lg">
                      {vid.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs text-white/85">
                      {vid.description || 'Điệu vũ sinh hoạt tập thể quy định trong Quân đội.'}
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-white/85">
                    <span className="truncate pr-2">{vid.categoryName}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[#FFE999]">
                      <Play className="h-3.5 w-3.5" />
                      {hasMedia ? 'Phát video' : 'Xem hướng dẫn'}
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

  // ==================== VIEW 2: DANCE VIDEO PLAYER & INSTRUCTIONS ====================
  return (
    <div className="space-y-4 sm:space-y-6">
      <section className="rounded-2xl border border-[#DDE2DC] bg-white p-3 sm:p-6">
        {embedded && (
          <div className="mb-4">
            <button
              type="button"
              onClick={() => setCurrentSelectedId(0)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DDE2DC] bg-[#F5F6F3] px-3 py-1.5 text-xs font-semibold text-[#1B3B2B] hover:bg-[#E7EDE9]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Danh sách 5 điệu vũ
            </button>
          </div>
        )}

        {activeSrc && (
          <div className="overflow-hidden rounded-xl border border-[#142018] bg-black">
            <video
              ref={videoRef}
              key={activeSrc}
              src={activeSrc}
              controls
              playsInline
              preload="metadata"
              className="aspect-video w-full bg-black"
            />
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E7EDE9] pb-4">
          <div>
            <span className="text-xs font-semibold text-[#1E40AF]">
              {activeVideo.categoryName}
            </span>
            <h1 className="mt-0.5 text-lg font-bold text-[#142018] sm:text-xl">
              {activeVideo.title}
            </h1>
          </div>

          {activeSrc && (
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-[#4B5B51]">Tốc độ:</span>
              {[0.75, 1, 1.25, 1.5].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setPlaybackRate(rate)}
                  className={`min-h-[38px] rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                    playbackRate === rate
                      ? 'border-[#1E40AF] bg-[#1E40AF] text-white'
                      : 'border-[#DDE2DC] bg-[#F5F6F3] text-[#334139] hover:bg-[#E7EDE9]'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 rounded-xl border border-[#E7EDE9] bg-[#FAFBFA] p-4 sm:p-5">
          <h2 className="text-xs font-bold tracking-wider text-[#1E3A8A] uppercase">
            Hướng dẫn đội hình &amp; động tác
          </h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#25332A]">
            {activeVideo.description || 'Điệu vũ phục vụ sinh hoạt tập thể tại đơn vị.'}
          </p>
        </div>
      </section>
    </div>
  );
};
