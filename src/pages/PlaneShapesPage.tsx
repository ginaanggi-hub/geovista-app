import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Layers,
  Plus,
  RotateCcw,
  Ruler,
  Shapes,
  Trash2,
} from 'lucide-react';
import CartesianCanvas from '../components/CartesianCanvas';
import CoordNumberInput from '../components/CoordNumberInput';
import WorkspaceHeader from '../components/WorkspaceHeader';
import {
  CustomShapeKind,
  PageRoute,
  Point2D,
  SharedShapeData,
} from '../types/geometry';
import { formatNum, formatPoint } from '../utils/geometryMath';
import {
  CUSTOM_SHAPE_PRESETS,
  classifyPolygonShape,
  computePolygonMetrics,
  generateRegularPolygon,
} from '../utils/shapePresets';

interface ConstructedShapeItem {
  id: string;
  name: string;
  kind: CustomShapeKind;
  points: Point2D[];
}

interface PlaneShapesPageProps {
  onBack: () => void;
  sharedShape: SharedShapeData;
  onSyncSharedShape: (shape: SharedShapeData) => void;
  onUseInTransformLab: (shape: SharedShapeData) => void;
  onSaveExperiment: (exp: {
    title: string;
    route: PageRoute;
    summary: string;
    points: Point2D[];
  }) => void;
  isPresentation: boolean;
  onTogglePresentation: () => void;
}

