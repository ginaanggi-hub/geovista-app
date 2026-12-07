import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Compass, Play } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { PageRoute, StudentProfile } from '../types/geometry';
import { formatStudentIdentitySubtitle } from '../utils/profileDisplay';

interface HeroGeometryUniverseProps {
  profile: StudentProfile;
  onNavigate: (page: PageRoute) => void;
  hasReturningActivity?: boolean;
}

type HeroPreviewMode =
  | 'semua'
  | 'translasi'
  | 'refleksi'
  | 'rotasi'
  | 'dilatasi';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const CUBE_VERTICES: Vec3[] = [
  { x: -1, y: -1, z: -1 },
  { x: 1, y: -1, z: -1 },
  { x: 1, y: 1, z: -1 },
  { x: -1, y: 1, z: -1 },
  { x: -1, y: -1, z: 1 },
  { x: 1, y: -1, z: 1 },
  { x: 1, y: 1, z: 1 },
  { x: -1, y: 1, z: 1 },
];

const CUBE_EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

const CUBE_FACES: number[][] = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [0, 1, 5, 4],
  [2, 3, 7, 6],
];

function projectIso(
  v: Vec3,
  cx: number,
  cy: number,
  scale: number,
  yaw: number,
  pitch: number
): { x: number; y: number } {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = v.x * cosY - v.z * sinY;
  const z1 = v.x * sinY + v.z * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = v.y * cosP - z1 * sinP;
  const z2 = v.y * sinP + z1 * cosP;

  const persp = 4.6 / (4.6 - z2 * 0.45);
  return {
    x: cx + x1 * scale * persp,
    y: cy - y2 * scale * persp,
  };
}

function renderProjectedCube(
  cx: number,
  cy: number,
  scale: number,
  yaw: number,
  pitch: number,
  stroke: string,
  fill: string,
  opacity = 1,
  dashed = false
) {
  const projected = CUBE_VERTICES.map((v) =>
    projectIso(v, cx, cy, scale, yaw, pitch)
  );
  return (
    <g opacity={opacity}>
      {CUBE_FACES.map((face, fIdx) => (
        <polygon
          key={`f-${fIdx}`}
          points={face
            .map((vi) => `${projected[vi].x.toFixed(1)},${projected[vi].y.toFixed(1)}`)
            .join(' ')}
          fill={fill}
          fillOpacity={0.14}
        />
      ))}
      {CUBE_EDGES.map(([a, b], eIdx) => (
        <line
          key={`e-${eIdx}`}
          x1={projected[a].x}
          y1={projected[a].y}
          x2={projected[b].x}
          y2={projected[b].y}
          stroke={stroke}
          strokeWidth={1.6}
          strokeDasharray={dashed ? '3 2.5' : undefined}
          strokeLinecap="round"
        />
      ))}
      {projected.map((p, vIdx) => (
        <circle key={`v-${vIdx}`} cx={p.x} cy={p.y} r={2.1} fill={stroke} />
      ))}
    </g>
  );
}

const MODE_META: Record<
  HeroPreviewMode,
  { label: string; formula: string; caption: string }
> = {
  semua: {
    label: 'Semua',
    formula: "T(a,b) · M_y · R(O, θ) · D[O, k]",
    caption:
      'Menampilkan bangun awal bersama 4 bayangan transformasi dan lintasan geraknya.',
  },
  translasi: {
    label: 'Translasi',
    formula: "(x', y') = (x + a, y + b)",
    caption:
      'Bangun bergeser sejajar sepanjang vektor perpindahan tanpa mengubah ukuran atau sudut.',
  },
  refleksi: {
    label: 'Refleksi',
    formula: "M_y: (x, y) → (-x, y)",
    caption:
      'Bangun dicerminkan terhadap sumbu simetri dengan jarak bayangan tepat sama.',
  },
  rotasi: {
    label: 'Rotasi',
    formula: "R(O, θ): (x cos θ - y sin θ, x sin θ + y cos θ)",
    caption:
      'Bangun diputar mengelilingi titik pusat O mengikuti lintasan busur sudut θ.',
  },
  dilatasi: {
    label: 'Dilatasi',
    formula: "D[O, k]: (x', y') = (k·x, k·y)",
    caption:
      'Bangun diperbesar atau diperkecil secara proporsional mengikuti sinar pusat dilatasi.',
  },
};

