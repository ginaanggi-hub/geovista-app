import { useCallback, useEffect, useRef, useState } from 'react';
import { BADGES_DATA } from '../data/badgesData';
import {
  GamificationCelebrationEvent,
  PageRoute,
  SavedExperiment,
  SharedShapeData,
  StudentProfile,
  ThemeMode,
  TransformType,
} from '../types/geometry';
import { CUSTOM_SHAPE_PRESETS } from '../utils/shapePresets';
import { getStudentLevelInfo } from '../utils/levelSystem';

const KEYS = {
  theme: 'geovista_theme_pastel_v1',
  profile: 'geovista_profile_v1',
  completedTopics: 'geovista_completed_topics_v1',
  lastTopic: 'geovista_last_topic_v1',
  missions: 'geovista_missions_completed_v1',
  bestScore: 'geovista_best_eval_score_v1',
  practiceSolved: 'geovista_practice_solved_v1',
  experiments: 'geovista_saved_experiments_v1',
  sharedShape: 'geovista_shared_shape_v1',
  hasStudied: 'geovista_has_studied_v1',
  openedApp: 'geovista_opened_app_v1',
  xp: 'geovista_xp_v1',
  unlockedBadges: 'geovista_unlocked_badges_v1',
  awardedXpEvents: 'geovista_awarded_xp_events_v1',
};

const DEFAULT_SHARED_SHAPE: SharedShapeData = {
  name: 'Segitiga 1',
  kind: 'segitiga',
  points: CUSTOM_SHAPE_PRESETS.segitiga.points.map((p) => ({ ...p })),
  fromBuilder: false,
};

const DEFAULT_PROFILE: StudentProfile = {
  name: 'Siswa SMA/SMK',
  nickname: '',
  studentClass: '',
  gradeClass: '',
  major: '',
  school: '',
  learningGoal: 'Menguasai Transformasi Geometri dan Penerapan Matriks STEM',
  bio: '',
  avatarUrl: '',
};

function normalizeStoredProfile(raw: Partial<StudentProfile>): StudentProfile {
  const merged: StudentProfile = { ...DEFAULT_PROFILE, ...raw };

  if (merged.name === 'Siswa Kelas XII') {
    merged.name = 'Siswa SMA/SMK';
  }
  if (merged.studentClass === 'XII MIPA / SMK Teknik') {
    merged.studentClass = '';
  }
  if (merged.school === 'SMA/SMK Indonesia') {
    merged.school = '';
  }
  if (
    merged.gradeClass === undefined &&
    merged.major === undefined &&
    merged.studentClass.trim()
  ) {
    merged.gradeClass = merged.studentClass.trim();
  }

  return merged;
}

