import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PageRoute, TransformType } from '../types/geometry';

interface TransformationShowcaseProps {
  completedTopics: TransformType[];
  onNavigate: (page: PageRoute) => void;
}

interface TransformCardSpec {
  id: TransformType;
  title: string;
  description: string;
  formula: string;
  accentText: string;
  accentBorder: string;
}

const TRANSFORM_CARDS: TransformCardSpec[] = [
  {
    id: 'translasi',
    title: 'Translasi',
    description:
      'Geser bangun pada bidang koordinat menggunakan vektor tertentu.',
    formula: "T(a, b): (x', y') = (x + a, y + b)",
    accentText: 'text-[#BE185D] dark:text-pink-300',
    accentBorder:
      'border-pink-400/75 dark:border-pink-400/60 shadow-md shadow-pink-500/10',
  },
  {
    id: 'refleksi',
    title: 'Refleksi',
    description:
      'Eksplorasi pencerminan bangun terhadap sumbu atau garis tertentu.',
    formula: "M_y: (x', y') = (-x, y)",
    accentText: 'text-[#6D28D9] dark:text-purple-300',
    accentBorder:
      'border-purple-400/75 dark:border-purple-400/60 shadow-md shadow-purple-500/10',
  },
  {
    id: 'rotasi',
    title: 'Rotasi',
    description: 'Putar bangun berdasarkan sudut dan pusat rotasi.',
    formula: "R(O, 90°): (x', y') = (-y, x)",
    accentText: 'text-[#C2410C] dark:text-orange-300',
    accentBorder:
      'border-orange-400/75 dark:border-orange-400/60 shadow-md shadow-orange-500/10',
  },
  {
    id: 'dilatasi',
    title: 'Dilatasi',
    description: 'Perbesar atau perkecil bangun menggunakan faktor skala.',
    formula: "D[O, k]: (x', y') = (kx, ky)",
    accentText: 'text-[#047857] dark:text-emerald-300',
    accentBorder:
      'border-emerald-400/75 dark:border-emerald-400/60 shadow-md shadow-emerald-500/10',
  },
];

