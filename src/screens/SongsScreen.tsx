import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Film,
  FolderPlus,
  Minus,
  Music,
  Pause,
  Play,
  Plus,
  SlidersHorizontal,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { loadVideoBlobFromIDB, saveVideoBlobToIDB } from '../database/indexedDbStorage';
import type { SongItem } from '../types/domain';

const SONG1_KARAOKE_URL =
  '/assets/aistudio/B_i_1._Ti_n_qu_n_ca_-_Karaoke_15_b_i_h_t_quy___nh_trong_Qu_n___i_acab9677.mp4';
const SONG2_KARAOKE_URL = '/assets/aistudio/Qu_c_t__ca_Karaoke_b1f1cc7f.mp4';
const SONG3_KARAOKE_URL =
  '/assets/aistudio/CH_O_M_NG___NG_C_NG_S_N_VI_T_NAM_-_B_N_CHU_N_T_NG_C_C_CH_NH_TR__-_KARAOKE_B_I_H_T_QUY___NH_KH_NG_L_I_4e968e9a.mp4';
const SONG4_KARAOKE_URL =
  '/assets/aistudio/H_t_m_i_kh_c_qu_n_h_nh_-_Karaoke_QK7_024883e3.mp4';
const SONG5_KARAOKE_URL =
  '/assets/aistudio/V__nh_n_d_n_qu_n_m_nh_-_Karaoke_aaac6c57.mp4';
const SONG6_KARAOKE_URL =
  '/assets/aistudio/B_c__ang_C_ng_Ch_ng_Ch_u_H_nh_Qu_n_T_p_Ca_Qu_n_Khu_7_Karaoke_HD_Full_Beat_8098893e.mp4';
const SONG7_KARAOKE_URL =
  '/assets/aistudio/Karaoke_Ti_n_B__c_D__i_Qu_n_Ky_Nhac_Va_L_i_Doan_Nho_Design_Khang_Nguyen_d8746ea1.mp4';
const SONG8_KARAOKE_URL =
  '/assets/aistudio/Nh__c__B_c_H__trong_ng_y_vui___i_th_ng_karaoke_dc41db99.mp4';
const SONG9_KARAOKE_URL =
  '/assets/aistudio/Karaoke_T__QU_C_TRONG_TIM_-_S_ng_t_c-_Tr_n_Qu_c___t_71d93fa1.mp4';
const SONG10_KARAOKE_URL =
  '/assets/aistudio/Karaoke___c_m__chi_n_s__H__1_t_ng__1__72ad1d01.mp4';
const SONG11_KARAOKE_URL =
  '/assets/aistudio/Karaoke_Tr_i_tim_chi_n_s___1__bf81cbfb.mp4';
const SONG12_KARAOKE_URL =
  '/assets/aistudio/Thanh_ni_n_l_m_theo_l_i_B_c_II__o_n_ca_II_Karaoke_II_Beat_2350a18b.mp4';
const SONG13_KARAOKE_URL =
  '/assets/aistudio/Karaoke_-_Cu_c___i_v_n___p_sao_-__Beat_chu_n__-_Yeucahat.mobi_cb5cead9.mp4';
const SONG14_KARAOKE_URL =
  '/assets/aistudio/Karaoke_-_Gi_i_ph_ng__i_n_Bi_n_749da03c.mp4';
const SONG15_KARAOKE_URL =
  '/assets/aistudio/B_i_4._Ca_ng_i_H__Ch__t_ch_-_Karaoke_15_b_i_h_t_quy___nh_trong_Qu_n___i_115732ab.mp4';

function isVideoMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return /\.(mp4|webm|mov|mkv)(\?.*)?$/i.test(url.trim());
}

function resolvePublicAssetUrl(url: string): string {
  if (!url) return '';
  if (/^(blob:|data:|https?:|file:)/i.test(url)) return url;
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    return url.replace(/^\/+/, './');
  }
  return url;
}

