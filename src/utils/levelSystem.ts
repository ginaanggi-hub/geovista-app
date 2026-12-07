export interface StudentLevelInfo {
  level: number;
  title: string;
  shortLabel: string;
  minXp: number;
  nextXp: number | null;
  progressPct: number;
  badgeGradient: string;
}

export function getStudentLevelInfo(xp: number): StudentLevelInfo {
  if (xp < 100) {
    return {
      level: 1,
      title: 'Penjelajah Koordinat',
      shortLabel: 'Level 1: Penjelajah Koordinat',
      minXp: 0,
      nextXp: 100,
      progressPct: Math.min(100, Math.round((xp / 100) * 100)),
      badgeGradient:
        'from-[#BAE6FD] via-[#D1FAE5] to-[#FEF9C3] border-[#7DD3FC] text-[#0C4A6E]',
    };
  }

  if (xp < 250) {
    return {
      level: 2,
      title: 'Master Transformasi',
      shortLabel: 'Level 2: Master Transformasi',
      minXp: 100,
      nextXp: 250,
      progressPct: Math.min(100, Math.round(((xp - 100) / 150) * 100)),
      badgeGradient:
        'from-[#FBCFE8] via-[#DDD6FE] to-[#FEF08A] border-[#F472B6] text-[#831843]',
    };
  }

  if (xp < 450) {
    return {
      level: 3,
      title: 'Arsitek Geometri',
      shortLabel: 'Level 3: Arsitek Geometri',
      minXp: 250,
      nextXp: 450,
      progressPct: Math.min(100, Math.round(((xp - 250) / 200) * 100)),
      badgeGradient:
        'from-[#A7F3D0] via-[#7DD3FC] to-[#C4B5FD] border-[#34D399] text-[#065F46]',
    };
  }

  return {
    level: 4,
    title: 'Grandmaster STEM',
    shortLabel: 'Level 4: Grandmaster STEM',
    minXp: 450,
    nextXp: null,
    progressPct: 100,
    badgeGradient:
      'from-[#FDE68A] via-[#FDBA74] to-[#F9A8D4] border-[#F59E0B] text-[#78350F]',
  };
}