function InteractiveTransformDiagram({
  type,
  active,
}: {
  type: TransformType;
  active: boolean;
}) {
  return (
    <svg
      viewBox="0 0 260 156"
      className="w-full h-40 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20 overflow-hidden"
      aria-hidden="true"
    >
      <defs>
        <marker
          id={`arrow-${type}`}
          markerWidth="6"
          markerHeight="6"
          refX="5"
          refY="3"
          orient="auto"
        >
          <polygon points="0 0, 6 3, 0 6" fill="#7C3AED" />
        </marker>
      </defs>

      {/* Coordinate Grid Lines (revealed clearly when active) */}
      <g
        className="transition-opacity duration-300"
        opacity={active ? 0.65 : 0.3}
      >
        {[40, 80, 120, 160, 200, 240].map((x) => (
          <line
            key={`gx-${x}`}
            x1={x}
            y1="8"
            x2={x}
            y2="148"
            stroke="#E2E8F0"
            strokeWidth="0.9"
          />
        ))}
        {[28, 56, 84, 112, 140].map((y) => (
          <line
            key={`gy-${y}`}
            x1="8"
            y1={y}
            x2="252"
            y2={y}
            stroke="#E2E8F0"
            strokeWidth="0.9"
          />
        ))}
        {/* Main Axes */}
        <line
          x1="12"
          y1="128"
          x2="248"
          y2="128"
          stroke="#312E81"
          strokeWidth="1.2"
          opacity="0.7"
        />
        <line
          x1="36"
          y1="10"
          x2="36"
          y2="146"
          stroke="#312E81"
          strokeWidth="1.2"
          opacity="0.7"
        />
      </g>

      {type === 'translasi' && (
        <g>
          {/* Original triangle */}
          <polygon
            points="52,114 96,114 70,74"
            fill="rgba(244, 114, 182, 0.25)"
            stroke="#DB2777"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="52" cy="114" r="3" fill="#DB2777" />
          <circle cx="96" cy="114" r="3" fill="#DB2777" />
          <circle cx="70" cy="74" r="3" fill="#DB2777" />

          {/* Trajectory vector */}
          <line
            x1="70"
            y1="74"
            x2="162"
            y2="34"
            stroke="#7C3AED"
            strokeWidth="1.6"
            strokeDasharray="4 3"
            markerEnd={`url(#arrow-${type})`}
            className="transition-opacity duration-300"
            opacity={active ? 1 : 0.4}
          />
          <line
            x1="96"
            y1="114"
            x2="188"
            y2="74"
            stroke="#7C3AED"
            strokeWidth="1.2"
            strokeDasharray="3 3"
            className="transition-opacity duration-300"
            opacity={active ? 0.8 : 0.25}
          />

          {/* Translated Shadow Polygon */}
          <g
            style={{
              transform: active ? 'translate(96px, -42px)' : 'translate(0px, 0px)',
              opacity: active ? 1 : 0.3,
              transition: 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), opacity 250ms ease',
            }}
          >
            <polygon
              points="52,114 96,114 70,74"
              fill="rgba(52, 211, 153, 0.28)"
              stroke="#059669"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="52" cy="114" r="3" fill="#059669" />
            <circle cx="96" cy="114" r="3" fill="#059669" />
            <circle cx="70" cy="74" r="3" fill="#059669" />
          </g>
        </g>
      )}

      {type === 'refleksi' && (
        <g>
          {/* Symmetry Line x = 130 */}
          <line
            x1="130"
            y1="14"
            x2="130"
            y2="142"
            stroke="#7C3AED"
            strokeWidth="2"
            strokeDasharray="5 4"
            opacity={active ? 1 : 0.6}
          />
          <text
            x="136"
            y="24"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
            fill="#5B21B6"
            opacity={active ? 1 : 0.7}
          >
            Sumbu cermin
          </text>

          {/* Original shape left */}
          <polygon
            points="54,112 104,118 88,52"
            fill="rgba(244, 114, 182, 0.25)"
            stroke="#DB2777"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Normal guide lines */}
          <line
            x1="88"
            y1="52"
            x2="172"
            y2="52"
            stroke="rgba(124, 58, 237, 0.55)"
            strokeWidth="1.2"
            strokeDasharray="3 3"
            opacity={active ? 1 : 0.25}
          />
          <line
            x1="54"
            y1="112"
            x2="206"
            y2="112"
            stroke="rgba(124, 58, 237, 0.55)"
            strokeWidth="1.2"
            strokeDasharray="3 3"
            opacity={active ? 1 : 0.25}
          />

          {/* Mirrored Shadow */}
          <g
            style={{
              transformOrigin: '130px 84px',
              transform: active ? 'scaleX(-1)' : 'scaleX(1)',
              opacity: active ? 1 : 0.25,
              transition: 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1), opacity 250ms ease',
            }}
          >
            <polygon
              points="54,112 104,118 88,52"
              fill="rgba(52, 211, 153, 0.28)"
              stroke="#059669"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
        </g>
      )}

      {type === 'rotasi' && (
        <g>
          {/* Center of rotation */}
          <circle cx="130" cy="96" r="4.5" fill="#EA580C" />
          <text
            x="138"
            y="108"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            fontWeight="700"
            fill="#C2410C"
          >
            O(0,0)
          </text>

          {/* Rotation arc */}
          <path
            d="M 186 96 A 56 56 0 0 0 130 40"
            fill="none"
            stroke="#EA580C"
            strokeWidth="1.7"
            strokeDasharray="4 3"
            markerEnd={`url(#arrow-${type})`}
            opacity={active ? 0.95 : 0.35}
          />

          {/* Original shape */}
          <polygon
            points="162,96 206,96 184,56"
            fill="rgba(244, 114, 182, 0.25)"
            stroke="#DB2777"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Rotated Shadow */}
          <g
            style={{
              transformOrigin: '130px 96px',
              transform: active ? 'rotate(-90deg)' : 'rotate(0deg)',
              opacity: active ? 1 : 0.28,
              transition: 'transform 460ms cubic-bezier(0.16, 1, 0.3, 1), opacity 250ms ease',
            }}
          >
            <polygon
              points="162,96 206,96 184,56"
              fill="rgba(253, 186, 116, 0.35)"
              stroke="#EA580C"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
        </g>
      )}

      {type === 'dilatasi' && (
        <g>
          {/* Center P */}
          <circle cx="38" cy="128" r="4.5" fill="#059669" />
          {/* Projection rays */}
          <line
            x1="38"
            y1="128"
            x2="226"
            y2="34"
            stroke="rgba(5, 150, 105, 0.55)"
            strokeDasharray="3 3"
            opacity={active ? 1 : 0.3}
          />
          <line
            x1="38"
            y1="128"
            x2="226"
            y2="114"
            stroke="rgba(5, 150, 105, 0.55)"
            strokeDasharray="3 3"
            opacity={active ? 1 : 0.3}
          />

          {/* Original shape */}
          <polygon
            points="78,125 124,122 104,95"
            fill="rgba(244, 114, 182, 0.25)"
            stroke="#DB2777"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Dilated Shadow */}
          <g
            style={{
              transformOrigin: '38px 128px',
              transform: active ? 'scale(1.85)' : 'scale(1)',
              opacity: active ? 1 : 0.28,
              transition: 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1), opacity 250ms ease',
            }}
          >
            <polygon
              points="78,125 124,122 104,95"
              fill="rgba(52, 211, 153, 0.28)"
              stroke="#059669"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </g>
        </g>
      )}
    </svg>
  );
}

