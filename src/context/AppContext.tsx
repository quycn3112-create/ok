import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SqliteRepository } from '../database/sqliteRepository';
import type {
  Category,
  DashboardStats,
  ExamMode,
  ExamResult,
  Lesson,
  Question,
  SongItem,
  UserProfile,
  VideoItem,
} from '../types/domain';

export type AppScreen =
  | 'learner_dashboard'
  | 'learner_study'
  | 'learner_exam'
  | 'learner_result'
  | 'learner_history'
  | 'learner_songs'
  | 'learner_video'
  | 'editor_hub'
  | 'admin_categories'
  | 'admin_lessons'
  | 'admin_questions'
  | 'admin_backup';

export type EditorTab = 'study' | 'exam' | 'songs' | 'videos' | 'results';

export interface ExamScopeSelection {
  mode: ExamMode;
  lessonId?: number;
  categoryId?: number;
}

interface AppContextValue {
  repo: SqliteRepository | null;
  loading: boolean;
  initError: string | null;
  screen: AppScreen;
  setScreen: (screen: AppScreen) => void;
  hasEnteredApp: boolean;
  setHasEnteredApp: (val: boolean) => void;
  isAdminMode: boolean;
  setAdminMode: (val: boolean) => void;
  categories: Category[];
  lessons: Lesson[];
  questions: Question[];
  videos: VideoItem[];
  songs: SongItem[];
  activeUser: UserProfile | null;
  stats: DashboardStats;
  examResults: ExamResult[];
  unitTitle: string;
  selectedResultId: number | null;
  setSelectedResultId: (id: number | null) => void;
  studyTarget: { categoryId?: number; lessonId?: number } | null;
  setStudyTarget: (target: { categoryId?: number; lessonId?: number } | null) => void;
  activeStudyCategoryId: number;
  setActiveStudyCategoryId: (id: number) => void;
  activeStudyLessonId: number;
  setActiveStudyLessonId: (id: number) => void;
  activeExamScope: ExamScopeSelection | null;
  setActiveExamScope: (scope: ExamScopeSelection | null) => void;
  activeExamInProgress: boolean;
  setActiveExamInProgress: (val: boolean) => void;
  examBackSignal: number;
  triggerExamBackSignal: () => void;
  activeSongId: number;
  setActiveSongId: (id: number) => void;
  activeVideoId: number;
  setActiveVideoId: (id: number) => void;
  activeEditorTab: EditorTab | null;
  setActiveEditorTab: (tab: EditorTab | null) => void;
  selectedEditorCategoryId: number | null;
  setSelectedEditorCategoryId: (id: number | null) => void;
  showProfileModal: boolean;
  setShowProfileModal: (val: boolean) => void;
  showAdminAuthModal: boolean;
  setShowAdminAuthModal: (val: boolean) => void;
  refreshData: () => void;
}

