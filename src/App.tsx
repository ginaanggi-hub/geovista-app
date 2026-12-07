import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Footer from './components/Footer';
import GamificationCelebration from './components/GamificationCelebration';
import GeometryPlayground from './components/GeometryPlayground';
import MathMissionsSection from './components/MathMissionsSection';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { useGeovistaStore } from './hooks/useGeovistaStore';
import CalculatorPage from './pages/CalculatorPage';
import CoverPage from './pages/CoverPage';
import DashboardPage from './pages/DashboardPage';
import DesignLabPage from './pages/DesignLabPage';
import EvaluationPage from './pages/EvaluationPage';
import GeogebraPage from './pages/GeogebraPage';
import ModulAjarPage from './pages/ModulAjarPage';
import ModulMateriPage from './pages/ModulMateriPage';
import PlaneShapesPage from './pages/PlaneShapesPage';
import PracticeHubPage from './pages/PracticeHubPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';
import ProgressPage from './pages/ProgressPage';
import QuizPage from './pages/QuizPage';
import Space3DPage from './pages/Space3DPage';
import TopicWorkspacePage from './pages/TopicWorkspacePage';
import { PageRoute, TransformType } from './types/geometry';

const ROUTE_META: Record<PageRoute, { title: string; group: string }> = {
  cover: { title: 'Cover GEOVISTA', group: 'Menu Utama' },
  dashboard: { title: 'Beranda Dashboard', group: 'Menu Utama' },
  'modul-materi': { title: 'Modul Materi', group: 'Menu Utama' },
  'koordinat-transformasi': {
    title: 'Bidang Koordinat & Transformasi',
    group: 'Visualisasi Geometri',
  },
  'bangun-datar': {
    title: 'Eksplorasi Bangun Datar',
    group: 'Visualisasi Geometri',
  },
  'bangun-ruang-3d': {
    title: 'Eksplorasi Bangun Ruang 3D',
    group: 'Visualisasi Geometri',
  },
  translasi: { title: 'Translasi', group: 'Materi Transformasi Geometri' },
  refleksi: { title: 'Refleksi', group: 'Materi Transformasi Geometri' },
  rotasi: { title: 'Rotasi', group: 'Materi Transformasi Geometri' },
  dilatasi: { title: 'Dilatasi', group: 'Materi Transformasi Geometri' },
  playground: {
    title: 'Geometry Playground',
    group: 'Laboratorium Interaktif',
  },
  kalkulator: {
    title: 'Kalkulator Transformasi',
    group: 'Laboratorium Interaktif',
  },
  eksperimen: {
    title: 'Eksperimen Geometris',
    group: 'Laboratorium Interaktif',
  },
  'modul-ajar': { title: 'Modul Ajar', group: 'Pembelajaran' },
  'latihan-soal': { title: 'Latihan Soal', group: 'Pembelajaran' },
  progres: { title: 'Progres Belajar', group: 'Pembelajaran' },
  kuis: { title: 'Kuis Interaktif', group: 'Pembelajaran' },
  tantangan: { title: 'Tantangan Matematika', group: 'Pembelajaran' },
  evaluasi: { title: 'Evaluasi Pembelajaran', group: 'Pembelajaran' },
  profil: { title: 'Pengaturan', group: 'Pengaturan' },
};

