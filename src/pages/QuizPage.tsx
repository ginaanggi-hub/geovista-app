import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import WorkspaceHeader from '../components/WorkspaceHeader';
import { QUIZ_DATA } from '../data/quizData';
import { TransformType } from '../types/geometry';

interface QuizPageProps {
  onBack: () => void;
  onFinishQuiz: (score: number) => void;
  isPresentation: boolean;
  onTogglePresentation: () => void;
}

type QuizFilter = 'semua' | TransformType;

const TOPIC_NAME: Record<TransformType, string> = {
  translasi: 'Translasi',
  refleksi: 'Refleksi',
  rotasi: 'Rotasi',
  dilatasi: 'Dilatasi',
};

export default function QuizPage({
  onBack,
  onFinishQuiz,
  isPresentation,
  onTogglePresentation,
}: QuizPageProps) {
  const [filter, setFilter] = useState<QuizFilter>('semua');
  const [index, setIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [correctTotal, setCorrectTotal] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = useMemo(() => {
    if (filter === 'semua') return QUIZ_DATA;
    return QUIZ_DATA.filter((q) => q.topic === filter);
  }, [filter]);

  const current = questions[index] ?? questions[0];

  const handleRestart = (nextFilter: QuizFilter = filter) => {
    setFilter(nextFilter);
    setIndex(0);
    setPickedOption(null);
    setConfirmed(false);
    setCorrectTotal(0);
    setStreak(0);
    setBestStreak(0);
    setFinished(false);
  };

  const handleConfirm = () => {
    if (pickedOption === null || confirmed) return;
    setConfirmed(true);
    if (pickedOption === current.correctIndex) {
      setCorrectTotal((c) => c + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      const pct = Math.round((correctTotal / questions.length) * 100);
      onFinishQuiz(pct);
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setPickedOption(null);
      setConfirmed(false);
    }
  };

  const finalPct = Math.round((correctTotal / questions.length) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <WorkspaceHeader
        categoryLabel="Pembelajaran · Umpan Balik Langsung"
        title="Kuis Interaktif Cepat"
        subtitle="Jawab soal satu per satu dengan konfirmasi instan, penghitung beruntun (streak), dan pembahasan langsung."
        onBack={onBack}
        onReset={() => handleRestart(filter)}
        isPresentation={isPresentation}
        onTogglePresentation={onTogglePresentation}
      />

      <div className="lab-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-white/[0.06] rounded-xl border border-slate-200 dark:border-white/10">
          {(
            [
              { id: 'semua', label: 'Semua Materi' },
              { id: 'translasi', label: 'Translasi' },
              { id: 'refleksi', label: 'Refleksi' },
              { id: 'rotasi', label: 'Rotasi' },
              { id: 'dilatasi', label: 'Dilatasi' },
            ] as { id: QuizFilter; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => handleRestart(f.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filter === f.id
                  ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-300 font-semibold">
            <Flame className="w-4 h-4" />
            <span>Streak: {streak}</span>
          </span>
          <span className="text-slate-600 dark:text-slate-300 font-semibold">
            Benar: {correctTotal}/{questions.length}
          </span>
        </div>
      </div>

      {finished ? (
        <div className="lab-panel rounded-2xl p-8 text-center max-w-2xl mx-auto space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center">
            <Trophy className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400">
              Sesi Kuis Selesai
            </p>
            <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
              Skor Kuis: {finalPct} / 100
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Kamu menjawab benar {correctTotal} dari {questions.length} soal
              dengan beruntun terbaik {bestStreak} soal berturut-turut.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleRestart(filter)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 rounded-xl transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Mainkan Kuis Lagi</span>
          </button>
        </div>
      ) : (
        <div className="lab-panel rounded-2xl p-6 max-w-3xl mx-auto space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-blue-600 dark:text-cyan-300">
                Pertanyaan {index + 1} dari {questions.length} ·{' '}
                {TOPIC_NAME[current.topic]}
              </span>
              <span>Konteks: {current.stemTag}</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all duration-300"
                style={{ width: `${((index + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-relaxed">
            {current.question}
          </h2>

          <div className="space-y-2.5">
            {current.options.map((opt, oIdx) => {
              const isSelected = pickedOption === oIdx;
              let style =
                'bg-slate-50 dark:bg-[#060D21] border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 hover:border-blue-400';

              if (confirmed) {
                if (oIdx === current.correctIndex) {
                  style =
                    'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 dark:border-emerald-400 text-emerald-900 dark:text-emerald-200 font-semibold';
                } else if (isSelected) {
                  style =
                    'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-800 dark:text-rose-200';
                }
              } else if (isSelected) {
                style =
                  'bg-violet-50 dark:bg-violet-600/30 border-violet-500 dark:border-violet-400 text-violet-900 dark:text-white font-semibold';
              }

              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={confirmed}
                  onClick={() => setPickedOption(oIdx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm sm:text-base transition-colors flex items-center gap-3 ${style}`}
                >
                  <span className="font-mono text-xs font-bold w-6 h-6 rounded-md bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + oIdx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {confirmed && (
            <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-4 space-y-2">
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                  pickedOption === current.correctIndex
                    ? 'text-emerald-600 dark:text-emerald-300'
                    : 'text-rose-600 dark:text-rose-300'
                }`}
              >
                {pickedOption === current.correctIndex ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Tepat Sekali!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    <span>Belum tepat.</span>
                  </>
                )}
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {current.explanation}
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
            {!confirmed ? (
              <button
                type="button"
                disabled={pickedOption === null}
                onClick={handleConfirm}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 disabled:opacity-40 rounded-xl transition-all"
              >
                Kirim Jawaban
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 rounded-xl transition-all"
              >
                <span>
                  {index + 1 >= questions.length
                    ? 'Lihat Hasil Akhir'
                    : 'Soal Berikutnya'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