export default function TransformationShowcase({
  completedTopics,
  onNavigate,
}: TransformationShowcaseProps) {
  const [activeId, setActiveId] = useState<TransformType>('translasi');

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs sm:text-sm font-semibold text-[#BE185D] dark:text-pink-300 mb-1">
            Eksplorasi Transformasi Interaktif
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B] dark:text-white tracking-tight">
            Jelajahi 4 Transformasi Geometri
          </h2>
          <p className="text-xs sm:text-sm text-[#433D72] dark:text-purple-200 mt-1">
            Arahkan kursor atau ketuk salah satu transformasi untuk melihat
            pergerakan bangun, garis koordinat, dan bayangannya.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('modul-ajar')}
          className="text-xs sm:text-sm font-semibold text-[#BE185D] dark:text-pink-300 hover:underline self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          Lihat Kurikulum Lengkap →
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {TRANSFORM_CARDS.map((card, index) => {
          const isActive = activeId === card.id;
          const isCompleted = completedTopics.includes(card.id);

          return (
            <div
              key={card.id}
              onMouseEnter={() => setActiveId(card.id)}
              onClick={() => setActiveId(card.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveId(card.id);
                }
              }}
              aria-pressed={isActive}
              className={`pastel-bouncy lab-panel rounded-[20px] p-5 flex flex-col justify-between gap-4 transition-all duration-200 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-pink-400 ${
                isActive
                  ? card.accentBorder
                  : 'hover:border-pink-300 dark:hover:border-pink-300/35'
              }`}
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={`font-mono font-bold ${card.accentText}`}>
                    0{index + 1} · {card.title}
                  </span>
                  <span className="text-[#5B528C] dark:text-purple-300 font-medium">
                    {isCompleted ? 'Selesai' : isActive ? 'Aktif' : 'Ketuk / Arahkan'}
                  </span>
                </div>

                <InteractiveTransformDiagram type={card.id} active={isActive} />

                <div className="space-y-1.5">
                  <h3 className="font-display text-xl font-bold text-[#1E1B4B] dark:text-white">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#433D72] dark:text-purple-200 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <div className="font-mono text-[11px] font-semibold text-[#3C356C] dark:text-pink-200 bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/80 dark:border-purple-300/15 rounded-xl px-2.5 py-2 truncate">
                  {card.formula}
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate(card.id);
                }}
                className="pastel-bouncy w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:brightness-105 rounded-2xl transition-all"
              >
                <span>Pelajari</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
