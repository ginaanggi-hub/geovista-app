import { useMemo, useState } from 'react';
import { RotateCcw, Sliders } from 'lucide-react';
import {
  Point2D,
  ReflectionAxis,
  TransformParams,
  TransformType,
} from '../types/geometry';
import {
  applyTransformToPoints,
  formatNum,
  formatPoint,
} from '../utils/geometryMath';
import CartesianCanvas from './CartesianCanvas';
import WorkspaceHeader from './WorkspaceHeader';

type PlaygroundShapeKey = 'segitiga' | 'persegi' | 'trapesium';

const SHAPE_PRESETS: Record<PlaygroundShapeKey, { label: string; points: Point2D[] }> = {
  segitiga: {
    label: 'Segitiga ABC',
    points: [
      { x: 1, y: 1, label: 'A' },
      { x: 4, y: 1, label: 'B' },
      { x: 2, y: 4, label: 'C' },
    ],
  },
  persegi: {
    label: 'Persegi ABCD',
    points: [
      { x: 1, y: 1, label: 'A' },
      { x: 3, y: 1, label: 'B' },
      { x: 3, y: 3, label: 'C' },
      { x: 1, y: 3, label: 'D' },
    ],
  },
  trapesium: {
    label: 'Trapesium ABCD',
    points: [
      { x: 1, y: 1, label: 'A' },
      { x: 5, y: 1, label: 'B' },
      { x: 4, y: 3, label: 'C' },
      { x: 2, y: 3, label: 'D' },
    ],
  },
};

interface GeometryPlaygroundProps {
  onBack?: () => void;
  onSaveExperiment?: (title: string, summary: string) => void;
  isPresentation?: boolean;
  onTogglePresentation?: () => void;
}

