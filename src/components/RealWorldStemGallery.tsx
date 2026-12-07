import { useState } from 'react';
import { ArrowRight, Shapes } from 'lucide-react';
import { PageRoute } from '../types/geometry';

interface RealWorldStemGalleryProps {
  onNavigate: (page: PageRoute) => void;
}

type StemDomainKey =
  | 'arsitektur'
  | 'desain'
  | 'rekayasa'
  | 'animasi'
  | 'robotika'
  | 'teknologi';

const STEM_DOMAINS: {
  key: StemDomainKey;
  title: string;
  transformUsed: string;
  summary: string;
  mathConnection: string;
}[] = [
  {
    key: 'arsitektur',
    title: 'Arsitektur',
    transformUsed: 'Refleksi & Translasi Berulang',
    summary:
      'Kubah geodesik, fasad jembatan gantung, dan tata modul gedung menggunakan simetri cermin dan perulangan modul struktural untuk menyeimbangkan beban.',
    mathConnection:
      'Simetri lipat terhadap sumbu tengah menjaga distribusi gaya tekan dan tarik tetap setimbang.',
  },
  {
    key: 'rekayasa',
    title: 'Rekayasa Teknik',
    transformUsed: 'Dilatasi & Translasi CNC',
    summary:
      'Pemodelan CAD komponen mesin menerapkan faktor skala dilatasi untuk uji prototipe serta pergeseran koordinat presisi pada mesin pemotong CNC.',
    mathConnection:
      'Skala k = 1/10 pada model terowongan angin mempertahankan sudut aerodinamika tetap kongruen.',
  },
  {
    key: 'desain',
    title: 'Desain Grafis',
    transformUsed: 'Rotasi & Tessellation',
    summary:
      'Pembuatan logo simetris, pola batik geometris, dan tata letak vektor digital memanfaatkan putaran sudut beraturan serta pencerminan.',
    mathConnection:
      'Komposisi rotasi 45° atau 60° terhadap pusat kanvas membentuk pola bintang radial presisi.',
  },
  {
    key: 'animasi',
    title: 'Animasi Komputer',
    transformUsed: 'Matriks Komposisi 2D/3D',
    summary:
      'Setiap pergerakan karakter, kamera, dan efek zoom pada film animasi dan gim dihitung menggunakan perkalian matriks transformasi secara real-time.',
    mathConnection:
      'Urutan Translasi × Rotasi × Dilatasi menentukan posisi tiap piksel pada setiap frame.',
  },
  {
    key: 'robotika',
    title: 'Robotika',
    transformUsed: 'Kinematika Rotasi Sendi',
    summary:
      'Lengan robot industri menghitung posisi ujung penjepit (end-effector) melalui sudut rotasi tiap sendi terhadap poros koordinat lokal.',
    mathConnection:
      "Koordinat target dihitung dengan x' = a + r cos θ dan y' = b + r sin θ pada tiap lengan.",
  },
  {
    key: 'teknologi',
    title: 'Teknologi Digital',
    transformUsed: 'Proyeksi Layar, AR & Pemetaan GPS',
    summary:
      'Aplikasi peta digital, antarmuka responsif, dan kamera Augmented Reality (AR) memetakan koordinat dunia nyata ke piksel layar melalui matriks transformasi.',
    mathConnection:
      'Gestur pinch-to-zoom dan geser peta menggabungkan dilatasi skala dan translasi koordinat secara real-time.',
  },
];

