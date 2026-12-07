import { useEffect, useState } from 'react';
import {
  CopyPlus,
  Download,
  Move,
  Plus,
  Shapes,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import WorkspaceHeader from '../components/WorkspaceHeader';
import {
  DesignShape,
  PageRoute,
  Point2D,
  ReflectionAxis,
  TransformParams,
  TransformType,
} from '../types/geometry';
import { applyTransformToPoints, formatPoint } from '../utils/geometryMath';

const STORAGE_KEY = 'geovista_design_lab_v1';

const COLOR_PALETTE = [
  { name: 'Cyan', hex: '#0EA5E9' },
  { name: 'Ungu', hex: '#8B5CF6' },
  { name: 'Biru', hex: '#2563EB' },
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Amber', hex: '#F59E0B' },
  { name: 'Coral', hex: '#F43F5E' },
];

type ShapeTemplateKey =
  | 'segitiga'
  | 'persegi'
  | 'layang'
  | 'trapesium'
  | 'heksagon';

const BASE_TEMPLATES: Record<
  ShapeTemplateKey,
  { label: string; points: Point2D[] }
> = {
  segitiga: {
    label: 'Segitiga Siku',
    points: [
      { x: 1, y: 1 },
      { x: 4, y: 1 },
      { x: 1, y: 4 },
    ],
  },
  persegi: {
    label: 'Persegi',
    points: [
      { x: 1, y: 1 },
      { x: 3, y: 1 },
      { x: 3, y: 3 },
      { x: 1, y: 3 },
    ],
  },
  layang: {
    label: 'Layang-Layang',
    points: [
      { x: 2, y: 1 },
      { x: 4, y: 3 },
      { x: 2, y: 6 },
      { x: 0, y: 3 },
    ],
  },
  trapesium: {
    label: 'Trapesium',
    points: [
      { x: 1, y: 1 },
      { x: 5, y: 1 },
      { x: 4, y: 3 },
      { x: 2, y: 3 },
    ],
  },
  heksagon: {
    label: 'Segi Enam',
    points: [
      { x: 3, y: 1 },
      { x: 4, y: 2 },
      { x: 4, y: 3.5 },
      { x: 3, y: 4.5 },
      { x: 2, y: 3.5 },
      { x: 2, y: 2 },
    ],
  },
};

const INITIAL_SHAPES: DesignShape[] = [
  {
    id: 'init-1',
    name: 'Segitiga Motif 1',
    points: [
      { x: 1, y: 1 },
      { x: 4, y: 1 },
      { x: 2, y: 4 },
    ],
    color: '#0EA5E9',
    history: ['Objek awal'],
  },
];

interface DesignLabPageProps {
  onBack?: () => void;
  onSaveExperiment?: (exp: {
    title: string;
    route: PageRoute;
    summary: string;
  }) => void;
  isPresentation?: boolean;
  onTogglePresentation?: () => void;
}

export default function DesignLabPage({
  onBack = () => {},
  onSaveExperiment,
  isPresentation = false,
  onTogglePresentation = () => {},
}: DesignLabPageProps) {
  const [shapes, setShapes] = useState<DesignShape[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as DesignShape[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_SHAPES;
  });

  const [undoStack, setUndoStack] = useState<DesignShape[][]>([]);
  const [selectedId, setSelectedId] = useState<string>(shapes[0]?.id ?? '');
  const [showGrid, setShowGrid] = useState(true);

  const [templateKey, setTemplateKey] = useState<ShapeTemplateKey>('segitiga');
  const [chosenColor, setChosenColor] = useState('#8B5CF6');

  const [actionMode, setActionMode] = useState<'stamp' | 'move'>('stamp');
  const [opType, setOpType] = useState<TransformType>('rotasi');
  const [dx, setDx] = useState(3);
  const [dy, setDy] = useState(0);
  const [axis, setAxis] = useState<ReflectionAxis>('y-axis');
  const [angleDeg, setAngleDeg] = useState(90);
  const [scale, setScale] = useState(1.5);
  const [cx, setCx] = useState(0);
  const [cy, setCy] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shapes));
    } catch {
      // ignore
    }
  }, [shapes]);

  const selectedShape = shapes.find((s) => s.id === selectedId) ?? shapes[0];

  const pushHistory = (nextShapes: DesignShape[]) => {
    setUndoStack((prev) => [...prev.slice(-15), shapes]);
    setShapes(nextShapes);
  };

  const handleAddShape = () => {
    const tpl = BASE_TEMPLATES[templateKey];
    const newId = `shape-${Date.now()}`;
    const next: DesignShape = {
      id: newId,
      name: `${tpl.label} ${shapes.length + 1}`,
      points: tpl.points.map((p) => ({ ...p })),
      color: chosenColor,
      history: ['Ditambahkan ke kanvas'],
    };
    pushHistory([...shapes, next]);
    setSelectedId(newId);
  };

  const handleApplyTransform = () => {
    if (!selectedShape) return;

    let params: TransformParams;
    let desc = '';
    if (opType === 'translasi') {
      params = { type: 'translasi', dx, dy };
      desc = `Translasi T(${dx}, ${dy})`;
    } else if (opType === 'refleksi') {
      params = { type: 'refleksi', axis };
      desc = `Refleksi (${axis})`;
    } else if (opType === 'rotasi') {
      params = { type: 'rotasi', angleDeg, cx, cy };
      desc = `Rotasi ${angleDeg}° pusat (${cx},${cy})`;
    } else {
      params = { type: 'dilatasi', scale, cx, cy };
      desc = `Dilatasi k=${scale} pusat (${cx},${cy})`;
    }

    const nextPts = applyTransformToPoints(selectedShape.points, params);

    if (actionMode === 'move') {
      const updated = shapes.map((s) =>
        s.id === selectedShape.id
          ? { ...s, points: nextPts, history: [...s.history, desc] }
          : s
      );
      pushHistory(updated);
    } else {
      const newId = `shape-${Date.now()}`;
      const cloned: DesignShape = {
        id: newId,
        name: `${selectedShape.name}'`,
        points: nextPts,
        color: chosenColor,
        history: [...selectedShape.history, desc],
      };
      pushHistory([...shapes, cloned]);
      setSelectedId(newId);
    }
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setShapes(prev);
    if (prev[0]) setSelectedId(prev[0].id);
  };

  const handleDeleteSelected = () => {
    if (!selectedShape) return;
    const remaining = shapes.filter((s) => s.id !== selectedShape.id);
    pushHistory(remaining);
    setSelectedId(remaining[0]?.id ?? '');
  };

  const handleResetCanvas = () => {
    pushHistory(INITIAL_SHAPES);
    setSelectedId(INITIAL_SHAPES[0].id);
  };

  const loadPresetPattern = (preset: 'kincir' | 'cermin' | 'spiral') => {
    if (preset === 'kincir') {
      const base: Point2D[] = [
        { x: 1, y: 1 },
        { x: 5, y: 2 },
        { x: 2, y: 5 },
      ];
      const colors = ['#0EA5E9', '#8B5CF6', '#2563EB', '#10B981'];
      const items: DesignShape[] = [0, 90, 180, 270].map((deg, idx) => ({
        id: `preset-k-${idx}`,
        name: `Bilah Rotasi ${deg}°`,
        points: applyTransformToPoints(base, {
          type: 'rotasi',
          angleDeg: deg,
          cx: 0,
          cy: 0,
        }),
        color: colors[idx],
        history: [`Rotasi ${deg}° pusat O(0,0)`],
      }));
      pushHistory(items);
      setSelectedId(items[0].id);
    } else if (preset === 'cermin') {
      const base: Point2D[] = [
        { x: 1, y: 1 },
        { x: 4, y: 2 },
        { x: 3, y: 6 },
        { x: 1, y: 4 },
      ];
      const axes: { axis: ReflectionAxis; color: string; label: string }[] = [
        { axis: 'y-axis', color: '#8B5CF6', label: 'Refleksi Sumbu-Y' },
        { axis: 'x-axis', color: '#2563EB', label: 'Refleksi Sumbu-X' },
        { axis: 'origin', color: '#10B981', label: 'Refleksi O(0,0)' },
      ];
      const items: DesignShape[] = [
        {
          id: 'preset-c-0',
          name: 'Panel Asal',
          points: base,
          color: '#0EA5E9',
          history: ['Panel kuadran I'],
        },
        ...axes.map((ax, i) => ({
          id: `preset-c-${i + 1}`,
          name: ax.label,
          points: applyTransformToPoints(base, {
            type: 'refleksi',
            axis: ax.axis,
          }),
          color: ax.color,
          history: [ax.label],
        })),
      ];
      pushHistory(items);
      setSelectedId(items[0].id);
    } else {
      const base: Point2D[] = [
        { x: 1, y: 1 },
        { x: 3, y: 1 },
        { x: 3, y: 3 },
        { x: 1, y: 3 },
      ];
      const scales = [0.6, 1, 1.5, 2.2];
      const colors = ['#F59E0B', '#0EA5E9', '#8B5CF6', '#10B981'];
      const items: DesignShape[] = scales.map((sc, idx) => ({
        id: `preset-s-${idx}`,
        name: `Skala k=${sc}`,
        points: applyTransformToPoints(
          applyTransformToPoints(base, {
            type: 'rotasi',
            angleDeg: idx * 20,
            cx: 0,
            cy: 0,
          }),
          { type: 'dilatasi', scale: sc, cx: 0, cy: 0 }
        ),
        color: colors[idx],
        history: [`Rotasi ${idx * 20}° + Dilatasi k=${sc}`],
      }));
      pushHistory(items);
      setSelectedId(items[0].id);
    }
  };

  const handleExportSvg = () => {
    const svgEl = document.getElementById('geo-design-lab-svg');
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'geovista-eksperimen-geometris.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  const range = 10;
  const svgSize = 480;
  const pad = 24;
  const step = (svgSize - pad * 2) / (range * 2);
  const toX = (x: number) => pad + (x + range) * step;
  const toY = (y: number) => pad + (range - y) * step;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <WorkspaceHeader
        categoryLabel="Laboratorium Interaktif · Eksplorasi Desain STEM"
        title="Eksperimen Geometris & Design Lab"
        subtitle="Rancang motif geometris, ubin simetris, atau struktur arsitektur dengan menggabungkan translasi, refleksi, rotasi, dan dilatasi."
        onBack={onBack}
        onReset={handleResetCanvas}
        onSave={
          onSaveExperiment
            ? () =>
                onSaveExperiment({
                  title: `Desain Geometris (${shapes.length} objek)`,
                  route: 'eksperimen',
                  summary: `Pola dengan ${shapes.length} bangun geometris`,
                })
            : undefined
        }
        isPresentation={isPresentation}
        onTogglePresentation={onTogglePresentation}
      />

      {/* Preset & Export Actions */}
      <div className="lab-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-cyan-300 mr-1">
            <Sparkles className="w-4 h-4" />
            <span>Pola Cepat:</span>
          </span>
          <button
            type="button"
            onClick={() => loadPresetPattern('kincir')}
            className="px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-white/[0.06] hover:bg-blue-50 dark:hover:bg-violet-600/35 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white rounded-xl transition-colors"
          >
            Simetri Putar 4-Arah
          </button>
          <button
            type="button"
            onClick={() => loadPresetPattern('cermin')}
            className="px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-white/[0.06] hover:bg-blue-50 dark:hover:bg-violet-600/35 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white rounded-xl transition-colors"
          >
            Motif Cermin Arsitektur
          </button>
          <button
            type="button"
            onClick={() => loadPresetPattern('spiral')}
            className="px-3 py-1.5 text-xs font-medium bg-slate-100 dark:bg-white/[0.06] hover:bg-blue-50 dark:hover:bg-violet-600/35 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white rounded-xl transition-colors"
          >
            Spiral Rotasi & Dilatasi
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/15 hover:bg-slate-200 dark:hover:bg-white/10 disabled:opacity-40 rounded-xl"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={handleExportSvg}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 rounded-xl transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh Desain (.svg)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 lab-panel rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-white">
              Kanvas Desain Kartesius ({shapes.length} objek)
            </span>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showGrid}
                onChange={(e) => setShowGrid(e.target.checked)}
                className="accent-blue-600 dark:accent-cyan-400"
              />
              <span>Tampilkan Grid & Sumbu</span>
            </label>
          </div>

          <div className="w-full aspect-square max-h-[500px] mx-auto bg-slate-950 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl flex items-center justify-center overflow-hidden">
            <svg
              id="geo-design-lab-svg"
              viewBox={`0 0 ${svgSize} ${svgSize}`}
              className="w-full h-full max-w-[480px] max-h-[480px]"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width={svgSize} height={svgSize} fill="#060D21" />

              {showGrid && (
                <g>
                  {Array.from(
                    { length: range * 2 + 1 },
                    (_, i) => i - range
                  ).map((n) => (
                    <g key={n}>
                      <line
                        x1={toX(n)}
                        y1={pad}
                        x2={toX(n)}
                        y2={svgSize - pad}
                        stroke={
                          n === 0 ? '#64748B' : 'rgba(56, 189, 248, 0.14)'
                        }
                        strokeWidth={n === 0 ? 1.5 : 0.75}
                      />
                      <line
                        x1={pad}
                        y1={toY(n)}
                        x2={svgSize - pad}
                        y2={toY(n)}
                        stroke={
                          n === 0 ? '#64748B' : 'rgba(56, 189, 248, 0.14)'
                        }
                        strokeWidth={n === 0 ? 1.5 : 0.75}
                      />
                    </g>
                  ))}
                </g>
              )}

              {shapes.map((shape) => {
                const isSelected = shape.id === selectedShape?.id;
                const ptsStr = shape.points
                  .map((p) => `${toX(p.x)},${toY(p.y)}`)
                  .join(' ');
                return (
                  <g
                    key={shape.id}
                    onClick={() => setSelectedId(shape.id)}
                    className="cursor-pointer"
                  >
                    <polygon
                      points={ptsStr}
                      fill={shape.color}
                      fillOpacity={isSelected ? 0.35 : 0.2}
                      stroke={shape.color}
                      strokeWidth={isSelected ? 2.8 : 1.8}
                      strokeLinejoin="round"
                    />
                    {isSelected &&
                      shape.points.map((pt, idx) => (
                        <circle
                          key={idx}
                          cx={toX(pt.x)}
                          cy={toY(pt.y)}
                          r={3.5}
                          fill="#FFFFFF"
                          stroke={shape.color}
                          strokeWidth="1.8"
                        />
                      ))}
                  </g>
                );
              })}
            </svg>
          </div>

          {selectedShape && (
            <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-3 text-xs flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-slate-900 dark:text-white">
                  Terpilih: {selectedShape.name}
                </span>
                <span className="text-blue-700 dark:text-cyan-300 ml-2 font-mono">
                  {selectedShape.points.map((p) => formatPoint(p)).join(' · ')}
                </span>
              </div>
              <button
                type="button"
                onClick={handleDeleteSelected}
                className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 hover:underline font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="lab-panel rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Shapes className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
              <span>1. Tambah Bangun Dasar & Warna</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Pilih Bangun
                </label>
                <select
                  value={templateKey}
                  onChange={(e) =>
                    setTemplateKey(e.target.value as ShapeTemplateKey)
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                >
                  {Object.entries(BASE_TEMPLATES).map(([key, val]) => (
                    <option key={key} value={key}>
                      {val.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  Warna Objek / Bayangan
                </span>
                <div className="flex items-center gap-2">
                  {COLOR_PALETTE.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      aria-label={`Pilih warna ${c.name}`}
                      onClick={() => setChosenColor(c.hex)}
                      style={{ backgroundColor: c.hex }}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        chosenColor === c.hex
                          ? 'border-slate-900 dark:border-white scale-110'
                          : 'border-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddShape}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-white bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 border border-slate-200 dark:border-white/15 rounded-xl transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah ke Kanvas</span>
            </button>
          </div>

          <div className="lab-panel rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              2. Terapkan Transformasi ke Objek Terpilih
            </h2>

            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-[#060D21] rounded-xl border border-slate-200 dark:border-white/10">
              <button
                type="button"
                onClick={() => setActionMode('stamp')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  actionMode === 'stamp'
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <CopyPlus className="w-3.5 h-3.5" />
                <span>Gandakan (Buat Pola)</span>
              </button>
              <button
                type="button"
                onClick={() => setActionMode('move')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  actionMode === 'move'
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Move className="w-3.5 h-3.5" />
                <span>Pindahkan Objek</span>
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 dark:bg-[#060D21] rounded-xl border border-slate-200 dark:border-white/10">
              {(
                ['translasi', 'refleksi', 'rotasi', 'dilatasi'] as TransformType[]
              ).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setOpType(op)}
                  className={`py-1.5 text-xs font-medium capitalize rounded-lg transition-colors ${
                    opType === op
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {op}
                </button>
              ))}
            </div>

            {opType === 'translasi' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Geser X (a)
                  </label>
                  <input
                    type="number"
                    value={dx}
                    onChange={(e) => setDx(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Geser Y (b)
                  </label>
                  <input
                    type="number"
                    value={dy}
                    onChange={(e) => setDy(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
              </div>
            )}

            {opType === 'refleksi' && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Garis Cermin
                </label>
                <select
                  value={axis}
                  onChange={(e) => setAxis(e.target.value as ReflectionAxis)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                >
                  <option value="x-axis">Sumbu-X (y = 0)</option>
                  <option value="y-axis">Sumbu-Y (x = 0)</option>
                  <option value="y-eq-x">Garis y = x</option>
                  <option value="y-eq-neg-x">Garis y = -x</option>
                  <option value="origin">Titik Asal O(0, 0)</option>
                </select>
              </div>
            )}

            {opType === 'rotasi' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Sudut Putar θ (derajat)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      step="15"
                      value={angleDeg}
                      onChange={(e) => setAngleDeg(Number(e.target.value) || 0)}
                      className="w-24 px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                    />
                    {[45, 90, 180, -90].map((deg) => (
                      <button
                        key={deg}
                        type="button"
                        onClick={() => setAngleDeg(deg)}
                        className="px-2.5 py-1 text-xs font-mono border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
                      >
                        {deg}°
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Pusat a
                    </label>
                    <input
                      type="number"
                      value={cx}
                      onChange={(e) => setCx(Number(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 text-sm font-mono bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Pusat b
                    </label>
                    <input
                      type="number"
                      value={cy}
                      onChange={(e) => setCy(Number(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 text-sm font-mono bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                    />
                  </div>
                </div>
              </div>
            )}

            {opType === 'dilatasi' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Faktor Skala (k)
                  </label>
                  <input
                    type="number"
                    step="0.25"
                    value={scale}
                    onChange={(e) => setScale(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Pusat a
                    </label>
                    <input
                      type="number"
                      value={cx}
                      onChange={(e) => setCx(Number(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 text-sm font-mono bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Pusat b
                    </label>
                    <input
                      type="number"
                      value={cy}
                      onChange={(e) => setCy(Number(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 text-sm font-mono bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white rounded-xl"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={!selectedShape}
              onClick={handleApplyTransform}
              className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 disabled:opacity-40 rounded-xl transition-all"
            >
              Terapkan {opType.charAt(0).toUpperCase() + opType.slice(1)}
            </button>
          </div>

          <div className="lab-panel rounded-2xl p-4 space-y-2">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Daftar Objek di Kanvas
            </h3>
            <div className="max-h-40 overflow-y-auto space-y-1.5">
              {shapes.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedId(s.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition-colors ${
                    s.id === selectedShape?.id
                      ? 'bg-blue-50 dark:bg-violet-600/30 border border-blue-300 dark:border-violet-400/50 text-blue-900 dark:text-white font-semibold'
                      : 'bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className="w-3 h-3 rounded-xs shrink-0"
                      style={{ backgroundColor: s.color }}
                    />
                    <span className="truncate">{s.name}</span>
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0 ml-2">
                    {s.history[s.history.length - 1]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
