import { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  PenTool,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import WorkspaceHeader from '../components/WorkspaceHeader';
import { QUIZ_DATA } from '../data/quizData';
import { PageRoute, TransformType } from '../types/geometry';

type TopicFilter = 'semua' | TransformType;

const TOPIC_LABELS: Record<TopicFilter, string> = {
  semua: 'Semua Materi',
  translasi: 'Translasi',
  refleksi: 'Refleksi',
  rotasi: 'Rotasi',
  dilatasi: 'Dilatasi',
};

interface EvaluationPageProps {
  onBack?: () => void;
  onNavigate?: (page: PageRoute) => void;
  onRecordScore?: (score: number) => void;
  isPresentation?: boolean;
  onTogglePresentation?: () => void;
}

export default function EvaluationPage({
  onBack,
  onNavigate,
  onRecordScore,
  isPresentation = false,
  onTogglePresentation,
}: EvaluationPageProps) {
  const [filter, setFilter] = useState<TopicFilter>('semua');
  const [studentName, setStudentName] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const questions = useMemo(() => {
    if (filter === 'semua') return QUIZ_DATA;
    return QUIZ_DATA.filter((q) => q.topic === filter);
  }, [filter]);

  const currentQuestion = questions[currentIdx] ?? questions[0];

  const handleFilterChange = (nextFilter: TopicFilter) => {
    setFilter(nextFilter);
    setCurrentIdx(0);
    setAnswers({});
    setSubmitted(false);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = questions.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;
  const score =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const topicBreakdown = useMemo(() => {
    const topics: TransformType[] = ['translasi', 'refleksi', 'rotasi', 'dilatasi'];
    return topics.map((t) => {
      const subset = questions.filter((q) => q.topic === t);
      const right = subset.filter((q) => answers[q.id] === q.correctIndex).length;
      return {
        topic: t,
        label: TOPIC_LABELS[t],
        total: subset.length,
        correct: right,
      };
    });
  }, [questions, answers]);

  const handleRetry = () => {
    setAnswers({});
    setCurrentIdx(0);
    setSubmitted(false);
  };

  const handleSubmit = () => {
    setSubmitted(true);
    if (onRecordScore) {
      onRecordScore(score);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {onBack && onTogglePresentation ? (
        <WorkspaceHeader
          categoryLabel="Pembelajaran · Asesmen Formatif Pilihan Ganda"
          title="Evaluasi Pembelajaran"
          subtitle="Uji pemahaman konsep, rumus matriks, dan penerapan STEM dari keempat materi transformasi geometri."
          onBack={onBack}
          onReset={handleRetry}
          isPresentation={isPresentation}
          onTogglePresentation={onTogglePresentation}
        />
      ) : (
        <div>
          <p className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-cyan-400 mb-1">
            Asesmen Formatif Pilihan Ganda
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
            Evaluasi Transformasi Geometri
          </h1>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#08122B] border border-slate-200 dark:border-white/10 rounded-xl">
          {(Object.keys(TOPIC_LABELS) as TopicFilter[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleFilterChange(key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                filter === key
                  ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {TOPIC_LABELS[key]}
            </button>
          ))}
        </div>

        <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          Total {questions.length} butir soal
        </span>
      </div>

      {submitted ? (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-[#0A1633] via-[#13285C] to-[#3B1D8E] border border-white/15 text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-cyan-300 text-sm font-medium">
                <Award className="w-5 h-5" />
                <span>
                  Hasil Evaluasi{studentName ? ` · ${studentName}` : ''}
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tabular-nums">
                Skor Akhir: {score} / 100
              </h2>
              <p className="text-sm text-slate-200">
                Kamu menjawab benar {correctCount} dari {questions.length} soal (
                {score >= 80
                  ? 'Sangat Baik — Penguasaan konsep kuat.'
                  : score >= 65
                  ? 'Baik — Terus perdalam bagian yang masih keliru.'
                  : 'Perlu Penguatan — Pelajari kembali pembahasan di bawah dan coba ulangi.'}
                )
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('profil')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-white bg-white/15 hover:bg-white/25 border border-white/20 rounded-xl transition-colors"
                >
                  <PenTool className="w-4 h-4 text-cyan-300" />
                  <span>Tulis Refleksi</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-[#060D21] bg-white hover:bg-cyan-50 rounded-xl transition-colors"
              >
                <RotateCcw className="w-4 h-4 text-violet-700" />
                <span>Ulangi Evaluasi</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {topicBreakdown
              .filter((b) => b.total > 0)
              .map((b) => (
                <div key={b.topic} className="lab-panel rounded-2xl p-4">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {b.label}
                  </div>
                  <div className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                    {b.correct}/{b.total} benar
                  </div>
                </div>
              ))}
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Pembahasan Lengkap Setiap Soal
            </h3>
            {questions.map((q, idx) => {
              const userAns = answers[q.id];
              const isCorrect = userAns === q.correctIndex;
              return (
                <div key={q.id} className="lab-panel rounded-2xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">
                      Soal {idx + 1} · {TOPIC_LABELS[q.topic]} · {q.stemTag}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isCorrect
                          ? 'text-emerald-600 dark:text-emerald-300'
                          : 'text-rose-600 dark:text-rose-300'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Benar</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          <span>
                            {userAns === undefined ? 'Tidak Dijawab' : 'Kurang Tepat'}
                          </span>
                        </>
                      )}
                    </span>
                  </div>

                  <p className="font-medium text-slate-900 dark:text-white text-sm sm:text-base">
                    {q.question}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                    <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10">
                      <span className="text-slate-500 dark:text-slate-400">
                        Jawaban Kamu:{' '}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {userAns !== undefined
                          ? `${String.fromCharCode(65 + userAns)}. ${
                              q.options[userAns]
                            }`
                          : 'Belum dipilih'}
                      </span>
                    </div>
                    <div className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-300 dark:border-emerald-400/30">
                      <span className="text-emerald-700 dark:text-emerald-300">
                        Jawaban Benar:{' '}
                      </span>
                      <span className="font-semibold text-emerald-900 dark:text-emerald-200">
                        {String.fromCharCode(65 + q.correctIndex)}.{' '}
                        {q.options[q.correctIndex]}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-200 bg-violet-50 dark:bg-violet-950/35 border border-violet-200 dark:border-violet-400/25 rounded-xl p-3.5">
                    <strong className="text-blue-700 dark:text-cyan-300">
                      Pembahasan:{' '}
                    </strong>
                    {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 lab-panel rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-blue-600 dark:text-cyan-300">
                Soal {currentIdx + 1} dari {questions.length} ·{' '}
                {TOPIC_LABELS[currentQuestion.topic]}
              </span>
              <span>Konteks: {currentQuestion.stemTag}</span>
            </div>

            <h2 className="text-base sm:text-lg font-medium text-slate-900 dark:text-white leading-relaxed">
              {currentQuestion.question}
            </h2>

            <div className="space-y-3">
              {currentQuestion.options.map((opt, oIdx) => {
                const isSelected = answers[currentQuestion.id] === oIdx;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    onClick={() => handleSelectOption(currentQuestion.id, oIdx)}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm sm:text-base transition-colors flex items-center gap-3 ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-violet-600/30 border-blue-500 dark:border-violet-400 text-blue-950 dark:text-white font-semibold'
                        : 'bg-slate-50 dark:bg-[#060D21] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-cyan-400/40'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                          : 'bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/15 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {String.fromCharCode(65 + oIdx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 disabled:opacity-40 rounded-xl"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Sebelumnya</span>
                </button>
                <button
                  type="button"
                  disabled={currentIdx === questions.length - 1}
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 disabled:opacity-40 rounded-xl"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 rounded-xl transition-all"
              >
                Selesai & Lihat Skor ({answeredCount}/{questions.length})
              </button>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="lab-panel rounded-2xl p-5 space-y-3">
              <label
                htmlFor="eval-student-name"
                className="block text-xs font-semibold text-blue-600 dark:text-cyan-300"
              >
                Nama Siswa (Opsional)
              </label>
              <input
                id="eval-student-name"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Contoh: Nadira Putri - XII MIPA 2"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-2 focus:outline-blue-500 dark:focus:outline-cyan-400"
              />
            </div>

            <div className="lab-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Navigasi Nomor Soal
                </h3>
                <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {answeredCount}/{questions.length} terjawab
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {questions.map((q, idx) => {
                  const isCurrent = idx === currentIdx;
                  const isAnswered = answers[q.id] !== undefined;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`py-2 text-xs font-mono font-semibold rounded-xl border transition-colors ${
                        isCurrent
                          ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white border-transparent'
                          : isAnswered
                          ? 'bg-blue-50 dark:bg-violet-600/25 text-blue-700 dark:text-violet-200 border-blue-300 dark:border-violet-400/40'
                          : 'bg-slate-50 dark:bg-[#060D21] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-blue-400 dark:hover:border-cyan-400/40'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
