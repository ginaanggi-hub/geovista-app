import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  MonitorPlay,
  MousePointerClick,
  Play,
  Plus,
  RotateCcw,
  Shapes,
  Sliders,
  Sparkles,
  Target,
  Terminal,
  Trash2,
} from 'lucide-react';
import AlgebraViewPanel from '../components/AlgebraViewPanel';
import CartesianCanvas from '../components/CartesianCanvas';
import CoordNumberInput from '../components/CoordNumberInput';
import WorkspaceHeader from '../components/WorkspaceHeader';
import { DEFAULT_GEOGEBRA_SLOTS } from '../data/geogebraData';
import {
  CanvasMeasurementReadout,
  CustomShapeKind,
  GeoGebraSlot,
  PageRoute,
  Point2D,
  ReflectionAxis,
  SharedShapeData,
  TransformParams,
  TransformType,
} from '../types/geometry';
import {
  applyTransformToPoints,
  buildDetailedTransformExplanation,
  formatNum,
  formatPoint,
  formatTransformCommand,
  parseGeoGebraCommand,
  parseGeoGebraInput,
} from '../utils/geometryMath';
import {
  CUSTOM_SHAPE_PRESETS,
  computePolygonMetrics,
} from '../utils/shapePresets';
import {
  ActiveTargetChallenge,
  createTargetChallenge,
  evaluateTargetChallenge,
} from '../utils/targetChallengeHelper';

const STORAGE_KEY = 'geovista_geogebra_slots_v1';

interface GeogebraPageProps {
  onBack?: () => void;
  onNavigate?: (page: PageRoute) => void;
  sharedShape: SharedShapeData;
  onSyncSharedShape: (shape: SharedShapeData) => void;
  onSaveExperiment?: (exp: {
    title: string;
    route: PageRoute;
    summary: string;
    points?: Point2D[];
    transformParams?: TransformParams;
  }) => void;
  initialTransformType?: TransformType;
  initialTransformNonce?: number;
  awardedXpEvents?: string[];
  onCompleteSliderChallenge?: (topic: TransformType, fromLab?: boolean) => void;
  onCompleteTargetChallenge?: (challengeId: string, topic: TransformType) => void;
  isPresentation?: boolean;
  onTogglePresentation?: () => void;
}

type QuickDrawMode = 'titik' | 'garis' | CustomShapeKind;

const BASIC_DRAW_PRESETS: Record<
  'titik' | 'garis',
  { name: string; points: Point2D[] }
> = {
  titik: {
    name: 'Titik',
    points: [{ x: 3, y: 2, label: 'P' }],
  },
  garis: {
    name: 'Garis',
    points: [
      { x: -2, y: 1, label: 'A' },
      { x: 3, y: 4, label: 'B' },
    ],
  },
};