export default function HeroGeometryUniverse({
  profile,
  onNavigate,
  hasReturningActivity = false,
}: HeroGeometryUniverseProps) {
  const prefersReducedMotion = useReducedMotion();
  const [previewMode, setPreviewMode] = useState<HeroPreviewMode>('semua');
  const [angle, setAngle] = useState(0.58);

  useEffect(() => {
    if (prefersReducedMotion) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setAngle((prev) => (prev + dt * 0.38) % (Math.PI * 2));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  const showTrans = previewMode === 'semua' || previewMode === 'translasi';
  const showRefl = previewMode === 'semua' || previewMode === 'refleksi';
  const showRot = previewMode === 'semua' || previewMode === 'rotasi';
  const showDil = previewMode === 'semua' || previewMode === 'dilatasi';

  const identitySubtitle = useMemo(
    () => formatStudentIdentitySubtitle(profile),
    [profile]
  );

  // Orbiting 3D rotation target coordinates around center (270, 210)
  const rotCx = 270 + Math.cos(angle - 0.8) * 128;
  const rotCy = 210 + Math.sin(angle - 0.8) * 96;

  return (
    <section
      aria-label="Digital Geometry Universe GEOVISTA"
      className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#FFF8EE] via-[#F3EEFF] to-[#E0F7FA] dark:from-[#1D183B] dark:via-[#261E4A] dark:to-[#1B2B4B] text-[#262250] dark:text-white border border-purple-200/80 dark:border-purple-400/25 shadow-[0_14px_36px_-12px_rgba(109,93,166,0.18)]"
    >
      {/* Layered Pastel Playground Geometry Background */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
      >
        <svg className="w-full h-full opacity-45 dark:opacity-25" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="hero-uni-grid"
              width="36"
              height="36"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 36 0 L 0 0 0 36"
                fill="none"
                stroke="rgba(167, 139, 250, 0.22)"
                strokeWidth="0.7"
              />
            </pattern>
            <radialGradient id="hero-glow-cyan" cx="72%" cy="42%" r="55%">
              <stop offset="0%" stopColor="rgba(167, 243, 208, 0.42)" />
              <stop offset="55%" stopColor="rgba(186, 230, 253, 0.22)" />
              <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
            </radialGradient>
            <radialGradient id="hero-glow-violet" cx="18%" cy="85%" r="48%">
              <stop offset="0%" stopColor="rgba(251, 207, 232, 0.36)" />
              <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-uni-grid)" />
          <rect width="100%" height="100%" fill="url(#hero-glow-cyan)" />
          <rect width="100%" height="100%" fill="url(#hero-glow-violet)" />
        </svg>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center p-4 sm:p-6 lg:p-8">
        {/* Left Composition: Brand, Headline, Description, Actions */}
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-2">
            <p className="text-xs sm:text-sm font-bold text-[#9D174D] dark:text-pink-300">
              Halo, {profile.name.trim() || 'Siswa SMA/SMK'} · {identitySubtitle}
              {profile.school?.trim() ? ` · ${profile.school.trim()}` : ''}
            </p>

            <div>
              <span className="font-display text-sm sm:text-base font-bold tracking-wider text-[#047857] dark:text-emerald-300 block">
                GEOVISTA
              </span>
              <span className="text-xs font-semibold text-[#544E82] dark:text-purple-200/90 block">
                Geometry Exploration, Visualization, and Interactive Study
              </span>
            </div>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl xl:text-[2.75rem] font-bold tracking-tight leading-[1.14] text-[#1E1B4B] dark:text-white text-balance">
            Jelajahi Transformasi Geometri dalam{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DB2777] via-[#7C3AED] to-[#059669] dark:from-pink-300 dark:via-purple-300 dark:to-emerald-300">
              Dunia Digital.
            </span>
          </h1>

          <p className="text-sm sm:text-base font-medium text-[#433D72] dark:text-purple-100/90 max-w-xl leading-relaxed">
            Pelajari translasi, refleksi, rotasi, dan dilatasi melalui
            visualisasi interaktif, eksperimen geometris, serta penerapan STEM
            dalam kehidupan nyata.
          </p>

          {/* Primary Actions (>= 46px height for effortless touch) */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="pastel-bouncy inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 text-sm font-bold text-[#1E1B4B] bg-gradient-to-r from-[#A7F3D0] via-[#BAE6FD] to-[#FBCFE8] border border-[#6EE7B7] rounded-[20px] whitespace-nowrap shrink-0 shadow-[0_8px_20px_-6px_rgba(16,185,129,0.3)]"
            >
              <Compass className="w-4 h-4 text-[#059669]" />
              <span>Mulai Eksplorasi</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('modul-ajar')}
              className="pastel-bouncy inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 text-sm font-bold text-[#262250] dark:text-white bg-white/85 dark:bg-white/10 hover:bg-white border border-purple-200 dark:border-white/20 rounded-[20px] whitespace-nowrap shrink-0 shadow-xs"
            >
              <BookOpen className="w-4 h-4 text-[#DB2777] dark:text-pink-300" />
              <span>Buka Modul Ajar</span>
            </button>

            {hasReturningActivity && (
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="pastel-bouncy inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-3 text-sm font-bold text-[#9A3412] dark:text-orange-200 bg-[#FFEDD5] dark:bg-orange-500/20 border border-[#FDBA74] dark:border-orange-400/35 rounded-[20px] whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 text-[#EA580C]" />
                <span>Lanjutkan Belajar</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Composition: Interactive 3D Geometry Universe Stage */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-[20px] bg-white/92 dark:bg-[#1D193A]/90 border border-purple-200/80 dark:border-purple-400/25 p-3 sm:p-4 space-y-3 shadow-[0_12px_28px_-10px_rgba(109,93,166,0.16)]">
            {/* Interactive Transformation Spotlight Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="flex flex-wrap items-center gap-1 bg-[#F3EEFF] dark:bg-white/[0.06] border border-purple-200/70 dark:border-white/10 rounded-[20px] p-1"
                role="tablist"
                aria-label="Pilih ilustrasi transformasi 3D"
              >
                {(
                  [
                    'semua',
                    'translasi',
                    'refleksi',
                    'rotasi',
                    'dilatasi',
                  ] as HeroPreviewMode[]
                ).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    role="tab"
                    aria-selected={previewMode === mode}
                    onClick={() => setPreviewMode(mode)}
                    className={`pastel-bouncy px-2.5 py-1.5 text-[11px] sm:text-xs font-bold rounded-2xl min-h-[34px] ${
                      previewMode === mode
                        ? 'bg-gradient-to-r from-[#A7F3D0] via-[#BAE6FD] to-[#FBCFE8] text-[#1E1B4B] border border-[#86EFAC]'
                        : 'text-[#312E81] dark:text-purple-100 hover:bg-white dark:hover:bg-white/10'
                    }`}
                  >
                    {MODE_META[mode].label}
                  </button>
                ))}
              </div>

              <span className="font-mono text-[11px] font-bold text-[#312E81] dark:text-pink-200 hidden sm:inline tabular-nums">
                {MODE_META[previewMode].formula}
              </span>
            </div>

            {/* 3D Projected Transformation Universe SVG (Clean White GeoGebra Stage) */}
            <div className="w-full rounded-[20px] bg-[#FFFFFF] border border-purple-200/80 overflow-hidden shadow-inner">
              <svg
                viewBox="0 0 540 360"
                className="w-full h-auto max-h-[340px] block"
                role="img"
                aria-label="Visualisasi 3D objek geometri mengalami translasi, refleksi, rotasi, dan dilatasi"
              >
                <defs>
                  <marker
                    id="hero-vec-arrow"
                    markerWidth="6"
                    markerHeight="6"
                    refX="5"
                    refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 6 3, 0 6" fill="#0284C7" />
                  </marker>
                  <marker
                    id="hero-rot-arrow"
                    markerWidth="6"
                    markerHeight="6"
                    refX="5"
                    refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 6 3, 0 6" fill="#EA580C" />
                  </marker>
                  <marker
                    id="hero-axis-arrow"
                    markerWidth="6"
                    markerHeight="6"
                    refX="5"
                    refY="3"
                    orient="auto"
                  >
                    <polygon points="0 0, 6 3, 0 6" fill="#312E81" />
                  </marker>
                </defs>

                {/* Minor GeoGebra Sub-Grid */}
                <g opacity="0.45">
                  {Array.from({ length: 19 }, (_, idx) => idx - 9).map((s) => (
                    <line
                      key={`hsgx-${s}`}
                      x1={270 + s * 24}
                      y1="26"
                      x2={270 + s * 24}
                      y2="336"
                      stroke="#E2E8F0"
                      strokeWidth="0.6"
                    />
                  ))}
                  {Array.from({ length: 15 }, (_, idx) => idx - 7).map((s) => (
                    <line
                      key={`hsgy-${s}`}
                      x1="34"
                      y1={180 + s * 18}
                      x2="506"
                      y2={180 + s * 18}
                      stroke="#E2E8F0"
                      strokeWidth="0.6"
                    />
                  ))}
                </g>

                {/* Major GeoGebra Cartesian Grid & Arrowed X/Y Axes */}
                {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => (
                  <g key={`hg-${i}`}>
                    <line
                      x1={270 + i * 48}
                      y1="26"
                      x2={270 + i * 48}
                      y2="336"
                      stroke={i === 0 ? '#312E81' : '#CBD5E1'}
                      strokeWidth={i === 0 ? '1.5' : '0.85'}
                    />
                    <line
                      x1="34"
                      y1={180 + i * 36}
                      x2="506"
                      y2={180 + i * 36}
                      stroke={i === 0 ? '#312E81' : '#CBD5E1'}
                      strokeWidth={i === 0 ? '1.5' : '0.85'}
                    />
                  </g>
                ))}
                {/* Axis Arrow Tips & Labels */}
                <line
                  x1="270"
                  y1="336"
                  x2="270"
                  y2="24"
                  stroke="#312E81"
                  strokeWidth="1.5"
                  markerEnd="url(#hero-axis-arrow)"
                />
                <line
                  x1="34"
                  y1="180"
                  x2="510"
                  y2="180"
                  stroke="#312E81"
                  strokeWidth="1.5"
                  markerEnd="url(#hero-axis-arrow)"
                />
                <text
                  x="514"
                  y="184"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="Quicksand, sans-serif"
                  fill="#312E81"
                >
                  X
                </text>
                <text
                  x="277"
                  y="24"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="Quicksand, sans-serif"
                  fill="#312E81"
                >
                  Y
                </text>

                {/* Ambient Orbital Trajectory Rings */}
                <ellipse
                  cx="270"
                  cy="185"
                  rx="168"
                  ry="108"
                  fill="none"
                  stroke="rgba(167, 139, 250, 0.32)"
                  strokeDasharray="4 4"
                />
                <ellipse
                  cx="270"
                  cy="185"
                  rx="116"
                  ry="74"
                  fill="none"
                  stroke="rgba(244, 114, 182, 0.28)"
                  strokeDasharray="3 3"
                />

                {/* Formula Hints in Spatial Quadrants */}
                <text
                  x="44"
                  y="42"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                  fill="#312E81"
                >
                  T(a, b) = (x + a, y + b)
                </text>
                <text
                  x="376"
                  y="42"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                  fill="#6D28D9"
                >
                  R(O, θ) · Det = 1
                </text>

                {/* Symmetry Reflection Plane */}
                {showRefl && (
                  <g>
                    <line
                      x1="270"
                      y1="26"
                      x2="270"
                      y2="334"
                      stroke="#EC4899"
                      strokeWidth="1.8"
                      strokeDasharray="6 4"
                      opacity="0.85"
                    />
                    <line
                      x1="158"
                      y1="142"
                      x2="382"
                      y2="142"
                      stroke="rgba(236, 72, 153, 0.45)"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                    {renderProjectedCube(
                      382,
                      142,
                      22,
                      -angle,
                      0.42,
                      '#C4B5FD',
                      '#7C3AED',
                      0.95
                    )}
                    <text
                      x="382"
                      y="186"
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="Quicksand, Nunito, sans-serif"
                      fontWeight="700"
                      fill="#5B21B6"
                    >
                      Refleksi
                    </text>
                  </g>
                )}

                {/* Translation Vector Path & Translated 3D Cube */}
                {showTrans && (
                  <g>
                    <line
                      x1="158"
                      y1="142"
                      x2="218"
                      y2="78"
                      stroke="#0EA5E9"
                      strokeWidth="1.9"
                      strokeDasharray="5 3"
                      markerEnd="url(#hero-vec-arrow)"
                    />
                    {renderProjectedCube(
                      232,
                      66,
                      22,
                      angle,
                      0.42,
                      '#93C5FD',
                      '#0284C7',
                      0.95
                    )}
                    <text
                      x="232"
                      y="108"
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="Quicksand, Nunito, sans-serif"
                      fontWeight="700"
                      fill="#0369A1"
                    >
                      Translasi
                    </text>
                  </g>
                )}

                {/* Rotation Arc & Orbiting 3D Cube */}
                {showRot && (
                  <g>
                    <circle cx="270" cy="185" r="4" fill="#F97316" />
                    <path
                      d="M 158 142 Q 212 248 345 258"
                      fill="none"
                      stroke="#F97316"
                      strokeWidth="1.7"
                      strokeDasharray="4 3"
                      markerEnd="url(#hero-rot-arrow)"
                      opacity="0.9"
                    />
                    {renderProjectedCube(
                      rotCx,
                      rotCy,
                      20,
                      angle + 1.1,
                      0.48,
                      '#FDBA74',
                      '#EA580C',
                      0.95
                    )}
                    <text
                      x={rotCx}
                      y={rotCy + 39}
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="Quicksand, Nunito, sans-serif"
                      fontWeight="700"
                      fill="#C2410C"
                    >
                      Rotasi θ
                    </text>
                  </g>
                )}

                {/* Dilation Rays & Scaled 3D Prism/Cube */}
                {showDil && (
                  <g>
                    <line
                      x1="60"
                      y1="305"
                      x2="158"
                      y2="142"
                      stroke="rgba(5, 150, 105, 0.42)"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1="60"
                      y1="305"
                      x2="424"
                      y2="276"
                      stroke="rgba(5, 150, 105, 0.42)"
                      strokeDasharray="3 3"
                    />
                    <circle cx="60" cy="305" r="3.5" fill="#10B981" />
                    {renderProjectedCube(
                      418,
                      274,
                      30,
                      angle * 0.8,
                      0.42,
                      '#6EE7B7',
                      '#059669',
                      0.95
                    )}
                    <text
                      x="418"
                      y="326"
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="Quicksand, Nunito, sans-serif"
                      fontWeight="700"
                      fill="#047857"
                    >
                      Dilatasi (k)
                    </text>
                  </g>
                )}

                {/* Bangun Awal (Primary Cute Pink Isometric 3D Cube) */}
                <g>
                  {renderProjectedCube(
                    158,
                    142,
                    24,
                    angle,
                    0.42,
                    '#F9A8D4',
                    '#DB2777',
                    1
                  )}
                  <text
                    x="158"
                    y="188"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontFamily="Quicksand, Nunito, sans-serif"
                    fontWeight="700"
                    fill="#9D174D"
                  >
                    Bangun Awal
                  </text>
                </g>
              </svg>
            </div>

            {/* Compact Legend & Interactive Mode Description */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-medium text-[#433D72] dark:text-purple-200 px-1">
              <span>{MODE_META[previewMode].caption}</span>
              <span className="font-mono text-[11px] font-bold text-[#7C3AED] dark:text-pink-200 sm:hidden">
                {MODE_META[previewMode].formula}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