function getEffectiveBuiltinMediaUrl(song: SongItem, songIndex?: number): string {
  if (!song.blobKey) {
    const lower = song.title.toLowerCase();
    if (lower.includes('tiến quân ca') || lower.includes('quốc ca')) {
      return resolvePublicAssetUrl(SONG1_KARAOKE_URL);
    }
    if (lower.includes('quốc tế ca')) {
      return resolvePublicAssetUrl(SONG2_KARAOKE_URL);
    }
    if (lower.includes('chào mừng đảng')) {
      return resolvePublicAssetUrl(SONG3_KARAOKE_URL);
    }
    if (lower.includes('hát mãi khúc quân hành')) {
      return resolvePublicAssetUrl(SONG4_KARAOKE_URL);
    }
    if (lower.includes('vì nhân dân quên mình')) {
      return resolvePublicAssetUrl(SONG5_KARAOKE_URL);
    }
    if (lower.includes('bác đang cùng chúng cháu hành quân')) {
      return resolvePublicAssetUrl(SONG6_KARAOKE_URL);
    }
    if (lower.includes('tiến bước dưới quân kỳ')) {
      return resolvePublicAssetUrl(SONG7_KARAOKE_URL);
    }
    if (lower.includes('như có bác hồ')) {
      return resolvePublicAssetUrl(SONG8_KARAOKE_URL);
    }
    if (lower.includes('tổ quốc trong tim')) {
      return resolvePublicAssetUrl(SONG9_KARAOKE_URL);
    }
    if (lower.includes('ước mơ chiến sĩ')) {
      return resolvePublicAssetUrl(SONG10_KARAOKE_URL);
    }
    if (lower.includes('trái tim chiến sĩ')) {
      return resolvePublicAssetUrl(SONG11_KARAOKE_URL);
    }
    if (lower.includes('thanh niên làm theo lời bác') || lower.includes('đoàn ca')) {
      return resolvePublicAssetUrl(SONG12_KARAOKE_URL);
    }
    if (lower.includes('cuộc đời vẫn đẹp sao')) {
      return resolvePublicAssetUrl(SONG13_KARAOKE_URL);
    }
    if (lower.includes('giải phóng điện biên') || lower.includes('chiến thắng điện biên')) {
      return resolvePublicAssetUrl(SONG14_KARAOKE_URL);
    }
    if (lower.includes('ca ngợi hồ chủ tịch')) {
      return resolvePublicAssetUrl(SONG15_KARAOKE_URL);
    }
    if (song.sourceType === 'builtin') {
      if (songIndex === 0) return resolvePublicAssetUrl(SONG1_KARAOKE_URL);
      if (songIndex === 1) return resolvePublicAssetUrl(SONG2_KARAOKE_URL);
      if (songIndex === 2) return resolvePublicAssetUrl(SONG3_KARAOKE_URL);
      if (songIndex === 3) return resolvePublicAssetUrl(SONG4_KARAOKE_URL);
      if (songIndex === 4) return resolvePublicAssetUrl(SONG5_KARAOKE_URL);
      if (songIndex === 5) return resolvePublicAssetUrl(SONG6_KARAOKE_URL);
      if (songIndex === 6) return resolvePublicAssetUrl(SONG7_KARAOKE_URL);
      if (songIndex === 7) return resolvePublicAssetUrl(SONG8_KARAOKE_URL);
      if (songIndex === 8) return resolvePublicAssetUrl(SONG9_KARAOKE_URL);
      if (songIndex === 9) return resolvePublicAssetUrl(SONG10_KARAOKE_URL);
      if (songIndex === 10) return resolvePublicAssetUrl(SONG11_KARAOKE_URL);
      if (songIndex === 11) return resolvePublicAssetUrl(SONG12_KARAOKE_URL);
      if (songIndex === 12) return resolvePublicAssetUrl(SONG13_KARAOKE_URL);
      if (songIndex === 13) return resolvePublicAssetUrl(SONG14_KARAOKE_URL);
      if (songIndex === 14) return resolvePublicAssetUrl(SONG15_KARAOKE_URL);
    }
  }
  if (song.sourceType !== 'builtin') return '';
  return resolvePublicAssetUrl(song.audioUrl || '');
}

