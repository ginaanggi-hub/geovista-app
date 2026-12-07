import { Ruler, Sigma } from 'lucide-react';
import {
  CanvasMeasurementReadout,
  Point2D,
  TransformParams,
} from '../types/geometry';
import { formatNum } from '../utils/geometryMath';

interface AlgebraViewPanelProps {
  originalPoints: Point2D[];
  transformedPoints: Point2D[];
  transformParams?: TransformParams;
  shapeName?: string;
  selectedIndex?: number;
  onSelectPoint?: (idx: number) => void;
  measurement?: CanvasMeasurementReadout;
}

function formatLineEquation(p1: Point2D, p2: Point2D): string {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;

  if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) {
    return 'Titik berimpit';
  }
  if (Math.abs(dx) < 1e-6) {
    return `x = ${formatNum(p1.x)}`;
  }

  const m = dy / dx;
  const c = p1.y - m * p1.x;

  if (Math.abs(m) < 1e-6) {
    return `y = ${formatNum(c)}`;
  }

  const mRounded = Math.round(m * 100) / 100;
  const cRounded = Math.round(c * 100) / 100;

  const mPart =
    Math.abs(mRounded - 1) < 1e-6
      ? 'x'
      : Math.abs(mRounded + 1) < 1e-6
      ? '-x'
      : `${formatNum(mRounded)}x`;

  const cPart =
    Math.abs(cRounded) < 1e-6
      ? ''
      : cRounded > 0
      ? ` + ${formatNum(cRounded)}`
      : ` - ${formatNum(Math.abs(cRounded))}`;

  return `y = ${mPart}${cPart}`;
}

function getTransformAlgebraItems(params?: TransformParams): {
  label: string;
  value: string;
  rule: string;
} | null {
  if (!params) return null;

  if (params.type === 'translasi') {
    const a = params.dx ?? 0;
    const b = params.dy ?? 0;
    return {
      label: 'Vektor Translasi',
      value: `T = (${formatNum(a)}, ${formatNum(b)})`,
      rule: `(x', y') = (x ${a >= 0 ? '+' : '-'} ${formatNum(Math.abs(a))}, y ${
        b >= 0 ? '+' : '-'
      } ${formatNum(Math.abs(b))})`,
    };
  }

  if (params.type === 'refleksi') {
    const axis = params.axis ?? 'x-axis';
    const h = params.h ?? 0;
    const k = params.kLine ?? 0;
    let value = 'Sumbu-X (y = 0)';
    let rule = "(x', y') = (x, -y)";

    if (axis === 'y-axis') {
      value = 'Sumbu-Y (x = 0)';
      rule = "(x', y') = (-x, y)";
    } else if (axis === 'y-eq-x') {
      value = 'Garis y = x';
      rule = "(x', y') = (y, x)";
    } else if (axis === 'y-eq-neg-x') {
      value = 'Garis y = -x';
      rule = "(x', y') = (-y, -x)";
    } else if (axis === 'origin') {
      value = 'Titik Pusat O(0, 0)';
      rule = "(x', y') = (-x, -y)";
    } else if (axis === 'x-eq-h') {
      value = `Garis x = ${formatNum(h)}`;
      rule = `(x', y') = (${formatNum(2 * h)} - x, y)`;
    } else if (axis === 'y-eq-k') {
      value = `Garis y = ${formatNum(k)}`;
      rule = `(x', y') = (x, ${formatNum(2 * k)} - y)`;
    }

    return {
      label: 'Cermin Refleksi',
      value,
      rule,
    };
  }

  if (params.type === 'rotasi') {
    const ang = params.angleDeg ?? 0;
    const cx = params.cx ?? 0;
    const cy = params.cy ?? 0;
    return {
      label: 'Parameter Rotasi',
      value: `R(P(${formatNum(cx)}, ${formatNum(cy)}), θ = ${formatNum(ang)}°)`,
      rule:
        ang >= 0
          ? 'Arah: Berlawanan Jarum Jam (+)'
          : 'Arah: Searah Jarum Jam (-)',
    };
  }

  const k = params.scale ?? 1;
  const cx = params.cx ?? 0;
  const cy = params.cy ?? 0;
  return {
    label: 'Parameter Dilatasi',
    value: `D[P(${formatNum(cx)}, ${formatNum(cy)}), k = ${formatNum(k)}]`,
    rule: `(x', y') = (${formatNum(cx)} + ${formatNum(k)}(x - ${formatNum(
      cx
    )}), ${formatNum(cy)} + ${formatNum(k)}(y - ${formatNum(cy)}))`,
  };
}

