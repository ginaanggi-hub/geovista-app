import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Compass,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sliders,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import { MATERIALS_DATA } from '../data/materialsData';
import {
  CanvasMeasurementReadout,
  PageRoute,
  Point2D,
  ReflectionAxis,
  TransformParams,
  TransformType,
} from '../types/geometry';
import {
  applyTransformToPoints,
  formatNum,
} from '../utils/geometryMath';
import {
  ActiveTargetChallenge,
  createTargetChallenge,
  evaluateTargetChallenge,
} from '../utils/targetChallengeHelper';
import AlgebraViewPanel from './AlgebraViewPanel';
import CartesianCanvas from './CartesianCanvas';
import WorkspaceHeader from './WorkspaceHeader';

interface SplitModuleWorkspaceProps {
  topic: TransformType;
  onSelectTopic?: (topic: TransformType) => void;
  onBackToModules?: () => void;
  isCompleted: boolean;
  onToggleCompleted: (topic: TransformType) => void;
  solvedPractices: string[];
  onPracticeSolved: (practiceId: string) => void;
  awardedXpEvents?: string[];
  onCompleteSliderChallenge?: (topic: TransformType, fromLab?: boolean) => void;
  onCompleteTargetChallenge?: (challengeId: string, topic: TransformType) => void;
  onBack: () => void;
  onSaveExperiment: (exp: {
    title: string;
    route: PageRoute;
    summary: string;
    points: Point2D[];
    transformParams: TransformParams;
  }) => void;
  isPresentation?: boolean;
  onTogglePresentation?: () => void;
}

type TopicShapeMode = 'titik' | 'segitiga' | 'persegi';
type LeftTabMode = 'materi' | 'contoh' | 'latihan';

const DEFAULT_SHAPES_BY_TOPIC: Record<
  TransformType,
  Record<TopicShapeMode, Point2D[]>
> = {
  translasi: {
    titik: [{ x: 2, y: 3, label: 'A' }],
    segitiga: [
      { x: 1, y: 1, label: 'A' },
      { x: 4, y: 1, label: 'B' },
      { x: 2, y: 4, label: 'C' },
    ],
    persegi: [
      { x: -1, y: 1, label: 'A' },
      { x: 2, y: 1, label: 'B' },
      { x: 2, y: 4, label: 'C' },
      { x: -1, y: 4, label: 'D' },
    ],
  },
  refleksi: {
    titik: [{ x: 3, y: 4, label: 'A' }],
    segitiga: [
      { x: 1, y: 1, label: 'A' },
      { x: 4, y: 1, label: 'B' },
      { x: 2, y: 4, label: 'C' },
    ],
    persegi: [
      { x: 1, y: 1, label: 'A' },
      { x: 4, y: 1, label: 'B' },
      { x: 4, y: 4, label: 'C' },
      { x: 1, y: 4, label: 'D' },
    ],
  },
  rotasi: {
    titik: [{ x: 4, y: 2, label: 'A' }],
    segitiga: [
      { x: 2, y: 1, label: 'A' },
      { x: 5, y: 1, label: 'B' },
      { x: 3, y: 4, label: 'C' },
    ],
    persegi: [
      { x: 1, y: 1, label: 'A' },
      { x: 4, y: 1, label: 'B' },
      { x: 4, y: 4, label: 'C' },
      { x: 1, y: 4, label: 'D' },
    ],
  },
  dilatasi: {
    titik: [{ x: 2, y: 2, label: 'A' }],
    segitiga: [
      { x: 1, y: 1, label: 'A' },
      { x: 3, y: 1, label: 'B' },
      { x: 2, y: 3, label: 'C' },
    ],
    persegi: [
      { x: 1, y: 1, label: 'A' },
      { x: 3, y: 1, label: 'B' },
      { x: 3, y: 3, label: 'C' },
      { x: 1, y: 3, label: 'D' },
    ],
  },
};

function polygonArea(pts: Point2D[]): number {
  if (pts.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    sum += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
  }
  return Math.abs(sum) / 2;
}

