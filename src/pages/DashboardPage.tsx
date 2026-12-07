import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Play,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import CartesianCanvas from '../components/CartesianCanvas';
import CoordNumberInput from '../components/CoordNumberInput';
import LearningProgressPanel from '../components/LearningProgressPanel';
import RealWorldStemGallery from '../components/RealWorldStemGallery';
import TransformationShowcase from '../components/TransformationShowcase';
import { MATERIALS_DATA } from '../data/materialsData';
import {
  PageRoute,
  Point2D,
  ReflectionAxis,
  SavedExperiment,
  SharedShapeData,
  StudentProfile,
  TransformParams,
  TransformType,
} from '../types/geometry';
import { applyTransformToPoints, formatNum } from '../utils/geometryMath';
import { formatStudentIdentitySubtitle } from '../utils/profileDisplay';

interface DashboardPageProps {
  profile: StudentProfile;
  lastTopic: TransformType;
  hasStudiedTopic: boolean;
  completedTopics: TransformType[];
  completedMissions: string[];
  solvedPractices: string[];
  bestEvalScore: number | null;
  savedExperiments: SavedExperiment[];
  overallProgressPct: number;
  onNavigate: (page: PageRoute) => void;
  onSyncSharedShape?: (shape: SharedShapeData) => void;
}

interface JourneyStage {
  step: number;
  title: string;
  subtitle: string;
  stemFocus: string;
  route: PageRoute;
  topicId?: TransformType;
  actionLabel: string;
}

const LEARNING_JOURNEY: JourneyStage[] = [
  {
    step: 1,
    title: 'Pengenalan Transformasi Geometri',
    subtitle:
      'Pahami konsep titik, vektor posisi, dan pemetaan koordinat pada bidang Kartesius.',
    stemFocus:
      'Fondasi sistem koordinat 2D/3D pada grafika komputer dan navigasi.',
    route: 'koordinat-transformasi',
    actionLabel: 'Buka Bidang & Transformasi',
  },
  {
    step: 2,
    title: 'Translasi',
    subtitle:
      'Pergeseran bangun datar secara sejajar menggunakan vektor perpindahan T(a, b).',
    stemFocus:
      'Pergerakan linier kepala mesin CNC, robot gudang, dan animasi geser.',
    route: 'translasi',
    topicId: 'translasi',
    actionLabel: 'Pelajari Translasi',
  },
  {
    step: 3,
    title: 'Refleksi',
    subtitle:
      'Pencerminan objek terhadap sumbu X, sumbu Y, garis y = x, y = -x, x = h, atau y = k.',
    stemFocus:
      'Simetri struktur jembatan, fasad arsitektur, dan optik cermin.',
    route: 'refleksi',
    topicId: 'refleksi',
    actionLabel: 'Pelajari Refleksi',
  },
  {
    step: 4,
    title: 'Rotasi',
    subtitle:
      'Perputaran bangun terhadap titik pusat dengan sudut positif (CCW) maupun negatif (CW).',
    stemFocus:
      'Kinematika sendi lengan robot, turbin angin, dan orbit satelit.',
    route: 'rotasi',
    topicId: 'rotasi',
    actionLabel: 'Pelajari Rotasi',
  },
  {
    step: 5,
    title: 'Dilatasi',
    subtitle:
      'Perubahan ukuran bangun secara proporsional menggunakan pusat dan faktor skala k.',
    stemFocus:
      'Penskalaan prototipe CAD, peta digital, dan desain lensa kamera.',
    route: 'dilatasi',
    topicId: 'dilatasi',
    actionLabel: 'Pelajari Dilatasi',
  },
  {
    step: 6,
    title: 'Eksplorasi Desain Geometris',
    subtitle:
      'Rancang motif simetri, teselasi, dan komposisi bangun menggunakan transformasi beruntun.',
    stemFocus:
      'Desain batik geometris, seni digital, dan pola arsitektural.',
    route: 'eksperimen',
    actionLabel: 'Buka Studio Desain',
  },
  {
    step: 7,
    title: 'Teknologi dan Penerapan STEM',
    subtitle:
      'Hubungkan konsep matriks transformasi 2×2 dengan masalah nyata di bidang STEM.',
    stemFocus:
      'Pendekatan Deep Learning: Memahami, Mengaplikasi, dan Merefleksi.',
    route: 'modul-ajar',
    actionLabel: 'Buka Modul Ajar',
  },
  {
    step: 8,
    title: 'Eksperimen Geometri',
    subtitle:
      'Uji hipotesis transformasi pada laboratorium interaktif lengkap beserta analisis matriks.',
    stemFocus:
      'Eksperimen mandiri lintas bangun datar dan parameter transformasi.',
    route: 'koordinat-transformasi',
    actionLabel: 'Mulai Eksperimen',
  },
];

