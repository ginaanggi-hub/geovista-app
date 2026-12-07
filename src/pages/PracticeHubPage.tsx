import { useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import WorkspaceHeader from '../components/WorkspaceHeader';
import { MATERIALS_DATA } from '../data/materialsData';
import { TransformType } from '../types/geometry';

interface PracticeHubPageProps {
  solvedPractices: string[];
  onPracticeSolved: (practiceId: string) => void;
  onBack: () => void;
  isPresentation: boolean;
  onTogglePresentation: () => void;
}

type FilterKey = 'semua' | TransformType;

export default function PracticeHubPage({
  solvedPractices,
  onPracticeSolved,
  onBack,
  isPresentation,
  onTogglePresentation,
}: PracticeHubPageProps) {
  const [filter, setFilter] = useState<FilterKey>('semua');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(
    {}
  );
  const [checkedAnswers, setCheckedAnswers] = useState<Record<string, boolean>>(
    {}
  );
  const [visibleHints, setVisibleHints] = useState<Record<string, boolean>>({});

  const allPractices = useMemo(() => {
    const items = MATERIALS_DATA.flatMap((m) =>
      m.practices.map((p) => ({
        ...p,
        topic: m.id,
        topicTitle: m.title.split(' (')[0],
      }))
    );
    if (filter === 'semua') return items;
    return items.filter((item) => item.topic === filter);
  }, [filter]);

  const handleReset = () => {
    setSelectedAnswers({});
    setCheckedAnswers({});
    setVisibleHints({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <WorkspaceHeader
        categoryLabel="Pembelajaran · Bank Latihan Soal Terbimbing"
        title="Latihan Soal Transformasi Geometri"
        subtitle="Pilih topik transformasi, gunakan petunjuk jika diperlukan, dan periksa jawabanmu untuk melihat pembahasan langkah demi langkah."
        onBack={onBack}
        onReset={handleReset}
        isPresentation={isPresentation}
        onTogglePresentation={onTogglePresentation}
      />

      <div className="lab-panel rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-white/[0.06] rounded-xl border border-slate-200 dark:border-white/10">
          {(
            [
              { id: 'semua', label: 'Semua Topik (12)' },
              { id: 'translasi', label: 'Translasi' },
              { id: 'refleksi', label: 'Refleksi' },
              { id: 'rotasi', label: 'Rotasi' },
              { id: 'dilatasi', label: 'Dilatasi' },
            ] as { id: FilterKey; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
          Total soal dikuasai:{' '}
          <strong className="font-mono text-blue-600 dark:text-cyan-300">
            {solvedPractices.length}/12
          </strong>
        </div>
      </div>

      <div className="space-y-4">
        {allPractices.map((pr, idx) => {
          const picked = selectedAnswers[pr.id];
          const isChecked = checkedAnswers[pr.id];
          const isCorrect = picked === pr.correctIndex;
          const hintOpen = visibleHints[pr.id];
          const masteredBefore = solvedPractices.includes(pr.id);

          return (
            <div
              key={pr.id}
              className="lab-panel rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-blue-600 dark:text-cyan-300">
                      Soal {idx + 1} · {pr.topicTitle}
                    </span>
                    {masteredBefore && (
                      <span className="text-emerald-600 dark:text-emerald-300 font-semibold">
                        · Dikuasai
                      </span>
                    )}
                  </div>
                  <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                    {pr.question}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setVisibleHints((prev) => ({
                      ...prev,
                      [pr.id]: !prev[pr.id],
                    }))
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-300 shrink-0"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{hintOpen ? 'Tutup Petunjuk' : 'Petunjuk'}</span>
                </button>
              </div>

              {hintOpen && (
                <div className="text-xs text-blue-800 dark:text-cyan-200 bg-blue-50 dark:bg-cyan-950/40 border border-blue-200 dark:border-cyan-400/25 rounded-xl px-3.5 py-2.5">
                  Petunjuk: {pr.hint}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {pr.options.map((opt, oIdx) => {
                  const isSelected = picked === oIdx;
                  let btnStyle =
                    'bg-slate-50 dark:bg-[#060D21] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-blue-400';

                  if (isChecked) {
                    if (oIdx === pr.correctIndex) {
                      btnStyle =
                        'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 dark:border-emerald-400 text-emerald-800 dark:text-emerald-200 font-semibold';
                    } else if (isSelected) {
                      btnStyle =
                        'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-700 dark:text-rose-200';
                    }
                  } else if (isSelected) {
                    btnStyle =
                      'bg-violet-50 dark:bg-violet-600/30 border-violet-500 dark:border-violet-400 text-violet-900 dark:text-white font-semibold';
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() => {
                        setSelectedAnswers((prev) => ({
                          ...prev,
                          [pr.id]: oIdx,
                        }));
                        setCheckedAnswers((prev) => ({
                          ...prev,
                          [pr.id]: false,
                        }));
                      }}
                      className={`text-left px-4 py-2.5 rounded-xl border text-sm transition-colors ${btnStyle}`}
                    >
                      <span className="font-mono text-xs mr-2 opacity-75">
                        {String.fromCharCode(65 + oIdx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  disabled={picked === undefined}
                  onClick={() => {
                    setCheckedAnswers((prev) => ({ ...prev, [pr.id]: true }));
                    if (picked === pr.correctIndex) {
                      onPracticeSolved(pr.id);
                    }
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition-all"
                >
                  Periksa Jawaban
                </button>

                {isChecked && (
                  <div
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      isCorrect
                        ? 'text-emerald-600 dark:text-emerald-300'
                        : 'text-rose-600 dark:text-rose-300'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Jawaban Benar!</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Kurang tepat, pelajari pembahasan di bawah.</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {isChecked && (
                <div className="bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 rounded-xl p-3.5 text-sm text-slate-700 dark:text-slate-200">
                  <span className="font-semibold text-blue-600 dark:text-cyan-300">
                    Pembahasan:{' '}
                  </span>
                  {pr.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