export default function GeogebraPage({
  onBack = () => {},
  onNavigate,
  sharedShape,
  onSyncSharedShape,
  onSaveExperiment,
  initialTransformType,
  initialTransformNonce = 0,
  awardedXpEvents = [],
  onCompleteSliderChallenge,
  onCompleteTargetChallenge,
  isPresentation = false,
  onTogglePresentation = () => {},
}: GeogebraPageProps) {
  const [workspaceMode, setWorkspaceMode] = useState<'lab' | 'geogebra'>('lab');

  // Local shape synced with sharedShape from store
  const [shapeName, setShapeName] = useState(sharedShape.name);
  const [shapeKind, setShapeKind] = useState<CustomShapeKind>(sharedShape.kind);
  const [drawMode, setDrawMode] = useState<QuickDrawMode>(
    sharedShape.points.length === 1
      ? 'titik'
      : sharedShape.points.length === 2
      ? 'garis'
      : sharedShape.kind
  );
  const [points, setPoints] = useState<Point2D[]>(
    sharedShape.points.map((p) => ({ ...p }))
  );
  const [addPointMode, setAddPointMode] = useState(false);
  const [showTransformed, setShowTransformed] = useState(true);

  useEffect(() => {
    setShapeName(sharedShape.name);
    setShapeKind(sharedShape.kind);
    setDrawMode(
      sharedShape.points.length === 1
        ? 'titik'
        : sharedShape.points.length === 2
        ? 'garis'
        : sharedShape.kind
    );
    setPoints(sharedShape.points.map((p) => ({ ...p })));
  }, [sharedShape]);

  // Transformation Controls State
  const [transformType, setTransformType] = useState<TransformType>(
    initialTransformType ?? 'translasi'
  );
  const [dx, setDx] = useState(3);
  const [dy, setDy] = useState(2);
  const [axis, setAxis] = useState<ReflectionAxis>('y-axis');
  const [hLine, setHLine] = useState(2);
  const [kLine, setKLine] = useState(2);
  const [rotAngle, setRotAngle] = useState(90);
  const [rotDir, setRotDir] = useState<'ccw' | 'cw'>('ccw');
  const [centerX, setCenterX] = useState(0);
  const [centerY, setCenterY] = useState(0);
  const [scale, setScale] = useState(1.5);

  useEffect(() => {
    if (initialTransformType) {
      setWorkspaceMode('lab');
      setTransformType(initialTransformType);
      setShowTransformed(true);
      if (initialTransformNonce > 0 && points.length < 3) {
        const preset = CUSTOM_SHAPE_PRESETS.segitiga;
        const cloned = preset.points.map((p) => ({ ...p }));
        setShapeKind('segitiga');
        setDrawMode('segitiga');
        setShapeName(preset.name);
        setPoints(cloned);
        onSyncSharedShape({
          name: preset.name,
          kind: 'segitiga',
          points: cloned,
          fromBuilder: false,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTransformType, initialTransformNonce]);

  // Calculation panel UI state
  const [selectedVertexIdx, setSelectedVertexIdx] = useState(0);
  const [showSteps, setShowSteps] = useState(true);
  const [formulaInput, setFormulaInput] = useState('T(3, 2)');
  const [formulaError, setFormulaError] = useState('');
  const [formulaSuccess, setFormulaSuccess] = useState('');
  const [animationNonce, setAnimationNonce] = useState(0);
  const [canvasMeasurement, setCanvasMeasurement] =
    useState<CanvasMeasurementReadout>({ mode: 'none', items: [] });
  const [targetChallenge, setTargetChallenge] =
    useState<ActiveTargetChallenge | null>(null);

  useEffect(() => {
    if (selectedVertexIdx >= points.length) {
      setSelectedVertexIdx(0);
    }
  }, [points.length, selectedVertexIdx]);

  const sliderChallengeDone = awardedXpEvents.includes(`slider-${transformType}`);
  const sliderTargetLabel =
    transformType === 'translasi'
      ? 'Geser slider vektor ke T(4, -2)'
      : transformType === 'refleksi'
      ? 'Pilih cermin Garis y = x'
      : transformType === 'rotasi'
      ? 'Geser slider sudut θ = 180° (Berlawanan Jam +)'
      : 'Geser slider skala ke k = 2';

  const sliderTargetMatched =
    (transformType === 'translasi' && dx === 4 && dy === -2) ||
    (transformType === 'refleksi' && axis === 'y-eq-x') ||
    (transformType === 'rotasi' && rotAngle === 180 && rotDir === 'ccw') ||
    (transformType === 'dilatasi' && scale === 2);

  useEffect(() => {
    if (sliderTargetMatched && !sliderChallengeDone && onCompleteSliderChallenge) {
      onCompleteSliderChallenge(transformType, true);
    }
  }, [
    sliderTargetMatched,
    sliderChallengeDone,
    onCompleteSliderChallenge,
    transformType,
  ]);

  const effectiveAngle = rotDir === 'ccw' ? rotAngle : -rotAngle;

  const transformParams: TransformParams = useMemo(() => {
    if (transformType === 'translasi') {
      return { type: 'translasi', dx, dy };
    }
    if (transformType === 'refleksi') {
      return { type: 'refleksi', axis, h: hLine, kLine };
    }
    if (transformType === 'rotasi') {
      return {
        type: 'rotasi',
        angleDeg: effectiveAngle,
        cx: centerX,
        cy: centerY,
      };
    }
    return {
      type: 'dilatasi',
      scale,
      cx: centerX,
      cy: centerY,
    };
  }, [
    transformType,
    dx,
    dy,
    axis,
    hLine,
    kLine,
    effectiveAngle,
    centerX,
    centerY,
    scale,
  ]);

  useEffect(() => {
    setFormulaInput(formatTransformCommand(transformParams));
    setFormulaError('');
  }, [transformParams]);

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
    setShowTransformed(true);
    setTargetChallenge(createTargetChallenge(points, transformType, transformParams));
  };

  const handleNextTargetChallenge = () => {
    setShowTransformed(true);
    setTargetChallenge(createTargetChallenge(points, transformType, transformParams));
  };

  const origMetrics = useMemo(() => computePolygonMetrics(points), [points]);
  const transMetrics = useMemo(
    () => computePolygonMetrics(transformedPoints),
    [transformedPoints]
  );

  const activeVertex = points[selectedVertexIdx] ?? points[0];
  const activeTransformedVertex =
    transformedPoints[selectedVertexIdx] ?? transformedPoints[0];

  const detailedExplanation = useMemo(() => {
    if (!activeVertex) return null;
    return buildDetailedTransformExplanation(activeVertex, transformParams);
  }, [activeVertex, transformParams]);

  const handleUpdatePoints = (nextPoints: Point2D[]) => {
    setPoints(nextPoints);
    onSyncSharedShape({
      name: shapeName,
      kind: shapeKind,
      points: nextPoints,
      fromBuilder: sharedShape.fromBuilder,
    });
  };

  const handleDragPoint = (idx: number, nextPt: Point2D) => {
    setSelectedVertexIdx(idx);
    handleUpdatePoints(points.map((pt, i) => (i === idx ? nextPt : pt)));
  };

  const handleCoordChange = (idx: number, key: 'x' | 'y', nextVal: number) => {
    setSelectedVertexIdx(idx);
    handleUpdatePoints(
      points.map((pt, i) => (i === idx ? { ...pt, [key]: nextVal } : pt))
    );
  };

  const handleQuickDrawSelect = (mode: QuickDrawMode) => {
    setAddPointMode(false);
    setDrawMode(mode);
    if (mode === 'titik' || mode === 'garis') {
      const preset = BASIC_DRAW_PRESETS[mode];
      const cloned = preset.points.map((p) => ({ ...p }));
      setShapeKind('poligon-bebas');
      setShapeName(preset.name);
      setPoints(cloned);
      setSelectedVertexIdx(0);
      onSyncSharedShape({
        name: preset.name,
        kind: 'poligon-bebas',
        points: cloned,
        fromBuilder: false,
      });
      return;
    }

    const preset = CUSTOM_SHAPE_PRESETS[mode];
    const cloned = preset.points.map((p) => ({ ...p }));
    setShapeKind(mode);
    setShapeName(preset.name);
    setPoints(cloned);
    setSelectedVertexIdx(0);
    onSyncSharedShape({
      name: preset.name,
      kind: mode,
      points: cloned,
      fromBuilder: false,
    });
  };

  const handleCanvasAddPoint = (pt: Point2D) => {
    if (points.length >= 8) return;
    const nextChar = String.fromCharCode(65 + points.length);
    const nextPoints = [...points, { x: pt.x, y: pt.y, label: nextChar }];
    const nextName =
      nextPoints.length === 1
        ? 'Titik'
        : nextPoints.length === 2
        ? 'Garis'
        : nextPoints.length === 3
        ? 'Segitiga'
        : 'Poligon Bebas';
    const nextKind: CustomShapeKind =
      nextPoints.length === 3 ? 'segitiga' : 'poligon-bebas';
    setShapeKind(nextKind);
    setShapeName(nextName);
    setDrawMode(
      nextPoints.length === 1
        ? 'titik'
        : nextPoints.length === 2
        ? 'garis'
        : nextKind
    );
    setPoints(nextPoints);
    setSelectedVertexIdx(nextPoints.length - 1);
    onSyncSharedShape({
      name: nextName,
      kind: nextKind,
      points: nextPoints,
      fromBuilder: false,
    });
  };

  const handleAddVertex = () => {
    const offset = points.length % 4;
    handleCanvasAddPoint({ x: -1 + offset * 2, y: 2 + (offset % 2) * 2 });
  };

  const handleRemoveVertex = (idx: number) => {
    if (points.length <= 1) return;
    const filtered = points
      .filter((_, i) => i !== idx)
      .map((p, i) => ({
        ...p,
        label: String.fromCharCode(65 + i),
      }));
    const nextName =
      filtered.length === 1
        ? 'Titik'
        : filtered.length === 2
        ? 'Garis'
        : filtered.length === 3
        ? 'Segitiga'
        : 'Poligon Bebas';
    const nextKind: CustomShapeKind =
      filtered.length === 3 ? 'segitiga' : 'poligon-bebas';
    setShapeKind(nextKind);
    setShapeName(nextName);
    setDrawMode(
      filtered.length === 1
        ? 'titik'
        : filtered.length === 2
        ? 'garis'
        : nextKind
    );
    setPoints(filtered);
    setSelectedVertexIdx((prev) => Math.max(0, Math.min(prev, filtered.length - 1)));
    onSyncSharedShape({
      name: nextName,
      kind: nextKind,
      points: filtered,
      fromBuilder: false,
    });
  };

  const handleResetCalculation = () => {
    setDx(3);
    setDy(2);
    setAxis('y-axis');
    setHLine(2);
    setKLine(2);
    setRotAngle(90);
    setRotDir('ccw');
    setCenterX(0);
    setCenterY(0);
    setScale(1.5);
    setSelectedVertexIdx(0);
    setShowSteps(true);
    setShowTransformed(true);
  };

  const handleResetLab = () => {
    const preset = CUSTOM_SHAPE_PRESETS.segitiga;
    const cloned = preset.points.map((p) => ({ ...p }));
    setShapeKind('segitiga');
    setDrawMode('segitiga');
    setShapeName(preset.name);
    setPoints(cloned);
    setAddPointMode(false);
    onSyncSharedShape({
      name: preset.name,
      kind: 'segitiga',
      points: cloned,
      fromBuilder: false,
    });
    setTransformType('translasi');
    handleResetCalculation();
    setAnimationNonce((n) => n + 1);
  };

  const applyParsedCommand = (rawCommand: string) => {
    const parsed = parseGeoGebraCommand(rawCommand);
    if (parsed.kind === 'error') {
      setFormulaError(parsed.message);
      setFormulaSuccess('');
      return;
    }
    setFormulaError('');

    if (parsed.kind === 'point') {
      const targetIdx = points.findIndex(
        (pt) => (pt.label || '').toLowerCase() === parsed.label.toLowerCase()
      );
      if (targetIdx >= 0) {
        const nextPoints = points.map((pt, idx) =>
          idx === targetIdx ? { ...pt, x: parsed.x, y: parsed.y } : pt
        );
        handleUpdatePoints(nextPoints);
        setSelectedVertexIdx(targetIdx);
        setFormulaSuccess(`Titik ${points[targetIdx].label} diperbarui ke (${formatNum(parsed.x)}, ${formatNum(parsed.y)}).`);
      } else {
        const nextPoints = [
          ...points,
          { label: parsed.label.toUpperCase(), x: parsed.x, y: parsed.y },
        ];
        handleUpdatePoints(nextPoints);
        setSelectedVertexIdx(nextPoints.length - 1);
        setFormulaSuccess(`Titik baru ${parsed.label.toUpperCase()}(${formatNum(parsed.x)}, ${formatNum(parsed.y)}) ditambahkan.`);
      }
      setTimeout(() => setFormulaSuccess(''), 2800);
      return;
    }

    const p = parsed.params;
    setTransformType(p.type);
    if (p.type === 'translasi') {
      setDx(p.dx ?? 0);
      setDy(p.dy ?? 0);
    } else if (p.type === 'refleksi') {
      setAxis(p.axis ?? 'x-axis');
      if (p.h !== undefined) setHLine(p.h);
      if (p.kLine !== undefined) setKLine(p.kLine);
    } else if (p.type === 'rotasi') {
      const ang = p.angleDeg ?? 90;
      setRotDir(ang >= 0 ? 'ccw' : 'cw');
      setRotAngle(Math.abs(ang));
      setCenterX(p.cx ?? 0);
      setCenterY(p.cy ?? 0);
    } else if (p.type === 'dilatasi') {
      setScale(p.scale ?? 1.5);
      setCenterX(p.cx ?? 0);
      setCenterY(p.cy ?? 0);
    }
    setFormulaInput(parsed.normalized);
    setAnimationNonce((n) => n + 1);
    setFormulaSuccess(`Rumus ${parsed.normalized} diterapkan.`);
    setTimeout(() => setFormulaSuccess(''), 2800);
  };

  const handleFormulaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyParsedCommand(formulaInput);
  };

  const activeFormulaSummary = useMemo(() => {
    if (transformType === 'translasi') {
      return `Translasi T(${formatNum(dx)}, ${formatNum(dy)}): (x', y') = (x + ${formatNum(dx)}, y + ${formatNum(dy)})`;
    }
    if (transformType === 'refleksi') {
      if (axis === 'x-axis') return "Refleksi Sumbu X: (x', y') = (x, -y)";
      if (axis === 'y-axis') return "Refleksi Sumbu Y: (x', y') = (-x, y)";
      if (axis === 'y-eq-x') return "Refleksi Garis y = x: (x', y') = (y, x)";
      if (axis === 'y-eq-neg-x') return "Refleksi Garis y = -x: (x', y') = (-y, -x)";
      if (axis === 'origin') return "Refleksi Pusat O(0,0): (x', y') = (-x, -y)";
      if (axis === 'x-eq-h') return `Refleksi x = ${formatNum(hLine)}: (x', y') = (${formatNum(2 * hLine)} - x, y)`;
      return `Refleksi y = ${formatNum(kLine)}: (x', y') = (x, ${formatNum(2 * kLine)} - y)`;
    }
    if (transformType === 'rotasi') {
      return `Rotasi ${rotAngle}° (${rotDir === 'ccw' ? 'Berlawanan Jarum Jam' : 'Searah Jarum Jam'}) pusat (${formatNum(centerX)}, ${formatNum(centerY)})`;
    }
    return `Dilatasi k = ${formatNum(scale)} pusat (${formatNum(centerX)}, ${formatNum(centerY)})`;
  }, [
    transformType,
    dx,
    dy,
    axis,
    hLine,
    kLine,
    rotAngle,
    rotDir,
    centerX,
    centerY,
    scale,
  ]);

  const transformationInsight = useMemo(() => {
    if (transformType === 'translasi') {
      return {
        position: `Bergeser (${dx >= 0 ? '+' : ''}${formatNum(dx)}, ${dy >= 0 ? '+' : ''}${formatNum(dy)})`,
        size: 'Tetap (Kongruen)',
        orientation: 'Tetap sama (tidak berputar/terbalik)',
      };
    }
    if (transformType === 'refleksi') {
      return {
        position: 'Simetris terhadap garis/titik cermin',
        size: 'Tetap (Kongruen)',
        orientation: 'Berlawanan (efek pencerminan)',
      };
    }
    if (transformType === 'rotasi') {
      return {
        position: `Berputar ${rotAngle}° terhadap (${formatNum(centerX)}, ${formatNum(centerY)})`,
        size: 'Tetap (Kongruen)',
        orientation:
          rotAngle % 360 === 0
            ? 'Tetap'
            : `Berubah ${rotAngle}° (${rotDir === 'ccw' ? '+' : '-'})`,
      };
    }
    const absK = Math.abs(scale);
    return {
      position: `Memanjang/memendek terhadap pusat (${formatNum(centerX)}, ${formatNum(centerY)})`,
      size:
        absK === 1
          ? 'Tetap (|k| = 1)'
          : absK > 1
          ? `Diperbesar ${formatNum(absK)}× (Luas ${formatNum(absK * absK)}×)`
          : `Diperkecil ${formatNum(absK)}× (Luas ${formatNum(absK * absK)}×)`,
      orientation: scale < 0 ? 'Terbalik 180° (k < 0)' : 'Tetap searah (k ≥ 0)',
    };
  }, [transformType, dx, dy, rotAngle, rotDir, centerX, centerY, scale]);

  // Optional GeoGebra embed slots state
  const [slots, setSlots] = useState<GeoGebraSlot[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as GeoGebraSlot[];
        if (Array.isArray(parsed) && parsed.length === 4) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_GEOGEBRA_SLOTS;
  });
  const [activeSlotId, setActiveSlotId] = useState<TransformType>('translasi');
  const [inputDraft, setInputDraft] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const activeSlot = useMemo(
    () => slots.find((s) => s.id === activeSlotId) ?? slots[0],
    [slots, activeSlotId]
  );

  useEffect(() => {
    setInputDraft(activeSlot.customInput);
    setSavedNotice(false);
  }, [activeSlot.id, activeSlot.customInput]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
    } catch {
      // ignore
    }
  }, [slots]);

  const handleApplyEmbed = (e: React.FormEvent) => {
    e.preventDefault();
    const resolved = parseGeoGebraInput(inputDraft);
    if (!resolved) return;

    setSlots((prev) =>
      prev.map((slot) =>
        slot.id === activeSlotId
          ? {
              ...slot,
              customInput: inputDraft.trim(),
              resolvedEmbedUrl: resolved,
            }
          : slot
      )
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleResetSlot = () => {
    const def = DEFAULT_GEOGEBRA_SLOTS.find((d) => d.id === activeSlotId);
    if (!def) return;
    setSlots((prev) => prev.map((s) => (s.id === activeSlotId ? def : s)));
    setInputDraft(def.customInput);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <WorkspaceHeader
        categoryLabel="Visualisasi Geometri · Bidang Koordinat & Transformasi"
        title="Bidang Koordinat & Transformasi"
        subtitle="Gambar titik, garis, atau bangun datar langsung di bidang Kartesius, masukkan rumus GeoGebra, dan terapkan Translasi, Refleksi, Rotasi, serta Dilatasi dalam satu layar terpadu."
        onBack={onBack}
        onReset={workspaceMode === 'lab' ? handleResetLab : handleResetSlot}
        onSave={
          onSaveExperiment
            ? () =>
                onSaveExperiment({
                  title:
                    workspaceMode === 'lab'
                      ? `Transformasi ${shapeName} (${transformType})`
                      : activeSlot.title,
                  route: 'koordinat-transformasi',
                  summary:
                    workspaceMode === 'lab'
                      ? activeFormulaSummary
                      : activeSlot.customInput,
                  points,
                  transformParams,
                })
            : undefined
        }
        isPresentation={isPresentation}
        onTogglePresentation={onTogglePresentation}
      />

      {/* Mode Switcher + Handoff Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1.5 bg-[#F3EEFF] dark:bg-[#231E46] border border-purple-200/80 dark:border-white/10 rounded-[20px] self-start">
          <button
            type="button"
            onClick={() => setWorkspaceMode('lab')}
            className={`pastel-bouncy inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-2xl ${
              workspaceMode === 'lab'
                ? 'bg-gradient-to-r from-[#A7F3D0] via-[#BAE6FD] to-[#FBCFE8] text-[#1E1B4B] shadow-xs border border-[#86EFAC]'
                : 'text-[#312E81] dark:text-purple-100 hover:bg-white/70 dark:hover:bg-white/10'
            }`}
          >
            <MonitorPlay className="w-3.5 h-3.5" />
            <span>Kanvas Koordinat & Transformasi</span>
          </button>
          <button
            type="button"
            onClick={() => setWorkspaceMode('geogebra')}
            className={`pastel-bouncy inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-2xl ${
              workspaceMode === 'geogebra'
                ? 'bg-gradient-to-r from-[#A7F3D0] via-[#BAE6FD] to-[#FBCFE8] text-[#1E1B4B] shadow-xs border border-[#86EFAC]'
                : 'text-[#312E81] dark:text-purple-100 hover:bg-white/70 dark:hover:bg-white/10'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Sisipkan Media GeoGebra (Opsional)</span>
          </button>
        </div>

        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('bangun-datar')}
            className="pastel-bouncy inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-[20px] border border-[#FED7AA] dark:border-pink-400/30 bg-[#FFF7ED] dark:bg-pink-500/15 text-[#9A3412] dark:text-pink-200 hover:bg-[#FFEDD5] self-start lg:self-auto"
          >
            <Shapes className="w-3.5 h-3.5" />
            <span>
              Bangun Aktif: <strong>{shapeName}</strong> · Ubah Konstruksi di
              Eksplorasi Bangun Datar
            </span>
          </button>
        )}
      </div>

      {workspaceMode === 'lab' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT PANEL (GeoGebra Algebra & Formula Controls) */}
            <div className="lg:col-span-5 xl:col-span-5 space-y-5">
              {/* GeoGebra Algebra Command / Formula Bar */}
              <div className="lab-panel rounded-[20px] p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-sm sm:text-base font-bold text-[#262250] dark:text-white flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-[#059669] dark:text-emerald-300" />
                    <span>Input Rumus GeoGebra</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setAnimationNonce((n) => n + 1)}
                    className="pastel-bouncy inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-2xl bg-[#D1FAE5] dark:bg-emerald-500/20 text-[#065F46] dark:text-emerald-200 border border-[#6EE7B7] dark:border-emerald-400/35"
                  >
                    <Play className="w-3 h-3" />
                    <span>Animasikan</span>
                  </button>
                </div>

                <form onSubmit={handleFormulaSubmit} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={formulaInput}
                      onChange={(e) => {
                        setFormulaInput(e.target.value);
                        if (formulaError) setFormulaError('');
                      }}
                      placeholder="Contoh: T(3,2), M_y, R(O,90), D[O,1.5], A=(2,3)"
                      aria-label="Masukkan rumus transformasi atau koordinat GeoGebra"
                      className="flex-1 min-w-0 px-3.5 py-2 text-xs sm:text-sm font-mono bg-[#FFFFFF] dark:bg-[#16132B] border border-purple-200 dark:border-purple-400/30 rounded-2xl text-[#1E1B4B] dark:text-pink-200 placeholder:text-slate-400 focus:outline-2 focus:outline-pink-400"
                    />
                    <button
                      type="submit"
                      className="pastel-bouncy px-4 py-2 text-xs font-bold text-[#1E1B4B] bg-gradient-to-r from-[#FBCFE8] via-[#DDD6FE] to-[#BAE6FD] border border-[#F472B6]/60 rounded-2xl shrink-0 shadow-xs"
                    >
                      Terapkan
                    </button>
                  </div>

                  {formulaError && (
                    <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      {formulaError}
                    </p>
                  )}
                  {formulaSuccess && (
                    <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      {formulaSuccess}
                    </p>
                  )}
                </form>

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[11px] font-semibold text-[#5B528F] dark:text-purple-200 mr-0.5">
                    Coba cepat:
                  </span>
                  {[
                    'T(4, 2)',
                    'M_y',
                    'M_{y=x}',
                    'R(O, 90)',
                    'D[O, 1.5]',
                  ].map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => applyParsedCommand(cmd)}
                      className="pastel-bouncy px-2.5 py-1 text-[11px] font-mono font-bold rounded-2xl bg-[#FFF9F2] dark:bg-white/[0.06] border border-purple-200/80 dark:border-white/15 text-[#312E81] dark:text-pink-200 hover:bg-[#F3EEFF]"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>
              </div>

              {/* Panel Pengaturan Transformasi */}
              <div className="lab-panel rounded-[20px] p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[#262250] dark:text-white flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-[#DB2777] dark:text-pink-300" />
                    <span>Panel Pengaturan Transformasi</span>
                  </h2>
                  <button
                    type="button"
                    onClick={handleResetCalculation}
                    className="text-xs font-bold text-[#5B528F] dark:text-purple-200 hover:text-pink-600 transition-colors"
                  >
                    Reset Parameter
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-1 p-1.5 bg-[#F3EEFF] dark:bg-[#16132B] rounded-[20px] border border-purple-200/80 dark:border-white/10">
                  {(
                    [
                      'translasi',
                      'refleksi',
                      'rotasi',
                      'dilatasi',
                    ] as TransformType[]
                  ).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTransformType(t)}
                      className={`pastel-bouncy py-2 text-xs font-bold capitalize rounded-2xl ${
                        transformType === t
                          ? 'bg-gradient-to-r from-[#A7F3D0] via-[#BAE6FD] to-[#FBCFE8] text-[#1E1B4B] shadow-xs border border-[#86EFAC]'
                          : 'text-[#312E81] dark:text-purple-200 hover:bg-white/70 dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {/* Active vertex quick readout inside settings */}
                {activeVertex && activeTransformedVertex && (
                  <div className="grid grid-cols-2 gap-2.5 text-xs bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/80 dark:border-purple-300/15 rounded-2xl p-3 font-mono tabular-nums">
                    <div>
                      <span className="font-sans text-[11px] text-[#5B528C] dark:text-purple-200 block">
                        Koordinat Titik Awal ({activeVertex.label || 'A'})
                      </span>
                      <span className="text-sm font-bold text-[#BE185D] dark:text-pink-300">
                        {formatPoint(activeVertex)}
                      </span>
                    </div>
                    <div>
                      <span className="font-sans text-[11px] text-[#5B528C] dark:text-purple-200 block">
                        Koordinat Titik Bayangan ({activeTransformedVertex.label || "A'"})
                      </span>
                      <span className="text-sm font-bold text-[#047857] dark:text-emerald-300">
                        {formatPoint(activeTransformedVertex)}
                      </span>
                    </div>
                  </div>
                )}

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
                        ? 'Tantangan Slider Tuntas! (+35 XP & Lencana terbuka)'
                        : `Tantangan Slider: ${sliderTargetLabel}`}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] font-bold shrink-0">
                    {sliderChallengeDone ? '✓ XP' : '+35 XP'}
                  </span>
                </div>

                {transformType === 'translasi' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-[#3C356C] dark:text-purple-100">
                          Vektor Horizontal (a)
                        </label>
                        <CoordNumberInput
                          value={dx}
                          onChange={setDx}
                          min={-15}
                          max={15}
                          ariaLabel="Translasi vektor horizontal a"
                        />
                        <input
                          type="range"
                          min={-10}
                          max={10}
                          step={1}
                          value={dx}
                          onChange={(e) => setDx(Number(e.target.value))}
                          aria-label="Slider vektor horizontal a"
                          className="w-full accent-pink-500 dark:accent-pink-400"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-[#3C356C] dark:text-purple-100">
                          Vektor Vertikal (b)
                        </label>
                        <CoordNumberInput
                          value={dy}
                          onChange={setDy}
                          min={-15}
                          max={15}
                          ariaLabel="Translasi vektor vertikal b"
                        />
                        <input
                          type="range"
                          min={-10}
                          max={10}
                          step={1}
                          value={dy}
                          onChange={(e) => setDy(Number(e.target.value))}
                          aria-label="Slider vektor vertikal b"
                          className="w-full accent-pink-500 dark:accent-pink-400"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {transformType === 'refleksi' && (
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-[#3C356C] dark:text-purple-100">
                      Pilihan Sumbu atau Garis Pencerminan
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'x-axis' as ReflectionAxis, label: 'Sumbu X (y = 0)' },
                        { id: 'y-axis' as ReflectionAxis, label: 'Sumbu Y (x = 0)' },
                        { id: 'y-eq-x' as ReflectionAxis, label: 'Garis y = x' },
                        {
                          id: 'y-eq-neg-x' as ReflectionAxis,
                          label: 'Garis y = -x',
                        },
                        {
                          id: 'origin' as ReflectionAxis,
                          label: 'Titik Pusat O(0,0)',
                        },
                        { id: 'x-eq-h' as ReflectionAxis, label: 'Garis x = h' },
                        { id: 'y-eq-k' as ReflectionAxis, label: 'Garis y = k' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setAxis(item.id)}
                          className={`pastel-bouncy px-3 py-2 text-xs font-semibold rounded-2xl border text-left transition-colors ${
                            axis === item.id
                              ? 'bg-gradient-to-r from-[#FCE7F3] to-[#E0E7FF] dark:bg-purple-600/35 border-pink-400 dark:border-pink-400/50 text-[#831843] dark:text-white'
                              : 'bg-[#FFF9F2] dark:bg-[#16132B] border-purple-200/70 dark:border-purple-300/15 text-[#3C356C] dark:text-purple-200'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    {axis === 'x-eq-h' && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-600 dark:text-slate-300">
                            Nilai konstanta h (x = h)
                          </span>
                          <span className="font-mono font-bold text-blue-600 dark:text-cyan-300">
                            x = {hLine}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <input
                            type="range"
                            min={-6}
                            max={6}
                            step={1}
                            value={hLine}
                            onChange={(e) => setHLine(Number(e.target.value))}
                            className="flex-1 accent-blue-600"
                          />
                          <div className="w-20">
                            <CoordNumberInput
                              value={hLine}
                              onChange={setHLine}
                              min={-12}
                              max={12}
                              ariaLabel="Nilai h refleksi"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {axis === 'y-eq-k' && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-600 dark:text-slate-300">
                            Nilai konstanta k (y = k)
                          </span>
                          <span className="font-mono font-bold text-blue-600 dark:text-cyan-300">
                            y = {kLine}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <input
                            type="range"
                            min={-6}
                            max={6}
                            step={1}
                            value={kLine}
                            onChange={(e) => setKLine(Number(e.target.value))}
                            className="flex-1 accent-blue-600"
                          />
                          <div className="w-20">
                            <CoordNumberInput
                              value={kLine}
                              onChange={setKLine}
                              min={-12}
                              max={12}
                              ariaLabel="Nilai k refleksi"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {transformType === 'rotasi' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[45, 90, 180, 270].map((deg) => (
                        <button
                          key={deg}
                          type="button"
                          onClick={() => setRotAngle(deg)}
                          className={`pastel-bouncy py-1.5 text-xs font-mono font-bold rounded-xl border ${
                            rotAngle === deg
                              ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white border-transparent'
                              : 'bg-[#FFF9F2] dark:bg-[#16132B] border-purple-200/70 dark:border-purple-300/15 text-[#3C356C] dark:text-purple-100'
                          }`}
                        >
                          {deg}°
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#3C356C] dark:text-purple-100 font-semibold">
                          Sudut Rotasi (θ)
                        </span>
                        <span className="font-mono font-bold text-[#7C3AED] dark:text-pink-300 tabular-nums">
                          {rotAngle}°
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min={0}
                          max={360}
                          step={15}
                          value={rotAngle}
                          onChange={(e) => setRotAngle(Number(e.target.value))}
                          className="flex-1 accent-purple-500"
                        />
                        <div className="w-20">
                          <CoordNumberInput
                            value={rotAngle}
                            onChange={setRotAngle}
                            min={0}
                            max={360}
                            step={5}
                            ariaLabel="Sudut rotasi derajat"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRotDir('ccw')}
                        className={`pastel-bouncy py-2 px-2 text-xs font-semibold rounded-2xl border ${
                          rotDir === 'ccw'
                            ? 'bg-[#E0F2FE] dark:bg-sky-500/20 border-sky-400 dark:border-sky-400/50 text-[#0369A1] dark:text-sky-200'
                            : 'bg-[#FFF9F2] dark:bg-[#16132B] border-purple-200/70 dark:border-purple-300/15 text-[#433D72] dark:text-purple-200'
                        }`}
                      >
                        Berlawanan Jam (+)
                      </button>
                      <button
                        type="button"
                        onClick={() => setRotDir('cw')}
                        className={`pastel-bouncy py-2 px-2 text-xs font-semibold rounded-2xl border ${
                          rotDir === 'cw'
                            ? 'bg-[#FFE4E6] dark:bg-pink-500/20 border-pink-400 dark:border-pink-400/50 text-[#9D174D] dark:text-pink-200'
                            : 'bg-[#FFF9F2] dark:bg-[#16132B] border-purple-200/70 dark:border-purple-300/15 text-[#433D72] dark:text-purple-200'
                        }`}
                      >
                        Searah Jam (-)
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-[#433D72] dark:text-purple-200 mb-1">
                          Pusat Rotasi X (a)
                        </label>
                        <CoordNumberInput
                          value={centerX}
                          onChange={setCenterX}
                          min={-15}
                          max={15}
                          ariaLabel="Pusat rotasi X"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#433D72] dark:text-purple-200 mb-1">
                          Pusat Rotasi Y (b)
                        </label>
                        <CoordNumberInput
                          value={centerY}
                          onChange={setCenterY}
                          min={-15}
                          max={15}
                          ariaLabel="Pusat rotasi Y"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {transformType === 'dilatasi' && (
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#3C356C] dark:text-purple-100 font-semibold">
                          Faktor Skala (k)
                        </span>
                        <span className="font-mono font-bold text-[#047857] dark:text-emerald-300 tabular-nums">
                          k = {formatNum(scale)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min={-2.5}
                          max={3}
                          step={0.25}
                          value={scale}
                          onChange={(e) => setScale(Number(e.target.value))}
                          className="flex-1 accent-emerald-500"
                        />
                        <div className="w-20">
                          <CoordNumberInput
                            value={scale}
                            onChange={setScale}
                            min={-5}
                            max={5}
                            step={0.25}
                            ariaLabel="Faktor skala k"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-[#433D72] dark:text-purple-200 mb-1">
                          Pusat Dilatasi X (a)
                        </label>
                        <CoordNumberInput
                          value={centerX}
                          onChange={setCenterX}
                          min={-15}
                          max={15}
                          ariaLabel="Pusat dilatasi X"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-[#433D72] dark:text-purple-200 mb-1">
                          Pusat Dilatasi Y (b)
                        </label>
                        <CoordNumberInput
                          value={centerY}
                          onChange={setCenterY}
                          min={-15}
                          max={15}
                          ariaLabel="Pusat dilatasi Y"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Bangun Awal & Gambar Koordinat Langsung */}
              <div className="lab-panel rounded-[20px] p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-[#1E1B4B] dark:text-white">
                    Gambar Bangun & Koordinat Titik
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowTransformed((s) => !s)}
                      className={`pastel-bouncy inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-xl border ${
                        showTransformed
                          ? 'bg-[#D1FAE5] text-[#065F46] border-[#6EE7B7]'
                          : 'bg-[#FFF9F2] text-[#5B528F] border-purple-200'
                      }`}
                    >
                      {showTransformed ? (
                        <Eye className="w-3 h-3" />
                      ) : (
                        <EyeOff className="w-3 h-3" />
                      )}
                      <span>Bayangan</span>
                    </button>

                    <select
                      aria-label="Pilih variasi bangun datar"
                      value={shapeKind}
                      onChange={(e) =>
                        handleQuickDrawSelect(e.target.value as CustomShapeKind)
                      }
                      className="px-2 py-1 text-xs bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200 dark:border-purple-300/20 rounded-xl text-[#1E1B4B] dark:text-purple-100"
                    >
                      {(
                        Object.keys(CUSTOM_SHAPE_PRESETS) as CustomShapeKind[]
                      ).map((k) => (
                        <option key={k} value={k}>
                          {CUSTOM_SHAPE_PRESETS[k].name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Quick Draw Shape Mode Buttons: Titik, Garis, Segitiga, Persegi, Poligon */}
                <div className="grid grid-cols-5 gap-1 p-1 bg-[#F3EEFF] dark:bg-[#16132B] rounded-2xl border border-purple-200/80 dark:border-white/10">
                  {(
                    [
                      { id: 'titik', label: 'Titik' },
                      { id: 'garis', label: 'Garis' },
                      { id: 'segitiga', label: 'Segitiga' },
                      { id: 'persegi', label: 'Persegi' },
                      { id: 'poligon-bebas', label: 'Poligon' },
                    ] as { id: QuickDrawMode; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleQuickDrawSelect(item.id)}
                      className={`pastel-bouncy py-1.5 px-1 text-[11px] font-bold rounded-xl truncate ${
                        drawMode === item.id
                          ? 'bg-gradient-to-r from-[#FBCFE8] via-[#DDD6FE] to-[#BAE6FD] text-[#1E1B4B] shadow-2xs border border-[#F472B6]/50'
                          : 'text-[#312E81] dark:text-purple-200 hover:bg-white/70 dark:hover:bg-white/10'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {/* Click-on-Canvas & Add Vertex Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAddPointMode((v) => !v)}
                    className={`pastel-bouncy inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-2xl border ${
                      addPointMode
                        ? 'bg-[#FBCFE8] text-[#831843] border-[#F472B6]'
                        : 'bg-[#FFF9F2] dark:bg-white/[0.06] text-[#312E81] dark:text-purple-100 border-purple-200/80 dark:border-white/15 hover:bg-[#F3EEFF]'
                    }`}
                  >
                    <MousePointerClick className="w-3.5 h-3.5" />
                    <span>
                      {addPointMode ? 'Klik Grid untuk Plot...' : '+ Titik di Kanvas'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAddVertex}
                    disabled={points.length >= 8}
                    className="pastel-bouncy inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-2xl border border-emerald-300/80 bg-[#EFFBF5] dark:bg-emerald-500/15 text-[#065F46] dark:text-emerald-200 disabled:opacity-45"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Titik ({points.length}/8)</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto no-scrollbar pr-1">
                  {points.map((pt, idx) => (
                    <div
                      key={`tlab-coord-${idx}`}
                      className={`grid grid-cols-12 gap-1.5 items-center rounded-2xl p-2 border transition-colors ${
                        selectedVertexIdx === idx
                          ? 'bg-[#FCE7F3]/75 dark:bg-pink-500/15 border-pink-300 dark:border-pink-400/40'
                          : 'bg-[#FFF9F2] dark:bg-[#16132B] border-purple-200/70 dark:border-purple-300/15'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedVertexIdx(idx)}
                        className="col-span-3 font-mono text-xs font-bold text-left text-[#BE185D] dark:text-pink-300 pl-1 hover:underline truncate"
                      >
                        Titik {pt.label || `P${idx + 1}`}
                      </button>
                      <div className="col-span-4 flex items-center gap-1">
                        <span className="text-[11px] font-mono text-[#5B528C] dark:text-purple-300">
                          X:
                        </span>
                        <CoordNumberInput
                          value={pt.x}
                          onChange={(val) => handleCoordChange(idx, 'x', val)}
                          ariaLabel={`Koordinat X titik ${pt.label || idx + 1}`}
                        />
                      </div>
                      <div className="col-span-4 flex items-center gap-1">
                        <span className="text-[11px] font-mono text-[#5B528C] dark:text-purple-300">
                          Y:
                        </span>
                        <CoordNumberInput
                          value={pt.y}
                          onChange={(val) => handleCoordChange(idx, 'y', val)}
                          ariaLabel={`Koordinat Y titik ${pt.label || idx + 1}`}
                        />
                      </div>
                      <div className="col-span-1 flex justify-end">
                        {points.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveVertex(idx)}
                            title={`Hapus titik ${pt.label || idx + 1}`}
                            className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT PANEL: GeoGebra Graphics Coordinate Canvas & Comparison */}
            <div className="lg:col-span-7 xl:col-span-7 space-y-5">
              <CartesianCanvas
                originalPoints={points}
                transformedPoints={showTransformed ? transformedPoints : []}
                transformParams={showTransformed ? transformParams : undefined}
                onDragOriginalPoint={handleDragPoint}
                onCanvasAddPoint={handleCanvasAddPoint}
                addPointMode={addPointMode}
                onToggleAddPointMode={() => setAddPointMode((v) => !v)}
                minRange={9}
                animationKey={animationNonce}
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
                  onSaveExperiment?.({
                    title: `Transformasi ${shapeName} (${transformType})`,
                    route: 'koordinat-transformasi',
                    summary: activeFormulaSummary,
                    points,
                    transformParams,
                  })
                }
                heightClass={
                  isPresentation
                    ? 'h-[520px] sm:h-[600px]'
                    : 'h-[430px] sm:h-[520px]'
                }
                caption="Seret titik sudut bangun awal (pink), aktifkan +Titik untuk menggambar langsung di grid, atau ketik rumus GeoGebra di panel kiri untuk mengamati bayangan transformasi (mint)."
              />

              {/* TAHAP 2: Panel Umpan Balik Visual Tantangan Target Zone */}
              {targetChallenge && targetFeedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`rounded-[20px] border p-4 space-y-2 transition-colors ${
                    targetFeedback.tone === 'success'
                      ? 'bg-[#ECFDF5] dark:bg-emerald-950/35 border-[#6EE7B7] dark:border-emerald-400/40 text-[#065F46] dark:text-emerald-200'
                      : targetFeedback.tone === 'close'
                      ? 'bg-[#FEF9C3]/85 dark:bg-amber-500/15 border-[#FDE68A] dark:border-amber-400/35 text-[#92400E] dark:text-amber-200'
                      : 'bg-[#FFF7ED] dark:bg-orange-950/25 border-[#FDBA74] dark:border-orange-400/30 text-[#9A3412] dark:text-orange-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                      <Target className="w-4 h-4 shrink-0" />
                      <span>
                        Mode Tantangan Target Zone ({targetChallenge.topic.toUpperCase()})
                      </span>
                    </span>
                    <div className="flex items-center gap-2">
                      {targetChallenge.solved && (
                        <button
                          type="button"
                          onClick={handleNextTargetChallenge}
                          className="pastel-bouncy px-2.5 py-1 text-[11px] font-bold rounded-xl bg-white/90 text-[#065F46] border border-[#6EE7B7]"
                        >
                          Tantangan Baru
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setTargetChallenge(null)}
                        className="text-[11px] font-bold underline opacity-80 hover:opacity-100"
                      >
                        Tutup
                      </button>
                    </div>
                  </div>
                  <p className="text-xs opacity-90">{targetChallenge.instruction}</p>
                  <div className="rounded-xl bg-white/85 dark:bg-[#16132B]/70 border border-current/15 px-3 py-2 text-xs sm:text-sm font-bold">
                    {targetFeedback.message}
                  </div>
                </div>
              )}

              {/* Real-time Panel Aljabar (Algebra View) */}
              <AlgebraViewPanel
                originalPoints={points}
                transformedPoints={showTransformed ? transformedPoints : []}
                transformParams={showTransformed ? transformParams : undefined}
                shapeName={shapeName}
                selectedIndex={selectedVertexIdx}
                onSelectPoint={setSelectedVertexIdx}
                measurement={canvasMeasurement}
              />

              {/* Comparison: Position, Size & Orientation */}
              <div className="lab-panel rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <ArrowLeftRight className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                    <span>Perbandingan Sebelum & Sesudah Transformasi</span>
                  </h2>
                  <span className="font-mono text-xs text-blue-600 dark:text-cyan-300">
                    {activeFormulaSummary}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-3">
                    <span className="text-slate-500 dark:text-slate-400 block mb-0.5">
                      Perubahan Posisi
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white block">
                      {transformationInsight.position}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mt-1 block tabular-nums">
                      Pusat: {formatPoint(origMetrics.centroid)} →{' '}
                      {formatPoint(transMetrics.centroid)}
                    </span>
                  </div>

                  <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-3">
                    <span className="text-slate-500 dark:text-slate-400 block mb-0.5">
                      Perubahan Ukuran
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white block">
                      {transformationInsight.size}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mt-1 block tabular-nums">
                      Luas: {formatNum(origMetrics.area)} →{' '}
                      {formatNum(transMetrics.area)}
                    </span>
                  </div>

                  <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-3">
                    <span className="text-slate-500 dark:text-slate-400 block mb-0.5">
                      Perubahan Orientasi
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white block">
                      {transformationInsight.orientation}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mt-1 block tabular-nums">
                      Keliling: {formatNum(origMetrics.perimeter)} →{' '}
                      {formatNum(transMetrics.perimeter)}
                    </span>
                  </div>
                </div>

                {/* Coordinates Table */}
                <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                        <th className="py-2.5 px-4 text-left font-medium">Titik</th>
                        <th className="py-2.5 px-4 text-left font-medium">
                          Koordinat Awal (x, y)
                        </th>
                        <th className="py-2.5 px-4 text-left font-medium">
                          Hasil Transformasi (x&apos;, y&apos;)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/5 font-mono tabular-nums">
                      {points.map((pt, idx) => (
                        <tr
                          key={idx}
                          onClick={() => setSelectedVertexIdx(idx)}
                          className={`cursor-pointer transition-colors ${
                            selectedVertexIdx === idx
                              ? 'bg-blue-50/80 dark:bg-cyan-500/10'
                              : 'hover:bg-slate-100/60 dark:hover:bg-white/[0.03]'
                          }`}
                        >
                          <td className="py-2 px-4 font-bold text-[#262250] dark:text-white">
                            {pt.label || `P${idx + 1}`} →{' '}
                            {transformedPoints[idx]?.label || `P'${idx + 1}`}
                          </td>
                          <td className="py-2 px-4 font-semibold text-[#9D174D] dark:text-pink-300">
                            {formatPoint(pt)}
                          </td>
                          <td className="py-2 px-4 font-bold text-[#065F46] dark:text-emerald-300">
                            {transformedPoints[idx]
                              ? formatPoint(transformedPoints[idx])
                              : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Dedicated Detailed Step-by-Step Formula & Calculation Panel (A - F) */}
          {detailedExplanation && (
            <section className="lab-panel rounded-[20px] p-5 sm:p-6 space-y-5">
              {/* Header + Vertex Selector + Show/Hide/Reset Controls */}
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-purple-200/70 dark:border-purple-300/15">
                <div>
                  <p className="text-xs font-semibold text-[#BE185D] dark:text-pink-300 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Penjelasan Matematis Bertahap</span>
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#1E1B4B] dark:text-white mt-0.5">
                    Rumus, Substitusi & Perhitungan Titik{' '}
                    <span className="text-[#BE185D] dark:text-pink-300">
                      {detailedExplanation.pointLabel}
                    </span>{' '}
                    →{' '}
                    <span className="text-[#047857] dark:text-emerald-300">
                      {detailedExplanation.imageLabel}
                    </span>
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Vertex tabs */}
                  <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F3EEFF] dark:bg-[#16132B] border border-purple-200/70 dark:border-purple-300/15 rounded-2xl">
                    {points.map((pt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedVertexIdx(idx)}
                        className={`pastel-bouncy px-2.5 py-1 text-xs font-mono font-semibold rounded-xl transition-colors ${
                          selectedVertexIdx === idx
                            ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                            : 'text-[#433D72] dark:text-purple-200 hover:text-[#1E1B4B] dark:hover:text-white'
                        }`}
                      >
                        Titik {pt.label || `P${idx + 1}`}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowSteps((s) => !s)}
                    className="pastel-bouncy inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-2xl border border-purple-200 dark:border-purple-300/20 bg-[#FFF9F2] dark:bg-white/[0.06] text-[#262250] dark:text-purple-100 hover:bg-[#F3EEFF] dark:hover:bg-white/10 transition-colors"
                  >
                    {showSteps ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Sembunyikan Langkah</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Tampilkan Langkah</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetCalculation}
                    className="pastel-bouncy inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-2xl border border-purple-200 dark:border-purple-300/20 bg-[#FFF9F2] dark:bg-white/[0.06] text-[#262250] dark:text-purple-100 hover:bg-[#F3EEFF] dark:hover:bg-white/10 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Perhitungan</span>
                  </button>
                </div>
              </div>

              {/* A & B Row: Known Info + General Formula Box */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-6 bg-[#FFF9F2] dark:bg-[#16132B] border border-orange-200/70 dark:border-purple-300/15 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-xl bg-[#FFE4E6] dark:bg-pink-500/20 text-[#9D174D] dark:text-pink-300 font-mono text-xs font-bold flex items-center justify-center">
                      A
                    </span>
                    <h3 className="font-display text-sm font-bold text-[#1E1B4B] dark:text-white">
                      Informasi yang Diketahui
                    </h3>
                  </div>
                  <ul className="space-y-1.5 text-sm text-[#3C356C] dark:text-purple-100 leading-relaxed">
                    {detailedExplanation.knownInfo.map((info, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono text-xs text-[#DB2777] dark:text-pink-300 mt-1">
                          •
                        </span>
                        <span>{info}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-6 bg-[#F3EEFF]/80 dark:bg-[#211B45] border border-purple-200 dark:border-purple-400/25 rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-xl bg-gradient-to-br from-pink-500 to-purple-500 text-white font-mono text-xs font-bold flex items-center justify-center">
                      B
                    </span>
                    <h3 className="font-display text-sm font-bold text-[#1E1B4B] dark:text-white">
                      Rumus Umum Transformasi
                    </h3>
                  </div>
                  <div className="bg-white dark:bg-[#16132B] border border-purple-200 dark:border-purple-300/15 rounded-2xl px-4 py-3 font-mono text-sm sm:text-base font-bold text-[#6D28D9] dark:text-pink-200">
                    {detailedExplanation.generalFormula}
                  </div>
                  <p className="font-mono text-xs text-[#433D72] dark:text-purple-200">
                    Bentuk Matriks: {detailedExplanation.matrixFormula}
                  </p>
                </div>
              </div>

              {/* C & D: Step-by-step Substitution & X/Y Calculation */}
              {showSteps && (
                <div className="bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/70 dark:border-purple-300/15 rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-xl bg-[#E0F2FE] dark:bg-sky-500/20 text-[#0369A1] dark:text-sky-300 font-mono text-xs font-bold flex items-center justify-center">
                        C–D
                      </span>
                      <h3 className="font-display text-sm font-bold text-[#1E1B4B] dark:text-white">
                        Substitusi Nilai & Perhitungan Koordinat X&apos; dan Y&apos;
                      </h3>
                    </div>
                    <span className="text-xs text-[#5B528C] dark:text-purple-300">
                      Dihitung bertahap dari koordinat {detailedExplanation.pointLabel}
                      {detailedExplanation.originalCoord}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Calculation X' */}
                    <div className="bg-white dark:bg-[#1E193D] border border-purple-200/70 dark:border-purple-300/15 rounded-2xl p-4 space-y-2.5">
                      <div className="text-xs font-bold text-[#BE185D] dark:text-pink-300">
                        Langkah Perhitungan Koordinat X (x&apos;)
                      </div>
                      <ol className="space-y-2 font-mono text-xs sm:text-sm">
                        {detailedExplanation.substitutionsX.map((line, i) => {
                          const isLast =
                            i === detailedExplanation.substitutionsX.length - 1;
                          return (
                            <li
                              key={i}
                              className={`flex items-start gap-2.5 ${
                                isLast
                                  ? 'font-bold text-[#065F46] dark:text-emerald-200 bg-[#D1FAE5]/75 dark:bg-emerald-500/20 px-2.5 py-1.5 rounded-xl'
                                  : 'text-[#262250] dark:text-purple-100'
                              }`}
                            >
                              <span className="text-purple-400 dark:text-purple-400 text-xs mt-0.5 select-none">
                                {i + 1}.
                              </span>
                              <span>{line}</span>
                            </li>
                          );
                        })}
                      </ol>
                    </div>

                    {/* Calculation Y' */}
                    <div className="bg-white dark:bg-[#1E193D] border border-purple-200/70 dark:border-purple-300/15 rounded-2xl p-4 space-y-2.5">
                      <div className="text-xs font-bold text-[#0369A1] dark:text-sky-300">
                        Langkah Perhitungan Koordinat Y (y&apos;)
                      </div>
                      <ol className="space-y-2 font-mono text-xs sm:text-sm">
                        {detailedExplanation.substitutionsY.map((line, i) => {
                          const isLast =
                            i === detailedExplanation.substitutionsY.length - 1;
                          return (
                            <li
                              key={i}
                              className={`flex items-start gap-2.5 ${
                                isLast
                                  ? 'font-bold text-[#065F46] dark:text-emerald-200 bg-[#D1FAE5]/75 dark:bg-emerald-500/20 px-2.5 py-1.5 rounded-xl'
                                  : 'text-[#262250] dark:text-purple-100'
                              }`}
                            >
                              <span className="text-purple-400 dark:text-purple-400 text-xs mt-0.5 select-none">
                                {i + 1}.
                              </span>
                              <span>{line}</span>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  </div>
                </div>
              )}

              {/* E & F Row: Final Result + Geometric Interpretation */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 bg-gradient-to-br from-[#FCE7F3] via-[#EDE9FE] to-[#D1FAE5] dark:from-[#3D2459] dark:via-[#26204E] dark:to-[#16413C] border border-pink-200/90 dark:border-pink-400/25 text-[#1E1B4B] dark:text-white rounded-2xl p-4 sm:p-5 flex flex-col justify-center space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#9D174D] dark:text-pink-300">
                    <span className="w-6 h-6 rounded-xl bg-white/80 dark:bg-white/15 text-[#9D174D] dark:text-white font-mono text-xs font-bold flex items-center justify-center">
                      E
                    </span>
                    <span>Hasil Akhir Koordinat Bayangan</span>
                  </div>
                  <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tight tabular-nums pt-1 text-[#1E1B4B] dark:text-white">
                    {detailedExplanation.finalResult}
                  </div>
                  <p className="text-xs font-medium text-[#433D72] dark:text-purple-100">
                    Dari titik awal {detailedExplanation.pointLabel}
                    {detailedExplanation.originalCoord} menjadi{' '}
                    {detailedExplanation.finalResult}
                  </p>
                </div>

                <div className="lg:col-span-7 bg-[#EFFBF5] dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-400/25 rounded-2xl p-4 sm:p-5 flex flex-col justify-center space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-xl bg-emerald-500 text-white font-mono text-xs font-bold flex items-center justify-center">
                      F
                    </span>
                    <h3 className="font-display text-sm font-bold text-[#1E1B4B] dark:text-white">
                      Interpretasi Geometris
                    </h3>
                  </div>
                  <p className="text-sm text-[#262250] dark:text-emerald-100 leading-relaxed">
                    {detailedExplanation.interpretation}
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>
      ) : (
        /* Optional GeoGebra Embed Tab */
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {slots.map((slot, index) => {
              const active = slot.id === activeSlotId;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setActiveSlotId(slot.id)}
                  className={`pastel-bouncy text-left p-4 rounded-[20px] border transition-all duration-150 ${
                    active
                      ? 'bg-gradient-to-br from-[#FCE7F3] via-[#EDE9FE] to-[#D1FAE5] dark:from-pink-500/25 dark:to-purple-500/25 border-pink-400 dark:border-pink-400/50 text-[#1E1B4B] dark:text-white'
                      : 'lab-panel text-[#262250] dark:text-purple-100 hover:border-pink-300'
                  }`}
                >
                  <span className="font-mono text-xs font-bold text-[#BE185D] dark:text-pink-300 block mb-1">
                    Slot GeoGebra 0{index + 1}
                  </span>
                  <span className="font-display text-base font-bold block">
                    {slot.topicLabel}
                  </span>
                  <span className="text-xs mt-1 block truncate text-[#5B528C] dark:text-purple-200">
                    {slot.customInput}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 lab-panel rounded-[20px] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#1E1B4B] dark:text-white">
                    {activeSlot.title}
                  </h2>
                  <p className="text-sm text-[#433D72] dark:text-purple-200">
                    {activeSlot.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={activeSlot.resolvedEmbedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pastel-bouncy inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#262250] dark:text-purple-100 border border-purple-200 dark:border-purple-300/20 bg-[#FFF9F2] dark:bg-white/[0.06] hover:bg-[#F3EEFF] rounded-2xl transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Buka Tab Baru</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleResetSlot}
                    className="pastel-bouncy inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#262250] dark:text-purple-100 border border-purple-200 dark:border-purple-300/20 bg-[#FFF9F2] dark:bg-white/[0.06] hover:bg-[#F3EEFF] rounded-2xl transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Contoh</span>
                  </button>
                </div>
              </div>

              <form
                onSubmit={handleApplyEmbed}
                className="bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/70 dark:border-purple-300/15 rounded-2xl p-3.5 space-y-2"
              >
                <label
                  htmlFor="ggb-link-input"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#BE185D] dark:text-pink-300"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>
                    Tautan GeoGebra (contoh: https://www.geogebra.org/m/kode)
                    atau kode &lt;iframe&gt;
                  </span>
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="ggb-link-input"
                    type="text"
                    value={inputDraft}
                    onChange={(e) => setInputDraft(e.target.value)}
                    placeholder="Tempel tautan geogebra.org/m/... atau kode iframe..."
                    className="flex-1 px-3 py-2 text-xs sm:text-sm bg-white dark:bg-[#211B45] border border-purple-200 dark:border-purple-300/20 rounded-2xl font-mono text-[#1E1B4B] dark:text-white placeholder:text-purple-400 focus:outline-2 focus:outline-pink-400"
                  />
                  <button
                    type="submit"
                    className="pastel-bouncy inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:brightness-105 rounded-2xl transition-all whitespace-nowrap shrink-0"
                  >
                    {savedNotice ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Tersimpan!</span>
                      </>
                    ) : (
                      <span>Terapkan Media</span>
                    )}
                  </button>
                </div>
              </form>

              <div className="relative w-full aspect-[16/10] bg-white rounded-2xl overflow-hidden border border-purple-200/80 dark:border-purple-300/20">
                <iframe
                  key={activeSlot.resolvedEmbedUrl}
                  title={activeSlot.title}
                  src={activeSlot.resolvedEmbedUrl}
                  className="w-full h-full border-0"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-5">
              <div className="lab-panel rounded-[20px] p-5 space-y-4">
                <h3 className="font-display text-base font-bold text-[#1E1B4B] dark:text-white">
                  Panduan Eksplorasi Siswa
                </h3>
                <ol className="space-y-3 text-sm text-[#433D72] dark:text-purple-200">
                  {activeSlot.stemSteps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#BE185D] dark:text-pink-300 mt-0.5">
                        0{idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
