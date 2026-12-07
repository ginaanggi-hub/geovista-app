import { useState } from 'react';
import { Award, CheckCircle2, Trophy } from 'lucide-react';
import { PageRoute, TransformType } from '../types/geometry';
import WorkspaceHeader from './WorkspaceHeader';

interface MathMissionsSectionProps {
  onNavigate: (page: PageRoute) => void;
  completedIds: string[];
  onMissionCompleted: (missionId: string) => void;
  onBack?: () => void;
  isPresentation?: boolean;
  onTogglePresentation?: () => void;
}

interface MissionItem {
  id: string;
  topic: TransformType;
  title: string;
  badgeTitle: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const MISSIONS: MissionItem[] = [
  {
    id: 'misi-translasi',
    topic: 'translasi',
    title: 'Misi Translasi',
    badgeTitle: 'Navigator Vektor',
    prompt:
      'Robot pemindai berada di titik A(-3, 4) dan harus menuju target B(2, -1). Vektor translasi T(a, b) yang tepat adalah ...',
    options: ['T(5, -5)', 'T(-5, 5)', 'T(1, 3)', 'T(-1, -3)'],
    correctIndex: 0,
    explanation: 'T = (2 - (-3), -1 - 4) = (5, -5).',
  },
  {
    id: 'misi-refleksi',
    topic: 'refleksi',
    title: 'Tantangan Refleksi',
    badgeTitle: 'Arsitek Simetri',
    prompt:
      'Sensor optik di titik P(4, -2) dipantulkan terhadap garis cermin y = x. Koordinat bayangan sensor adalah ...',
    options: ['(-2, 4)', '(2, -4)', '(-4, 2)', '(4, 2)'],
    correctIndex: 0,
    explanation: 'Refleksi terhadap garis y = x menukar x dan y menjadi (-2, 4).',
  },
  {
    id: 'misi-rotasi',
    topic: 'rotasi',
    title: 'Eksperimen Rotasi',
    badgeTitle: 'Master Kinematika',
    prompt:
      'Ujung bilah turbin berada di K(5, 2) dan berputar +90° (berlawanan jarum jam) terhadap O(0, 0). Posisi barunya adalah ...',
    options: ['(-2, 5)', '(2, -5)', '(-5, -2)', '(2, 5)'],
    correctIndex: 0,
    explanation: 'Rotasi +90° pusat O(0, 0) memetakan (x, y) menjadi (-y, x) = (-2, 5).',
  },
  {
    id: 'misi-dilatasi',
    topic: 'dilatasi',
    title: 'Tantangan Dilatasi',
    badgeTitle: 'Ahli Skala CAD',
    prompt:
      'Komponen segitiga dengan luas 8 cm² diperbesar menggunakan faktor skala k = 2,5. Luas komponen setelah dilatasi adalah ...',
    options: ['50 cm²', '20 cm²', '40 cm²', '64 cm²'],
    correctIndex: 0,
    explanation: 'Luas bayangan = k² × Luas awal = (2,5)² × 8 = 6,25 × 8 = 50 cm².',
  },
];

export default function MathMissionsSection({
  onNavigate,
  completedIds,
  onMissionCompleted,
  onBack,
  isPresentation = false,
  onTogglePresentation,
}: MathMissionsSectionProps) {
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<Record<string, 'correct' | 'wrong'>>({});

  const completionPct = Math.round(
    (completedIds.length / MISSIONS.length) * 100
  );

  const handleCheck = (mission: MissionItem) => {
    const picked = selectedOptions[mission.id];
    if (picked === undefined) return;
    if (picked === mission.correctIndex) {
      setFeedback((prev) => ({ ...prev, [mission.id]: 'correct' }));
      onMissionCompleted(mission.id);
    } else {
      setFeedback((prev) => ({ ...prev, [mission.id]: 'wrong' }));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {onBack && onTogglePresentation && (
        <WorkspaceHeader
          categoryLabel="Pembelajaran · Berbasis Tantangan STEM"
          title="Tantangan Matematika"
          subtitle="Selesaikan keempat misi koordinat di bawah ini untuk membuka lencana pencapaian akademis sebelum mengikuti Evaluasi Akhir."
          onBack={onBack}
          isPresentation={isPresentation}
          onTogglePresentation={onTogglePresentation}
        />
      )}

      <div className="lab-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-cyan-400 mb-1 flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              <span>Misi Pemecahan Masalah Koordinat</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              Empat Tantangan Transformasi STEM
            </h2>
          </div>

          <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-2xl p-4 min-w-[260px] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-300 font-medium">
                Progres Penyelesaian
              </span>
              <span className="font-mono font-bold text-blue-600 dark:text-cyan-300 tabular-nums">
                {completedIds.length}/{MISSIONS.length} Misi ({completionPct}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-violet-600 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Lencana Diraih: {completedIds.length}</span>
              <button
                type="button"
                onClick={() => onNavigate('evaluasi')}
                className="text-blue-600 dark:text-cyan-300 hover:underline font-semibold"
              >
                Lanjut Evaluasi →
              </button>
            </div>
          </div>
        </div>

        {/* 4 Interactive Mission Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MISSIONS.map((m, idx) => {
            const isDone = completedIds.includes(m.id);
            const state = feedback[m.id];
            const picked = selectedOptions[m.id];

            return (
              <div
                key={m.id}
                className={`rounded-2xl p-5 border transition-colors flex flex-col justify-between space-y-4 ${
                  isDone
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-400/40'
                    : 'bg-slate-50 dark:bg-[#060D21]/90 border-slate-200 dark:border-white/10'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-blue-600 dark:text-cyan-300">
                      Misi 0{idx + 1} · {m.title}
                    </span>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-semibold">
                        <Award className="w-3.5 h-3.5" />
                        <span>{m.badgeTitle}</span>
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">
                        Belum Selesai
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white leading-relaxed">
                    {m.prompt}
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    {m.options.map((opt, oIdx) => {
                      const isSel = picked === oIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => {
                            setSelectedOptions((prev) => ({
                              ...prev,
                              [m.id]: oIdx,
                            }));
                            setFeedback((prev) => {
                              const next = { ...prev };
                              delete next[m.id];
                              return next;
                            });
                          }}
                          className={`text-left px-3 py-2 rounded-xl border text-xs sm:text-sm font-mono transition-colors ${
                            isSel
                              ? 'bg-blue-50 dark:bg-violet-600/35 border-blue-500 dark:border-violet-400 text-blue-900 dark:text-white font-semibold'
                              : 'bg-white dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-blue-400 dark:hover:border-cyan-400/40'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={picked === undefined}
                      onClick={() => handleCheck(m)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 disabled:opacity-40 rounded-xl transition-all"
                    >
                      Verifikasi Misi
                    </button>

                    {state === 'correct' && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Misi Tuntas!</span>
                      </span>
                    )}
                    {state === 'wrong' && (
                      <span className="text-xs font-semibold text-amber-600 dark:text-amber-300">
                        Coba hitung kembali.
                      </span>
                    )}
                  </div>

                  {(state === 'correct' || isDone) && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Pembahasan: {m.explanation}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
