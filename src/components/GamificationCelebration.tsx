import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, Sparkles, Star, X } from 'lucide-react';
import { GamificationCelebrationEvent } from '../types/geometry';

interface GamificationCelebrationProps {
  event: GamificationCelebrationEvent | null;
  onDismiss: () => void;
}

const CONFETTI_PIECES = [
  { id: 1, x: -130, y: -90, color: '#F9A8D4', size: 10, rotate: 45, delay: 0 },
  { id: 2, x: -85, y: -125, color: '#6EE7B7', size: 8, rotate: 120, delay: 0.04 },
  { id: 3, x: -35, y: -140, color: '#7DD3FC', size: 11, rotate: -30, delay: 0.07 },
  { id: 4, x: 20, y: -135, color: '#FDE68A', size: 9, rotate: 75, delay: 0.03 },
  { id: 5, x: 75, y: -120, color: '#C4B5FD', size: 10, rotate: -65, delay: 0.06 },
  { id: 6, x: 125, y: -85, color: '#FDBA74', size: 9, rotate: 95, delay: 0.02 },
  { id: 7, x: -110, y: -35, color: '#A7F3D0', size: 8, rotate: 20, delay: 0.08 },
  { id: 8, x: 115, y: -30, color: '#FBCFE8', size: 10, rotate: -40, delay: 0.05 },
  { id: 9, x: -60, y: -100, color: '#BAE6FD', size: 7, rotate: 160, delay: 0.09 },
  { id: 10, x: 60, y: -105, color: '#FDE047', size: 8, rotate: 15, delay: 0.04 },
  { id: 11, x: 0, y: -150, color: '#F472B6', size: 10, rotate: 60, delay: 0.01 },
  { id: 12, x: -150, y: -60, color: '#DDD6FE', size: 8, rotate: -80, delay: 0.06 },
];

export default function GamificationCelebration({
  event,
  onDismiss,
}: GamificationCelebrationProps) {
  useEffect(() => {
    if (!event) return;
    const timer = window.setTimeout(onDismiss, 4200);
    return () => window.clearTimeout(timer);
  }, [event, onDismiss]);

  return (
    <AnimatePresence>
      {event && (
        <div className="fixed bottom-5 right-5 z-50 pointer-events-none flex flex-col items-end">
          {/* Pastel Confetti Burst */}
          <div className="relative w-0 h-0 self-center">
            {CONFETTI_PIECES.map((p) => (
              <motion.span
                key={`${event.nonce}-${p.id}`}
                initial={{ opacity: 1, x: 0, y: -20, scale: 0.4, rotate: 0 }}
                animate={{
                  opacity: [1, 1, 0],
                  x: p.x,
                  y: p.y,
                  scale: [0.6, 1.2, 0.85],
                  rotate: p.rotate + 180,
                }}
                transition={{
                  duration: 1.25,
                  delay: p.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                  borderRadius: p.id % 2 === 0 ? '9999px' : '3px',
                }}
                className="absolute shadow-xs"
              />
            ))}
          </div>

          {/* Cute Pastel Playground Pop-up Card */}
          <motion.div
            key={event.nonce}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto w-[320px] max-w-[calc(100vw-2.5rem)] rounded-[24px] p-4 bg-gradient-to-br from-[#FFF9F2] via-[#FDF2F8] to-[#ECFDF5] dark:from-[#261E4D] dark:via-[#231B45] dark:to-[#18313A] border-2 border-[#F9A8D4] dark:border-pink-400/45 shadow-[0_18px_40px_-10px_rgba(219,39,119,0.28)]"
          >
            <div className="flex items-start gap-3">
              <motion.div
                initial={{ rotate: -18, scale: 0.7 }}
                animate={{ rotate: [0, -10, 8, 0], scale: 1 }}
                transition={{ duration: 0.55 }}
                className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FDE68A] via-[#FDBA74] to-[#F9A8D4] border border-white/80 flex items-center justify-center shrink-0 shadow-sm"
              >
                {event.unlockedBadge ? (
                  <Award className="w-5 h-5 text-[#92400E]" />
                ) : (
                  <Star className="w-5 h-5 text-[#92400E] fill-[#F59E0B]" />
                )}
              </motion.div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#BE185D] dark:text-pink-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>+{event.xpGained} XP Diraih!</span>
                  </span>
                  <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Tutup pop-up poin"
                    className="p-1 rounded-xl text-[#5B528F] dark:text-purple-200 hover:bg-white/70 dark:hover:bg-white/10"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs font-semibold text-[#262250] dark:text-purple-100 leading-snug">
                  {event.reason}
                </p>

                {event.levelUpTitle && (
                  <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[#F59E0B] bg-gradient-to-r from-[#FEF08A] to-[#FDE68A] text-[#78350F] text-[11px] font-extrabold">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Naik Level: {event.levelUpTitle}!</span>
                  </div>
                )}

                {event.unlockedBadge && (
                  <div
                    className={`mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] font-bold ${event.unlockedBadge.accentBg} ${event.unlockedBadge.accentBorder} ${event.unlockedBadge.accentText}`}
                  >
                    <Award className="w-3.5 h-3.5 shrink-0" />
                    <span>Lencana Terbuka: {event.unlockedBadge.title}!</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
