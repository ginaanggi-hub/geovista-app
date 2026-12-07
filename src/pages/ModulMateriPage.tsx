import { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Compass } from 'lucide-react';
import SplitModuleWorkspace from '../components/SplitModuleWorkspace';
import WorkspaceHeader from '../components/WorkspaceHeader';
import { MATERIALS_DATA } from '../data/materialsData';
import {
  PageRoute,
  Point2D,
  TransformParams,
  TransformType,
} from '../types/geometry';

interface ModulMateriPageProps {
  completedTopics: TransformType[];
  onToggleCompleted: (topic: TransformType) => void;
  solvedPractices: string[];
  onPracticeSolved: (practiceId: string) => void;
  awardedXpEvents?: string[];
  onCompleteSliderChallenge?: (topic: TransformType, fromLab?: boolean) => void;
  onCompleteTargetChallenge?: (challengeId: string, topic: TransformType) => void;
  onSaveExperiment: (exp: {
    title: string;
    route: PageRoute;
    summary: string;
    points: Point2D[];
    transformParams: TransformParams;
  }) => void;
  onPracticeTransform: (topic: TransformType) => void;
  onBack: () => void;
  isPresentation?: boolean;
  onTogglePresentation?: () => void;
}

const CARD_THEME: Record<
  TransformType,
  {
    surface: string;
    border: string;
    numberBg: string;
    formulaBg: string;
    formulaText: string;
    readBtn: string;
    practiceBtn: string;
    shortRule: string;
  }
> = {
  translasi: {
    surface:
      'bg-gradient-to-br from-[#F0F9FF] via-[#FFFFFF] to-[#EFFBF5] dark:from-[#1B2246] dark:via-[#1D193A] dark:to-[#172B33]',
    border: 'border-[#BAE6FD] dark:border-sky-400/25',
    numberBg: 'bg-[#BAE6FD] text-[#0369A1] dark:bg-sky-500/25 dark:text-sky-200',
    formulaBg: 'bg-[#F0F9FF] border-[#BAE6FD] dark:bg-[#16132B] dark:border-sky-400/20',
    formulaText: 'text-[#0369A1] dark:text-sky-300',
    readBtn:
      'bg-[#FFF9F2] hover:bg-[#F3EEFF] text-[#262250] border-[#DDD6FE] dark:bg-white/[0.06] dark:hover:bg-white/10 dark:text-purple-100 dark:border-purple-300/20',
    practiceBtn:
      'bg-gradient-to-r from-[#A7F3D0] via-[#BAE6FD] to-[#DDD6FE] text-[#1E1B4B] border-[#6EE7B7] hover:brightness-102',
    shortRule: "(x', y') = (x + a, y + b)",
  },
  refleksi: {
    surface:
      'bg-gradient-to-br from-[#FDF2F8] via-[#FFFFFF] to-[#F5F3FF] dark:from-[#2B1B40] dark:via-[#1D193A] dark:to-[#221A44]',
    border: 'border-[#FBCFE8] dark:border-pink-400/25',
    numberBg: 'bg-[#FBCFE8] text-[#9D174D] dark:bg-pink-500/25 dark:text-pink-200',
    formulaBg: 'bg-[#FDF2F8] border-[#FBCFE8] dark:bg-[#16132B] dark:border-pink-400/20',
    formulaText: 'text-[#BE185D] dark:text-pink-300',
    readBtn:
      'bg-[#FFF9F2] hover:bg-[#F3EEFF] text-[#262250] border-[#DDD6FE] dark:bg-white/[0.06] dark:hover:bg-white/10 dark:text-purple-100 dark:border-purple-300/20',
    practiceBtn:
      'bg-gradient-to-r from-[#FBCFE8] via-[#DDD6FE] to-[#BAE6FD] text-[#1E1B4B] border-[#F472B6]/60 hover:brightness-102',
    shortRule: "Sumbu-Y: (x', y') = (-x, y)",
  },
  rotasi: {
    surface:
      'bg-gradient-to-br from-[#EFFBF5] via-[#FFFFFF] to-[#F3EEFF] dark:from-[#162C34] dark:via-[#1D193A] dark:to-[#231C46]',
    border: 'border-[#A7F3D0] dark:border-emerald-400/25',
    numberBg: 'bg-[#A7F3D0] text-[#065F46] dark:bg-emerald-500/25 dark:text-emerald-200',
    formulaBg: 'bg-[#EFFBF5] border-[#A7F3D0] dark:bg-[#16132B] dark:border-emerald-400/20',
    formulaText: 'text-[#047857] dark:text-emerald-300',
    readBtn:
      'bg-[#FFF9F2] hover:bg-[#F3EEFF] text-[#262250] border-[#DDD6FE] dark:bg-white/[0.06] dark:hover:bg-white/10 dark:text-purple-100 dark:border-purple-300/20',
    practiceBtn:
      'bg-gradient-to-r from-[#A7F3D0] via-[#D1FAE5] to-[#BAE6FD] text-[#1E1B4B] border-[#6EE7B7] hover:brightness-102',
    shortRule: "90° Pusat O: (x', y') = (-y, x)",
  },
  dilatasi: {
    surface:
      'bg-gradient-to-br from-[#FFF7ED] via-[#FFFFFF] to-[#FDF2F8] dark:from-[#2C2038] dark:via-[#1D193A] dark:to-[#261A3D]',
    border: 'border-[#FED7AA] dark:border-orange-400/25',
    numberBg: 'bg-[#FED7AA] text-[#9A3412] dark:bg-orange-500/25 dark:text-orange-200',
    formulaBg: 'bg-[#FFF7ED] border-[#FED7AA] dark:bg-[#16132B] dark:border-orange-400/20',
    formulaText: 'text-[#C2410C] dark:text-orange-300',
    readBtn:
      'bg-[#FFF9F2] hover:bg-[#F3EEFF] text-[#262250] border-[#DDD6FE] dark:bg-white/[0.06] dark:hover:bg-white/10 dark:text-purple-100 dark:border-purple-300/20',
    practiceBtn:
      'bg-gradient-to-r from-[#FED7AA] via-[#FDE68A] to-[#FBCFE8] text-[#1E1B4B] border-[#FDBA74] hover:brightness-102',
    shortRule: "Pusat O: (x', y') = (kx, ky)",
  },
};

