import { useState } from 'react';
import { Box } from 'lucide-react';
import Hero3DCanvas, { PolyhedronType } from '../components/Hero3DCanvas';
import WorkspaceHeader from '../components/WorkspaceHeader';
import { PageRoute, TransformType } from '../types/geometry';

interface Space3DPageProps {
  onBack: () => void;
  onSaveExperiment: (exp: {
    title: string;
    route: PageRoute;
    summary: string;
  }) => void;
  isPresentation: boolean;
  onTogglePresentation: () => void;
}

const POLYHEDRON_INFO: Record<
  PolyhedronType,
  {
    name: string;
    vertices: number;
    edges: number;
    faces: number;
    volumeFormula: string;
    description: string;
  }
> = {
  kubus: {
    name: 'Kubus (Hexahedron)',
    vertices: 8,
    edges: 12,
    faces: 6,
    volumeFormula: 'V = s³',
    description:
      'Bangun ruang beraturan dengan 6 sisi persegi kongruen. Digunakan untuk mengamati perubahan koordinat 3D (x, y, z) secara simetris.',
  },
  oktahedron: {
    name: 'Oktahedron Beraturan',
    vertices: 6,
    edges: 12,
    faces: 8,
    volumeFormula: 'V = (√2 / 3) · s³',
    description:
      'Polihedron Platonic bersisi 8 segitiga sama sisi. Cocok untuk memvisualisasikan rotasi dan bidang refleksi 3 dimensi.',
  },
  prisma: {
    name: 'Prisma Heksagonal',
    vertices: 12,
    edges: 18,
    faces: 8,
    volumeFormula: 'V = Luas Alas × t',
    description:
      'Struktur kristal dan arsitektur sarang lebah dengan alas segi enam beraturan.',
  },
};

const MODE_DETAILS: Record<
  TransformType,
  { label: string; matrix3D: string; insight: string }
> = {
  translasi: {
    label: 'Translasi 3D',
    matrix3D: "(x', y', z') = (x + a, y + b, z + c)",
    insight:
      'Seluruh 8/12 titik sudut polihedron bergeser serentak mengikuti vektor 3D tanpa mengubah volume maupun orientasi ruang.',
  },
  refleksi: {
    label: 'Refleksi Bidang 3D',
    matrix3D: "Refleksi bidang x = c: (x', y', z') = (2c - x, y, z)",
    insight:
      'Bidang cermin vertikal di tengah ruang memantulkan setiap titik sudut pada jarak tegak lurus yang sama.',
  },
  rotasi: {
    label: 'Rotasi Ruang 3D',
    matrix3D: 'Ry(θ) = [cos θ 0 sin θ ; 0 1 0 ; -sin θ 0 cos θ]',
    insight:
      'Setiap titik berputar mengelilingi sumbu-Y/X dengan mempertahankan jarak ke titik pusat ruang.',
  },
  dilatasi: {
    label: 'Dilatasi Ruang 3D',
    matrix3D: "(x', y', z') = (kx, ky, kz) · Volume' = k³ × V",
    insight:
      'Saat panjang rusuk diperbesar k kali, luas permukaan meningkat k² kali dan volume meningkat k³ kali.',
  },
};

export default function Space3DPage({
  onBack,
  onSaveExperiment,
  isPresentation,
  onTogglePresentation,
}: Space3DPageProps) {
  const [shape, setShape] = useState<PolyhedronType>('kubus');
  const [mode, setMode] = useState<TransformType>('rotasi');

  const info = POLYHEDRON_INFO[shape];
  const modeInfo = MODE_DETAILS[mode];

  const handleReset = () => {
    setShape('kubus');
    setMode('rotasi');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <WorkspaceHeader
        categoryLabel="Visualisasi Geometri · Ruang Tiga Dimensi"
        title="Eksplorasi Bangun Ruang 3D"
        subtitle="Amati visualisasi polihedron 3D yang bergerak, bercermin, berputar, dan mengalami penskalaan dalam ruang koordinat X-Y-Z."
        onBack={onBack}
        onReset={handleReset}
        onSave={() =>
          onSaveExperiment({
            title: `Bangun Ruang 3D: ${info.name}`,
            route: 'bangun-ruang-3d',
            summary: `Mode ${modeInfo.label} pada ${info.name}`,
          })
        }
        isPresentation={isPresentation}
        onTogglePresentation={onTogglePresentation}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 3D Interactive Stage */}
        <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-[#060D21] relative">
          <div
            className={
              isPresentation ? 'h-[520px] sm:h-[600px]' : 'h-[420px] sm:h-[490px]'
            }
          >
            <Hero3DCanvas mode={mode} shape={shape} autoCycle={false} />
          </div>
          <div className="px-4 py-2.5 bg-[#08122B]/90 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <span>Gerakkan kursor di atas kanvas 3D untuk memutar sudut pandang kamera.</span>
            <span className="font-mono text-cyan-300">
              {info.name} · {modeInfo.label}
            </span>
          </div>
        </div>

        {/* 3D Inspector Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="lab-panel rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Box className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
              <span>Pilih Bangun Ruang</span>
            </h2>

            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(POLYHEDRON_INFO) as PolyhedronType[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setShape(s)}
                  className={`py-2 px-2 text-xs font-semibold capitalize rounded-xl border transition-colors ${
                    shape === s
                      ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white border-transparent'
                      : 'bg-slate-50 dark:bg-[#060D21] border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                Simulasi Transformasi 3D
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  ['translasi', 'refleksi', 'rotasi', 'dilatasi'] as TransformType[]
                ).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`py-2 px-3 text-xs font-semibold capitalize rounded-xl border transition-colors ${
                      mode === m
                        ? 'bg-violet-600 text-white border-transparent'
                        : 'bg-slate-50 dark:bg-[#060D21] border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lab-panel rounded-2xl p-5 space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {info.name}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {info.description}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs tabular-nums">
              <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-2.5">
                <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                  Titik Sudut
                </span>
                <span className="font-bold text-blue-600 dark:text-cyan-300 text-sm">
                  {info.vertices}
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-2.5">
                <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                  Rusuk
                </span>
                <span className="font-bold text-violet-600 dark:text-violet-300 text-sm">
                  {info.edges}
                </span>
              </div>
              <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-2.5">
                <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                  Sisi
                </span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">
                  {info.faces}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-3 space-y-1.5">
              <span className="text-[11px] font-semibold text-blue-600 dark:text-cyan-300 block">
                Rumus Transformasi Ruang ({modeInfo.label})
              </span>
              <code className="font-mono text-xs text-slate-900 dark:text-white block break-words">
                {modeInfo.matrix3D}
              </code>
              <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                {modeInfo.insight}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
