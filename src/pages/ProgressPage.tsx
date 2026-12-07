import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Circle,
  Compass,
  Trophy,
} from 'lucide-react';
import LearningProgressPanel from '../components/LearningProgressPanel';
import WorkspaceHeader from '../components/WorkspaceHeader';
import { MATERIALS_DATA } from '../data/materialsData';
import {
  PageRoute,
  SavedExperiment,
  TransformType,
} from '../types/geometry';

interface ProgressPageProps {
  lastTopic: TransformType;
  hasStudiedTopic: boolean;
  completedTopics: TransformType[];
  completedMissions: string[];
  solvedPractices: string[];
  bestEvalScore: number | null;
  savedExperiments: SavedExperiment[];
  overallProgressPct: number;
  onNavigate: (page: PageRoute) => void;
  onBack: () => void;
  isPresentation: boolean;
  onTogglePresentation: () => void;
}

export default function ProgressPage({
  lastTopic,
  hasStudiedTopic,
  completedTopics,
  completedMissions,
  solvedPractices,
  bestEvalScore,
  savedExperiments,
  overallProgressPct,
  onNavigate,
  onBack,
  isPresentation,
  onTogglePresentation,
}: ProgressPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <WorkspaceHeader
        categoryLabel="Pembelajaran · Analitik Siswa"
        title="Progres Belajar"
        subtitle="Pantau pencapaian materi transformasi geometri, tantangan matematika, latihan soal, evaluasi, dan arsip eksperimen Anda."
        onBack={onBack}
        isPresentation={isPresentation}
        onTogglePresentation={onTogglePresentation}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <LearningProgressPanel
            lastTopic={lastTopic}
            hasStudiedTopic={hasStudiedTopic}
            completedTopics={completedTopics}
            completedMissions={completedMissions}
            solvedPractices={solvedPractices}
            bestEvalScore={bestEvalScore}
            savedExperiments={savedExperiments}
            overallProgressPct={overallProgressPct}
            onNavigate={onNavigate}
          />
        </div>

        {/* Status 4 Materi Transformasi */}
        <div className="lg:col-span-5 lab-panel rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Status 4 Materi Utama
          </h2>

          <div className="space-y-2.5">
            {MATERIALS_DATA.map((mat) => {
              const done = completedTopics.includes(mat.id);
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => onNavigate(mat.id)}
                  className="w-full flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 hover:border-blue-400 dark:hover:border-cyan-400/50 text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <span className="text-sm font-bold text-slate-900 dark:text-white block truncate">
                        {mat.title.split(' (')[0]}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">
                        {done ? 'Materi selesai dipelajari' : 'Belum selesai'}
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-blue-600 dark:text-cyan-300 shrink-0" />
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('latihan-soal')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 rounded-xl transition-all"
            >
              <Compass className="w-4 h-4" />
              <span>Latihan Soal</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('evaluasi')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 text-xs font-semibold text-slate-800 dark:text-white bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 rounded-xl hover:bg-slate-200 dark:hover:bg-white/15 transition-colors"
            >
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>Evaluasi</span>
            </button>
          </div>
        </div>
      </div>

      {/* Eksperimen Tersimpan */}
      <section className="lab-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
            <span>Arsip Eksperimen Tersimpan</span>
          </h2>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {savedExperiments.length} eksperimen
          </span>
        </div>

        {savedExperiments.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Belum ada eksperimen yang disimpan. Buka halaman Bidang Koordinat
            atau Geometri & Transformasi lalu tekan Simpan untuk mencatat hasil
            eksplorasi Anda.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedExperiments.map((exp) => (
              <button
                key={exp.id}
                type="button"
                onClick={() => onNavigate(exp.route)}
                className="p-4 rounded-xl bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 hover:border-blue-400 dark:hover:border-cyan-400/50 text-left transition-colors"
              >
                <span className="text-sm font-bold text-slate-900 dark:text-white block truncate">
                  {exp.title}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 block mt-1 truncate">
                  {exp.summary}
                </span>
                <span className="text-[11px] font-mono text-blue-600 dark:text-cyan-300 block mt-2">
                  {exp.savedAt}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