function MiniTransformDiagram({ type }: { type: TransformType }) {
  return (
    <div className="w-full h-36 rounded-2xl bg-[#FFFFFF] border border-purple-200/75 dark:border-purple-300/20 p-2 flex items-center justify-center overflow-hidden shadow-inner">
      <svg viewBox="0 0 220 110" className="w-full h-full" aria-hidden="true">
        {/* Light coordinate grid */}
        <g stroke="#CBD5E1" strokeWidth="0.6" opacity="0.55">
          {[22, 44, 66, 88, 110, 132, 154, 176, 198].map((x) => (
            <line key={`gx-${x}`} x1={x} y1="6" x2={x} y2="104" />
          ))}
          {[15, 35, 55, 75, 95].map((y) => (
            <line key={`gy-${y}`} x1="8" y1={y} x2="212" y2={y} />
          ))}
        </g>

        {/* Axes */}
        <line x1="110" y1="6" x2="110" y2="104" stroke="#312E81" strokeWidth="1.2" opacity="0.7" />
        <line x1="8" y1="55" x2="212" y2="55" stroke="#312E81" strokeWidth="1.2" opacity="0.7" />

        {type === 'translasi' && (
          <>
            <polygon
              points="34,76 74,76 52,42"
              fill="#F472B6"
              fillOpacity="0.22"
              stroke="#DB2777"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <polygon
              points="132,48 172,48 150,14"
              fill="#34D399"
              fillOpacity="0.26"
              stroke="#059669"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line
              x1="54"
              y1="42"
              x2="146"
              y2="16"
              stroke="#059669"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <circle cx="52" cy="42" r="3" fill="#DB2777" />
            <circle cx="150" cy="14" r="3" fill="#059669" />
          </>
        )}

        {type === 'refleksi' && (
          <>
            <line
              x1="110"
              y1="8"
              x2="110"
              y2="102"
              stroke="#DB2777"
              strokeWidth="1.8"
              strokeDasharray="4 3"
            />
            <polygon
              points="46,80 86,80 56,28"
              fill="#F472B6"
              fillOpacity="0.22"
              stroke="#DB2777"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <polygon
              points="174,80 134,80 164,28"
              fill="#34D399"
              fillOpacity="0.26"
              stroke="#059669"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line
              x1="56"
              y1="28"
              x2="164"
              y2="28"
              stroke="#94A3B8"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
          </>
        )}

        {type === 'rotasi' && (
          <>
            <circle cx="110" cy="55" r="3.5" fill="#F97316" />
            <polygon
              points="126,50 172,50 154,20"
              fill="#F472B6"
              fillOpacity="0.22"
              stroke="#DB2777"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <polygon
              points="104,38 104,14 68,26"
              fill="#34D399"
              fillOpacity="0.26"
              stroke="#059669"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M 154 20 A 46 46 0 0 0 68 26"
              fill="none"
              stroke="#F97316"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          </>
        )}

        {type === 'dilatasi' && (
          <>
            <circle cx="38" cy="88" r="3.5" fill="#F97316" />
            <line x1="38" y1="88" x2="178" y2="18" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="38" y1="88" x2="184" y2="74" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
            <polygon
              points="68,78 108,74 92,48"
              fill="#F472B6"
              fillOpacity="0.24"
              stroke="#DB2777"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <polygon
              points="102,76 182,68 152,18"
              fill="#34D399"
              fillOpacity="0.2"
              stroke="#059669"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </>
        )}
      </svg>
    </div>
  );
}