const LAST_TOPIC_PROMPT: Record<TransformType, string> = {
  translasi:
    'Pelajari bagaimana vektor perpindahan (a, b) menggeser posisi setiap titik bangun tanpa mengubah bentuk.',
  refleksi:
    'Eksplorasi sifat simetri dan jarak bayangan saat bangun dicerminkan terhadap sumbu atau garis.',
  rotasi:
    'Amati bagaimana sudut putar dan titik pusat menentukan orientasi bayangan bangun geometri.',
  dilatasi:
    'Pelajari bagaimana perubahan faktor skala memengaruhi ukuran bangun geometri.',
};

const MINI_POINTS_DEFAULT: Point2D[] = [
  { x: 1, y: 1, label: 'A' },
  { x: 4, y: 1, label: 'B' },
  { x: 2, y: 4, label: 'C' },
];

function TopicPreviewIllustration({ topic }: { topic: TransformType }) {
  if (topic === 'translasi') {
    return (
      <svg
        viewBox="0 0 220 110"
        className="w-full h-28 sm:h-32 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20"
        aria-hidden="true"
      >
        <line x1="20" y1="92" x2="200" y2="92" stroke="#CBD5E1" strokeWidth="1.3" />
        <line x1="34" y1="12" x2="34" y2="100" stroke="#CBD5E1" strokeWidth="1.3" />
        <polygon
          points="52,78 92,78 68,46"
          fill="rgba(244,114,182,0.28)"
          stroke="#DB2777"
          strokeWidth="2"
        />
        <polygon
          points="126,52 166,52 142,20"
          fill="rgba(52,211,153,0.28)"
          stroke="#059669"
          strokeWidth="2"
        />
        <line
          x1="68"
          y1="46"
          x2="138"
          y2="22"
          stroke="#7C3AED"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
      </svg>
    );
  }
  if (topic === 'refleksi') {
    return (
      <svg
        viewBox="0 0 220 110"
        className="w-full h-28 sm:h-32 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20"
        aria-hidden="true"
      >
        <line
          x1="110"
          y1="12"
          x2="110"
          y2="98"
          stroke="#7C3AED"
          strokeWidth="2"
          strokeDasharray="5 4"
        />
        <polygon
          points="42,76 88,82 72,30"
          fill="rgba(244,114,182,0.28)"
          stroke="#DB2777"
          strokeWidth="2"
        />
        <polygon
          points="178,76 132,82 148,30"
          fill="rgba(52,211,153,0.28)"
          stroke="#059669"
          strokeWidth="2"
        />
      </svg>
    );
  }
  if (topic === 'rotasi') {
    return (
      <svg
        viewBox="0 0 220 110"
        className="w-full h-28 sm:h-32 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20"
        aria-hidden="true"
      >
        <circle cx="110" cy="68" r="4" fill="#EA580C" />
        <path
          d="M 145 68 A 35 35 0 0 0 92 38"
          fill="none"
          stroke="#EA580C"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
        <polygon
          points="135,76 172,76 155,44"
          fill="rgba(244,114,182,0.28)"
          stroke="#DB2777"
          strokeWidth="2"
        />
        <polygon
          points="82,22 98,52 62,48"
          fill="rgba(253,186,116,0.35)"
          stroke="#EA580C"
          strokeWidth="2"
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 220 110"
      className="w-full h-28 sm:h-32 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20"
      aria-hidden="true"
    >
      <circle cx="34" cy="92" r="4" fill="#059669" />
      <line
        x1="34"
        y1="92"
        x2="188"
        y2="20"
        stroke="rgba(5,150,105,0.38)"
        strokeDasharray="3 3"
      />
      <line
        x1="34"
        y1="92"
        x2="188"
        y2="84"
        stroke="rgba(5,150,105,0.38)"
        strokeDasharray="3 3"
      />
      <polygon
        points="66,86 102,84 88,58"
        fill="rgba(244,114,182,0.28)"
        stroke="#DB2777"
        strokeWidth="2"
      />
      <polygon
        points="118,84 182,80 156,28"
        fill="rgba(52,211,153,0.28)"
        stroke="#059669"
        strokeWidth="2"
      />
    </svg>
  );
}

function JourneyIllustration({ stage }: { stage: JourneyStage }) {
  if (stage.topicId) {
    return <TopicPreviewIllustration topic={stage.topicId} />;
  }
  if (stage.step === 1) {
    return (
      <svg
        viewBox="0 0 220 110"
        className="w-full h-28 sm:h-32 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20"
        aria-hidden="true"
      >
        {[40, 80, 120, 160, 200].map((x) => (
          <line
            key={x}
            x1={x}
            y1="10"
            x2={x}
            y2="100"
            stroke="rgba(148,163,184,0.25)"
          />
        ))}
        {[25, 55, 85].map((y) => (
          <line
            key={y}
            x1="15"
            y1={y}
            x2="205"
            y2={y}
            stroke="rgba(148,163,184,0.25)"
          />
        ))}
        <line x1="15" y1="55" x2="205" y2="55" stroke="#312E81" strokeWidth="1.5" />
        <line x1="110" y1="10" x2="110" y2="100" stroke="#312E81" strokeWidth="1.5" />
        <circle cx="150" cy="34" r="4.5" fill="#DB2777" />
        <text
          x="158"
          y="32"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="700"
          fill="#9D174D"
        >
          P(x, y)
        </text>
      </svg>
    );
  }
  if (stage.step === 6) {
    return (
      <svg
        viewBox="0 0 220 110"
        className="w-full h-28 sm:h-32 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20"
        aria-hidden="true"
      >
        <g transform="translate(110,55)">
          {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
            <polygon
              key={deg}
              points="0,-38 11,-16 0,-4 -11,-16"
              transform={`rotate(${deg})`}
              fill={
                idx % 2 === 0
                  ? 'rgba(244,114,182,0.32)'
                  : 'rgba(52,211,153,0.32)'
              }
              stroke={idx % 2 === 0 ? '#DB2777' : '#059669'}
              strokeWidth="1.5"
            />
          ))}
        </g>
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 220 110"
      className="w-full h-28 sm:h-32 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20"
      aria-hidden="true"
    >
      <rect
        x="28"
        y="24"
        width="44"
        height="62"
        rx="8"
        fill="rgba(147,197,253,0.3)"
        stroke="#0284C7"
        strokeWidth="1.6"
      />
      <polygon
        points="104,76 132,32 162,76"
        fill="rgba(244,114,182,0.3)"
        stroke="#DB2777"
        strokeWidth="1.8"
      />
      <circle
        cx="184"
        cy="54"
        r="18"
        fill="rgba(52,211,153,0.28)"
        stroke="#059669"
        strokeWidth="1.8"
        strokeDasharray="4 3"
      />
    </svg>
  );
}

