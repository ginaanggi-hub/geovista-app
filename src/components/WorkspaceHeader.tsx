import { useState } from 'react';
import {
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Maximize2,
  Minimize2,
  RotateCcw,
} from 'lucide-react';

interface WorkspaceHeaderProps {
  title: string;
  subtitle?: string;
  categoryLabel?: string;
  onBack: () => void;
  onReset?: () => void;
  onSave?: () => void;
  isPresentation: boolean;
  onTogglePresentation: () => void;
  isCompleted?: boolean;
  onToggleCompleted?: () => void;
}

export default function WorkspaceHeader({
  title,
  subtitle,
  categoryLabel,
  onBack,
  onReset,
  onSave,
  isPresentation,
  onTogglePresentation,
  isCompleted,
  onToggleCompleted,
}: WorkspaceHeaderProps) {
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleSave = () => {
    if (!onSave) return;
    onSave();
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2200);
  };

  return (
    <div className="lab-panel rounded-[20px] p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0">
        <button
          type="button"
          onClick={onBack}
          title="Kembali ke Dashboard"
          className="pastel-bouncy inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-2xl border border-purple-200 dark:border-purple-300/20 bg-[#FFF9F2] dark:bg-white/[0.06] text-[#262250] dark:text-purple-100 hover:bg-[#F3EEFF] dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali</span>
        </button>

        <div className="min-w-0">
          {categoryLabel && (
            <p className="text-xs font-bold text-[#BE185D] dark:text-pink-300 truncate">
              {categoryLabel}
            </p>
          )}
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#1E1B4B] dark:text-white tracking-tight truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#433D72] dark:text-purple-200 mt-0.5 line-clamp-2">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {onToggleCompleted && (
          <button
            type="button"
            onClick={onToggleCompleted}
            className={`pastel-bouncy inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-2xl border transition-colors whitespace-nowrap shrink-0 ${
              isCompleted
                ? 'bg-[#D1FAE5] dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-400/50 text-[#065F46] dark:text-emerald-300'
                : 'bg-[#FFF9F2] dark:bg-white/[0.06] border-purple-200 dark:border-purple-300/20 text-[#262250] dark:text-purple-100 hover:border-pink-300 dark:hover:border-pink-400/50'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isCompleted ? 'Materi Selesai' : 'Tandai Selesai'}</span>
          </button>
        )}

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="pastel-bouncy inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-2xl border border-purple-200 dark:border-purple-300/20 bg-[#FFF9F2] dark:bg-white/[0.06] text-[#262250] dark:text-purple-100 hover:bg-[#F3EEFF] dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}

        {onSave && (
          <button
            type="button"
            onClick={handleSave}
            className={`pastel-bouncy inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-2xl border transition-colors whitespace-nowrap shrink-0 ${
              savedFeedback
                ? 'bg-emerald-500 border-emerald-500 text-white'
                : 'bg-[#FFF9F2] dark:bg-white/[0.06] border-purple-200 dark:border-purple-300/20 text-[#262250] dark:text-purple-100 hover:bg-[#F3EEFF] dark:hover:bg-white/10'
            }`}
          >
            {savedFeedback ? (
              <>
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>Tersimpan</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>Simpan</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onTogglePresentation}
          className={`pastel-bouncy inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-2xl transition-all whitespace-nowrap shrink-0 ${
            isPresentation
              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-sm'
              : 'bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white hover:brightness-105 shadow-sm'
          }`}
        >
          {isPresentation ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Keluar Presentasi</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Presentasi</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