export default function ModulMateriPage({
  completedTopics,
  onToggleCompleted,
  solvedPractices,
  onPracticeSolved,
  awardedXpEvents,
  onCompleteSliderChallenge,
  onCompleteTargetChallenge,
  onSaveExperiment,
  onPracticeTransform,
  onBack,
  isPresentation = false,
  onTogglePresentation = () => {},
}: ModulMateriPageProps) {
  const [activeTopic, setActiveTopic] = useState<TransformType | null>(null);

  if (activeTopic) {
    return (
      <SplitModuleWorkspace
        topic={activeTopic}
        onSelectTopic={setActiveTopic}
        onBackToModules={() => setActiveTopic(null)}
        isCompleted={completedTopics.includes(activeTopic)}
        onToggleCompleted={onToggleCompleted}
        solvedPractices={solvedPractices}
        onPracticeSolved={onPracticeSolved}
        awardedXpEvents={awardedXpEvents}
        onCompleteSliderChallenge={onCompleteSliderChallenge}
        onCompleteTargetChallenge={onCompleteTargetChallenge}
        onBack={() => setActiveTopic(null)}
        onSaveExperiment={onSaveExperiment}
        isPresentation={isPresentation}
        onTogglePresentation={onTogglePresentation}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <WorkspaceHeader
        categoryLabel="Menu Utama · Modul Materi Pembelajaran"
        title="Modul Materi Transformasi Geometri"
        subtitle="Klik Baca Materi untuk membuka mode Split Screen (Materi + Kanvas GeoGebra + Panel Aljabar), atau praktikkan langsung di Bidang Koordinat & Transformasi."
        onBack={onBack}
        isPresentation={isPresentation}
        onTogglePresentation={onTogglePresentation}
      />

      {/* 4 Pastel Playground Material Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {MATERIALS_DATA.map((item, idx) => {
          const theme = CARD_THEME[item.id];
          const isCompleted = completedTopics.includes(item.id);

          return (
            <article
              key={item.id}
              className={`rounded-[20px] border p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-[0_12px_30px_-10px_rgba(109,93,166,0.16)] transition-transform duration-200 hover:-translate-y-0.5 ${theme.surface} ${theme.border}`}
            >
              <div className="space-y-4">
                {/* Top Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-9 h-9 rounded-2xl font-mono text-sm font-bold flex items-center justify-center shrink-0 ${theme.numberBg}`}
                    >
                      ({idx + 1})
                    </span>
                    <div>
                      <h2 className="font-display text-lg sm:text-xl font-bold text-[#1E1B4B] dark:text-white leading-tight">
                        {item.title}
                      </h2>
                      <p className="text-xs font-semibold text-[#5B528F] dark:text-purple-200 mt-0.5">
                        {item.stemContextTitle}
                      </p>
                    </div>
                  </div>

                  {isCompleted && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#047857] dark:text-emerald-300 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Selesai</span>
                    </span>
                  )}
                </div>

                {/* Clean White Pastel Coordinate Illustration */}
                <MiniTransformDiagram type={item.id} />

                {/* Description */}
                <p className="text-sm text-[#3C356C] dark:text-purple-100 leading-relaxed">
                  {item.subtitle} {item.definition.split('.')[0]}.
                </p>

                {/* Formula Preview */}
                <div className={`rounded-2xl border px-4 py-2.5 ${theme.formulaBg}`}>
                  <span className="block text-[11px] font-semibold text-[#5B528F] dark:text-purple-300">
                    Aturan Pemetaan Umum
                  </span>
                  <span className={`font-mono text-sm font-bold ${theme.formulaText}`}>
                    {theme.shortRule}
                  </span>
                </div>
              </div>

              {/* Required 2 Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTopic(item.id)}
                  className={`pastel-bouncy inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-2xl border transition-colors ${theme.readBtn}`}
                >
                  <BookOpen className="w-4 h-4 text-[#DB2777] dark:text-pink-300 shrink-0" />
                  <span>Baca Materi</span>
                </button>

                <button
                  type="button"
                  onClick={() => onPracticeTransform(item.id)}
                  className={`pastel-bouncy inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-2xl border shadow-xs transition-all ${theme.practiceBtn}`}
                >
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>Praktikkan di Visualisasi</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
