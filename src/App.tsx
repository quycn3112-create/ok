import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { MilitaryEmblem } from './components/MilitaryEmblem';
import { PWAInstallButton } from './components/PWAInstallButton';
import { AppProvider, type AppScreen, useApp } from './context/AppContext';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { AdminBackupScreen } from './screens/AdminBackupScreen';
import { AdminCategoriesScreen } from './screens/AdminCategoriesScreen';
import { AdminLessonsScreen } from './screens/AdminLessonsScreen';
import { AdminQuestionsScreen } from './screens/AdminQuestionsScreen';
import { EditorHubScreen } from './screens/EditorHubScreen';
import { ExamResultScreen } from './screens/ExamResultScreen';
import { ExamScreen } from './screens/ExamScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { LearnerDashboardScreen } from './screens/LearnerDashboardScreen';
import { SongsScreen } from './screens/SongsScreen';
import { StudyPracticeScreen } from './screens/StudyPracticeScreen';
import { VideoScreen } from './screens/VideoScreen';
import { WelcomeSplashScreen } from './screens/WelcomeSplashScreen';

const SCREEN_TITLES: Partial<Record<AppScreen, string>> = {
  learner_study: '1. ÔN TẬP',
  learner_exam: '2. KIỂM TRA THEO CÁC BÀI',
  learner_songs: '3. HÁT CÙNG CHIẾN SĨ',
  learner_video: '4. XEM VIDEO BỔ TRỢ',
  learner_history: '5. LƯU TRỮ KẾT QUẢ',
  editor_hub: '6. CHỈNH SỬA',
  learner_result: 'CHI TIẾT ĐIỂM KIỂM TRA',
};