const EMPTY_STATS: DashboardStats = {
  totalCategories: 0,
  totalLessons: 0,
  totalQuestions: 0,
  studiedLessons: 0,
  totalExams: 0,
  averageScore: 0,
  highestScore: 0,
  latestResult: null,
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [repo, setRepo] = useState<SqliteRepository | null>(null);
  const [loading, setLoading] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const [screen, setScreenState] = useState<AppScreen>('learner_dashboard');
  const [hasEnteredApp, setHasEnteredApp] = useState(false);
  const [isAdminMode, setAdminMode] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [songs, setSongs] = useState<SongItem[]>([]);
  const [activeUser, setActiveUser] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<DashboardStats>(EMPTY_STATS);
  const [examResults, setExamResults] = useState<ExamResult[]>([]);
  const [unitTitle, setUnitTitle] = useState('ĐƠN VỊ HỌC TẬP CHÍNH TRỊ');

  const [selectedResultId, setSelectedResultId] = useState<number | null>(null);
  const [studyTarget, setStudyTarget] = useState<{ categoryId?: number; lessonId?: number } | null>(
    null
  );
  const [activeStudyCategoryId, setActiveStudyCategoryId] = useState<number>(0);
  const [activeStudyLessonId, setActiveStudyLessonId] = useState<number>(0);
  const [activeExamScope, setActiveExamScope] = useState<ExamScopeSelection | null>(null);
  const [activeExamInProgress, setActiveExamInProgress] = useState<boolean>(false);
  const [examBackSignal, setExamBackSignal] = useState<number>(0);
  const [activeSongId, setActiveSongId] = useState<number>(0);
  const [activeVideoId, setActiveVideoId] = useState<number>(0);
  const [activeEditorTab, setActiveEditorTabState] = useState<EditorTab | null>(null);
  const [selectedEditorCategoryId, setSelectedEditorCategoryId] = useState<number | null>(null);

  const setActiveEditorTab = useCallback((tab: EditorTab | null) => {
    setActiveEditorTabState(tab);
    if (tab === null) {
      setSelectedEditorCategoryId(null);
    }
  }, []);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showAdminAuthModal, setShowAdminAuthModal] = useState(false);

  const triggerExamBackSignal = useCallback(() => {
    setExamBackSignal((prev) => prev + 1);
  }, []);

  const setScreen = useCallback((nextScreen: AppScreen) => {
    if (nextScreen === 'learner_dashboard') {
      setActiveStudyCategoryId(0);
      setActiveStudyLessonId(0);
      setActiveExamScope(null);
      setActiveExamInProgress(false);
      setActiveSongId(0);
      setActiveVideoId(0);
      setActiveEditorTabState(null);
      setSelectedEditorCategoryId(null);
    }
    setScreenState(nextScreen);
  }, []);

  const syncFromRepo = useCallback((instance: SqliteRepository) => {
    setCategories(instance.getCategories());
    setLessons(instance.getLessons());
    setQuestions(instance.getQuestions());
    setVideos(instance.getVideos());
    setSongs(instance.getSongs());
    const user = instance.getActiveUser();
    setActiveUser(user);
    setStats(instance.getDashboardStats());
    setExamResults(instance.getExamResults());
    setUnitTitle(instance.getSetting('unit_title') ?? 'ĐƠN VỊ HỌC TẬP CHÍNH TRỊ');
  }, []);

  useEffect(() => {
    let active = true;
    SqliteRepository.create()
      .then((instance) => {
        if (!active) return;
        setRepo(instance);
        syncFromRepo(instance);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setInitError(
          err instanceof Error
            ? `Không thể khởi tạo cơ sở dữ liệu SQLite: ${err.message}`
            : 'Lỗi khởi tạo cơ sở dữ liệu SQLite.'
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [syncFromRepo]);

  const refreshData = useCallback(() => {
    if (repo) {
      syncFromRepo(repo);
    }
  }, [repo, syncFromRepo]);

  return (
    <AppContext.Provider
      value={{
        repo,
        loading,
        initError,
        screen,
        setScreen,
        hasEnteredApp,
        setHasEnteredApp,
        isAdminMode,
        setAdminMode,
        categories,
        lessons,
        questions,
        videos,
        songs,
        activeUser,
        stats,
        examResults,
        unitTitle,
        selectedResultId,
        setSelectedResultId,
        studyTarget,
        setStudyTarget,
        activeStudyCategoryId,
        setActiveStudyCategoryId,
        activeStudyLessonId,
        setActiveStudyLessonId,
        activeExamScope,
        setActiveExamScope,
        activeExamInProgress,
        setActiveExamInProgress,
        examBackSignal,
        triggerExamBackSignal,
        activeSongId,
        setActiveSongId,
        activeVideoId,
        setActiveVideoId,
        activeEditorTab,
        setActiveEditorTab,
        selectedEditorCategoryId,
        setSelectedEditorCategoryId,
        showProfileModal,
        setShowProfileModal,
        showAdminAuthModal,
        setShowAdminAuthModal,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