function calcPolygonArea(pts: Point2D[]): number {
  if (pts.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    sum += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
  }
  return Math.abs(sum) / 2;
}

export default function AlgebraViewPanel({
  originalPoints,
  transformedPoints,
  transformParams,
  shapeName,
  selectedIndex,
  onSelectPoint,
  measurement,
}: AlgebraViewPanelProps) {
  const transformSummary = getTransformAlgebraItems(transformParams);
  const origArea = calcPolygonArea(originalPoints);
  const transArea = calcPolygonArea(transformedPoints);

  const origLineEq =
    originalPoints.length === 2
      ? formatLineEquation(originalPoints[0], originalPoints[1])
      : null;
  const transLineEq =
    transformedPoints.length === 2
      ? formatLineEquation(transformedPoints[0], transformedPoints[1])
      : null;

  const origLabels = originalPoints
    .map((p, i) => p.label || `P${i + 1}`)
    .join('');
  const transLabels = transformedPoints
    .map((p, i) => p.label || `P'${i + 1}`)
    .join('');

  const measurementCount =
    measurement && measurement.mode !== 'none' ? measurement.items.length : 0;

  const objectCount =
    originalPoints.length +
    transformedPoints.length +
    (transformSummary ? 1 : 0) +
    (originalPoints.length >= 2 ? 1 : 0) +
    (transformedPoints.length >= 2 ? 1 : 0) +
    measurementCount;

  return (
    <section
      aria-label="Panel Aljabar (Algebra View)"
      className="lab-panel rounded-[20px] p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-[#EDE9FE] dark:bg-purple-500/25 text-[#6D28D9] dark:text-purple-200 flex items-center justify-center shrink-0">
            <Sigma className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-display text-sm sm:text-base font-bold text-[#1E1B4B] dark:text-white leading-tight">
              Panel Aljabar (Algebra View)
            </h3>
            <p className="text-[11px] text-[#5B528F] dark:text-purple-200/80">
              Daftar objek matematika real-time — terupdate otomatis saat titik digeser
            </p>
          </div>
        </div>

        <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-2xl bg-[#EFFBF5] dark:bg-emerald-500/20 text-[#065F46] dark:text-emerald-200 border border-[#A7F3D0] dark:border-emerald-400/25 tabular-nums">
          {objectCount} Objek
        </span>
      </div>

      {/* Real-time Transformation Rule Object */}
      {transformSummary && (
        <div className="rounded-2xl border border-[#DDD6FE] dark:border-purple-400/25 bg-[#F5F3FF]/85 dark:bg-[#211B45] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED] shrink-0" />
            <span className="font-mono text-xs sm:text-[13px] font-bold text-[#1E1B4B] dark:text-white truncate">
              {transformSummary.label}: {transformSummary.value}
            </span>
          </div>
          <span className="font-mono text-[11px] font-semibold text-[#6D28D9] dark:text-purple-200">
            {transformSummary.rule}
          </span>
        </div>
      )}

      {/* Real-time Alat Ukur (Penggaris / Busur Derajat) Integration */}
      {measurement && measurement.mode !== 'none' && measurement.items.length > 0 && (
        <div className="rounded-2xl border border-[#FDBA74] dark:border-orange-400/30 bg-[#FFF7ED]/90 dark:bg-orange-950/25 px-3.5 py-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#9A3412] dark:text-orange-200">
            <span className="inline-flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5 shrink-0" />
              <span>
                Hasil Alat Ukur ({measurement.mode === 'ruler' ? 'Penggaris' : 'Busur Derajat'})
              </span>
            </span>
            <span className="text-[10px] font-semibold opacity-80">Real-Time</span>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-xs tabular-nums">
            {measurement.items.map((item) => (
              <div
                key={item.id}
                className="px-2.5 py-1 rounded-xl bg-white/95 dark:bg-[#16132B] border border-orange-200/80 dark:border-orange-400/25 text-[#9A3412] dark:text-orange-200 font-bold"
              >
                {item.label} = {item.value}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Two Columns: Original Objects & Transformed Image Objects */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Original Points & Shape */}
        <div className="rounded-2xl border border-[#FBCFE8] dark:border-pink-400/25 bg-[#FDF2F8]/65 dark:bg-[#23193E] p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#9D174D] dark:text-pink-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DB2777]" />
              Objek Awal {shapeName ? `(${shapeName})` : ''}
            </span>
            {originalPoints.length >= 3 && (
              <span className="font-mono tabular-nums">
                L = {formatNum(origArea)}
              </span>
            )}
          </div>

          <ul className="space-y-1.5 font-mono text-xs tabular-nums">
            {originalPoints.length === 2 && origLineEq && (
              <li className="px-2.5 py-1.5 rounded-xl bg-white/95 dark:bg-[#16132B] border border-pink-200/80 dark:border-pink-400/25 text-[#831843] dark:text-pink-200 space-y-0.5">
                <div className="font-semibold">
                  Garis {origLabels} ({originalPoints.length} titik)
                </div>
                <div className="text-[11px] font-bold text-[#BE185D] dark:text-pink-300">
                  Persamaan: {origLineEq}
                </div>
              </li>
            )}
            {originalPoints.length >= 3 && (
              <li className="px-2.5 py-1.5 rounded-xl bg-white/90 dark:bg-[#16132B] border border-pink-200/70 dark:border-pink-400/20 text-[#831843] dark:text-pink-200 font-semibold">
                Poligon {origLabels} ({originalPoints.length} titik)
              </li>
            )}
            {originalPoints.map((pt, idx) => {
              const label = pt.label || `P${idx + 1}`;
              const isSelected = selectedIndex === idx;
              return (
                <li key={`alg-orig-${idx}`}>
                  <button
                    type="button"
                    onClick={() => onSelectPoint?.(idx)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-xl border transition-colors flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#FCE7F3] dark:bg-pink-500/25 border-pink-400 text-[#831843] dark:text-white font-bold'
                        : 'bg-white/90 dark:bg-[#16132B] border-pink-200/60 dark:border-white/10 text-[#1E1B4B] dark:text-purple-100 hover:bg-white'
                    }`}
                  >
                    <span>
                      Titik {label} = ({formatNum(pt.x)}, {formatNum(pt.y)})
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Transformed Image Points & Shape */}
        <div className="rounded-2xl border border-[#A7F3D0] dark:border-emerald-400/25 bg-[#EFFBF5]/75 dark:bg-[#152B32] p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#065F46] dark:text-emerald-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" />
              Objek Bayangan
            </span>
            {transformedPoints.length >= 3 && (
              <span className="font-mono tabular-nums">
                L&apos; = {formatNum(transArea)}
              </span>
            )}
          </div>

          {transformedPoints.length > 0 ? (
            <ul className="space-y-1.5 font-mono text-xs tabular-nums">
              {transformedPoints.length === 2 && transLineEq && (
                <li className="px-2.5 py-1.5 rounded-xl bg-white/95 dark:bg-[#16132B] border border-emerald-200/80 dark:border-emerald-400/25 text-[#065F46] dark:text-emerald-200 space-y-0.5">
                  <div className="font-semibold">Garis {transLabels}</div>
                  <div className="text-[11px] font-bold text-[#047857] dark:text-emerald-300">
                    Persamaan: {transLineEq}
                  </div>
                </li>
              )}
              {transformedPoints.length >= 3 && (
                <li className="px-2.5 py-1.5 rounded-xl bg-white/90 dark:bg-[#16132B] border border-emerald-200/70 dark:border-emerald-400/20 text-[#065F46] dark:text-emerald-200 font-semibold">
                  Poligon {transLabels}
                </li>
              )}
              {transformedPoints.map((pt, idx) => {
                const label = pt.label || `P'${idx + 1}`;
                const isSelected = selectedIndex === idx;
                return (
                  <li key={`alg-trans-${idx}`}>
                    <button
                      type="button"
                      onClick={() => onSelectPoint?.(idx)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl border transition-colors flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#D1FAE5] dark:bg-emerald-500/25 border-emerald-400 text-[#065F46] dark:text-white font-bold'
                          : 'bg-white/90 dark:bg-[#16132B] border-emerald-200/60 dark:border-white/10 text-[#1E1B4B] dark:text-emerald-100 hover:bg-white'
                      }`}
                    >
                      <span>
                        Titik {label} = ({formatNum(pt.x)}, {formatNum(pt.y)})
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="rounded-xl bg-white/80 dark:bg-[#16132B] border border-emerald-200/60 dark:border-white/10 px-3 py-4 text-xs text-[#5B528F] dark:text-purple-200 text-center">
              Bayangan disembunyikan. Aktifkan tombol Bayangan untuk melihat koordinat hasil.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