const AppWorkspace: React.FC = () => {
  const {
    loading,
    initError,
    screen,
    setScreen,
    hasEnteredApp,
    activeStudyCategoryId,
    setActiveStudyCategoryId,
    activeStudyLessonId,
    setActiveStudyLessonId,
    activeExamScope,
    setActiveExamScope,
    activeExamInProgress,
    triggerExamBackSignal,
    activeSongId,
    setActiveSongId,
    activeVideoId,
    setActiveVideoId,
    activeEditorTab,
    setActiveEditorTab,
    selectedEditorCategoryId,
    setSelectedEditorCategoryId,
  } = useApp();

  const isOnline = useOnlineStatus();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F6F3] p-6">
        <div className="animate-subtle-pop text-center">
          <MilitaryEmblem className="animate-soft-float mx-auto h-14 w-14" />
          <p className="mt-4 text-base font-bold text-[#1B3B2B]">
            PHẦN MỀM BỔ TRỢ HỌC TẬP CHÍNH TRỊ
          </p>
          <p className="mt-1 text-sm text-[#4B5B51]">
            Đang khởi tạo cơ sở dữ liệu SQLite ngoại tuyến...
          </p>
        </div>
      </div>
    );
  }

  if (initError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F6F3] p-6">
        <div className="max-w-md rounded-xl border border-red-200 bg-white p-6 text-center">
          <h1 className="text-lg font-bold text-[#B91C1C]">Lỗi khởi tạo hệ thống</h1>
          <p className="mt-2 text-sm text-[#334139]">{initError}</p>
        </div>
      </div>
    );
  }

  const handleSingleBack = () => {
    if (screen === 'learner_study') {
      if (activeStudyLessonId !== 0) {
        setActiveStudyLessonId(0);
        return;
      }
      if (activeStudyCategoryId > 0) {
        setActiveStudyCategoryId(0);
        return;
      }
    }
    if (screen === 'learner_exam') {
      if (activeExamInProgress) {
        triggerExamBackSignal();
        return;
      }
      if (activeExamScope !== null) {
        setActiveExamScope(null);
        return;
      }
    }
    if (screen === 'learner_songs' && activeSongId > 0) {
      setActiveSongId(0);
      return;
    }
    if (screen === 'learner_video' && activeVideoId > 0) {
      setActiveVideoId(0);
      return;
    }
    if (screen === 'learner_result') {
      setScreen('learner_history');
      return;
    }
    if (screen === 'editor_hub' && activeEditorTab === 'study' && selectedEditorCategoryId !== null) {
      setSelectedEditorCategoryId(null);
      return;
    }
    if (screen === 'editor_hub' && activeEditorTab !== null) {
      setActiveEditorTab(null);
      return;
    }

    setScreen('learner_dashboard');
  };

  let backLabel = 'Quay lại';
  if (screen === 'learner_study') {
    if (activeStudyLessonId !== 0) {
      backLabel = 'Quay lại chủ đề';
    } else if (activeStudyCategoryId > 0) {
      backLabel = 'Quay lại danh sách chủ đề';
    }
  } else if (screen === 'learner_exam') {
    if (activeExamInProgress) {
      backLabel = 'Hủy bài kiểm tra';
    } else if (activeExamScope !== null) {
      backLabel = 'Quay lại chọn bài thi';
    }
  } else if (screen === 'learner_songs' && activeSongId > 0) {
    backLabel = 'Quay lại danh sách bài hát';
  } else if (screen === 'learner_video' && activeVideoId > 0) {
    backLabel = 'Quay lại danh sách video';
  } else if (screen === 'learner_result') {
    backLabel = 'Quay lại kết quả đã lưu';
  } else if (
    screen === 'editor_hub' &&
    activeEditorTab === 'study' &&
    selectedEditorCategoryId !== null
  ) {
    backLabel = 'Quay lại danh sách chủ đề';
  } else if (screen === 'editor_hub' && activeEditorTab !== null) {
    backLabel = 'Quay lại 6. Chỉnh sửa';
  }

  const rootViewKey = !hasEnteredApp
    ? 'welcome'
    : screen === 'learner_dashboard'
      ? 'dashboard'
      : 'workspace';

  return (
    <>
      <AnimatePresence mode="wait">
        {rootViewKey === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="gpu-layer"
          >
            <WelcomeSplashScreen />
          </motion.div>
        )}

        {rootViewKey === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="gpu-layer"
          >
            <LearnerDashboardScreen />
          </motion.div>
        )}

        {rootViewKey === 'workspace' && (
          <motion.div
            key="workspace"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="gpu-layer flex min-h-screen flex-col bg-[#F5F6F3] text-[#142018]"
          >
            {/* Single Ceremonial Top Header with ONLY ONE Back Button (No Left Sidebar) */}
            <header className="app-safe-top sticky top-0 z-30 flex items-center justify-between gap-4 border-b-2 border-[#F2C94C] bg-gradient-to-r from-[#7F1D1D] via-[#A31616] to-[#7F1D1D] px-4 pb-3 text-white shadow-md sm:px-8">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={handleSingleBack}
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#FDE68A]/60 bg-black/20 px-3.5 py-1.5 text-xs font-bold text-[#FFE999] transition hover:bg-black/35 sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                {backLabel}
              </motion.button>

              <p className="truncate text-center text-sm font-bold tracking-wide text-[#FFFDF2] sm:text-base">
                {SCREEN_TITLES[screen] ?? 'PHẦN MỀM BỔ TRỢ HỌC TẬP CHÍNH TRỊ'}
              </p>

              <div className="flex min-w-[90px] shrink-0 items-center justify-end">
                <PWAInstallButton />
              </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={screen}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="gpu-layer"
                >
                  {screen === 'learner_study' && <StudyPracticeScreen />}
                  {screen === 'learner_exam' && <ExamScreen />}
                  {screen === 'learner_result' && <ExamResultScreen />}
                  {screen === 'learner_history' && <HistoryScreen />}
                  {screen === 'learner_songs' && <SongsScreen />}
                  {screen === 'learner_video' && <VideoScreen />}
                  {screen === 'editor_hub' && <EditorHubScreen />}

                  {screen === 'admin_categories' && <AdminCategoriesScreen />}
                  {screen === 'admin_lessons' && <AdminLessonsScreen />}
                  {screen === 'admin_questions' && <AdminQuestionsScreen />}
                  {screen === 'admin_backup' && <AdminBackupScreen />}
                </motion.div>
              </AnimatePresence>
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-40 rounded-lg border border-[#D9B44A] bg-[#132A1E] px-3.5 py-2 text-xs font-medium text-white shadow-lg">
          Đang hoạt động ngoại tuyến (Offline) — Dữ liệu lưu trên thiết bị
        </div>
      )}
    </>
  );
};

export default function App() {
  return (
    <MotionConfig
      reducedMotion="never"
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
    >
      <AppProvider>
        <AppWorkspace />
      </AppProvider>
    </MotionConfig>
  );
}