const SONG_TILE_PALETTES = [
  {
    bg: 'from-[#0F766E] via-[#0D9488] to-[#115E59]',
    border: 'border-[#FDE68A]',
    badge: 'bg-[#CCFBF1] text-[#115E59]',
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
    bg: 'from-[#1E3A8A] via-[#1D4ED8] to-[#172554]',
    border: 'border-[#F2C94C]',
    badge: 'bg-[#EFF6FF] text-[#1E3A8A]',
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

export const SongsScreen: React.FC = () => {
  const {
    repo,
    songs,
    activeSongId,
    setActiveSongId,
    setScreen,
    refreshData,
  } = useApp();

  const [blobSrc, setBlobSrc] = useState<string>('');
  const [blobIsVideo, setBlobIsVideo] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [needsManualPlay, setNeedsManualPlay] = useState<boolean>(false);
  const [videoError, setVideoError] = useState<string>('');
  const [videoReloadTick, setVideoReloadTick] = useState<number>(0);
  const [fontSizePx, setFontSizePx] = useState<number>(20);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newAuthor, setNewAuthor] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('Bài hát đơn vị');
  const [newLyrics, setNewLyrics] = useState<string>('');
  const [selectedAudioFile, setSelectedAudioFile] = useState<File | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const activeSongIndex =
    activeSongId > 0 ? songs.findIndex((s) => s.id === activeSongId) : -1;
  const activeSong: SongItem | undefined =
    activeSongIndex >= 0 ? songs[activeSongIndex] : undefined;

  const builtinSrc = activeSong ? getEffectiveBuiltinMediaUrl(activeSong, activeSongIndex) : '';
  const activeAudioSrc = builtinSrc || blobSrc;
  const activeMediaIsVideo = builtinSrc ? isVideoMediaUrl(builtinSrc) : blobIsVideo;

  useEffect(() => {
    let cancelled = false;

    const cleanupObjectUrl = () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };

    setIsPlaying(false);
    setIsMuted(false);
    setNeedsManualPlay(false);
    setVideoError('');

    if (!activeSong || builtinSrc) {
      cleanupObjectUrl();
      setBlobSrc('');
      setBlobIsVideo(false);
      return () => cleanupObjectUrl();
    }

    if (activeSong.blobKey) {
      loadVideoBlobFromIDB(activeSong.blobKey).then((blob) => {
        if (cancelled) return;
        cleanupObjectUrl();
        if (blob) {
          const url = URL.createObjectURL(blob);
          objectUrlRef.current = url;
          setBlobSrc(url);
          setBlobIsVideo(blob.type.startsWith('video/'));
        } else {
          setBlobSrc('');
          setBlobIsVideo(false);
        }
      });
    } else {
      cleanupObjectUrl();
      setBlobSrc('');
      setBlobIsVideo(false);
    }

    return () => {
      cancelled = true;
      cleanupObjectUrl();
    };
  }, [activeSong, builtinSrc]);

  // Immediately play Karaoke video WITH FULL SOUND when user clicks into a video song
  useEffect(() => {
    if (!activeAudioSrc || !activeMediaIsVideo) return;
    const videoEl = videoRef.current;
    if (!videoEl) return;

    videoEl.muted = false;
    videoEl.volume = 1;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          setIsPlaying(true);
          setIsMuted(false);
          setNeedsManualPlay(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setNeedsManualPlay(true);
        });
    }
  }, [activeAudioSrc, activeMediaIsVideo]);

  const handleManualPlayWithSound = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.muted = false;
    videoEl.volume = 1;
    videoEl
      .play()
      .then(() => {
        setIsPlaying(true);
        setIsMuted(false);
        setNeedsManualPlay(false);
      })
      .catch(() => {
        setNeedsManualPlay(true);
      });
  };

  const handleTogglePlayPause = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (videoEl.paused) {
      handleManualPlayWithSound();
    } else {
      videoEl.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    const nextMuted = !videoEl.muted;
    videoEl.muted = nextMuted;
    if (!nextMuted) {
      videoEl.volume = 1;
    }
    setIsMuted(nextMuted);
  };

  const handleSaveSong = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repo) return;

    const fallbackTitle = selectedAudioFile
      ? selectedAudioFile.name.replace(/\.[^/.]+$/, '')
      : '';
    const title = newTitle.trim() || fallbackTitle;
    if (!title) {
      setStatusMessage('Vui lòng nhập tên bài hát hoặc chọn tệp nhạc/video từ máy tính.');
      return;
    }

    setSaving(true);
    setStatusMessage('');
    try {
      let blobKey: string | null = null;
      let durationLabel = 'Lời hát';
      if (selectedAudioFile) {
        blobKey = `aud_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        await saveVideoBlobToIDB(blobKey, selectedAudioFile);
        const sizeMb = (selectedAudioFile.size / (1024 * 1024)).toFixed(1);
        durationLabel = `${sizeMb} MB`;
      }

      const insertedId = await repo.addSong({
        title,
        author: newAuthor.trim() || 'Sưu tầm đơn vị',
        categoryName: newCategory.trim() || 'Bài hát đơn vị',
        lyrics:
          newLyrics.trim() ||
          '(Chưa nhập lời bài hát — đồng chí có thể cập nhật lời trong mục 6. Chỉnh sửa)',
        durationLabel,
        blobKey,
      });

      refreshData();
      setActiveSongId(insertedId);
      setNewTitle('');
      setNewAuthor('');
      setNewLyrics('');
      setSelectedAudioFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setShowAddForm(false);
      setStatusMessage(`Đã lưu bài hát "${title}" để phát và hát ngoại tuyến.`);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? `Không thể lưu bài hát: ${err.message}` : 'Không thể lưu bài hát.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSong = async (song: SongItem) => {
    if (!repo) return;
    await repo.deleteSong(song.id);
    if (activeSongId === song.id) {
      setActiveSongId(0);
    }
    refreshData();
    setStatusMessage(`Đã xóa bài hát "${song.title}" khỏi danh sách.`);
  };

  // ==================== VIEW 1: SONG TILES GRID ====================
  if (!activeSong) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-[#DDE2DC] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-lg font-bold text-[#142018] sm:text-xl">
                3. Hát cùng chiến sĩ
              </h1>
              <p className="text-xs text-[#4B5B51]">
                Chọn một ô bài hát bên dưới để phát Video Karaoke hoặc nhạc quân hành có tiếng offline
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#115E59]"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                Thêm bài hát / nhạc đệm
              </button>
              <button
                type="button"
                onClick={() => setScreen('editor_hub')}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#312E81] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1E1B4B]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Quản lý (Mục 6)
              </button>
            </div>
          </div>
        </section>

        {statusMessage && (
          <div className="rounded-xl border border-[#99F6E4] bg-[#F0FDFA] px-4 py-3 text-sm font-medium text-[#115E59]">
            {statusMessage}
          </div>
        )}

        {showAddForm && (
          <form
            onSubmit={handleSaveSong}
            className="space-y-4 rounded-xl border border-[#CBD5E1] bg-white p-5"
          >
            <h2 className="text-base font-bold text-[#142018]">
              Thêm bài hát truyền thống / Video Karaoke mới (Lưu offline)
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                  Tên bài hát
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ví dụ: Hành khúc Lữ đoàn 214..."
                  className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2 text-sm text-[#142018] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                  Nhạc sĩ / Tác giả
                </label>
                <input
                  type="text"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  placeholder="Tên nhạc sĩ..."
                  className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2 text-sm text-[#142018] focus:border-[#0F766E] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                  Nhóm bài hát
                </label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="15 bài hát quy định / Đơn vị..."
                  className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2 text-sm text-[#142018] focus:border-[#0F766E] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                Tệp nhạc đệm hoặc Video Karaoke (.mp3, .wav, .mp4, .webm — tùy chọn)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,video/mp4,video/webm,.mp3,.wav,.ogg,.m4a,.mp4,.webm"
                onChange={(e) => setSelectedAudioFile(e.target.files?.[0] ?? null)}
                className="text-sm text-[#334139] file:mr-3 file:rounded-lg file:border-0 file:bg-[#0F766E] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#115E59]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#4B5B51]">
                Lời bài hát
              </label>
              <textarea
                rows={5}
                value={newLyrics}
                onChange={(e) => setNewLyrics(e.target.value)}
                placeholder="Nhập lời bài hát để chiến sĩ cùng theo dõi và hát theo..."
                className="w-full rounded-lg border border-[#CED6CE] px-3.5 py-2 text-sm leading-relaxed text-[#142018] focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-lg border border-[#DDE2DC] bg-white px-4 py-2 text-xs font-semibold text-[#334139] hover:bg-[#F5F6F3]"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#0F766E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#115E59] disabled:opacity-50"
              >
                {saving ? 'Đang lưu...' : 'Lưu bài hát'}
              </button>
            </div>
          </form>
        )}

        {songs.length === 0 ? (
          <section className="rounded-xl border border-[#DDE2DC] bg-white p-12 text-center">
            <Music className="mx-auto h-10 w-10 text-[#9CA3AF]" />
            <p className="mt-3 text-base font-bold text-[#142018]">
              Chưa có bài hát nào trong danh sách
            </p>
            <p className="mt-1 text-sm text-[#4B5B51]">
              Nhấn &quot;Thêm bài hát / nhạc đệm&quot; ở trên để bổ sung bài hát cho đơn vị.
            </p>
          </section>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {songs.map((song, idx) => {
              const palette = SONG_TILE_PALETTES[idx % SONG_TILE_PALETTES.length];
              const effectiveUrl = getEffectiveBuiltinMediaUrl(song, idx);
              const hasAudio = Boolean(effectiveUrl || song.blobKey);
              const isKaraokeVideo = isVideoMediaUrl(effectiveUrl);
              return (
                <motion.div
                  key={song.id}
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.04 * idx }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveSongId(song.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveSongId(song.id);
                    }
                  }}
                  className={`gpu-layer app-tile group relative flex min-h-[156px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border-2 bg-gradient-to-br p-4 text-left text-white shadow-lg transition-shadow hover:shadow-2xl sm:min-h-[196px] sm:p-5 ${palette.bg} ${palette.border}`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-150"
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold shadow-sm ${palette.badge}`}
                    >
                      <Music className="h-3.5 w-3.5" />
                      Bài hát {idx + 1}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {hasAudio && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-black/25 px-2.5 py-1 text-[11px] font-semibold text-[#FFE999]">
                          {isKaraokeVideo ? (
                            <>
                              <Film className="h-3.5 w-3.5" />
                              Video Karaoke
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3.5 w-3.5" />
                              Có nhạc
                            </>
                          )}
                        </span>
                      )}
                      {song.sourceType === 'local' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSong(song);
                          }}
                          className="rounded-lg bg-black/30 p-1.5 text-red-200 transition hover:bg-red-700 hover:text-white"
                          title="Xóa bài hát"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 my-3">
                    <h2 className="line-clamp-2 text-base font-bold leading-snug text-[#FFFDF2] sm:text-lg">
                      {song.title}
                    </h2>
                    <p className="mt-1 truncate text-xs text-white/80">
                      Nhạc &amp; Lời: {song.author || 'Quân đội nhân dân VN'}
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-3 text-xs text-white/85">
                    <span className="truncate pr-2">{song.categoryName}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[#FFE999]">
                      <Play className="h-3.5 w-3.5" />
                      {isKaraokeVideo ? 'Phát Karaoke' : 'Hát ngay'}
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

  // ==================== VIEW 2: FULL-WIDTH KARAOKE PLAYER & LYRICS ====================
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#DDE2DC] bg-white p-2.5 sm:p-6">
        <div className="rounded-xl border border-[#115E59]/30 bg-gradient-to-r from-[#134E4A] via-[#0F766E] to-[#115E59] p-3 text-white shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-block rounded bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FDE68A]">
                {activeSong.categoryName}
              </span>
              <h1 className="mt-1.5 text-lg font-bold text-[#FFFDF2] sm:text-2xl">
                {activeSong.title}
              </h1>
              <p className="mt-0.5 text-xs text-[#CCFBF1] sm:text-sm">
                Nhạc &amp; Lời: {activeSong.author || 'Truyền thống Quân đội'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeMediaIsVideo && activeAudioSrc && (
                <>
                  <button
                    type="button"
                    onClick={handleTogglePlayPause}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#F2C94C] px-4 py-2 text-xs font-bold text-[#142018] shadow transition hover:bg-[#FFE082]"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-4 w-4" />
                        Tạm dừng
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" />
                        Phát Karaoke
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-black/30 px-3.5 py-2 text-xs font-semibold text-[#FFE999] transition hover:bg-black/45"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="h-4 w-4 text-red-300" />
                        Đã tắt tiếng
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4 text-[#86EFAC]" />
                        Có tiếng
                      </>
                    )}
                  </button>
                </>
              )}

              {!activeMediaIsVideo && activeSong.lyrics.trim() && (
                <div className="flex items-center gap-1.5 rounded-lg bg-black/20 p-1">
                  <span className="px-2 text-[11px] font-medium text-[#CCFBF1]">Cỡ chữ:</span>
                  <button
                    type="button"
                    onClick={() => setFontSizePx((s) => Math.max(15, s - 2))}
                    className="rounded p-1.5 text-white hover:bg-white/15"
                    title="Giảm cỡ chữ"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-mono text-xs font-semibold text-[#FDE68A]">
                    {fontSizePx}px
                  </span>
                  <button
                    type="button"
                    onClick={() => setFontSizePx((s) => Math.min(32, s + 2))}
                    className="rounded p-1.5 text-white hover:bg-white/15"
                    title="Tăng cỡ chữ"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {activeSong.sourceType === 'local' && (
                <button
                  type="button"
                  onClick={() => handleDeleteSong(activeSong)}
                  className="flex items-center gap-1 rounded-lg bg-red-800/80 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa bài
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 rounded-xl bg-black/30 p-2 sm:mt-4 sm:p-4">
            {activeAudioSrc ? (
              activeMediaIsVideo ? (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#FDE68A]">
                    <span className="inline-flex items-center gap-2">
                      <Film className="h-4 w-4 shrink-0" />
                      <span>Video Karaoke có âm thanh (hát trực tiếp cùng chiến sĩ)</span>
                    </span>
                    {activeSong.durationLabel && (
                      <span className="rounded bg-black/40 px-2 py-0.5 font-mono text-[11px] text-[#FFE999]">
                        {activeSong.durationLabel}
                      </span>
                    )}
                  </div>

                  <div className="relative mx-auto max-w-5xl overflow-hidden rounded-xl border-2 border-[#F2C94C]/60 bg-black shadow-2xl">
                    <video
                      ref={videoRef}
                      key={`${activeAudioSrc}_${videoReloadTick}`}
                      controls
                      autoPlay
                      playsInline
                      preload="auto"
                      onPlay={() => {
                        setIsPlaying(true);
                        setNeedsManualPlay(false);
                        setVideoError('');
                      }}
                      onLoadedData={() => setVideoError('')}
                      onPause={() => setIsPlaying(false)}
                      onError={() => {
                        setIsPlaying(false);
                        setVideoError('Không thể tải luồng video. Nhấn nút bên dưới để tải lại.');
                      }}
                      onVolumeChange={(e) => {
                        const el = e.currentTarget;
                        setIsMuted(el.muted || el.volume === 0);
                      }}
                      className="max-h-[72vh] w-full bg-black object-contain"
                    >
                      <source src={activeAudioSrc} type="video/mp4" />
                    </video>

                    {videoError && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80 p-4 text-center">
                        <p className="text-sm font-semibold text-[#FFE999]">{videoError}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setVideoError('');
                            setVideoReloadTick((t) => t + 1);
                          }}
                          className="rounded-lg bg-[#F2C94C] px-4 py-2 text-xs font-bold text-[#142018] shadow hover:bg-[#FFE082]"
                        >
                          Tải lại video Karaoke
                        </button>
                      </div>
                    )}

                    {needsManualPlay && !isPlaying && !videoError && (
                      <button
                        type="button"
                        onClick={handleManualPlayWithSound}
                        className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/55 backdrop-blur-[2px] transition hover:bg-black/45"
                      >
                        <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FFE999] bg-[#991B1B] text-[#FFE999] shadow-2xl">
                          <Play className="ml-1 h-8 w-8 fill-current" />
                        </span>
                        <span className="rounded-lg bg-[#991B1B]/95 px-5 py-2 text-sm font-bold text-[#FFE999] shadow-lg">
                          Nhấn để phát Video Karaoke có tiếng
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#FDE68A]">
                    <Volume2 className="h-4 w-4 shrink-0" />
                    <span>Nhạc đệm offline:</span>
                  </div>
                  <audio
                    ref={audioRef}
                    key={activeAudioSrc}
                    src={activeAudioSrc}
                    controls
                    autoPlay
                    preload="auto"
                    className="h-9 w-full flex-1"
                  />
                </div>
              )
            ) : (
              <p className="text-xs text-[#CCFBF1]">
                Bài hát này chưa gắn tệp nhạc hoặc Video Karaoke. Đồng chí có thể nạp tệp trong mục thêm bài hát.
              </p>
            )}
          </div>
        </div>

        {!activeMediaIsVideo && activeSong.lyrics.trim() && (
          <div className="mt-6 rounded-xl border border-[#E7EDE9] bg-[#FAFBFA] p-6 sm:p-8">
            <p className="mb-4 text-xs font-bold tracking-wider text-[#0F766E] uppercase">
              Lời bài hát
            </p>
            <div
              className="mx-auto max-w-3xl whitespace-pre-line font-medium leading-relaxed text-[#142018]"
              style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.85 }}
            >
              {activeSong.lyrics}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