export default function GeometryPlayground({
  onBack,
  onSaveExperiment,
  isPresentation = false,
  onTogglePresentation,
}: GeometryPlaygroundProps) {
  const [shapeKey, setShapeKey] = useState<PlaygroundShapeKey>('segitiga');
  const [points, setPoints] = useState<Point2D[]>(SHAPE_PRESETS.segitiga.points);
  const [mode, setMode] = useState<TransformType>('translasi');

  // Parameters
  const [dx, setDx] = useState(3);
  const [dy, setDy] = useState(2);
  const [axis, setAxis] = useState<ReflectionAxis>('y-axis');
  const [hLine, setHLine] = useState(2);
  const [kLine, setKLine] = useState(2);
  const [angleDeg, setAngleDeg] = useState(90);
  const [scale, setScale] = useState(1.5);
  const [cx, setCx] = useState(0);
  const [cy, setCy] = useState(0);

  const transformParams: TransformParams = useMemo(() => {
    if (mode === 'translasi') return { type: 'translasi', dx, dy };
    if (mode === 'refleksi') return { type: 'refleksi', axis, h: hLine, kLine };
    if (mode === 'rotasi') return { type: 'rotasi', angleDeg, cx, cy };
    return { type: 'dilatasi', scale, cx, cy };
  }, [mode, dx, dy, axis, hLine, kLine, angleDeg, scale, cx, cy]);

  const transformedPoints = useMemo(
    () => applyTransformToPoints(points, transformParams),
    [points, transformParams]
  );

  const handleShapeSwitch = (nextKey: PlaygroundShapeKey) => {
    setShapeKey(nextKey);
    setPoints(SHAPE_PRESETS[nextKey].points.map((p) => ({ ...p })));
  };

  const handleDragPoint = (idx: number, nextPt: Point2D) => {
    setPoints((prev) => prev.map((pt, i) => (i === idx ? nextPt : pt)));
  };

  const handleReset = () => {
    setPoints(SHAPE_PRESETS[shapeKey].points.map((p) => ({ ...p })));
    setDx(3);
    setDy(2);
    setAxis('y-axis');
    setHLine(2);
    setKLine(2);
    setAngleDeg(90);
    setScale(1.5);
    setCx(0);
    setCy(0);
  };

  const activeFormulaBadge = useMemo(() => {
    if (mode === 'translasi') return `(x', y') = (x + ${dx}, y + ${dy})`;
    if (mode === 'refleksi') {
      if (axis === 'x-axis') return "(x', y') = (x, -y)";
      if (axis === 'y-axis') return "(x', y') = (-x, y)";
      if (axis === 'y-eq-x') return "(x', y') = (y, x)";
      if (axis === 'y-eq-neg-x') return "(x', y') = (-y, -x)";
      if (axis === 'origin') return "(x', y') = (-x, -y)";
      if (axis === 'x-eq-h') return `(x', y') = (${2 * hLine} - x, y)`;
      return `(x', y') = (x, ${2 * kLine} - y)`;
    }
    if (mode === 'rotasi') {
      return `Pusat (${cx}, ${cy}), Sudut θ = ${angleDeg}°`;
    }
    return `Pusat (${cx}, ${cy}), Faktor Skala k = ${formatNum(scale)}`;
  }, [mode, dx, dy, axis, hLine, kLine, cx, cy, angleDeg, scale]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {onBack && onTogglePresentation && (
        <WorkspaceHeader
          categoryLabel="Laboratorium Interaktif · Eksperimen Real-time"
          title="Geometry Playground"
          subtitle="Seret titik sudut bangun secara langsung pada bidang Kartesius atau ubah slider transformasi untuk mengamati perubahan koordinat."
          onBack={onBack}
          onReset={handleReset}
          onSave={
            onSaveExperiment
              ? () =>
                  onSaveExperiment(
                    `Playground: ${SHAPE_PRESETS[shapeKey].label} (${mode})`,
                    activeFormulaBadge
                  )
              : undefined
          }
          isPresentation={isPresentation}
          onTogglePresentation={onTogglePresentation}
        />
      )}

      <div className="lab-panel rounded-3xl p-5 sm:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-blue-600 dark:text-cyan-400">
            <Sliders className="w-4 h-4" />
            <span>Pilih Bentuk Awal Bangun Datar</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(SHAPE_PRESETS) as PlaygroundShapeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleShapeSwitch(key)}
                className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors ${
                  shapeKey === key
                    ? 'bg-blue-50 dark:bg-cyan-500/20 border-blue-500 dark:border-cyan-400 text-blue-700 dark:text-cyan-200'
                    : 'bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {SHAPE_PRESETS[key].label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-white bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 border border-slate-200 dark:border-white/15 rounded-xl transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Two-Zone Lab Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Interactive Cartesian Stage */}
          <div className="lg:col-span-7">
            <CartesianCanvas
              originalPoints={points}
              transformedPoints={transformedPoints}
              transformParams={transformParams}
              onDragOriginalPoint={handleDragPoint}
              minRange={8}
              heightClass="h-[380px] sm:h-[460px]"
              caption="Titik sudut biru/cyan dapat digeser langsung. Garis putus-putus menunjukkan lintasan/cermin/proyeksi transformasi."
            />
          </div>

          {/* Right Controls & Real-Time Coordinates */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-2xl p-4 space-y-4">
              <div className="grid grid-cols-4 gap-1 p-1 bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 rounded-xl">
                {(
                  ['translasi', 'refleksi', 'rotasi', 'dilatasi'] as TransformType[]
                ).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setMode(t)}
                    className={`py-2 text-xs font-semibold capitalize rounded-lg transition-all ${
                      mode === t
                        ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="font-mono text-xs text-blue-700 dark:text-cyan-300 bg-blue-50 dark:bg-cyan-500/10 border border-blue-200 dark:border-cyan-400/20 rounded-xl px-3 py-2">
                {activeFormulaBadge}
              </div>

              {mode === 'translasi' && (
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label htmlFor="pg-dx" className="text-slate-700 dark:text-slate-300">
                        Pergeseran Horizontal (a)
                      </label>
                      <span className="font-mono font-bold text-blue-600 dark:text-cyan-300 tabular-nums">
                        {dx}
                      </span>
                    </div>
                    <input
                      id="pg-dx"
                      type="range"
                      min={-6}
                      max={6}
                      step={1}
                      value={dx}
                      onChange={(e) => setDx(Number(e.target.value))}
                      className="w-full accent-blue-600 dark:accent-cyan-400"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label htmlFor="pg-dy" className="text-slate-700 dark:text-slate-300">
                        Pergeseran Vertikal (b)
                      </label>
                      <span className="font-mono font-bold text-blue-600 dark:text-cyan-300 tabular-nums">
                        {dy}
                      </span>
                    </div>
                    <input
                      id="pg-dy"
                      type="range"
                      min={-6}
                      max={6}
                      step={1}
                      value={dy}
                      onChange={(e) => setDy(Number(e.target.value))}
                      className="w-full accent-blue-600 dark:accent-cyan-400"
                    />
                  </div>
                </div>
              )}

              {mode === 'refleksi' && (
                <div className="space-y-3">
                  <label
                    htmlFor="pg-axis"
                    className="block text-xs text-slate-700 dark:text-slate-300"
                  >
                    Pilih Garis / Sumbu Cermin
                  </label>
                  <select
                    id="pg-axis"
                    value={axis}
                    onChange={(e) => setAxis(e.target.value as ReflectionAxis)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-[#0B1736] border border-slate-200 dark:border-white/15 rounded-xl text-slate-900 dark:text-white focus:outline-2 focus:outline-blue-500 dark:focus:outline-cyan-400"
                  >
                    <option value="x-axis">Sumbu-X (y = 0)</option>
                    <option value="y-axis">Sumbu-Y (x = 0)</option>
                    <option value="y-eq-x">Garis y = x</option>
                    <option value="y-eq-neg-x">Garis y = -x</option>
                    <option value="origin">Titik Asal O(0, 0)</option>
                    <option value="x-eq-h">Garis x = h</option>
                    <option value="y-eq-k">Garis y = k</option>
                  </select>

                  {axis === 'x-eq-h' && (
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-700 dark:text-slate-300">Nilai h</span>
                        <span className="font-mono font-bold text-blue-600 dark:text-cyan-300">
                          x = {hLine}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-5}
                        max={5}
                        step={1}
                        value={hLine}
                        onChange={(e) => setHLine(Number(e.target.value))}
                        className="w-full accent-blue-600 dark:accent-cyan-400"
                      />
                    </div>
                  )}

                  {axis === 'y-eq-k' && (
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-700 dark:text-slate-300">Nilai k</span>
                        <span className="font-mono font-bold text-blue-600 dark:text-cyan-300">
                          y = {kLine}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-5}
                        max={5}
                        step={1}
                        value={kLine}
                        onChange={(e) => setKLine(Number(e.target.value))}
                        className="w-full accent-blue-600 dark:accent-cyan-400"
                      />
                    </div>
                  )}
                </div>
              )}

              {mode === 'rotasi' && (
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label htmlFor="pg-angle" className="text-slate-700 dark:text-slate-300">
                        Sudut Rotasi θ
                      </label>
                      <span className="font-mono font-bold text-violet-600 dark:text-violet-300 tabular-nums">
                        {angleDeg}°
                      </span>
                    </div>
                    <input
                      id="pg-angle"
                      type="range"
                      min={-180}
                      max={180}
                      step={15}
                      value={angleDeg}
                      onChange={(e) => setAngleDeg(Number(e.target.value))}
                      className="w-full accent-violet-600 dark:accent-violet-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-700 dark:text-slate-300">Pusat a</span>
                        <span className="font-mono font-bold text-amber-600 dark:text-amber-300">
                          {cx}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-4}
                        max={4}
                        step={1}
                        value={cx}
                        onChange={(e) => setCx(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-700 dark:text-slate-300">Pusat b</span>
                        <span className="font-mono font-bold text-amber-600 dark:text-amber-300">
                          {cy}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-4}
                        max={4}
                        step={1}
                        value={cy}
                        onChange={(e) => setCy(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {mode === 'dilatasi' && (
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label htmlFor="pg-scale" className="text-slate-700 dark:text-slate-300">
                        Faktor Skala (k)
                      </label>
                      <span className="font-mono font-bold text-violet-600 dark:text-violet-300 tabular-nums">
                        k = {formatNum(scale)}
                      </span>
                    </div>
                    <input
                      id="pg-scale"
                      type="range"
                      min={-2}
                      max={2.5}
                      step={0.5}
                      value={scale}
                      onChange={(e) => setScale(Number(e.target.value))}
                      className="w-full accent-violet-600 dark:accent-violet-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-700 dark:text-slate-300">Pusat a</span>
                        <span className="font-mono font-bold text-amber-600 dark:text-amber-300">
                          {cx}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-4}
                        max={4}
                        step={1}
                        value={cx}
                        onChange={(e) => setCx(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-700 dark:text-slate-300">Pusat b</span>
                        <span className="font-mono font-bold text-amber-600 dark:text-amber-300">
                          {cy}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-4}
                        max={4}
                        step={1}
                        value={cy}
                        onChange={(e) => setCy(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Live Coordinate Comparison Table */}
            <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Koordinat Awal vs Hasil Transformasi
                </h3>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Real-time
                </span>
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4 text-left font-medium">Titik</th>
                    <th className="py-2.5 px-4 text-left font-medium">
                      Koordinat Awal
                    </th>
                    <th className="py-2.5 px-4 text-left font-medium">
                      Hasil Transformasi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/5 font-mono tabular-nums">
                  {points.map((pt, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-white">
                        {pt.label} → {transformedPoints[idx]?.label}
                      </td>
                      <td className="py-2.5 px-4 text-blue-600 dark:text-cyan-300">
                        {formatPoint(pt)}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-violet-600 dark:text-violet-300">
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
    </div>
  );
}