export default function DashboardPage({
  profile,
  lastTopic,
  hasStudiedTopic,
  completedTopics,
  completedMissions,
  solvedPractices,
  bestEvalScore,
  savedExperiments,
  overallProgressPct,
  onNavigate,
  onSyncSharedShape,
}: DashboardPageProps) {
  // Geometry Playground interactive state
  const [miniPoints, setMiniPoints] = useState<Point2D[]>(MINI_POINTS_DEFAULT);
  const [miniMode, setMiniMode] = useState<TransformType>('translasi');
  const [pgDx, setPgDx] = useState(3);
  const [pgDy, setPgDy] = useState(2);
  const [pgAxis, setPgAxis] = useState<ReflectionAxis>('y-axis');
  const [pgAngle, setPgAngle] = useState(90);
  const [pgScale, setPgScale] = useState(1.5);

  // Learning Journey active stage
  const [activeJourneyStep, setActiveJourneyStep] = useState<number>(1);

  const miniParams: TransformParams = useMemo(() => {
    if (miniMode === 'translasi') {
      return { type: 'translasi', dx: pgDx, dy: pgDy };
    }
    if (miniMode === 'refleksi') {
      return { type: 'refleksi', axis: pgAxis };
    }
    if (miniMode === 'rotasi') {
      return { type: 'rotasi', angleDeg: pgAngle, cx: 0, cy: 0 };
    }
    return { type: 'dilatasi', scale: pgScale, cx: 0, cy: 0 };
  }, [miniMode, pgDx, pgDy, pgAxis, pgAngle, pgScale]);

  const miniTransformed = useMemo(
    () => applyTransformToPoints(miniPoints, miniParams),
    [miniPoints, miniParams]
  );

  const lastMaterial =
    MATERIALS_DATA.find((m) => m.id === lastTopic) ?? MATERIALS_DATA[0];
  const materialPct = Math.round((completedTopics.length / 4) * 100);
  const activeStage =
    LEARNING_JOURNEY.find((s) => s.step === activeJourneyStep) ??
    LEARNING_JOURNEY[0];
  const identitySubtitle = useMemo(
    () => formatStudentIdentitySubtitle(profile),
    [profile]
  );

  const handleOpenPlaygroundLab = () => {
    if (onSyncSharedShape) {
      onSyncSharedShape({
        name: 'Segitiga Playground',
        kind: 'segitiga',
        points: miniPoints.map((p) => ({ ...p })),
        fromBuilder: true,
      });
    }
    onNavigate('koordinat-transformasi');
  };

  const handleResetPlayground = () => {
    setMiniPoints(MINI_POINTS_DEFAULT);
    setPgDx(3);
    setPgDy(2);
    setPgAxis('y-axis');
    setPgAngle(90);
    setPgScale(1.5);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-10 sm:space-y-12">
      {/* Compact Workspace Learning Hub Bar (No Cover Hero duplication) */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-purple-200/70 dark:border-purple-300/15">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-semibold text-[#BE185D] dark:text-pink-300">
            Halo, {profile.name.trim() || 'Siswa SMA/SMK'} · {identitySubtitle}
            {profile.school?.trim() ? ` · ${profile.school.trim()}` : ''}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B] dark:text-white tracking-tight">
            Beranda Dashboard Pembelajaran
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('cover')}
            className="pastel-bouncy inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-[#262250] dark:text-purple-100 bg-[#FFF9F2] dark:bg-white/[0.06] border border-purple-200 dark:border-purple-300/20 hover:bg-[#F3EEFF] dark:hover:bg-white/10 rounded-2xl transition-colors"
          >
            <span>Lihat Cover</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('koordinat-transformasi')}
            className="pastel-bouncy inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:brightness-105 rounded-2xl transition-all"
          >
            <Compass className="w-4 h-4" />
            <span>Bidang &amp; Transformasi</span>
          </button>
        </div>
      </header>

      {/* First Main Section: Jelajahi 4 Transformasi Geometri */}
      <TransformationShowcase
        completedTopics={completedTopics}
        onNavigate={onNavigate}
      />

      {/* A. Lanjutkan Pembelajaran */}
      <section className="lab-panel rounded-[20px] p-5 sm:p-6">
        {hasStudiedTopic || completedTopics.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5">
              <TopicPreviewIllustration topic={lastMaterial.id} />
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#BE185D] dark:text-pink-300">
                  <span>Lanjutkan Pembelajaran</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#5B528C] dark:text-purple-300">
                    Materi Terakhir
                  </span>
                </div>
                {completedTopics.includes(lastMaterial.id) && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Selesai</span>
                  </span>
                )}
              </div>

              <h2 className="font-display text-2xl font-bold text-[#1E1B4B] dark:text-white">
                {lastMaterial.title.split(' (')[0]}
              </h2>

              <p className="text-sm text-[#433D72] dark:text-purple-200 leading-relaxed max-w-2xl">
                {LAST_TOPIC_PROMPT[lastMaterial.id]}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <span className="text-xs text-[#5B528C] dark:text-purple-300">
                  Konteks STEM:{' '}
                  <strong className="text-[#1E1B4B] dark:text-purple-100">
                    {lastMaterial.stemContextTitle}
                  </strong>
                </span>

                <button
                  type="button"
                  onClick={() => onNavigate(lastMaterial.id)}
                  className="pastel-bouncy inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:brightness-105 rounded-2xl transition-all shrink-0"
                >
                  <Play className="w-4 h-4" />
                  <span>Lanjutkan Belajar</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5">
              <TopicPreviewIllustration topic="translasi" />
            </div>
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs sm:text-sm font-semibold text-[#BE185D] dark:text-pink-300">
                Lanjutkan Pembelajaran
              </p>
              <h2 className="font-display text-2xl font-bold text-[#1E1B4B] dark:text-white">
                Mulai perjalanan eksplorasi geometri kamu.
              </h2>
              <p className="text-sm text-[#433D72] dark:text-purple-200 leading-relaxed max-w-xl">
                Pilih salah satu dari empat materi transformasi di atas atau
                mulai dari materi dasar Translasi untuk melihat pergeseran objek
                di bidang Kartesius.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('translasi')}
                  className="pastel-bouncy inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:brightness-105 rounded-2xl transition-all"
                >
                  <Play className="w-4 h-4" />
                  <span>Mulai Belajar Translasi</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('modul-ajar')}
                  className="pastel-bouncy inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#262250] dark:text-purple-100 bg-[#F3EEFF] dark:bg-white/[0.06] hover:bg-[#FCE7F3] dark:hover:bg-white/10 rounded-2xl transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Buka Modul Ajar</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* B. Geometry Playground (Interactive Coordinate Sandbox) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#BE185D] dark:text-pink-300 mb-1">
              Pratinjau Bidang Koordinat Interaktif
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B] dark:text-white tracking-tight">
              Geometry Playground
            </h2>
            <p className="text-xs sm:text-sm text-[#433D72] dark:text-purple-200 mt-1 max-w-2xl">
              Seret titik A, B, C langsung pada bidang koordinat, ubah
              koordinatnya, atau pilih jenis transformasi untuk mengamati
              bayangan secara real-time.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenPlaygroundLab}
            className="pastel-bouncy inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:brightness-105 rounded-2xl transition-all whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Compass className="w-4 h-4" />
            <span>Mulai Eksperimen</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Cartesian Canvas */}
          <div className="lg:col-span-7 min-w-0">
            <CartesianCanvas
              originalPoints={miniPoints}
              transformedPoints={miniTransformed}
              transformParams={miniParams}
              onDragOriginalPoint={(idx, nextPt) =>
                setMiniPoints((prev) =>
                  prev.map((p, i) => (i === idx ? nextPt : p))
                )
              }
              heightClass="h-[340px] sm:h-[420px]"
              showToolbar
              caption="Seret titik A, B, C dengan mouse atau jari. Cubit (pinch) di layar sentuh untuk zoom."
            />
          </div>

          {/* Interactive Transform & Vertex Coordinate Controls */}
          <div className="lg:col-span-5 lab-panel rounded-[20px] p-5 sm:p-6 space-y-5 min-w-0">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#3C356C] dark:text-pink-300 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Jenis Transformasi</span>
                </span>
                <button
                  type="button"
                  onClick={handleResetPlayground}
                  className="pastel-bouncy inline-flex items-center gap-1 text-xs font-semibold text-[#5B528C] dark:text-purple-200 hover:text-[#BE185D] dark:hover:text-pink-300"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[#F3EEFF] dark:bg-[#16132B] rounded-2xl border border-purple-200/70 dark:border-purple-300/15">
                {(
                  [
                    'translasi',
                    'refleksi',
                    'rotasi',
                    'dilatasi',
                  ] as TransformType[]
                ).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setMiniMode(mode)}
                    className={`pastel-bouncy min-h-[38px] px-2.5 py-1.5 text-xs font-semibold capitalize rounded-xl transition-colors ${
                      miniMode === mode
                        ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                        : 'text-[#433D72] dark:text-purple-200 hover:text-[#1E1B4B] dark:hover:text-white'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/70 dark:border-purple-300/15 space-y-3">
              {miniMode === 'translasi' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label
                        htmlFor="pg-dx"
                        className="font-semibold text-[#3C356C] dark:text-purple-100"
                      >
                        Geser X (a)
                      </label>
                      <span className="font-mono font-bold text-[#BE185D] dark:text-pink-300 tabular-nums">
                        {pgDx}
                      </span>
                    </div>
                    <input
                      id="pg-dx"
                      type="range"
                      min={-6}
                      max={6}
                      step={1}
                      value={pgDx}
                      onChange={(e) => setPgDx(Number(e.target.value))}
                      className="w-full accent-pink-500 dark:accent-pink-400"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label
                        htmlFor="pg-dy"
                        className="font-semibold text-[#3C356C] dark:text-purple-100"
                      >
                        Geser Y (b)
                      </label>
                      <span className="font-mono font-bold text-[#BE185D] dark:text-pink-300 tabular-nums">
                        {pgDy}
                      </span>
                    </div>
                    <input
                      id="pg-dy"
                      type="range"
                      min={-6}
                      max={6}
                      step={1}
                      value={pgDy}
                      onChange={(e) => setPgDy(Number(e.target.value))}
                      className="w-full accent-pink-500 dark:accent-pink-400"
                    />
                  </div>
                </div>
              )}

              {miniMode === 'refleksi' && (
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'x-axis', label: 'Sumbu-X' },
                      { id: 'y-axis', label: 'Sumbu-Y' },
                      { id: 'y-eq-x', label: 'Garis y = x' },
                      { id: 'y-eq-neg-x', label: 'Garis y = -x' },
                    ] as { id: ReflectionAxis; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPgAxis(opt.id)}
                      className={`pastel-bouncy min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${
                        pgAxis === opt.id
                          ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white border-transparent'
                          : 'bg-white dark:bg-white/[0.04] border-purple-200 dark:border-purple-300/15 text-[#3C356C] dark:text-purple-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              {miniMode === 'rotasi' && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[90, 180, -90, 45].map((ang) => (
                      <button
                        key={ang}
                        type="button"
                        onClick={() => setPgAngle(ang)}
                        className={`pastel-bouncy min-h-[36px] px-2 py-1 text-xs font-mono font-semibold rounded-xl border transition-colors ${
                          pgAngle === ang
                            ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white border-transparent'
                            : 'bg-white dark:bg-white/[0.04] border-purple-200 dark:border-purple-300/15 text-[#3C356C] dark:text-purple-100'
                        }`}
                      >
                        {ang}°
                      </button>
                    ))}
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label
                        htmlFor="pg-angle"
                        className="font-semibold text-[#3C356C] dark:text-purple-100"
                      >
                        Sudut Rotasi
                      </label>
                      <span className="font-mono font-bold text-[#7C3AED] dark:text-pink-300 tabular-nums">
                        {pgAngle}°
                      </span>
                    </div>
                    <input
                      id="pg-angle"
                      type="range"
                      min={-180}
                      max={180}
                      step={15}
                      value={pgAngle}
                      onChange={(e) => setPgAngle(Number(e.target.value))}
                      className="w-full accent-purple-500 dark:accent-pink-400"
                    />
                  </div>
                </div>
              )}

              {miniMode === 'dilatasi' && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-3 gap-2">
                    {[0.5, 1.5, 2].map((kVal) => (
                      <button
                        key={kVal}
                        type="button"
                        onClick={() => setPgScale(kVal)}
                        className={`pastel-bouncy min-h-[36px] px-2 py-1 text-xs font-mono font-semibold rounded-xl border transition-colors ${
                          pgScale === kVal
                            ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white border-transparent'
                            : 'bg-white dark:bg-white/[0.04] border-purple-200 dark:border-purple-300/15 text-[#3C356C] dark:text-purple-100'
                        }`}
                      >
                        k = {kVal}
                      </button>
                    ))}
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label
                        htmlFor="pg-scale"
                        className="font-semibold text-[#3C356C] dark:text-purple-100"
                      >
                        Faktor Skala (k)
                      </label>
                      <span className="font-mono font-bold text-[#047857] dark:text-emerald-300 tabular-nums">
                        {pgScale}
                      </span>
                    </div>
                    <input
                      id="pg-scale"
                      type="range"
                      min={0.5}
                      max={2.5}
                      step={0.25}
                      value={pgScale}
                      onChange={(e) => setPgScale(Number(e.target.value))}
                      className="w-full accent-emerald-500 dark:accent-emerald-400"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <span className="text-xs font-semibold text-[#3C356C] dark:text-pink-300 block">
                Koordinat Titik Bangun & Bayangan
              </span>
              <div className="space-y-2">
                {miniPoints.map((pt, idx) => {
                  const imgPt = miniTransformed[idx];
                  const label = pt.label || `P${idx + 1}`;
                  return (
                    <div
                      key={label}
                      className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/70 dark:border-purple-300/15 text-xs"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-[#BE185D] dark:text-pink-300 w-5">
                          {label}
                        </span>
                        <div className="w-16">
                          <CoordNumberInput
                            value={pt.x}
                            min={-12}
                            max={12}
                            ariaLabel={`Koordinat X titik ${label}`}
                            onChange={(val) =>
                              setMiniPoints((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, x: val } : item
                                )
                              )
                            }
                          />
                        </div>
                        <span className="text-purple-400">,</span>
                        <div className="w-16">
                          <CoordNumberInput
                            value={pt.y}
                            min={-12}
                            max={12}
                            ariaLabel={`Koordinat Y titik ${label}`}
                            onChange={(val) =>
                              setMiniPoints((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, y: val } : item
                                )
                              )
                            }
                          />
                        </div>
                      </div>

                      {imgPt && (
                        <span className="font-mono text-[11px] font-bold text-[#047857] dark:text-emerald-300 tabular-nums">
                          → {label}&apos;({formatNum(imgPt.x)},{' '}
                          {formatNum(imgPt.y)})
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenPlaygroundLab}
              className="pastel-bouncy w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:brightness-105 rounded-2xl transition-all"
            >
              <span>Mulai Eksperimen di Laboratorium</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* C. Progres Belajar */}
      <section>
        <LearningProgressPanel
          lastTopic={lastTopic}
          hasStudiedTopic={hasStudiedTopic}
          completedTopics={completedTopics}
          completedMissions={completedMissions}
          solvedPractices={solvedPractices}
          bestEvalScore={bestEvalScore}
          savedExperiments={savedExperiments}
          overallProgressPct={overallProgressPct}
          onNavigate={onNavigate}
          showFullPageLink
        />
      </section>

      {/* D. Modul Ajar Transformasi Geometri Berbasis STEM dan Deep Learning */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#BE185D] dark:text-pink-300 mb-1">
              Alur Perjalanan Belajar
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B] dark:text-white tracking-tight text-balance">
              Modul Ajar Transformasi Geometri Berbasis STEM dan Deep Learning
            </h2>
          </div>
          <span className="font-mono text-xs font-semibold text-[#5B528C] dark:text-pink-300 tabular-nums shrink-0">
            {completedTopics.length}/4 Materi Inti Selesai ({materialPct}%)
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Timeline List (8 Stages) */}
          <div className="lg:col-span-6 lab-panel rounded-[20px] p-5 space-y-2">
            {LEARNING_JOURNEY.map((stage, idx) => {
              const isSelected = stage.step === activeJourneyStep;
              const isDone = stage.topicId
                ? completedTopics.includes(stage.topicId)
                : false;
              const hasNext = idx < LEARNING_JOURNEY.length - 1;

              return (
                <div key={stage.step} className="relative">
                  {hasNext && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[19px] top-10 bottom-[-6px] w-px bg-purple-200 dark:bg-purple-300/20"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveJourneyStep(stage.step)}
                    className={`pastel-bouncy w-full flex items-center gap-3.5 p-2.5 rounded-2xl text-left transition-colors min-h-[48px] ${
                      isSelected
                        ? 'bg-[#FCE7F3]/70 dark:bg-pink-500/15 border border-pink-300 dark:border-pink-400/40'
                        : 'border border-transparent hover:bg-[#F3EEFF]/70 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <span
                      className={`relative z-10 w-8 h-8 rounded-xl font-mono text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${
                        isDone
                          ? 'bg-emerald-500 text-white'
                          : isSelected
                          ? 'bg-gradient-to-br from-pink-500 to-purple-500 text-white'
                          : 'bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200 dark:border-purple-300/20 text-[#433D72] dark:text-purple-200'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        stage.step
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <span
                        className={`text-sm font-semibold block truncate ${
                          isSelected
                            ? 'text-[#9D174D] dark:text-pink-200'
                            : 'text-[#1E1B4B] dark:text-purple-100'
                        }`}
                      >
                        {stage.title}
                      </span>
                      <span className="text-xs text-[#5B528C] dark:text-purple-300 block truncate">
                        {isDone
                          ? 'Sudah diselesaikan'
                          : `Tahap ${stage.step} dari 8`}
                      </span>
                    </div>

                    <ArrowRight
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isSelected
                          ? 'text-[#BE185D] dark:text-pink-300 translate-x-0.5'
                          : 'text-purple-300 opacity-70'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Active Stage Detail & Geometric Illustration Panel */}
          <div className="lg:col-span-6 lab-panel rounded-[20px] p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs font-bold text-[#BE185D] dark:text-pink-300">
                Tahap 0{activeStage.step} / 08
              </span>
              {activeStage.topicId &&
                completedTopics.includes(activeStage.topicId) && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Selesai</span>
                  </span>
                )}
            </div>

            <JourneyIllustration stage={activeStage} />

            <div className="space-y-2">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1E1B4B] dark:text-white">
                {activeStage.title}
              </h3>
              <p className="text-sm text-[#433D72] dark:text-purple-200 leading-relaxed">
                {activeStage.subtitle}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/70 dark:border-purple-300/15 space-y-1">
              <span className="text-xs font-bold text-[#BE185D] dark:text-pink-300 block">
                Koneksi STEM & Deep Learning
              </span>
              <p className="text-xs sm:text-sm text-[#3C356C] dark:text-purple-100 leading-relaxed">
                {activeStage.stemFocus}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#433D72] dark:text-purple-200">
                  Progres Materi Inti Transformasi
                </span>
                <span className="font-mono font-bold text-[#BE185D] dark:text-pink-300 tabular-nums">
                  {materialPct}%
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-purple-100 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#6EE7B7] via-[#F472B6] to-[#A78BFA] transition-all duration-300"
                  style={{ width: `${materialPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate(activeStage.route)}
                className="pastel-bouncy inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:brightness-105 rounded-2xl transition-all"
              >
                <BookOpen className="w-4 h-4" />
                <span>{activeStage.actionLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('modul-ajar')}
                className="pastel-bouncy inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#262250] dark:text-purple-100 bg-[#F3EEFF] dark:bg-white/[0.06] hover:bg-[#FCE7F3] dark:hover:bg-white/10 rounded-2xl transition-colors"
              >
                <span>Buka Halaman Modul Ajar</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* E. Geometri dalam Dunia Nyata */}
      <RealWorldStemGallery onNavigate={onNavigate} />
    </div>
  );
}