function StemArtwork({ domain }: { domain: StemDomainKey }) {
  if (domain === 'arsitektur') {
    return (
      <svg viewBox="0 0 280 150" className="w-full h-40 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20" aria-hidden="true">
        <line x1="140" y1="14" x2="140" y2="136" stroke="#DB2777" strokeDasharray="4 4" strokeWidth="1.4" />
        <path d="M 30 120 Q 140 16 250 120" fill="none" stroke="#7C3AED" strokeWidth="2.4" />
        <path d="M 55 120 Q 140 42 225 120" fill="none" stroke="#059669" strokeWidth="1.8" />
        {[60, 90, 120, 160, 190, 220].map((x) => (
          <line key={x} x1={x} y1="120" x2={x} y2={x === 120 || x === 160 ? 58 : x === 90 || x === 190 ? 74 : 98} stroke="rgba(100,116,139,0.45)" strokeWidth="1.2" />
        ))}
        <line x1="20" y1="120" x2="260" y2="120" stroke="#312E81" strokeWidth="1.8" />
      </svg>
    );
  }

  if (domain === 'rekayasa') {
    return (
      <svg viewBox="0 0 280 150" className="w-full h-40 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20" aria-hidden="true">
        <line x1="28" y1="128" x2="245" y2="24" stroke="rgba(5,150,105,0.38)" strokeDasharray="3 3" />
        <line x1="28" y1="128" x2="250" y2="122" stroke="rgba(5,150,105,0.38)" strokeDasharray="3 3" />
        <rect x="65" y="96" width="44" height="28" fill="rgba(244,114,182,0.24)" stroke="#DB2777" strokeWidth="1.8" />
        <rect x="128" y="64" width="96" height="60" fill="rgba(52,211,153,0.24)" stroke="#059669" strokeWidth="2" />
        <circle cx="28" cy="128" r="4" fill="#EA580C" />
        <text x="136" y="57" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#047857">Skala CAD k = 2,2</text>
      </svg>
    );
  }

  if (domain === 'desain') {
    return (
      <svg viewBox="0 0 280 150" className="w-full h-40 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20" aria-hidden="true">
        <g transform="translate(140, 75)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
            <polygon
              key={deg}
              points="0,-52 14,-22 0,-8 -14,-22"
              transform={`rotate(${deg})`}
              fill={idx % 2 === 0 ? 'rgba(244,114,182,0.3)' : 'rgba(52,211,153,0.3)'}
              stroke={idx % 2 === 0 ? '#DB2777' : '#059669'}
              strokeWidth="1.5"
            />
          ))}
          <circle cx="0" cy="0" r="6" fill="#7C3AED" />
        </g>
      </svg>
    );
  }

  if (domain === 'animasi') {
    return (
      <svg viewBox="0 0 280 150" className="w-full h-40 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20" aria-hidden="true">
        {[0, 1, 2, 3].map((step) => (
          <g
            key={step}
            transform={`translate(${48 + step * 52}, ${96 - step * 14}) rotate(${step * 22}) scale(${0.7 + step * 0.16})`}
          >
            <polygon
              points="-18,14 0,-18 18,14"
              fill={step === 3 ? 'rgba(52,211,153,0.3)' : `rgba(244, 114, 182, ${0.14 + step * 0.08})`}
              stroke={step === 3 ? '#059669' : '#DB2777'}
              strokeWidth="1.8"
            />
          </g>
        ))}
        <path d="M 48 96 Q 130 42 204 54" fill="none" stroke="#EA580C" strokeDasharray="4 3" strokeWidth="1.5" />
      </svg>
    );
  }

  if (domain === 'robotika') {
    return (
      <svg viewBox="0 0 280 150" className="w-full h-40 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20" aria-hidden="true">
        <line x1="40" y1="126" x2="240" y2="126" stroke="#312E81" strokeWidth="2" />
        <line x1="78" y1="126" x2="132" y2="62" stroke="#DB2777" strokeWidth="5" strokeLinecap="round" />
        <line x1="132" y1="62" x2="208" y2="48" stroke="#059669" strokeWidth="4" strokeLinecap="round" />
        <circle cx="78" cy="126" r="7" fill="#FFF9F2" stroke="#DB2777" strokeWidth="2" />
        <circle cx="132" cy="62" r="6" fill="#FFF9F2" stroke="#059669" strokeWidth="2" />
        <circle cx="208" cy="48" r="5" fill="#EA580C" />
        <path d="M 102 126 A 24 24 0 0 0 94 107" fill="none" stroke="#EA580C" strokeWidth="1.6" />
        <text x="108" y="114" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#C2410C">θ₁</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 280 150" className="w-full h-40 rounded-2xl bg-white border border-purple-200/80 dark:border-purple-300/20" aria-hidden="true">
      <rect x="34" y="24" width="84" height="102" rx="10" fill="rgba(147,197,253,0.22)" stroke="#0284C7" strokeWidth="1.6" />
      <rect x="44" y="40" width="64" height="70" rx="4" fill="#FFF9F2" stroke="rgba(100,116,139,0.35)" />
      <polygon points="62,92 86,92 74,60" fill="rgba(244,114,182,0.3)" stroke="#DB2777" strokeWidth="1.8" />
      <line x1="118" y1="50" x2="176" y2="36" stroke="#7C3AED" strokeDasharray="4 3" strokeWidth="1.4" />
      <line x1="118" y1="100" x2="176" y2="114" stroke="#7C3AED" strokeDasharray="4 3" strokeWidth="1.4" />
      <polygon points="178,34 244,24 244,126 178,116" fill="rgba(196,181,253,0.22)" stroke="#7C3AED" strokeWidth="1.8" />
      <polygon points="194,96 228,96 211,50" fill="rgba(52,211,153,0.3)" stroke="#059669" strokeWidth="1.8" />
      <text x="180" y="138" fontSize="9" fontFamily="JetBrains Mono, monospace" fontWeight="700" fill="#5B21B6">Viewport T(x,y) · Skala k</text>
    </svg>
  );
}

