import { useMemo, useState } from 'react';
import { Calculator, Layers, Play, Plus, Trash2 } from 'lucide-react';
import CartesianCanvas from '../components/CartesianCanvas';
import WorkspaceHeader from '../components/WorkspaceHeader';
import {
  PageRoute,
  Point2D,
  ReflectionAxis,
  TransformParams,
  TransformType,
} from '../types/geometry';
import {
  applyTransformToPoint,
  applyTransformToPoints,
  formatNum,
  formatPoint,
} from '../utils/geometryMath';

type InputMode = 'point' | 'shape';

const DEFAULT_SHAPE: Point2D[] = [
  { x: 1, y: 1, label: 'A' },
  { x: 4, y: 1, label: 'B' },
  { x: 2, y: 4, label: 'C' },
];

interface CalculatorPageProps {
  onBack?: () => void;
  onSaveExperiment?: (exp: {
    title: string;
    route: PageRoute;
    summary: string;
    points: Point2D[];
    transformParams: TransformParams;
  }) => void;
  isPresentation?: boolean;
  onTogglePresentation?: () => void;
}

function TransformConfigForm({
  label,
  params,
  onChange,
}: {
  label: string;
  params: TransformParams;
  onChange: (next: TransformParams) => void;
}) {
  return (
    <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-2xl p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
          {label}
        </h3>
        <div className="flex items-center gap-1 p-1 bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 rounded-xl">
          {(
            ['translasi', 'refleksi', 'rotasi', 'dilatasi'] as TransformType[]
          ).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                if (t === 'translasi') {
                  onChange({ type: 'translasi', dx: 3, dy: 2 });
                } else if (t === 'refleksi') {
                  onChange({ type: 'refleksi', axis: 'x-axis', h: 2, kLine: 2 });
                } else if (t === 'rotasi') {
                  onChange({ type: 'rotasi', angleDeg: 90, cx: 0, cy: 0 });
                } else {
                  onChange({ type: 'dilatasi', scale: 2, cx: 0, cy: 0 });
                }
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg capitalize transition-colors ${
                params.type === t
                  ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {params.type === 'translasi' && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Geser X (a)
            </label>
            <input
              type="number"
              step="0.5"
              value={params.dx ?? 0}
              onChange={(e) =>
                onChange({ ...params, dx: Number(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-[#0B1736] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl focus:outline-2 focus:outline-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Geser Y (b)
            </label>
            <input
              type="number"
              step="0.5"
              value={params.dy ?? 0}
              onChange={(e) =>
                onChange({ ...params, dy: Number(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-[#0B1736] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl focus:outline-2 focus:outline-blue-500"
            />
          </div>
        </div>
      )}

      {params.type === 'refleksi' && (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Sumbu / Garis Cermin
            </label>
            <select
              value={params.axis ?? 'x-axis'}
              onChange={(e) =>
                onChange({ ...params, axis: e.target.value as ReflectionAxis })
              }
              className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B1736] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl focus:outline-2 focus:outline-blue-500"
            >
              <option value="x-axis">Sumbu-X (y = 0)</option>
              <option value="y-axis">Sumbu-Y (x = 0)</option>
              <option value="y-eq-x">Garis y = x</option>
              <option value="y-eq-neg-x">Garis y = -x</option>
              <option value="origin">Titik Asal O(0, 0)</option>
              <option value="x-eq-h">Garis x = h</option>
              <option value="y-eq-k">Garis y = k</option>
            </select>
          </div>
          {params.axis === 'x-eq-h' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Nilai h (pada garis x = h)
              </label>
              <input
                type="number"
                step="0.5"
                value={params.h ?? 0}
                onChange={(e) =>
                  onChange({ ...params, h: Number(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-[#0B1736] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
              />
            </div>
          )}
          {params.axis === 'y-eq-k' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Nilai k (pada garis y = k)
              </label>
              <input
                type="number"
                step="0.5"
                value={params.kLine ?? 0}
                onChange={(e) =>
                  onChange({ ...params, kLine: Number(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-[#0B1736] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
              />
            </div>
          )}
        </div>
      )}

      {params.type === 'rotasi' && (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Sudut Rotasi θ (derajat, + berlawanan jarum jam)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                step="15"
                value={params.angleDeg ?? 90}
                onChange={(e) =>
                  onChange({ ...params, angleDeg: Number(e.target.value) || 0 })
                }
                className="w-24 px-3 py-2 text-sm font-mono bg-white dark:bg-[#0B1736] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
              />
              <div className="flex flex-wrap gap-1">
                {[90, -90, 180, 45].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => onChange({ ...params, angleDeg: deg })}
                    className={`px-2.5 py-1 text-xs font-mono rounded-lg border ${
                      params.angleDeg === deg
                        ? 'bg-violet-600 text-white border-violet-500'
                        : 'bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10'
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Pusat a (x₀)
              </label>
              <input
                type="number"
                step="0.5"
                value={params.cx ?? 0}
                onChange={(e) =>
                  onChange({ ...params, cx: Number(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-[#0B1736] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Pusat b (y₀)
              </label>
              <input
                type="number"
                step="0.5"
                value={params.cy ?? 0}
                onChange={(e) =>
                  onChange({ ...params, cy: Number(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-[#0B1736] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
              />
            </div>
          </div>
        </div>
      )}

      {params.type === 'dilatasi' && (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Faktor Skala (k)
            </label>
            <input
              type="number"
              step="0.5"
              value={params.scale ?? 2}
              onChange={(e) =>
                onChange({ ...params, scale: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-[#0B1736] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Pusat a (x₀)
              </label>
              <input
                type="number"
                step="0.5"
                value={params.cx ?? 0}
                onChange={(e) =>
                  onChange({ ...params, cx: Number(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-[#0B1736] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Pusat b (y₀)
              </label>
              <input
                type="number"
                step="0.5"
                value={params.cy ?? 0}
                onChange={(e) =>
                  onChange({ ...params, cy: Number(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-[#0B1736] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CalculatorPage({
  onBack = () => {},
  onSaveExperiment,
  isPresentation = false,
  onTogglePresentation = () => {},
}: CalculatorPageProps) {
  const [inputMode, setInputMode] = useState<InputMode>('point');
  const [singlePoint, setSinglePoint] = useState<Point2D>({
    x: 3,
    y: 2,
    label: 'P',
  });
  const [shapePoints, setShapePoints] = useState<Point2D[]>(DEFAULT_SHAPE);

  const [t1Params, setT1Params] = useState<TransformParams>({
    type: 'translasi',
    dx: 3,
    dy: 2,
  });
  const [enableComposition, setEnableComposition] = useState(false);
  const [t2Params, setT2Params] = useState<TransformParams>({
    type: 'rotasi',
    angleDeg: 90,
    cx: 0,
    cy: 0,
  });

  // Explicit committed snapshot triggered by "Hitung"
  const [committedState, setCommittedState] = useState<{
    points: Point2D[];
    t1: TransformParams;
    comp: boolean;
    t2: TransformParams;
  }>({
    points: [{ x: 3, y: 2, label: 'P' }],
    t1: { type: 'translasi', dx: 3, dy: 2 },
    comp: false,
    t2: { type: 'rotasi', angleDeg: 90, cx: 0, cy: 0 },
  });

  const activeDraftPoints = useMemo(
    () => (inputMode === 'point' ? [singlePoint] : shapePoints),
    [inputMode, singlePoint, shapePoints]
  );

  const handleCalculate = () => {
    setCommittedState({
      points: activeDraftPoints.map((p) => ({ ...p })),
      t1: { ...t1Params },
      comp: enableComposition,
      t2: { ...t2Params },
    });
  };

  const step1Results = useMemo(
    () =>
      committedState.points.map((pt) =>
        applyTransformToPoint(pt, committedState.t1)
      ),
    [committedState]
  );

  const t1Points = useMemo(
    () => step1Results.map((r) => r.transformed),
    [step1Results]
  );

  const step2Results = useMemo(() => {
    if (!committedState.comp) return [];
    return t1Points.map((pt) =>
      applyTransformToPoint(
        { ...pt, label: pt.label?.replace("'", '') || 'P' },
        committedState.t2
      )
    );
  }, [committedState, t1Points]);

  const t2Points = useMemo(() => {
    if (!committedState.comp) return [];
    return applyTransformToPoints(t1Points, committedState.t2).map(
      (pt, idx) => ({
        ...pt,
        label: `${committedState.points[idx]?.label || 'P'}''`,
      })
    );
  }, [committedState, t1Points]);

  const handleAddVertex = () => {
    if (shapePoints.length >= 6) return;
    const nextChar = String.fromCharCode(65 + shapePoints.length);
    setShapePoints((prev) => [...prev, { x: 0, y: 3, label: nextChar }]);
  };

  const handleRemoveVertex = (idx: number) => {
    if (shapePoints.length <= 3) return;
    setShapePoints((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleReset = () => {
    const defPt = { x: 3, y: 2, label: 'P' };
    const defT1: TransformParams = { type: 'translasi', dx: 3, dy: 2 };
    const defT2: TransformParams = {
      type: 'rotasi',
      angleDeg: 90,
      cx: 0,
      cy: 0,
    };
    setInputMode('point');
    setSinglePoint(defPt);
    setShapePoints(DEFAULT_SHAPE);
    setT1Params(defT1);
    setEnableComposition(false);
    setT2Params(defT2);
    setCommittedState({
      points: [defPt],
      t1: defT1,
      comp: false,
      t2: defT2,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <WorkspaceHeader
        categoryLabel="Laboratorium Interaktif · Verifikasi Langkah Aljabar"
        title="Kalkulator Transformasi Geometri"
        subtitle="Masukkan koordinat awal, pilih jenis transformasi dan parameternya, lalu klik Hitung untuk melihat hasil, tabel koordinat, langkah perhitungan, dan grafik."
        onBack={onBack}
        onReset={handleReset}
        onSave={
          onSaveExperiment
            ? () =>
                onSaveExperiment({
                  title: `Kalkulator (${committedState.t1.type})`,
                  route: 'kalkulator',
                  summary: step1Results[0]?.formulaText || 'Hasil perhitungan',
                  points: committedState.points,
                  transformParams: committedState.t1,
                })
            : undefined
        }
        isPresentation={isPresentation}
        onTogglePresentation={onTogglePresentation}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="lab-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calculator className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                <span>1. Koordinat Objek Awal</span>
              </h2>
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 rounded-xl">
                <button
                  type="button"
                  onClick={() => setInputMode('point')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors ${
                    inputMode === 'point'
                      ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  1 Titik
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('shape')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors ${
                    inputMode === 'shape'
                      ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Bangun Datar
                </button>
              </div>
            </div>

            {inputMode === 'point' ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Koordinat x
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={singlePoint.x}
                    onChange={(e) =>
                      setSinglePoint((p) => ({
                        ...p,
                        x: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Koordinat y
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={singlePoint.y}
                    onChange={(e) =>
                      setSinglePoint((p) => ({
                        ...p,
                        y: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {shapePoints.map((pt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-blue-600 dark:text-cyan-300 w-6">
                      {pt.label}
                    </span>
                    <input
                      type="number"
                      step="0.5"
                      aria-label={`x titik ${pt.label}`}
                      value={pt.x}
                      onChange={(e) =>
                        setShapePoints((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, x: Number(e.target.value) || 0 }
                              : item
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 text-sm font-mono bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                    />
                    <input
                      type="number"
                      step="0.5"
                      aria-label={`y titik ${pt.label}`}
                      value={pt.y}
                      onChange={(e) =>
                        setShapePoints((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, y: Number(e.target.value) || 0 }
                              : item
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 text-sm font-mono bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                    />
                    {shapePoints.length > 3 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveVertex(idx)}
                        aria-label={`Hapus titik ${pt.label}`}
                        className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                {shapePoints.length < 6 && (
                  <button
                    type="button"
                    onClick={handleAddVertex}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-cyan-300 hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Titik Sudut</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <TransformConfigForm
            label="2. Transformasi Pertama (T₁)"
            params={t1Params}
            onChange={setT1Params}
          />

          <div className="lab-panel rounded-2xl p-4 space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Layers className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                <span>Aktifkan Komposisi Transformasi (T₂ ∘ T₁)</span>
              </span>
              <input
                type="checkbox"
                checked={enableComposition}
                onChange={(e) => setEnableComposition(e.target.checked)}
                className="w-4 h-4 accent-blue-600 dark:accent-cyan-400"
              />
            </label>

            {enableComposition && (
              <TransformConfigForm
                label="Transformasi Kedua (T₂)"
                params={t2Params}
                onChange={setT2Params}
              />
            )}

            <button
              type="button"
              onClick={handleCalculate}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 rounded-xl transition-all shadow-sm"
            >
              <Play className="w-4 h-4" />
              <span>Hitung</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <CartesianCanvas
            originalPoints={committedState.points}
            transformedPoints={t1Points}
            secondaryPoints={t2Points}
            transformParams={committedState.t1}
            heightClass="h-[380px] sm:h-[420px]"
            caption="Visualisasi koordinat asal (biru/cyan), bayangan pertama (ungu), dan hasil komposisi (amber)."
          />

          <div className="lab-panel rounded-2xl p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Hasil Perhitungan & Langkah Matriks
              </h2>
              <span className="font-mono text-xs font-semibold text-blue-600 dark:text-cyan-300">
                {step1Results[0]?.formulaText}
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-white/10 rounded-xl bg-slate-50 dark:bg-[#060D21]">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-2.5 px-4 text-left font-medium">Titik</th>
                    <th className="py-2.5 px-4 text-left font-medium">Asal</th>
                    <th className="py-2.5 px-4 text-left font-medium">
                      Bayangan T₁
                    </th>
                    {committedState.comp && (
                      <th className="py-2.5 px-4 text-left font-medium">
                        Komposisi T₂
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/5 font-mono text-xs tabular-nums">
                  {committedState.points.map((pt, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-white">
                        {pt.label || `P${idx + 1}`}
                      </td>
                      <td className="py-2.5 px-4 text-sky-700 dark:text-cyan-300">
                        {formatPoint(pt)}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-violet-700 dark:text-violet-300">
                        {formatPoint(t1Points[idx])}
                      </td>
                      {committedState.comp && (
                        <td className="py-2.5 px-4 font-semibold text-amber-700 dark:text-amber-300">
                          {t2Points[idx] ? formatPoint(t2Points[idx]) : '-'}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Rincian Langkah Perhitungan T₁:
              </h3>
              <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-4 space-y-2">
                <div className="font-mono text-xs text-blue-700 dark:text-cyan-300 pb-2 border-b border-slate-200 dark:border-white/10">
                  Matriks: {step1Results[0]?.matrixText}
                </div>
                {step1Results.map((res, rIdx) => (
                  <div key={rIdx} className="space-y-1 pt-1">
                    {step1Results.length > 1 && (
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">
                        Titik {res.original.label}:
                      </div>
                    )}
                    {res.steps.map((s, sIdx) => (
                      <p
                        key={sIdx}
                        className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-mono"
                      >
                        {s}
                      </p>
                    ))}
                  </div>
                ))}
              </div>

              {committedState.comp && step2Results.length > 0 && (
                <>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 pt-2">
                    Rincian Langkah Lanjutan T₂ (terhadap hasil T₁):
                  </h3>
                  <div className="bg-amber-50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-400/25 rounded-xl p-4 space-y-1">
                    <div className="font-mono text-xs text-amber-800 dark:text-amber-300 pb-2 border-b border-amber-200 dark:border-amber-400/20">
                      Rumus T₂: {step2Results[0]?.formulaText}
                    </div>
                    {step2Results.map((res, rIdx) => (
                      <div key={rIdx} className="space-y-1 pt-1">
                        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-mono">
                          {committedState.points[rIdx]?.label}&apos;
                          {formatPoint(res.original)} →{' '}
                          {committedState.points[rIdx]?.label}&apos;&apos;
                          {formatPoint(res.transformed)} (
                          {formatNum(res.transformed.x)},{' '}
                          {formatNum(res.transformed.y)})
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
