import { Award, Trophy } from 'lucide-react';
import { MATERIALS_DATA } from '../data/materialsData';
import { PageRoute, SavedExperiment, TransformType } from '../types/geometry';

interface LearningProgressPanelProps {
  lastTopic: TransformType;
  hasStudiedTopic: boolean;
  completedTopics: TransformType[];
  completedMissions: string[];
  solvedPractices: string[];
  bestEvalScore: number | null;
  savedExperiments: SavedExperiment[];
  overallProgressPct: number;
  onNavigate: (page: PageRoute) => void;
  showFullPageLink?: boolean;
}

export default function LearningProgressPanel({
  lastTopic,
  hasStudiedTopic,
  completedTopics,
  completedMissions,
  solvedPractices,
  bestEvalScore,
  savedExperiments,
  overallProgressPct,
  onNavigate,
  showFullPageLink = false,
}: LearningProgressPanelProps) {
  const lastMaterial =
    MATERIALS_DATA.find((m) => m.id === lastTopic) ?? MATERIALS_DATA[0];
  const materialPct = Math.round((completedTopics.length / 4) * 100);

  const ringRadius = 44;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (overallProgressPct / 100) * ringCircumference;

  return (
    <div className="lab-panel rounded-[20px] p-6 flex flex-col justify-between gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs sm:text-sm font-semibold text-[#BE185D] dark:text-pink-300 mb-0.5">
            Analitik Belajar Siswa
          </p>
          <h2 className="font-display text-2xl font-bold text-[#1E1B4B] dark:text-white">
            Progres Belajar
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {showFullPageLink && (
            <button
              type="button"
              onClick={() => onNavigate('profil')}
              className="text-xs font-semibold text-[#BE185D] dark:text-pink-300 hover:underline"
            >
              Lihat di Pengaturan →
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('evaluasi')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] dark:text-purple-300 hover:underline"
          >
            <Award className="w-4 h-4" />
            <span>
              {bestEvalScore !== null
                ? `Evaluasi Terbaik: ${bestEvalScore}/100`
                : 'Buka Evaluasi'}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
        {/* SVG Progress Ring + Geometric Mastery Diamond */}
        <div className="sm:col-span-5 flex items-center justify-around sm:flex-col gap-4 p-4 rounded-2xl bg-gradient-to-br from-[#F3EEFF] via-[#FFF9F2] to-[#EFFBF5] dark:from-[#211B45] dark:to-[#16132B] border border-purple-200/80 dark:border-purple-300/20 text-[#1E1B4B] dark:text-white">
          <div className="relative w-28 h-28 flex items-center justify-center">
            <svg className="w-28 h-28 -rotate-90" viewBox="0 0 110 110">
              <defs>
                <linearGradient
                  id="progress-ring-grad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#EC4899" />
                  <stop offset="50%" stopColor="#8B5CF6" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>
              <circle
                cx="55"
                cy="55"
                r={ringRadius}
                fill="none"
                stroke="rgba(167,139,250,0.22)"
                strokeWidth="9"
              />
              <circle
                cx="55"
                cy="55"
                r={ringRadius}
                fill="none"
                stroke="url(#progress-ring-grad)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-display text-2xl font-bold text-[#1E1B4B] dark:text-white tabular-nums">
                {overallProgressPct}%
              </span>
              <span className="text-[10px] font-bold text-[#BE185D] dark:text-pink-300">
                Total Progres
              </span>
            </div>
          </div>

          {/* 4-Vertex Geometric Mastery Diagram */}
          <svg
            viewBox="0 0 160 112"
            className="w-36 h-24 shrink-0"
            aria-label="Diagram pencapaian 4 materi transformasi"
          >
            <polygon
              points="80,14 142,56 80,98 18,56"
              fill="rgba(244,114,182,0.12)"
              stroke="rgba(109,40,217,0.35)"
              strokeWidth="1.3"
            />
            <line
              x1="80"
              y1="14"
              x2="80"
              y2="98"
              stroke="rgba(109,40,217,0.25)"
            />
            <line
              x1="18"
              y1="56"
              x2="142"
              y2="56"
              stroke="rgba(109,40,217,0.25)"
            />
            {[
              {
                id: 'translasi' as TransformType,
                x: 80,
                y: 14,
                lx: 80,
                ly: 9,
                label: 'T',
              },
              {
                id: 'refleksi' as TransformType,
                x: 142,
                y: 56,
                lx: 152,
                ly: 59,
                label: 'M',
              },
              {
                id: 'rotasi' as TransformType,
                x: 80,
                y: 98,
                lx: 80,
                ly: 110,
                label: 'R',
              },
              {
                id: 'dilatasi' as TransformType,
                x: 18,
                y: 56,
                lx: 8,
                ly: 59,
                label: 'D',
              },
            ].map((node) => {
              const done = completedTopics.includes(node.id);
              return (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={done ? 5.5 : 4}
                    fill={done ? '#10B981' : '#DDD6FE'}
                    stroke={done ? '#047857' : '#7C3AED'}
                    strokeWidth="1.4"
                  />
                  <text
                    x={node.lx}
                    y={node.ly}
                    textAnchor="middle"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    fill={done ? '#047857' : '#433D72'}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Real Metrics Breakdown */}
        <div className="sm:col-span-7 space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-[#3C356C] dark:text-purple-100">
                Persentase Materi Dipelajari
              </span>
              <span className="font-mono font-bold text-[#BE185D] dark:text-pink-300 tabular-nums">
                {materialPct}% ({completedTopics.length}/4)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-purple-100 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#F472B6] to-[#A78BFA] transition-all duration-300"
                style={{ width: `${materialPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-[#3C356C] dark:text-purple-100">
                Tantangan Matematika Selesai
              </span>
              <span className="font-mono font-bold text-[#047857] dark:text-emerald-300 tabular-nums">
                {completedMissions.length}/4
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-purple-100 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#34D399] to-[#60A5FA] transition-all duration-300"
                style={{
                  width: `${(completedMissions.length / 4) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1 text-xs tabular-nums">
            <div className="p-3 rounded-2xl bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/70 dark:border-purple-300/15">
              <span className="text-[#5B528C] dark:text-purple-300 block">
                Eksperimen Tersimpan
              </span>
              <span className="font-display text-lg font-bold text-[#1E1B4B] dark:text-white mt-0.5 block">
                {savedExperiments.length}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/70 dark:border-purple-300/15">
              <span className="text-[#5B528C] dark:text-purple-300 block">
                Latihan Terjawab Benar
              </span>
              <span className="font-display text-lg font-bold text-[#1E1B4B] dark:text-white mt-0.5 block">
                {solvedPractices.length}/12
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1 border-t border-purple-200/70 dark:border-purple-300/15">
            <span className="text-[#5B528C] dark:text-purple-300">
              Materi terakhir dipelajari
            </span>
            <span className="font-semibold text-[#1E1B4B] dark:text-white">
              {hasStudiedTopic || completedTopics.length > 0
                ? lastMaterial.title.split(' (')[0]
                : 'Belum dimulai'}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onNavigate('tantangan')}
        className="pastel-bouncy w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#262250] dark:text-white bg-[#F3EEFF] dark:bg-white/10 hover:bg-[#FCE7F3] dark:hover:bg-white/15 border border-purple-200 dark:border-purple-300/20 rounded-2xl transition-colors"
      >
        <Trophy className="w-4 h-4 text-amber-500" />
        <span>Kerjakan Tantangan Matematika</span>
      </button>
    </div>
  );
}