export default function App() {
  const [activePage, setActivePage] = useState<PageRoute>('cover');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isPresentation, setIsPresentation] = useState(false);
  const [labTransformHandoff, setLabTransformHandoff] = useState<{
    type: TransformType;
    nonce: number;
  }>({ type: 'translasi', nonce: 0 });

  const {
    theme,
    setTheme,
    profile,
    updateProfileSafe,
    completedTopics,
    toggleTopicCompleted,
    lastTopic,
    hasStudiedTopic,
    hasOpenedApp,
    completedMissions,
    markMissionCompleted,
    bestEvalScore,
    recordEvalScore,
    solvedPractices,
    markPracticeSolved,
    savedExperiments,
    saveExperiment,
    deleteExperiment,
    recordRouteVisit,
    resetAllProgress,
    overallProgressPct,
    sharedShape,
    setSharedShape,
    xp,
    unlockedBadges,
    awardedXpEvents,
    celebration,
    dismissCelebration,
    completeSliderChallenge,
    completeTargetZoneChallenge,
  } = useGeovistaStore();

  const handleNavigate = (page: PageRoute) => {
    setActivePage(page);
    recordRouteVisit(page);
    setMobileSidebarOpen(false);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activePage]);

  useEffect(() => {
    const isCover = activePage === 'cover';
    document.documentElement.classList.toggle('cover-no-scrollbar', isCover);
    return () => {
      document.documentElement.classList.remove('cover-no-scrollbar');
    };
  }, [activePage]);

  const handleBackToDashboard = () => {
    setIsPresentation(false);
    handleNavigate('dashboard');
  };

  const handleTogglePresentation = () => {
    setIsPresentation((prev) => !prev);
  };

  const activeMeta = ROUTE_META[activePage] ?? ROUTE_META.dashboard;

  const isTopicRoute = (route: PageRoute): route is TransformType =>
    route === 'translasi' ||
    route === 'refleksi' ||
    route === 'rotasi' ||
    route === 'dilatasi';

  return (
    <div className="min-h-screen flex overflow-x-clip bg-[#FFFBF6] dark:bg-[#111318] text-[#262250] dark:text-slate-100 transition-colors duration-200">
      {!isPresentation && (
        <Sidebar
          activePage={activePage}
          onNavigate={handleNavigate}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />
      )}

      <div
        className={`flex-1 min-w-0 flex flex-col min-h-screen transition-[padding] duration-200 ease-out ${
          isPresentation
            ? ''
            : sidebarCollapsed
            ? 'lg:pl-[74px]'
            : 'lg:pl-[272px]'
        }`}
      >
        {!isPresentation && (
          <Navbar
            activePage={activePage}
            activeTitle={activeMeta.title}
            activeGroup={activeMeta.group}
            onNavigate={handleNavigate}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
            sidebarCollapsed={sidebarCollapsed}
            onExpandSidebar={() => setSidebarCollapsed(false)}
            theme={theme}
            onToggleTheme={() =>
              setTheme(theme === 'dark' ? 'light' : 'dark')
            }
            profile={profile}
            xp={xp}
            unlockedBadges={unlockedBadges}
          />
        )}

        <main className="flex-1 bg-lab-grid">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activePage === 'cover' && (
                <CoverPage
                  profile={profile}
                  hasReturningActivity={hasOpenedApp}
                  onNavigate={handleNavigate}
                />
              )}

              {activePage === 'dashboard' && (
                <DashboardPage
                  profile={profile}
                  lastTopic={lastTopic}
                  hasStudiedTopic={hasStudiedTopic}
                  completedTopics={completedTopics}
                  completedMissions={completedMissions}
                  solvedPractices={solvedPractices}
                  bestEvalScore={bestEvalScore}
                  savedExperiments={savedExperiments}
                  overallProgressPct={overallProgressPct}
                  onNavigate={handleNavigate}
                  onSyncSharedShape={setSharedShape}
                />
              )}

              {activePage === 'modul-materi' && (
                <ModulMateriPage
                  completedTopics={completedTopics}
                  onToggleCompleted={toggleTopicCompleted}
                  solvedPractices={solvedPractices}
                  onPracticeSolved={markPracticeSolved}
                  awardedXpEvents={awardedXpEvents}
                  onCompleteSliderChallenge={completeSliderChallenge}
                  onCompleteTargetChallenge={completeTargetZoneChallenge}
                  onSaveExperiment={saveExperiment}
                  onPracticeTransform={(topic) => {
                    setLabTransformHandoff((prev) => ({
                      type: topic,
                      nonce: prev.nonce + 1,
                    }));
                    handleNavigate('koordinat-transformasi');
                  }}
                  onBack={handleBackToDashboard}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {activePage === 'koordinat-transformasi' && (
                <GeogebraPage
                  onBack={handleBackToDashboard}
                  onNavigate={handleNavigate}
                  sharedShape={sharedShape}
                  onSyncSharedShape={setSharedShape}
                  onSaveExperiment={saveExperiment}
                  initialTransformType={labTransformHandoff.type}
                  initialTransformNonce={labTransformHandoff.nonce}
                  awardedXpEvents={awardedXpEvents}
                  onCompleteSliderChallenge={completeSliderChallenge}
                  onCompleteTargetChallenge={completeTargetZoneChallenge}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {activePage === 'bangun-datar' && (
                <PlaneShapesPage
                  onBack={handleBackToDashboard}
                  sharedShape={sharedShape}
                  onSyncSharedShape={setSharedShape}
                  onUseInTransformLab={(shape) => {
                    setSharedShape(shape);
                    handleNavigate('koordinat-transformasi');
                  }}
                  onSaveExperiment={saveExperiment}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {activePage === 'bangun-ruang-3d' && (
                <Space3DPage
                  onBack={handleBackToDashboard}
                  onSaveExperiment={saveExperiment}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {isTopicRoute(activePage) && (
                <TopicWorkspacePage
                  topic={activePage}
                  isCompleted={completedTopics.includes(activePage)}
                  onToggleCompleted={toggleTopicCompleted}
                  solvedPractices={solvedPractices}
                  onPracticeSolved={markPracticeSolved}
                  awardedXpEvents={awardedXpEvents}
                  onCompleteSliderChallenge={completeSliderChallenge}
                  onCompleteTargetChallenge={completeTargetZoneChallenge}
                  onBack={handleBackToDashboard}
                  onSaveExperiment={saveExperiment}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {activePage === 'playground' && (
                <GeometryPlayground
                  onBack={handleBackToDashboard}
                  onSaveExperiment={(title, summary) =>
                    saveExperiment({
                      title,
                      route: 'playground',
                      summary,
                    })
                  }
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {activePage === 'kalkulator' && (
                <CalculatorPage
                  onBack={handleBackToDashboard}
                  onSaveExperiment={saveExperiment}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {activePage === 'eksperimen' && (
                <DesignLabPage
                  onBack={handleBackToDashboard}
                  onSaveExperiment={saveExperiment}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {activePage === 'modul-ajar' && (
                <ModulAjarPage
                  onNavigate={handleNavigate}
                  onBack={handleBackToDashboard}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {activePage === 'latihan-soal' && (
                <PracticeHubPage
                  solvedPractices={solvedPractices}
                  onPracticeSolved={markPracticeSolved}
                  onBack={handleBackToDashboard}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {activePage === 'kuis' && (
                <QuizPage
                  onBack={handleBackToDashboard}
                  onFinishQuiz={recordEvalScore}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {activePage === 'tantangan' && (
                <MathMissionsSection
                  onNavigate={handleNavigate}
                  completedIds={completedMissions}
                  onMissionCompleted={markMissionCompleted}
                  onBack={handleBackToDashboard}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {activePage === 'evaluasi' && (
                <EvaluationPage
                  onBack={handleBackToDashboard}
                  onNavigate={handleNavigate}
                  onRecordScore={recordEvalScore}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {activePage === 'progres' && (
                <ProgressPage
                  lastTopic={lastTopic}
                  hasStudiedTopic={hasStudiedTopic}
                  completedTopics={completedTopics}
                  completedMissions={completedMissions}
                  solvedPractices={solvedPractices}
                  bestEvalScore={bestEvalScore}
                  savedExperiments={savedExperiments}
                  overallProgressPct={overallProgressPct}
                  onNavigate={handleNavigate}
                  onBack={handleBackToDashboard}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}

              {activePage === 'profil' && (
                <ProfileSettingsPage
                  profile={profile}
                  onUpdateProfile={updateProfileSafe}
                  theme={theme}
                  onChangeTheme={setTheme}
                  completedTopics={completedTopics}
                  completedMissions={completedMissions}
                  solvedPractices={solvedPractices}
                  bestEvalScore={bestEvalScore}
                  overallProgressPct={overallProgressPct}
                  xp={xp}
                  unlockedBadges={unlockedBadges}
                  savedExperiments={savedExperiments}
                  onDeleteExperiment={deleteExperiment}
                  onNavigate={handleNavigate}
                  onResetProgress={resetAllProgress}
                  onBack={handleBackToDashboard}
                  isPresentation={isPresentation}
                  onTogglePresentation={handleTogglePresentation}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {!isPresentation && <Footer onNavigate={handleNavigate} />}
      </div>

      <GamificationCelebration
        event={celebration}
        onDismiss={dismissCelebration}
      />
    </div>
  );
}