export default function RealWorldStemGallery({
  onNavigate,
}: RealWorldStemGalleryProps) {
  const [activeKey, setActiveKey] = useState<StemDomainKey>('arsitektur');
  const activeDomain =
    STEM_DOMAINS.find((d) => d.key === activeKey) ?? STEM_DOMAINS[0];

  return (
    <section className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs sm:text-sm font-semibold text-[#BE185D] dark:text-pink-300 mb-1">
            Penerapan Transformasi Geometri dalam STEM
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1B4B] dark:text-white tracking-tight">
            Geometri dalam Dunia Nyata
          </h2>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('eksperimen')}
          className="pastel-bouncy inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:brightness-105 rounded-2xl transition-all self-start lg:self-auto whitespace-nowrap shrink-0"
        >
          <Shapes className="w-4 h-4" />
          <span>Buka Eksperimen Geometris</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Domain Interactive Selector + Gallery Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 space-y-2.5">
          {STEM_DOMAINS.map((d, idx) => {
            const selected = d.key === activeKey;
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => setActiveKey(d.key)}
                className={`pastel-bouncy w-full text-left p-4 rounded-[20px] border transition-all duration-150 flex items-center justify-between gap-4 ${
                  selected
                    ? 'bg-gradient-to-r from-[#FCE7F3] via-[#EDE9FE] to-[#D1FAE5] dark:from-pink-500/25 dark:to-purple-500/25 border-pink-400 dark:border-pink-400/50 text-[#1E1B4B] dark:text-white'
                    : 'bg-[#FFF9F2] dark:bg-[#1B1736]/80 border-purple-200/80 dark:border-purple-300/15 text-[#262250] dark:text-purple-100 hover:border-pink-300 dark:hover:border-pink-300/35'
                }`}
              >
                <div>
                  <span className="font-mono text-xs font-bold text-[#BE185D] dark:text-pink-300 block mb-0.5">
                    0{idx + 1} · {d.transformUsed}
                  </span>
                  <span className="font-display text-lg font-bold block">
                    {d.title}
                  </span>
                </div>
                <ArrowRight
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    selected
                      ? 'text-[#BE185D] dark:text-pink-300 translate-x-1'
                      : 'opacity-45'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 lab-panel rounded-[20px] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-2xl font-bold text-[#1E1B4B] dark:text-white">
                {activeDomain.title}
              </h3>
              <span className="font-mono text-xs font-bold text-[#6D28D9] dark:text-purple-200 bg-[#F3EEFF] dark:bg-purple-600/25 border border-purple-200 dark:border-purple-400/30 px-3 py-1 rounded-xl">
                {activeDomain.transformUsed}
              </span>
            </div>

            <StemArtwork domain={activeDomain.key} />

            <p className="text-sm sm:text-base text-[#433D72] dark:text-purple-100 leading-relaxed">
              {activeDomain.summary}
            </p>
          </div>

          <div className="bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/70 dark:border-purple-300/15 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs sm:text-sm text-[#3C356C] dark:text-purple-100">
              <span className="font-bold text-[#BE185D] dark:text-pink-300 block mb-0.5">
                Prinsip Matematis:
              </span>
              {activeDomain.mathConnection}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('eksperimen')}
              className="pastel-bouncy inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:brightness-105 rounded-2xl transition-all whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <span>Rancang Pola Sendiri</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
