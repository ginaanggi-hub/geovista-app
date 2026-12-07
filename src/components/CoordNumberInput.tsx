import { useEffect, useState } from 'react';

interface CoordNumberInputProps {
  value: number;
  onChange: (nextVal: number) => void;
  ariaLabel: string;
  min?: number;
  max?: number;
  step?: number;
}

export default function CoordNumberInput({
  value,
  onChange,
  ariaLabel,
  min = -30,
  max = 30,
  step = 1,
}: CoordNumberInputProps) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const handleChange = (raw: string) => {
    setDraft(raw);
    if (raw === '' || raw === '-' || raw === '.' || raw === '-.') return;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      const clamped = Math.max(min, Math.min(max, parsed));
      onChange(clamped);
    }
  };

  const handleBlur = () => {
    const parsed = Number(draft);
    if (!Number.isFinite(parsed) || draft.trim() === '') {
      setDraft(String(value));
    } else {
      const clamped = Math.max(min, Math.min(max, parsed));
      onChange(clamped);
      setDraft(String(clamped));
    }
  };

  return (
    <input
      type="number"
      step={step}
      min={min}
      max={max}
      value={draft}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={handleBlur}
      aria-label={ariaLabel}
      className="w-full px-2.5 py-1.5 text-xs sm:text-sm font-mono bg-white dark:bg-[#0B1736] border border-slate-200 dark:border-white/15 rounded-lg text-slate-900 dark:text-white focus:outline-2 focus:outline-blue-500 dark:focus:outline-cyan-400 tabular-nums"
    />
  );
}