export default function PlaneShapesPage({
  onBack,
  sharedShape,
  onSyncSharedShape,
  onUseInTransformLab,
  onSaveExperiment,
  isPresentation,
  onTogglePresentation,
}: PlaneShapesPageProps) {
  const [shapes, setShapes] = useState<ConstructedShapeItem[]>(() => [
    {
      id: 'bangun-1',
      name: sharedShape.name || CUSTOM_SHAPE_PRESETS[sharedShape.kind].name,
      kind: sharedShape.kind || 'segitiga',
      points:
        sharedShape.points.length > 0
          ? sharedShape.points.map((p) => ({ ...p }))
          : CUSTOM_SHAPE_PRESETS.segitiga.points.map((p) => ({ ...p })),
    },
  ]);
  const [activeShapeId, setActiveShapeId] = useState('bangun-1');
  const [addPointMode, setAddPointMode] = useState(false);

  const activeShape = useMemo(
    () => shapes.find((s) => s.id === activeShapeId) ?? shapes[0],
    [shapes, activeShapeId]
  );

  const points = activeShape?.points ?? [];
  const metrics = useMemo(() => computePolygonMetrics(points), [points]);
  const classification = useMemo(() => classifyPolygonShape(points), [points]);

  // Keep store's active constructed shape synced silently so navigation preserves edits
  useEffect(() => {
    if (!activeShape) return;
    onSyncSharedShape({
      name: activeShape.name,
      kind: activeShape.kind,
      points: activeShape.points,
      fromBuilder: sharedShape.fromBuilder,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeShape]);

  const updateActivePoints = (
    updater: (prev: Point2D[]) => Point2D[],
    nextKind?: CustomShapeKind
  ) => {
    if (!activeShape) return;
    setShapes((prev) =>
      prev.map((s) =>
        s.id === activeShape.id
          ? {
              ...s,
              kind: nextKind ?? s.kind,
              points: updater(s.points),
            }
          : s
      )
    );
  };

  const handleSelectShapeKind = (kind: CustomShapeKind) => {
    if (!activeShape) return;
    setShapes((prev) =>
      prev.map((s, idx) =>
        s.id === activeShape.id
          ? {
              ...s,
              kind,
              name: `${CUSTOM_SHAPE_PRESETS[kind].name} ${idx + 1}`,
              points: CUSTOM_SHAPE_PRESETS[kind].points.map((p) => ({ ...p })),
            }
          : s
      )
    );
  };

  const handlePolygonCountChange = (count: number) => {
    if (!activeShape) return;
    const generated = generateRegularPolygon(count);
    setShapes((prev) =>
      prev.map((s) =>
        s.id === activeShape.id
          ? {
              ...s,
              kind: 'poligon-bebas',
              name: `Poligon ${count} Sisi`,
              points: generated,
            }
          : s
      )
    );
  };

  const handleDragPoint = (idx: number, nextPt: Point2D) => {
    updateActivePoints((prev) => prev.map((pt, i) => (i === idx ? nextPt : pt)));
  };

  const handleCoordChange = (idx: number, axisKey: 'x' | 'y', nextVal: number) => {
    updateActivePoints((prev) =>
      prev.map((pt, i) => (i === idx ? { ...pt, [axisKey]: nextVal } : pt))
    );
  };

  const handleAddPoint = (customPt?: Point2D) => {
    if (points.length >= 10) return;
    const label = String.fromCharCode(65 + points.length);
    const fallbackX =
      points.length > 0 ? Math.min(8, points[points.length - 1].x + 2) : 2;
    const fallbackY =
      points.length > 0 ? Math.max(-6, points[points.length - 1].y - 1) : 2;
    const ptToAdd: Point2D = customPt
      ? { x: customPt.x, y: customPt.y, label }
      : { x: fallbackX, y: fallbackY, label };

    updateActivePoints((prev) => [...prev, ptToAdd], 'poligon-bebas');
  };

  const handleRemovePoint = (idx?: number) => {
    if (points.length <= 1) return;
    const targetIdx = idx !== undefined ? idx : points.length - 1;
    updateActivePoints(
      (prev) =>
        prev
          .filter((_, i) => i !== targetIdx)
          .map((pt, i) => ({ ...pt, label: String.fromCharCode(65 + i) })),
      'poligon-bebas'
    );
  };

  const handleAddShape = () => {
    const nextNum = shapes.length + 1;
    const newId = `bangun-${Date.now()}`;
    const offset = (shapes.length % 3) * 1;
    const nextShape: ConstructedShapeItem = {
      id: newId,
      name: `Bangun ${nextNum}`,
      kind: 'poligon-bebas',
      points: [
        { x: 1 + offset, y: 1, label: 'A' },
        { x: 4 + offset, y: 1, label: 'B' },
        { x: 3 + offset, y: 4, label: 'C' },
      ],
    };
    setShapes((prev) => [...prev, nextShape]);
    setActiveShapeId(newId);
  };

  const handleDeleteShape = () => {
    if (!activeShape) return;
    if (shapes.length <= 1) {
      setShapes([
        {
          id: activeShape.id,
          name: 'Poligon Bebas 1',
          kind: 'poligon-bebas',
          points: [{ x: 2, y: 2, label: 'A' }],
        },
      ]);
      return;
    }
    const remaining = shapes.filter((s) => s.id !== activeShape.id);
    setShapes(remaining);
    setActiveShapeId(remaining[0].id);
  };

  const handleReset = () => {
    setShapes([
      {
        id: 'bangun-1',
        name: 'Segitiga 1',
        kind: 'segitiga',
        points: CUSTOM_SHAPE_PRESETS.segitiga.points.map((p) => ({ ...p })),
      },
    ]);
    setActiveShapeId('bangun-1');
    setAddPointMode(false);
  };

  const handleSendToTransform = () => {
    if (!activeShape) return;
    onUseInTransformLab({
      name: activeShape.name || classification.typeName,
      kind: activeShape.kind,
      points: activeShape.points.map((p) => ({ ...p })),
      fromBuilder: true,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <WorkspaceHeader
        categoryLabel="Visualisasi Geometri · Laboratorium Konstruksi Bangun Datar"
        title="Eksplorasi Bangun Datar"
        subtitle="Bangun dan ubah bentuk segitiga, segiempat, maupun poligon bebas secara langsung sebelum membawanya ke laboratorium transformasi."
        onBack={onBack}
        onReset={handleReset}
        onSave={() =>
          onSaveExperiment({
            title: `Konstruksi: ${classification.typeName}`,
            route: 'bangun-datar',
            summary: `${points.length} titik · Luas ${formatNum(
              metrics.area
            )} · Keliling ${formatNum(metrics.perimeter)}`,
            points,
          })
        }
        isPresentation={isPresentation}
        onTogglePresentation={onTogglePresentation}
      />

      {/* Construction Builder Toolbar */}
      <div className="lab-panel rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-blue-600 dark:text-cyan-400">
            <Shapes className="w-4 h-4 shrink-0" />
            <span>Pilih Bentuk Dasar atau Rancang Poligon Bebas</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleAddPoint()}
              disabled={points.length >= 10}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-blue-200 dark:border-cyan-400/30 bg-blue-50 dark:bg-cyan-500/15 text-blue-700 dark:text-cyan-300 hover:bg-blue-100 dark:hover:bg-cyan-500/25 disabled:opacity-40 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Titik</span>
            </button>
            <button
              type="button"
              onClick={() => handleRemovePoint()}
              disabled={points.length <= 1}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/[0.05] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-40 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Titik</span>
            </button>
            <button
              type="button"
              onClick={handleAddShape}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-violet-200 dark:border-violet-400/30 bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-500/25 transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Tambah Bangun</span>
            </button>
            <button
              type="button"
              onClick={handleDeleteShape}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-rose-200 dark:border-rose-400/30 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/50 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Bangun</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Shape Type Selector */}
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CUSTOM_SHAPE_PRESETS) as CustomShapeKind[]).map(
            (kind) => {
              const active = activeShape?.kind === kind;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => handleSelectShapeKind(kind)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white border-transparent shadow-2xs'
                      : 'bg-slate-50 dark:bg-[#060D21] border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-blue-400'
                  }`}
                >
                  {CUSTOM_SHAPE_PRESETS[kind].name}
                </button>
              );
            }
          )}
        </div>

        {/* Multi-Shape Tabs + Polygon Vertex Count */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-white/10 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              Daftar Bangun:
            </span>
            {shapes.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveShapeId(s.id)}
                className={`px-2.5 py-1 rounded-lg font-semibold border transition-colors ${
                  s.id === activeShape?.id
                    ? 'bg-blue-50 dark:bg-cyan-500/20 border-blue-500 dark:border-cyan-400 text-blue-700 dark:text-cyan-200'
                    : 'bg-white dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                }`}
              >
                {s.name} ({s.points.length} titik)
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="builder-poly-count"
              className="text-slate-600 dark:text-slate-300 font-medium"
            >
              Jumlah Titik Poligon:
            </label>
            <select
              id="builder-poly-count"
              value={Math.max(3, Math.min(10, points.length))}
              onChange={(e) => handlePolygonCountChange(Number(e.target.value))}
              className="px-2.5 py-1 bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 rounded-lg font-mono text-slate-900 dark:text-white"
            >
              {[3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  {n} Titik
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Split: Pure Construction Canvas (Left) + Coordinate Editor & Geometry Info (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          <CartesianCanvas
            originalPoints={points}
            onDragOriginalPoint={handleDragPoint}
            onCanvasAddPoint={(pt) => handleAddPoint(pt)}
            addPointMode={addPointMode}
            onToggleAddPointMode={() => setAddPointMode((v) => !v)}
            minRange={9}
            heightClass={
              isPresentation
                ? 'h-[500px] sm:h-[580px]'
                : 'h-[430px] sm:h-[500px]'
            }
            caption="Seret titik sudut biru/cyan untuk mengubah bentuk bangun, atau aktifkan +Titik lalu klik grid."
          />

          {/* Action Banner connecting Construction -> Transformation Lab */}
          <div className="bg-gradient-to-r from-[#0A1633] via-[#13285C] to-[#3B1D8E] border border-white/15 text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-cyan-300 flex items-center gap-1.5">
                <Compass className="w-4 h-4" />
                <span>Siap untuk Eksperimen Transformasi?</span>
              </p>
              <p className="text-xs sm:text-sm text-slate-200">
                Bawa <strong>{classification.typeName}</strong> ({points.length}{' '}
                titik) beserta koordinatnya ke Laboratorium Transformasi.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSendToTransform}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold text-[#0A1633] bg-white hover:bg-cyan-50 rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              <span>Gunakan Bangun di Laboratorium Transformasi</span>
              <ArrowRight className="w-4 h-4 text-violet-700" />
            </button>
          </div>
        </div>

        {/* Right: Coordinate Settings + Geometric Properties (NO Transformation Controls) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Panel Pengaturan Koordinat */}
          <div className="lab-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Panel Pengaturan Koordinat
              </h2>
              <span className="font-mono text-xs text-blue-600 dark:text-cyan-300 tabular-nums">
                {points.length} titik
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ubah angka X dan Y atau seret titik di kanvas untuk mengubah
              bentuk dan ukuran bangun secara langsung.
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {points.map((pt, idx) => (
                <div
                  key={`builder-coord-${idx}`}
                  className="grid grid-cols-12 gap-2 items-center bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-2"
                >
                  <div className="col-span-3 font-mono text-xs font-bold text-sky-700 dark:text-cyan-300 pl-1">
                    Titik {pt.label || `P${idx + 1}`}
                  </div>
                  <div className="col-span-4 flex items-center gap-1.5">
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      X:
                    </span>
                    <CoordNumberInput
                      value={pt.x}
                      onChange={(val) => handleCoordChange(idx, 'x', val)}
                      ariaLabel={`Koordinat X titik ${pt.label || idx + 1}`}
                    />
                  </div>
                  <div className="col-span-4 flex items-center gap-1.5">
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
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
                        onClick={() => handleRemovePoint(idx)}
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

          {/* Informasi Geometri Bangun Datar */}
          <div className="lab-panel rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Ruler className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
              <span>Informasi & Sifat Geometri Bangun</span>
            </h2>

            {/* Detected Shape Type */}
            <div className="bg-sky-50/70 dark:bg-[#060D21] border border-sky-200 dark:border-cyan-400/25 rounded-xl p-3.5 space-y-1">
              <span className="text-[11px] font-semibold text-sky-700 dark:text-cyan-300 block">
                Jenis Bangun Terdeteksi
              </span>
              <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {classification.typeName}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {classification.detail}
              </p>
            </div>

            {/* Area, Perimeter, Centroid */}
            <div className="grid grid-cols-3 gap-2.5 text-xs font-mono tabular-nums">
              <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-3">
                <span className="font-sans text-[11px] text-slate-500 dark:text-slate-400 block">
                  Luas
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {formatNum(metrics.area)}
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-3">
                <span className="font-sans text-[11px] text-slate-500 dark:text-slate-400 block">
                  Keliling
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {formatNum(metrics.perimeter)}
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-3">
                <span className="font-sans text-[11px] text-slate-500 dark:text-slate-400 block">
                  Titik Berat
                </span>
                <span className="text-xs font-bold text-blue-600 dark:text-cyan-300">
                  {formatPoint(metrics.centroid)}
                </span>
              </div>
            </div>

            {/* Side Lengths */}
            {metrics.sides.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Panjang Setiap Sisi
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
                  {metrics.sides.map((side, idx) => (
                    <div
                      key={`${side.name}-${idx}`}
                      className="flex items-center justify-between bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2"
                    >
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        Sisi {side.name}
                      </span>
                      <span className="text-blue-600 dark:text-cyan-300 font-bold">
                        {formatNum(side.length)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Coordinates Summary */}
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-white/10">
              <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Koordinat Titik Sudut
              </h3>
              <div className="flex flex-wrap gap-2 text-xs font-mono tabular-nums">
                {points.map((pt, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-cyan-200 border border-slate-200 dark:border-white/10"
                  >
                    {pt.label || `P${idx + 1}`}
                    {formatPoint(pt)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