export default function SplitModuleWorkspace({
  topic,
  onSelectTopic,
  onBackToModules,
  isCompleted,
  onToggleCompleted,
  onPracticeSolved,
  awardedXpEvents = [],
  onCompleteSliderChallenge,
  onCompleteTargetChallenge,
  onBack,
  onSaveExperiment,
  isPresentation = false,
  onTogglePresentation = () => {},
}: SplitModuleWorkspaceProps) {
  const material = useMemo(
    () => MATERIALS_DATA.find((m) => m.id === topic) ?? MATERIALS_DATA[0],
    [topic]
  );

  const [leftTab, setLeftTab] = useState<LeftTabMode>('materi');
  const [shapeMode, setShapeMode] = useState<TopicShapeMode>('segitiga');
  const [points, setPoints] = useState<Point2D[]>(
    DEFAULT_SHAPES_BY_TOPIC[topic].segitiga.map((p) => ({ ...p }))
  );
  const [selectedVertexIdx, setSelectedVertexIdx] = useState(0);

  // Translasi
  const [dx, setDx] = useState(3);
  const [dy, setDy] = useState(2);

  // Refleksi
  const [axis, setAxis] = useState<ReflectionAxis>('y-axis');
  const [hLine, setHLine] = useState(2);
  const [kLine, setKLine] = useState(2);

  // Rotasi
  const [angleMagnitude, setAngleMagnitude] = useState(90);
  const [rotDirection, setRotDirection] = useState<'ccw' | 'cw'>('ccw');
  const [cx, setCx] = useState(0);
  const [cy, setCy] = useState(0);

  // Dilatasi
  const [scale, setScale] = useState(2);

  const [showInsight, setShowInsight] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(
    {}
  );
  const [checkedAnswers, setCheckedAnswers] = useState<Record<string, boolean>>(
    {}
  );
  const [visibleHints, setVisibleHints] = useState<Record<string, boolean>>({});
  const [canvasMeasurement, setCanvasMeasurement] =
    useState<CanvasMeasurementReadout>({ mode: 'none', items: [] });
  const [targetChallenge, setTargetChallenge] =
    useState<ActiveTargetChallenge | null>(null);

  // Seamless Module Flow: opening or switching any Module automatically loads a Segitiga Contoh
  // so students can immediately drag sliders without drawing from scratch.
  useEffect(() => {
    setShapeMode('segitiga');
    setPoints(DEFAULT_SHAPES_BY_TOPIC[topic].segitiga.map((p) => ({ ...p })));
    setSelectedVertexIdx(0);
    setDx(3);
    setDy(2);
    setAxis('y-axis');
    setHLine(2);
    setKLine(2);
    setAngleMagnitude(90);
    setRotDirection('ccw');
    setCx(0);
    setCy(0);
    setScale(2);
    setShowInsight(false);
    setTargetChallenge(null);
  }, [topic]);

  useEffect(() => {
    setPoints(DEFAULT_SHAPES_BY_TOPIC[topic][shapeMode].map((p) => ({ ...p })));
    setSelectedVertexIdx(0);
    setTargetChallenge(null);
  }, [topic, shapeMode]);

  const effectiveAngleDeg =
    rotDirection === 'ccw' ? angleMagnitude : -angleMagnitude;

  const transformParams: TransformParams = useMemo(() => {
    if (topic === 'translasi') return { type: 'translasi', dx, dy };
    if (topic === 'refleksi') {
      return { type: 'refleksi', axis, h: hLine, kLine };
    }
    if (topic === 'rotasi') {
      return { type: 'rotasi', angleDeg: effectiveAngleDeg, cx, cy };
    }
    return { type: 'dilatasi', scale, cx, cy };
  }, [topic, dx, dy, axis, hLine, kLine, effectiveAngleDeg, cx, cy, scale]);

  const transformedPoints = useMemo(
    () => applyTransformToPoints(points, transformParams),
    [points, transformParams]
  );

  const targetFeedback = useMemo(() => {
    if (!targetChallenge) return null;
    return evaluateTargetChallenge(
      transformedPoints,
      targetChallenge.targetPoints,
      targetChallenge.topic
    );
  }, [targetChallenge, transformedPoints]);

  useEffect(() => {
    if (
      targetChallenge &&
      !targetChallenge.solved &&
      targetFeedback?.isMatched
    ) {
      setTargetChallenge((prev) => (prev ? { ...prev, solved: true } : null));
      onCompleteTargetChallenge?.(targetChallenge.id, targetChallenge.topic);
    }
  }, [targetChallenge, targetFeedback, onCompleteTargetChallenge]);

  const handleToggleTargetChallenge = () => {
    if (targetChallenge) {
      setTargetChallenge(null);
      return;
    }
    setTargetChallenge(createTargetChallenge(points, topic, transformParams));
  };

  const sliderChallengeDone = awardedXpEvents.includes(`slider-${topic}`);
  const sliderChallengeTargetText =
    topic === 'translasi'
      ? 'Geser slider vektor ke T(4, -2)'
      : topic === 'refleksi'
      ? 'Pilih cermin Garis y = x'
      : topic === 'rotasi'
      ? 'Geser slider sudut θ = 180° (Berlawanan Jam +)'
      : 'Geser slider skala ke k = 2.5';

  const sliderTargetMatched =
    (topic === 'translasi' && dx === 4 && dy === -2) ||
    (topic === 'refleksi' && axis === 'y-eq-x') ||
    (topic === 'rotasi' && angleMagnitude === 180 && rotDirection === 'ccw') ||
    (topic === 'dilatasi' && scale === 2.5);

  useEffect(() => {
    if (sliderTargetMatched && !sliderChallengeDone && onCompleteSliderChallenge) {
      onCompleteSliderChallenge(topic, false);
    }
  }, [
    sliderTargetMatched,
    sliderChallengeDone,
    onCompleteSliderChallenge,
    topic,
  ]);

  const handleReset = () => {
    setShapeMode('segitiga');
    setPoints(DEFAULT_SHAPES_BY_TOPIC[topic].segitiga.map((p) => ({ ...p })));
    setSelectedVertexIdx(0);
    setDx(2);
    setDy(2);
    setAxis('y-axis');
    setHLine(2);
    setKLine(2);
    setAngleMagnitude(90);
    setRotDirection('ccw');
    setCx(0);
    setCy(0);
    setScale(2);
  };

  const handleLoadExampleToCanvas = () => {
    setShapeMode('segitiga');
    if (topic === 'translasi') {
      setPoints([
        { x: 1, y: 2, label: 'A' },
        { x: 4, y: 2, label: 'B' },
        { x: 2, y: 5, label: 'C' },
      ]);
      setDx(3);
      setDy(-4);
    } else if (topic === 'refleksi') {
      setPoints([
        { x: 2, y: 5, label: 'A' },
        { x: 5, y: 2, label: 'B' },
        { x: 4, y: 5, label: 'C' },
      ]);
      setAxis('y-eq-x');
    } else if (topic === 'rotasi') {
      setPoints([
        { x: 5, y: 3, label: 'B' },
        { x: 6, y: 1, label: 'C' },
        { x: 3, y: 1, label: 'A' },
      ]);
      setAngleMagnitude(90);
      setRotDirection('ccw');
      setCx(2);
      setCy(1);
    } else {
      setPoints([
        { x: 2, y: 1, label: 'A' },
        { x: 4, y: 1, label: 'B' },
        { x: 3, y: 3, label: 'C' },
      ]);
      setScale(2);
      setCx(0);
      setCy(0);
    }
  };

  const handleCheckPractice = (practiceId: string, correctIdx: number) => {
    setCheckedAnswers((prev) => ({ ...prev, [practiceId]: true }));
    if (selectedAnswers[practiceId] === correctIdx) {
      onPracticeSolved(practiceId);
    }
  };

  const origArea = polygonArea(points);
  const transArea = polygonArea(transformedPoints);

  const formulaHighlight = useMemo(() => {
    if (topic === 'translasi') {
      return `T(${dx}, ${dy}): (x, y) → (x + ${dx}, y + ${dy})`;
    }
    if (topic === 'refleksi') {
      if (axis === 'x-axis') return "Refleksi Sumbu-X: (x, y) → (x, -y)";
      if (axis === 'y-axis') return "Refleksi Sumbu-Y: (x, y) → (-x, y)";
      if (axis === 'y-eq-x') return "Refleksi Garis y = x: (x, y) → (y, x)";
      if (axis === 'y-eq-neg-x') return "Refleksi Garis y = -x: (x, y) → (-y, -x)";
      if (axis === 'origin') return "Refleksi Titik Pusat O(0,0): (x, y) → (-x, -y)";
      if (axis === 'x-eq-h') return `Refleksi x = ${hLine}: (x, y) → (${2 * hLine} - x, y)`;
      return `Refleksi y = ${kLine}: (x, y) → (x, ${2 * kLine} - y)`;
    }
    if (topic === 'rotasi') {
      return `Rotasi θ = ${effectiveAngleDeg}° (${
        rotDirection === 'ccw' ? 'Berlawanan Jarum Jam' : 'Searah Jarum Jam'
      }) pusat P(${cx}, ${cy})`;
    }
    return `Dilatasi k = ${formatNum(scale)} (${
      Math.abs(scale) > 1
        ? 'Pembesaran'
        : Math.abs(scale) < 1
        ? 'Pengecilan'
        : 'Ukuran Tetap'
    }) pusat P(${cx}, ${cy})`;
  }, [
    topic,
    dx,
    dy,
    axis,
    hLine,
    kLine,
    effectiveAngleDeg,
    rotDirection,
    cx,
    cy,
    scale,
  ]);

  const activeShapeLabel =
    shapeMode === 'titik'
      ? 'Titik'
      : shapeMode === 'segitiga'
      ? 'Segitiga'
      : 'Persegi';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <WorkspaceHeader
        categoryLabel={`Materi ${material.number} · Mode Split Screen`}
        title={material.title}
        subtitle={material.subtitle}
        onBack={onBackToModules ?? onBack}
        onReset={handleReset}
        onSave={() =>
          onSaveExperiment({
            title: material.title,
            route: topic,
            summary: formulaHighlight,
            points,
            transformParams,
          })
        }
        isPresentation={isPresentation}
        onTogglePresentation={onTogglePresentation}
        isCompleted={isCompleted}
        onToggleCompleted={() => onToggleCompleted(topic)}
      />

      {/* Module Switcher Bar when inside Modul Materi */}
      {(onBackToModules || onSelectTopic) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {onBackToModules && (
            <button
              type="button"
              onClick={onBackToModules}
              className="pastel-bouncy inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-2xl border border-purple-200 dark:border-purple-300/20 bg-[#FFF9F2] dark:bg-white/[0.06] text-[#262250] dark:text-purple-100 hover:bg-[#F3EEFF]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar 4 Modul</span>
            </button>
          )}

          {onSelectTopic && (
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F3EEFF] dark:bg-[#231E46] border border-purple-200/80 dark:border-white/10 rounded-[20px]">
              {MATERIALS_DATA.map((m, i) => {
                const active = m.id === topic;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectTopic(m.id)}
                    className={`pastel-bouncy px-3 py-1.5 text-xs font-bold rounded-2xl transition-colors ${
                      active
                        ? 'bg-gradient-to-r from-[#A7F3D0] via-[#BAE6FD] to-[#FBCFE8] text-[#1E1B4B] border border-[#86EFAC] shadow-2xs'
                        : 'text-[#312E81] dark:text-purple-200 hover:bg-white/70 dark:hover:bg-white/10'
                    }`}
                  >
                    0{i + 1}. {m.title.split(' (')[0]}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SPLIT SCREEN: Left = Teks Materi (Baca Materi), Right = Area GeoGebra (Canvas) + Panel Aljabar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SISI KIRI: Teks Materi (Baca Materi) */}
        <div className="lg:col-span-6 space-y-5">
          {/* Reading Sub-Tabs */}
          <div className="flex items-center gap-1.5 p-1.5 bg-[#F3EEFF] dark:bg-[#231E46] border border-purple-200/80 dark:border-white/10 rounded-[20px]">
            {(
              [
                { id: 'materi', label: 'Konsep & Rumus' },
                { id: 'contoh', label: 'Contoh Soal' },
                { id: 'latihan', label: 'Latihan Soal' },
              ] as { id: LeftTabMode; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLeftTab(tab.id)}
                className={`pastel-bouncy flex-1 py-2 px-3 text-xs sm:text-sm font-bold rounded-2xl transition-colors ${
                  leftTab === tab.id
                    ? 'bg-gradient-to-r from-[#FBCFE8] via-[#DDD6FE] to-[#BAE6FD] text-[#1E1B4B] shadow-2xs border border-[#F472B6]/45'
                    : 'text-[#312E81] dark:text-purple-200 hover:bg-white/70 dark:hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {leftTab === 'materi' && (
            <div className="space-y-5">
              {/* Definition & Properties */}
              <article className="lab-panel rounded-[20px] p-5 sm:p-6 space-y-4">
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#1E1B4B] dark:text-white flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-2xl bg-[#FCE7F3] dark:bg-pink-500/20 border border-[#FBCFE8] dark:border-pink-400/30 text-[#BE185D] dark:text-pink-300 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </span>
                  <span>Pengertian & Sifat Transformasi</span>
                </h2>
                <p className="text-sm sm:text-[15px] text-[#3C356C] dark:text-purple-100 leading-relaxed">
                  {material.definition}
                </p>

                <div className="pt-3 border-t border-purple-200/70 dark:border-white/10">
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#1E1B4B] dark:text-white mb-2.5">
                    Sifat-Sifat Penting
                  </h3>
                  <ul className="space-y-2">
                    {material.properties.map((prop, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-[#433D72] dark:text-purple-200 leading-relaxed"
                      >
                        <span className="font-mono text-xs font-bold text-[#DB2777] dark:text-pink-300 mt-0.5">
                          0{idx + 1}.
                        </span>
                        <span>{prop}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>

              {/* Formulas & Matrix Equations */}
              <article className="lab-panel rounded-[20px] p-5 sm:p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#1E1B4B] dark:text-white">
                  Rumus Transformasi & Persamaan Matriks
                </h2>
                <div className="space-y-3">
                  {material.formulas.map((f, idx) => (
                    <div
                      key={idx}
                      className="bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/80 dark:border-white/10 rounded-2xl p-4 space-y-2"
                    >
                      <h3 className="font-display text-sm font-bold text-[#1E1B4B] dark:text-white">
                        {f.name}
                      </h3>
                      <div className="grid grid-cols-1 gap-2">
                        <div className="bg-white dark:bg-white/[0.04] border border-pink-200/70 dark:border-white/10 rounded-xl px-3 py-2">
                          <span className="text-[11px] font-semibold text-[#5B528F] dark:text-purple-300 block">
                            Rumus Koordinat
                          </span>
                          <code className="font-mono text-xs sm:text-sm font-bold text-[#BE185D] dark:text-pink-300 break-words">
                            {f.algebraic}
                          </code>
                        </div>
                        <div className="bg-white dark:bg-white/[0.04] border border-sky-200/70 dark:border-white/10 rounded-xl px-3 py-2">
                          <span className="text-[11px] font-semibold text-[#5B528F] dark:text-purple-300 block">
                            Persamaan Matriks
                          </span>
                          <code className="font-mono text-xs font-bold text-[#0369A1] dark:text-sky-300 break-words">
                            {f.matrix}
                          </code>
                        </div>
                      </div>
                      {f.note && (
                        <p className="text-xs text-[#5B528F] dark:text-purple-200 leading-relaxed">
                          {f.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </article>

              {/* STEM & Deep Learning Cards */}
              <div className="rounded-[20px] bg-gradient-to-br from-[#F0F9FF] via-[#F3EEFF] to-[#FCE7F3] dark:from-[#261B4A] dark:via-[#1E193D] dark:to-[#18303B] border border-purple-200 dark:border-purple-400/25 p-5 space-y-2">
                <span className="text-xs font-bold text-[#0369A1] dark:text-sky-300 block">
                  Koneksi Dunia Nyata (STEM)
                </span>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#1E1B4B] dark:text-white">
                  {material.stemContextTitle}
                </h3>
                <p className="text-sm text-[#3C356C] dark:text-purple-100 leading-relaxed">
                  {material.stemContextBody}
                </p>
              </div>

              <div className="lab-panel rounded-[20px] p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#7C3AED] dark:text-purple-300 font-bold text-xs">
                  <Lightbulb className="w-4 h-4" />
                  <span>Pendalaman Deep Learning</span>
                </div>
                <p className="font-display text-base font-bold text-[#1E1B4B] dark:text-white leading-snug">
                  {material.deepLearningQuestion}
                </p>
                {showInsight && (
                  <p className="text-sm text-[#3C356C] dark:text-purple-200 leading-relaxed pt-3 border-t border-purple-200/70 dark:border-white/10">
                    {material.deepLearningInsight}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setShowInsight((prev) => !prev)}
                  className="pastel-bouncy px-3.5 py-2 text-xs font-bold text-[#262250] dark:text-white bg-[#FFF9F2] dark:bg-white/10 border border-purple-200 dark:border-white/20 hover:bg-[#F3EEFF] rounded-2xl transition-colors"
                >
                  {showInsight ? 'Sembunyikan Analisis' : 'Lihat Analisis Konsep'}
                </button>
              </div>
            </div>
          )}

          {leftTab === 'contoh' && (
            <div className="space-y-4">
              <div className="lab-panel rounded-[20px] p-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs sm:text-sm font-semibold text-[#3C356C] dark:text-purple-100">
                  Ingin mengamati contoh di kanvas kanan?
                </p>
                <button
                  type="button"
                  onClick={handleLoadExampleToCanvas}
                  className="pastel-bouncy inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-2xl bg-gradient-to-r from-[#A7F3D0] via-[#BAE6FD] to-[#DDD6FE] text-[#1E1B4B] border border-[#6EE7B7]"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Muat Contoh ke Kanvas GeoGebra</span>
                </button>
              </div>

              {material.examples.map((ex) => (
                <article
                  key={ex.id}
                  className="lab-panel rounded-[20px] p-5 sm:p-6 space-y-3"
                >
                  <div className="text-xs font-bold text-[#BE185D] dark:text-pink-300">
                    {ex.contextLabel}
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#1E1B4B] dark:text-white">
                    {ex.title}
                  </h3>
                  <p className="text-sm text-[#262250] dark:text-purple-100 leading-relaxed bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/70 dark:border-white/10 rounded-2xl p-3.5">
                    {ex.problem}
                  </p>
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-[#5B528F] dark:text-purple-300">
                      Langkah Penyelesaian:
                    </h4>
                    <ol className="space-y-1.5 text-sm text-[#3C356C] dark:text-purple-200">
                      {ex.steps.map((step, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2">
                          <span className="font-mono text-xs font-bold text-[#DB2777] dark:text-pink-300 mt-0.5">
                            {sIdx + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="pt-3 border-t border-purple-200/70 dark:border-white/10 flex items-center justify-between text-sm">
                    <span className="text-[#5B528F] dark:text-purple-300 font-semibold">
                      Hasil Akhir:
                    </span>
                    <span className="font-mono font-bold text-[#047857] dark:text-emerald-300">
                      {ex.finalAnswer}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}

          {leftTab === 'latihan' && (
            <div className="lab-panel rounded-[20px] p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1E1B4B] dark:text-white">
                  Latihan Interaktif — {material.title.split(' (')[0]}
                </h2>
                <p className="text-xs sm:text-sm text-[#5B528F] dark:text-purple-200 mt-1">
                  Uji pemahamanmu sambil mencoba visualisasinya langsung di kanvas sebelah kanan.
                </p>
              </div>

              <div className="space-y-4">
                {material.practices.map((pr, qIdx) => {
                  const picked = selectedAnswers[pr.id];
                  const isChecked = checkedAnswers[pr.id];
                  const isCorrect = picked === pr.correctIndex;
                  const hintOpen = visibleHints[pr.id];

                  return (
                    <div
                      key={pr.id}
                      className="bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/75 dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-[#1E1B4B] dark:text-white">
                          <span className="font-mono font-bold text-[#DB2777] dark:text-pink-300 mr-2">
                            {qIdx + 1}.
                          </span>
                          {pr.question}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleHints((prev) => ({
                              ...prev,
                              [pr.id]: !prev[pr.id],
                            }))
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B528F] dark:text-purple-300 hover:text-[#DB2777] shrink-0"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>{hintOpen ? 'Tutup' : 'Petunjuk'}</span>
                        </button>
                      </div>

                      {hintOpen && (
                        <div className="text-xs text-[#0369A1] dark:text-sky-200 bg-[#F0F9FF] dark:bg-sky-950/40 border border-[#BAE6FD] dark:border-sky-400/25 rounded-xl px-3.5 py-2">
                          Petunjuk: {pr.hint}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {pr.options.map((opt, oIdx) => {
                          const isSelected = picked === oIdx;
                          let btnStyle =
                            'bg-white dark:bg-white/[0.04] border-purple-200/80 dark:border-white/10 text-[#262250] dark:text-purple-100 hover:border-pink-400';

                          if (isChecked) {
                            if (oIdx === pr.correctIndex) {
                              btnStyle =
                                'bg-[#D1FAE5] dark:bg-emerald-950/50 border-[#10B981] text-[#065F46] dark:text-emerald-200 font-bold';
                            } else if (isSelected) {
                              btnStyle =
                                'bg-[#FFE4E6] dark:bg-rose-950/50 border-rose-400 text-rose-700 dark:text-rose-200';
                            }
                          } else if (isSelected) {
                            btnStyle =
                              'bg-[#FCE7F3] dark:bg-pink-500/25 border-pink-400 text-[#831843] dark:text-white font-bold';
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
                              className={`pastel-bouncy text-left px-3.5 py-2 rounded-xl border text-xs sm:text-sm transition-colors ${btnStyle}`}
                            >
                              <span className="font-mono text-xs mr-2 opacity-75">
                                {String.fromCharCode(65 + oIdx)}.
                              </span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          disabled={picked === undefined}
                          onClick={() =>
                            handleCheckPractice(pr.id, pr.correctIndex)
                          }
                          className="pastel-bouncy px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed rounded-2xl transition-all"
                        >
                          Periksa Jawaban
                        </button>

                        {isChecked && (
                          <div
                            className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                              isCorrect
                                ? 'text-[#059669] dark:text-emerald-300'
                                : 'text-rose-600 dark:text-rose-300'
                            }`}
                          >
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Benar!</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-4 h-4" />
                                <span>Belum tepat, lihat pembahasan.</span>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      {isChecked && (
                        <div className="bg-white dark:bg-white/[0.04] border border-purple-200/70 dark:border-white/10 rounded-xl p-3 text-xs sm:text-sm text-[#3C356C] dark:text-purple-100">
                          <span className="font-bold text-[#6D28D9] dark:text-purple-300">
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
          )}
        </div>

        {/* SISI KANAN: Area GeoGebra (Canvas) + Kontrol Praktik + Panel Aljabar (Algebra View) */}
        <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-20">
          {/* Interactive GeoGebra White Canvas */}
          <CartesianCanvas
            originalPoints={points}
            transformedPoints={transformedPoints}
            transformParams={transformParams}
            onDragOriginalPoint={(index, nextPt) => {
              setSelectedVertexIdx(index);
              setPoints((prev) =>
                prev.map((pt, idx) => (idx === index ? nextPt : pt))
              );
            }}
            onMeasurementChange={setCanvasMeasurement}
            targetZone={
              targetChallenge
                ? {
                    points: targetChallenge.targetPoints,
                    label: 'Area Target',
                    matched: targetFeedback?.isMatched ?? false,
                  }
                : null
            }
            challengeActive={Boolean(targetChallenge)}
            onToggleChallenge={handleToggleTargetChallenge}
            onSaveSnapshot={() =>
              onSaveExperiment({
                title: material.title,
                route: topic,
                summary: formulaHighlight,
                points,
                transformParams,
              })
            }
            minRange={8}
            animationKey={topic}
            heightClass={
              isPresentation ? 'h-[460px] sm:h-[520px]' : 'h-[360px] sm:h-[420px]'
            }
            caption="Segitiga Contoh ABC otomatis dimuat — geser slider di bawah atau seret titik pink untuk langsung mempraktikkan materi."
          />

          {/* TAHAP 2: Panel Umpan Balik Visual Tantangan Target Zone */}
          {targetChallenge && targetFeedback && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-[20px] border p-3.5 space-y-1.5 transition-colors ${
                targetFeedback.tone === 'success'
                  ? 'bg-[#ECFDF5] dark:bg-emerald-950/35 border-[#6EE7B7] dark:border-emerald-400/40 text-[#065F46] dark:text-emerald-200'
                  : targetFeedback.tone === 'close'
                  ? 'bg-[#FEF9C3]/85 dark:bg-amber-500/15 border-[#FDE68A] dark:border-amber-400/35 text-[#92400E] dark:text-amber-200'
                  : 'bg-[#FFF7ED] dark:bg-orange-950/25 border-[#FDBA74] dark:border-orange-400/30 text-[#9A3412] dark:text-orange-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                  <Target className="w-4 h-4 shrink-0" />
                  <span>Tantangan Area Target</span>
                </span>
                <button
                  type="button"
                  onClick={() => setTargetChallenge(null)}
                  className="text-[11px] font-bold underline opacity-80 hover:opacity-100"
                >
                  Tutup
                </button>
              </div>
              <p className="text-[11px] opacity-90">{targetChallenge.instruction}</p>
              <div className="rounded-xl bg-white/85 dark:bg-[#16132B]/70 border border-current/15 px-3 py-1.5 text-xs font-bold">
                {targetFeedback.message}
              </div>
            </div>
          )}

          {/* Compact Parameter Controls right below Canvas */}
          <div className="lab-panel rounded-[20px] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm sm:text-base font-bold text-[#1E1B4B] dark:text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#DB2777] dark:text-pink-300" />
                <span>Praktik Langsung: {material.title.split(' (')[0]}</span>
              </h3>

              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-1 p-1 bg-[#F3EEFF] dark:bg-[#16132B] rounded-2xl border border-purple-200/80 dark:border-white/10">
                  {(
                    [
                      { id: 'titik', label: 'Titik' },
                      { id: 'segitiga', label: 'Segitiga' },
                      { id: 'persegi', label: 'Persegi' },
                    ] as { id: TopicShapeMode; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setShapeMode(item.id)}
                      className={`pastel-bouncy px-2.5 py-1 text-[11px] font-bold rounded-xl transition-colors ${
                        shapeMode === item.id
                          ? 'bg-gradient-to-r from-[#FBCFE8] via-[#DDD6FE] to-[#BAE6FD] text-[#1E1B4B] border border-[#F472B6]/45'
                          : 'text-[#312E81] dark:text-purple-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  title="Reset posisi awal"
                  className="pastel-bouncy p-2 rounded-xl border border-purple-200 dark:border-white/15 bg-[#FFF9F2] dark:bg-white/[0.06] text-[#5B528F] dark:text-purple-200 hover:text-pink-600"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Tantangan Slider XP */}
            <div
              className={`rounded-2xl px-3.5 py-2.5 border text-xs flex items-center justify-between gap-2 transition-colors ${
                sliderChallengeDone
                  ? 'bg-[#D1FAE5]/75 dark:bg-emerald-950/35 border-[#6EE7B7] dark:border-emerald-400/35 text-[#065F46] dark:text-emerald-200'
                  : 'bg-[#FEF9C3]/75 dark:bg-amber-500/15 border-[#FDE68A] dark:border-amber-400/30 text-[#92400E] dark:text-amber-200'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 font-semibold leading-snug">
                {sliderChallengeDone ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#059669] dark:text-emerald-300" />
                ) : (
                  <Sparkles className="w-4 h-4 shrink-0 text-[#D97706] dark:text-amber-300" />
                )}
                <span>
                  {sliderChallengeDone
                    ? 'Tantangan Slider Tuntas! (+35 XP diraih)'
                    : `Misi Cepat: ${sliderChallengeTargetText} untuk +35 XP`}
                </span>
              </span>
              <span className="font-mono text-[11px] font-bold shrink-0">
                {sliderChallengeDone ? '✓ XP' : '+35 XP'}
              </span>
            </div>

            {topic === 'translasi' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between items-center text-xs font-semibold mb-1">
                    <label
                      htmlFor="split-dx"
                      className="text-[#3C356C] dark:text-purple-100"
                    >
                      Pergeseran X (a)
                    </label>
                    <span className="font-mono font-bold text-[#0369A1] dark:text-sky-300">
                      a = {dx}
                    </span>
                  </div>
                  <input
                    id="split-dx"
                    type="range"
                    min={-8}
                    max={8}
                    step={1}
                    value={dx}
                    onChange={(e) => setDx(Number(e.target.value))}
                    className="w-full accent-pink-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center text-xs font-semibold mb-1">
                    <label
                      htmlFor="split-dy"
                      className="text-[#3C356C] dark:text-purple-100"
                    >
                      Pergeseran Y (b)
                    </label>
                    <span className="font-mono font-bold text-[#0369A1] dark:text-sky-300">
                      b = {dy}
                    </span>
                  </div>
                  <input
                    id="split-dy"
                    type="range"
                    min={-8}
                    max={8}
                    step={1}
                    value={dy}
                    onChange={(e) => setDy(Number(e.target.value))}
                    className="w-full accent-pink-500"
                  />
                </div>
              </div>
            )}

            {topic === 'refleksi' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'x-axis', label: 'Sumbu-X (y=0)' },
                      { id: 'y-axis', label: 'Sumbu-Y (x=0)' },
                      { id: 'y-eq-x', label: 'Garis y = x' },
                      { id: 'y-eq-neg-x', label: 'Garis y = -x' },
                      { id: 'origin', label: 'Pusat O(0,0)' },
                      { id: 'x-eq-h', label: 'Garis x = h' },
                    ] as { id: ReflectionAxis; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAxis(opt.id)}
                      className={`pastel-bouncy px-2.5 py-1.5 text-xs font-bold rounded-xl border text-left ${
                        axis === opt.id
                          ? 'bg-gradient-to-r from-[#FCE7F3] to-[#E0E7FF] border-pink-400 text-[#831843]'
                          : 'bg-[#FFF9F2] dark:bg-[#16132B] border-purple-200/70 dark:border-white/15 text-[#3C356C] dark:text-purple-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setAxis('y-eq-k')}
                  className={`pastel-bouncy w-full px-3 py-1.5 text-xs font-bold rounded-xl border text-left ${
                    axis === 'y-eq-k'
                      ? 'bg-gradient-to-r from-[#FCE7F3] to-[#E0E7FF] border-pink-400 text-[#831843]'
                      : 'bg-[#FFF9F2] dark:bg-[#16132B] border-purple-200/70 dark:border-white/15 text-[#3C356C] dark:text-purple-200'
                  }`}
                >
                  Garis Horizontal y = k
                </button>
                {axis === 'x-eq-h' && (
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-mono font-bold text-[#0369A1] dark:text-sky-300 shrink-0">
                      h = {hLine}
                    </span>
                    <input
                      type="range"
                      min={-5}
                      max={5}
                      step={1}
                      value={hLine}
                      onChange={(e) => setHLine(Number(e.target.value))}
                      className="w-full accent-pink-500"
                    />
                  </div>
                )}
                {axis === 'y-eq-k' && (
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-mono font-bold text-[#0369A1] dark:text-sky-300 shrink-0">
                      k = {kLine}
                    </span>
                    <input
                      type="range"
                      min={-5}
                      max={5}
                      step={1}
                      value={kLine}
                      onChange={(e) => setKLine(Number(e.target.value))}
                      className="w-full accent-pink-500"
                    />
                  </div>
                )}
              </div>
            )}

            {topic === 'rotasi' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRotDirection('ccw')}
                    className={`pastel-bouncy py-1.5 px-2 text-xs font-bold rounded-xl border ${
                      rotDirection === 'ccw'
                        ? 'bg-[#E0F2FE] border-sky-400 text-[#0369A1]'
                        : 'bg-[#FFF9F2] dark:bg-[#16132B] border-purple-200/70 dark:border-white/15 text-[#433D72] dark:text-purple-200'
                    }`}
                  >
                    Berlawanan Jam (+)
                  </button>
                  <button
                    type="button"
                    onClick={() => setRotDirection('cw')}
                    className={`pastel-bouncy py-1.5 px-2 text-xs font-bold rounded-xl border ${
                      rotDirection === 'cw'
                        ? 'bg-[#FFE4E6] border-pink-400 text-[#9D174D]'
                        : 'bg-[#FFF9F2] dark:bg-[#16132B] border-purple-200/70 dark:border-white/15 text-[#433D72] dark:text-purple-200'
                    }`}
                  >
                    Searah Jam (-)
                  </button>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-semibold text-[#3C356C] dark:text-purple-100 shrink-0">
                    Sudut θ ={' '}
                    <strong className="font-mono text-[#7C3AED] dark:text-pink-300">
                      {angleMagnitude}°
                    </strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={15}
                    value={angleMagnitude}
                    onChange={(e) => setAngleMagnitude(Number(e.target.value))}
                    className="flex-1 accent-purple-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[#5B528F] dark:text-purple-200 shrink-0">
                      a={cx}
                    </span>
                    <input
                      type="range"
                      min={-5}
                      max={5}
                      step={1}
                      value={cx}
                      onChange={(e) => setCx(Number(e.target.value))}
                      className="w-full accent-orange-500"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[#5B528F] dark:text-purple-200 shrink-0">
                      b={cy}
                    </span>
                    <input
                      type="range"
                      min={-5}
                      max={5}
                      step={1}
                      value={cy}
                      onChange={(e) => setCy(Number(e.target.value))}
                      className="w-full accent-orange-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {topic === 'dilatasi' && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-semibold text-[#3C356C] dark:text-purple-100 shrink-0">
                    Skala{' '}
                    <strong className="font-mono text-[#047857] dark:text-emerald-300">
                      k = {formatNum(scale)}
                    </strong>
                  </span>
                  <input
                    type="range"
                    min={-2}
                    max={3}
                    step={0.25}
                    value={scale}
                    onChange={(e) => setScale(Number(e.target.value))}
                    className="flex-1 accent-emerald-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[#5B528F] dark:text-purple-200 shrink-0">
                      Pusat a={cx}
                    </span>
                    <input
                      type="range"
                      min={-4}
                      max={4}
                      step={1}
                      value={cx}
                      onChange={(e) => setCx(Number(e.target.value))}
                      className="w-full accent-orange-500"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[#5B528F] dark:text-purple-200 shrink-0">
                      Pusat b={cy}
                    </span>
                    <input
                      type="range"
                      min={-4}
                      max={4}
                      step={1}
                      value={cy}
                      onChange={(e) => setCy(Number(e.target.value))}
                      className="w-full accent-orange-500"
                    />
                  </div>
                </div>
                {points.length >= 3 && (
                  <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-[#EFFBF5] dark:bg-[#16132B] border border-[#A7F3D0] dark:border-white/10 rounded-xl px-3 py-2 tabular-nums">
                    <span className="text-[#9D174D] dark:text-pink-300">
                      Luas Awal: {formatNum(origArea)}
                    </span>
                    <span className="text-[#065F46] dark:text-emerald-300">
                      Luas Bayangan: {formatNum(transArea)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* TUGAS 2: PANEL ALJABAR (ALGEBRA VIEW) REAL-TIME */}
          <AlgebraViewPanel
            originalPoints={points}
            transformedPoints={transformedPoints}
            transformParams={transformParams}
            shapeName={activeShapeLabel}
            selectedIndex={selectedVertexIdx}
            onSelectPoint={setSelectedVertexIdx}
            measurement={canvasMeasurement}
          />
        </div>
      </div>
    </div>
  );
}