export function useGeovistaStore() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(KEYS.theme);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  const [profile, setProfile] = useState<StudentProfile>(() => {
    try {
      const saved = localStorage.getItem(KEYS.profile);
      if (saved) return normalizeStoredProfile(JSON.parse(saved));
    } catch {
      // ignore
    }
    return DEFAULT_PROFILE;
  });

  const [completedTopics, setCompletedTopics] = useState<TransformType[]>(() => {
    try {
      const saved = localStorage.getItem(KEYS.completedTopics);
      if (saved) {
        const parsed = JSON.parse(saved) as TransformType[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [lastTopic, setLastTopic] = useState<TransformType>(() => {
    try {
      const saved = localStorage.getItem(KEYS.lastTopic) as TransformType | null;
      if (
        saved === 'translasi' ||
        saved === 'refleksi' ||
        saved === 'rotasi' ||
        saved === 'dilatasi'
      ) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'translasi';
  });

  const [hasStudiedTopic, setHasStudiedTopic] = useState<boolean>(() => {
    try {
      if (localStorage.getItem(KEYS.hasStudied) === '1') return true;
      const savedCompleted = localStorage.getItem(KEYS.completedTopics);
      if (savedCompleted && JSON.parse(savedCompleted).length > 0) return true;
    } catch {
      // ignore
    }
    return false;
  });

  const [hasOpenedApp, setHasOpenedApp] = useState<boolean>(() => {
    try {
      if (localStorage.getItem(KEYS.openedApp) === '1') return true;
      if (localStorage.getItem(KEYS.hasStudied) === '1') return true;
      const savedCompleted = localStorage.getItem(KEYS.completedTopics);
      if (savedCompleted && JSON.parse(savedCompleted).length > 0) return true;
    } catch {
      // ignore
    }
    return false;
  });

  const [completedMissions, setCompletedMissions] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(KEYS.missions);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [bestEvalScore, setBestEvalScore] = useState<number | null>(() => {
    try {
      const saved = localStorage.getItem(KEYS.bestScore);
      if (saved !== null) {
        const n = Number(saved);
        if (!Number.isNaN(n)) return n;
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [solvedPractices, setSolvedPractices] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(KEYS.practiceSolved);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [savedExperiments, setSavedExperiments] = useState<SavedExperiment[]>(
    () => {
      try {
        const saved = localStorage.getItem(KEYS.experiments);
        if (saved) {
          const parsed = JSON.parse(saved) as SavedExperiment[];
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // ignore
      }
      return [];
    }
  );

  const [sharedShape, setSharedShape] = useState<SharedShapeData>(() => {
    try {
      const saved = localStorage.getItem(KEYS.sharedShape);
      if (saved) {
        const parsed = JSON.parse(saved) as SharedShapeData;
        if (parsed && Array.isArray(parsed.points) && parsed.points.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_SHARED_SHAPE;
  });

  const [xp, setXp] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(KEYS.xp);
      if (saved !== null) {
        const n = Number(saved);
        if (!Number.isNaN(n) && n >= 0) return n;
      }
    } catch {
      // ignore
    }
    return 0;
  });

  const [unlockedBadges, setUnlockedBadges] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(KEYS.unlockedBadges);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [awardedXpEvents, setAwardedXpEvents] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(KEYS.awardedXpEvents);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [celebration, setCelebration] =
    useState<GamificationCelebrationEvent | null>(null);

  const awardedEventsRef = useRef<string[]>(awardedXpEvents);
  const unlockedBadgesRef = useRef<string[]>(unlockedBadges);
  const xpRef = useRef<number>(xp);

  useEffect(() => {
    awardedEventsRef.current = awardedXpEvents;
  }, [awardedXpEvents]);

  useEffect(() => {
    unlockedBadgesRef.current = unlockedBadges;
  }, [unlockedBadges]);

  useEffect(() => {
    xpRef.current = xp;
  }, [xp]);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.profile, JSON.stringify(profile));
    } catch {
      // handled in updateProfileSafe
    }
  }, [profile]);

  const updateProfileSafe = useCallback((next: StudentProfile): boolean => {
    try {
      localStorage.setItem(KEYS.profile, JSON.stringify(next));
      setProfile(next);
      return true;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.completedTopics, JSON.stringify(completedTopics));
    } catch {
      // ignore
    }
  }, [completedTopics]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.lastTopic, lastTopic);
    } catch {
      // ignore
    }
  }, [lastTopic]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.missions, JSON.stringify(completedMissions));
    } catch {
      // ignore
    }
  }, [completedMissions]);

  useEffect(() => {
    try {
      if (bestEvalScore !== null) {
        localStorage.setItem(KEYS.bestScore, String(bestEvalScore));
      } else {
        localStorage.removeItem(KEYS.bestScore);
      }
    } catch {
      // ignore
    }
  }, [bestEvalScore]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.practiceSolved, JSON.stringify(solvedPractices));
    } catch {
      // ignore
    }
  }, [solvedPractices]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.experiments, JSON.stringify(savedExperiments));
    } catch {
      // ignore
    }
  }, [savedExperiments]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.sharedShape, JSON.stringify(sharedShape));
    } catch {
      // ignore
    }
  }, [sharedShape]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.hasStudied, hasStudiedTopic ? '1' : '0');
    } catch {
      // ignore
    }
  }, [hasStudiedTopic]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.openedApp, hasOpenedApp ? '1' : '0');
    } catch {
      // ignore
    }
  }, [hasOpenedApp]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.xp, String(xp));
    } catch {
      // ignore
    }
  }, [xp]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.unlockedBadges, JSON.stringify(unlockedBadges));
    } catch {
      // ignore
    }
  }, [unlockedBadges]);

  useEffect(() => {
    try {
      localStorage.setItem(
        KEYS.awardedXpEvents,
        JSON.stringify(awardedXpEvents)
      );
    } catch {
      // ignore
    }
  }, [awardedXpEvents]);

  const dismissCelebration = useCallback(() => {
    setCelebration(null);
  }, []);

  const awardXpEvent = useCallback(
    (
      eventId: string,
      xpAmount: number,
      reason: string,
      badgeId?: string
    ): boolean => {
      if (awardedEventsRef.current.includes(eventId)) return false;

      const nextEvents = [...awardedEventsRef.current, eventId];
      awardedEventsRef.current = nextEvents;
      setAwardedXpEvents(nextEvents);

      const prevXp = xpRef.current;
      const nextXp = prevXp + xpAmount;
      xpRef.current = nextXp;
      setXp(nextXp);

      const prevLevel = getStudentLevelInfo(prevXp);
      const nextLevel = getStudentLevelInfo(nextXp);
      const levelUpTitle =
        nextLevel.level > prevLevel.level ? nextLevel.shortLabel : undefined;

      let newlyUnlockedBadge: (typeof BADGES_DATA)[number] | undefined;
      if (badgeId) {
        const def = BADGES_DATA.find((b) => b.id === badgeId);
        if (def && !unlockedBadgesRef.current.includes(badgeId)) {
          newlyUnlockedBadge = def;
          const nextBadges = [...unlockedBadgesRef.current, badgeId];
          unlockedBadgesRef.current = nextBadges;
          setUnlockedBadges(nextBadges);
        }
      }

      setCelebration({
        nonce: Date.now() + Math.floor(Math.random() * 1000),
        xpGained: xpAmount,
        reason,
        unlockedBadge: newlyUnlockedBadge,
        levelUpTitle,
      });

      return true;
    },
    []
  );

  const toggleTopicCompleted = useCallback(
    (topic: TransformType) => {
      setHasStudiedTopic(true);
      const isAlreadyDone = completedTopics.includes(topic);
      setCompletedTopics((prev) =>
        prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
      );
      if (!isAlreadyDone) {
        const label = topic.charAt(0).toUpperCase() + topic.slice(1);
        awardXpEvent(
          `topic-${topic}`,
          50,
          `Menyelesaikan modul ${label}`,
          `master-${topic}`
        );
      }
    },
    [completedTopics, awardXpEvent]
  );

  const markTopicCompleted = useCallback(
    (topic: TransformType) => {
      setHasStudiedTopic(true);
      setCompletedTopics((prev) =>
        prev.includes(topic) ? prev : [...prev, topic]
      );
      const label = topic.charAt(0).toUpperCase() + topic.slice(1);
      awardXpEvent(
        `topic-${topic}`,
        50,
        `Menyelesaikan modul ${label}`,
        `master-${topic}`
      );
    },
    [awardXpEvent]
  );

  const markPracticeSolved = useCallback(
    (practiceId: string) => {
      setSolvedPractices((prev) =>
        prev.includes(practiceId) ? prev : [...prev, practiceId]
      );
      awardXpEvent(
        `practice-${practiceId}`,
        20,
        'Menjawab latihan soal dengan benar'
      );
    },
    [awardXpEvent]
  );

  const markMissionCompleted = useCallback(
    (missionId: string) => {
      setCompletedMissions((prev) =>
        prev.includes(missionId) ? prev : [...prev, missionId]
      );
      const topicFromMission = missionId.replace('misi-', '') as TransformType;
      const validBadge =
        topicFromMission === 'translasi' ||
        topicFromMission === 'refleksi' ||
        topicFromMission === 'rotasi' ||
        topicFromMission === 'dilatasi'
          ? `master-${topicFromMission}`
          : undefined;
      awardXpEvent(
        `mission-${missionId}`,
        75,
        'Menuntaskan tantangan matematika STEM',
        validBadge
      );
    },
    [awardXpEvent]
  );

  const recordEvalScore = useCallback(
    (score: number) => {
      setBestEvalScore((prev) => (prev === null ? score : Math.max(prev, score)));
      if (score >= 60) {
        awardXpEvent(
          `eval-pass-${score >= 85 ? 'gold' : 'pass'}`,
          score >= 85 ? 80 : 40,
          `Meraih skor evaluasi ${score}%`
        );
      }
    },
    [awardXpEvent]
  );

  const completeSliderChallenge = useCallback(
    (topic: TransformType, fromLab = false) => {
      const label = topic.charAt(0).toUpperCase() + topic.slice(1);
      awardXpEvent(
        `slider-${topic}`,
        35,
        `Berhasil mencapai target slider ${label}`,
        fromLab ? 'penjelajah-geogebra' : `master-${topic}`
      );
      if (fromLab && !unlockedBadgesRef.current.includes(`master-${topic}`)) {
        const nextBadges = [...unlockedBadgesRef.current, `master-${topic}`];
        unlockedBadgesRef.current = nextBadges;
        setUnlockedBadges(nextBadges);
      }
    },
    [awardXpEvent]
  );

  const completeTargetZoneChallenge = useCallback(
    (challengeId: string, topic: TransformType) => {
      const label = topic.charAt(0).toUpperCase() + topic.slice(1);
      awardXpEvent(
        `target-zone-${challengeId}`,
        60,
        `Tepat menempatkan bangun di Area Target (${label})!`,
        `master-${topic}`
      );
      if (!unlockedBadgesRef.current.includes('penjelajah-geogebra')) {
        const nextBadges = [...unlockedBadgesRef.current, 'penjelajah-geogebra'];
        unlockedBadgesRef.current = nextBadges;
        setUnlockedBadges(nextBadges);
      }
    },
    [awardXpEvent]
  );

  const saveExperiment = useCallback(
    (exp: Omit<SavedExperiment, 'id' | 'savedAt'>) => {
      const entry: SavedExperiment = {
        ...exp,
        id: `exp-${Date.now()}`,
        savedAt: new Date().toLocaleString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setSavedExperiments((prev) => [entry, ...prev.slice(0, 19)]);
      return entry;
    },
    []
  );

  const deleteExperiment = useCallback((id: string) => {
    setSavedExperiments((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const recordRouteVisit = useCallback((route: PageRoute) => {
    if (route !== 'cover') {
      setHasOpenedApp(true);
    }
    if (
      route === 'translasi' ||
      route === 'refleksi' ||
      route === 'rotasi' ||
      route === 'dilatasi'
    ) {
      setLastTopic(route);
      setHasStudiedTopic(true);
    }
  }, []);

  const resetAllProgress = useCallback(() => {
    setCompletedTopics([]);
    setCompletedMissions([]);
    setBestEvalScore(null);
    setSolvedPractices([]);
    setSavedExperiments([]);
    setLastTopic('translasi');
    setHasStudiedTopic(false);
    setHasOpenedApp(false);
    setXp(0);
    xpRef.current = 0;
    setUnlockedBadges([]);
    unlockedBadgesRef.current = [];
    setAwardedXpEvents([]);
    awardedEventsRef.current = [];
    setCelebration(null);
  }, []);

  // Combined progress percentage (4 materials + 4 challenges = 8 milestones)
  const overallProgressPct = Math.round(
    ((completedTopics.length + completedMissions.length) / 8) * 100
  );

  return {
    theme,
    setTheme,
    profile,
    setProfile,
    completedTopics,
    toggleTopicCompleted,
    markTopicCompleted,
    lastTopic,
    setLastTopic,
    hasStudiedTopic,
    hasOpenedApp,
    completedMissions,
    markMissionCompleted,
    bestEvalScore,
    recordEvalScore,
    solvedPractices,
    markPracticeSolved,
    savedExperiments,
    saveExperiment,
    deleteExperiment,
    recordRouteVisit,
    resetAllProgress,
    overallProgressPct,
    sharedShape,
    setSharedShape,
    updateProfileSafe,
    xp,
    unlockedBadges,
    awardedXpEvents,
    celebration,
    dismissCelebration,
    completeSliderChallenge,
    completeTargetZoneChallenge,
  };
}
