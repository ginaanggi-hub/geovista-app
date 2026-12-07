import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Layers,
  Lightbulb,
} from 'lucide-react';
import RealWorldStemGallery from '../components/RealWorldStemGallery';
import WorkspaceHeader from '../components/WorkspaceHeader';
import { PageRoute } from '../types/geometry';

interface ModulAjarPageProps {
  onNavigate: (page: PageRoute) => void;
  onBack: () => void;
  isPresentation: boolean;
  onTogglePresentation: () => void;
}

type DeepStage = 'memahami' | 'mengaplikasi' | 'merefleksi';

interface ChapterItem {
  number: string;
  title: string;
  summary: string;
  keyPoints: string[];
  targetRoute: PageRoute;
  actionLabel: string;
}

const MODUL_CHAPTERS: ChapterItem[] = [
  {
    number: '01',
    title: 'Pendahuluan',
    summary:
      'Transformasi geometri mempelajari cara memindahkan, mencerminkan, memutar, atau mengubah ukuran objek pada bidang koordinat Kartesius maupun ruang 3D.',
    keyPoints: [
      'Menghubungkan geometri koordinat dengan teknologi grafika komputer, robotika, dan arsitektur modern.',
      'Diarahkan untuk siswa Kelas XII SMA/SMK dengan pendekatan STEM dan Deep Learning.',
    ],
    targetRoute: 'koordinat-transformasi',
    actionLabel: 'Buka Bidang & Transformasi',
  },
  {
    number: '02',
    title: 'Tujuan Pembelajaran',
    summary:
      'Siswa mampu merumuskan model matriks transformasi, memvisualisasikan perubahan koordinat, serta memecahkan masalah kontekstual berbasis STEM.',
    keyPoints: [
      'Menjelaskan sifat isometri (translasi, refleksi, rotasi) dan non-isometri (dilatasi).',
      'Menghitung bayangan titik, garis, dan bangun datar baik secara aljabar maupun komposisi matriks.',
    ],
    targetRoute: 'dashboard',
    actionLabel: 'Lihat Indikator Progres',
  },
  {
    number: '03',
    title: 'Konsep Transformasi Geometri',
    summary:
      'Transformasi T memetakan setiap titik P(x, y) pada bidang menjadi bayangan P\'(x\', y\') menggunakan aturan aljabar atau perkalian matriks 2×2.',
    keyPoints: [
      'Isometri mempertahankan jarak antar titik (kongruen): Translasi, Refleksi, Rotasi.',
      'Transformasi kesebangunan mengubah ukuran secara proporsional: Dilatasi.',
    ],
    targetRoute: 'koordinat-transformasi',
    actionLabel: 'Eksplorasi Konsep',
  },
  {
    number: '04',
    title: 'Translasi (Pergeseran)',
    summary:
      'Memindahkan setiap titik sejauh vektor T(a, b) sehingga (x\', y\') = (x + a, y + b). Ukuran, bentuk, dan orientasi bangun selalu identik.',
    keyPoints: [
      'Komposisi translasi bersifat komutatif: T₁ + T₂ = T₂ + T₁.',
      'Diterapkan pada jalur kepala mesin CNC, printer 3D, dan animasi geser.',
    ],
    targetRoute: 'translasi',
    actionLabel: 'Buka Materi Translasi',
  },
  {
    number: '05',
    title: 'Refleksi (Pencerminan)',
    summary:
      'Memantulkan objek terhadap sumbu-X, sumbu-Y, garis y = x, garis y = -x, titik pusat O(0,0), atau garis x = h dan y = k.',
    keyPoints: [
      'Jarak titik asal ke cermin selalu sama dengan jarak bayangan ke cermin.',
      'Matriks refleksi memiliki determinan -1 karena membalik orientasi urutan titik.',
    ],
    targetRoute: 'refleksi',
    actionLabel: 'Buka Materi Refleksi',
  },
  {
    number: '06',
    title: 'Rotasi (Perputaran)',
    summary:
      'Memutar titik sejauh sudut θ terhadap pusat O(0,0) atau P(a,b). Sudut positif berlawanan jarum jam (CCW), sudut negatif searah jarum jam (CW).',
    keyPoints: [
      'Menggunakan matriks rotasi [cos θ -sin θ ; sin θ cos θ].',
      'Kunci utama kinematika sendi lengan robot dan turbin mekanik.',
    ],
    targetRoute: 'rotasi',
    actionLabel: 'Buka Materi Rotasi',
  },
  {
    number: '07',
    title: 'Dilatasi (Perubahan Ukuran)',
    summary:
      'Mengubah ukuran bangun terhadap pusat P(a, b) dengan faktor skala k: (x\', y\') = (a + k(x-a), b + k(y-b)).',
    keyPoints: [
      'Jika |k| > 1 diperbesar; jika 0 < |k| < 1 diperkecil; jika k < 0 arah berlawanan.',
      'Luas bayangan berubah menjadi k² × Luas bangun asal.',
    ],
    targetRoute: 'dilatasi',
    actionLabel: 'Buka Materi Dilatasi',
  },
  {
    number: '08',
    title: 'Eksplorasi Desain Geometris',
    summary:
      'Menggabungkan simetri putar, pencerminan, pengubinan (tessellation), dan penskalaan untuk menciptakan pola artistik dan arsitektural.',
    keyPoints: [
      'Siswa dapat menggandakan dan mentransformasikan objek berulang kali di Eksperimen Geometris.',
      'Hasil desain dapat diekspor dalam format vektor SVG.',
    ],
    targetRoute: 'eksperimen',
    actionLabel: 'Buka Eksperimen Geometris',
  },
  {
    number: '09',
    title: 'Penerapan STEM',
    summary:
      'Integrasi Sains, Teknologi, Rekayasa, dan Matematika dalam Arsitektur, Desain Grafis, Rekayasa CAD, Robotika, serta Animasi Komputer.',
    keyPoints: [
      'Arsitektur: simetri refleksi & modul berulang jembatan/kubah.',
      'Teknologi & Animasi: perkalian matriks komposisi pada setiap frame grafis.',
    ],
    targetRoute: 'eksperimen',
    actionLabel: 'Lihat Galeri STEM',
  },
  {
    number: '10',
    title: 'Eksperimen Geometri',
    summary:
      'Pengujian hipotesis secara langsung dengan menggeser titik, mengubah parameter, dan membandingkan simulasi lokal dengan applet GeoGebra.',
    keyPoints: [
      'Tersedia Geometry Playground dan 4 slot integrasi GeoGebra dinamis.',
      'Mendorong siswa menemukan pola rumus melalui eksperimen mandiri.',
    ],
    targetRoute: 'playground',
    actionLabel: 'Buka Playground',
  },
  {
    number: '11',
    title: 'Latihan Soal',
    summary:
      'Latihan bertingkat disertai petunjuk penyelesaian dan pembahasan aljabar serta matriks untuk menguatkan keterampilan prosedural.',
    keyPoints: [
      'Tersedia latihan per topik maupun tantangan misi STEM.',
      'Gunakan Kalkulator Transformasi untuk memeriksa hasil perhitungan bertahap.',
    ],
    targetRoute: 'latihan-soal',
    actionLabel: 'Kerjakan Latihan Soal',
  },
  {
    number: '12',
    title: 'Evaluasi Pembelajaran',
    summary:
      'Asesmen pilihan ganda menyeluruh dilengkapi skor per topik, pembahasan, dan jurnal refleksi metakognisi siswa.',
    keyPoints: [
      'Mengukur ketercapaian pemahaman konseptual dan penerapan STEM.',
      'Hasil evaluasi dan jurnal refleksi tersimpan di profil belajar siswa.',
    ],
    targetRoute: 'evaluasi',
    actionLabel: 'Mulai Evaluasi',
  },
];

export default function ModulAjarPage({
  onNavigate,
  onBack,
  isPresentation,
  onTogglePresentation,
}: ModulAjarPageProps) {
  const [deepStage, setDeepStage] = useState<DeepStage>('memahami');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <WorkspaceHeader
        categoryLabel="Kurikulum Kelas XII SMA/SMK · Berbasis STEM & Deep Learning"
        title="Modul Ajar Transformasi Geometri"
        subtitle="Modul pembelajaran sistematis 12 bagian dengan pendekatan Memahami, Mengaplikasi, dan Merefleksi."
        onBack={onBack}
        isPresentation={isPresentation}
        onTogglePresentation={onTogglePresentation}
      />

      {/* Deep Learning 3-Stage Framework */}
      <section className="lab-panel rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" />
              <span>Pendekatan Deep Learning</span>
            </p>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              Alur Belajar Mendalam: Memahami · Mengaplikasi · Merefleksi
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-white/[0.06] rounded-xl border border-slate-200 dark:border-white/10 self-start">
            {(
              [
                { id: 'memahami', label: '1. Memahami' },
                { id: 'mengaplikasi', label: '2. Mengaplikasi' },
                { id: 'merefleksi', label: '3. Merefleksi' },
              ] as { id: DeepStage; label: string }[]
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setDeepStage(s.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  deepStage === s.id
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {deepStage === 'memahami' && (
            <>
              <div className="space-y-1.5 max-w-2xl">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Tahap 1: Memahami Makna Matematis & Invariansi
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Amati bagaimana koordinat titik berubah saat digeser, dicerminkan,
                  diputar, atau diskalakan. Pahami mengapa determinan matriks
                  menentukan perubahan orientasi dan luas bangun.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('koordinat-transformasi')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 rounded-xl whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                <Compass className="w-4 h-4" />
                <span>Eksplorasi Bidang &amp; Transformasi</span>
              </button>
            </>
          )}

          {deepStage === 'mengaplikasi' && (
            <>
              <div className="space-y-1.5 max-w-2xl">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Tahap 2: Mengaplikasi dalam Konteks STEM & Desain
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Terapkan aturan translasi, refleksi, rotasi, dan dilatasi untuk
                  merancang pola arsitektur, lintasan robot, maupun simulasi CAD di
                  Eksperimen Geometris dan Tantangan Matematika.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('eksperimen')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 rounded-xl whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                <Layers className="w-4 h-4" />
                <span>Buka Eksperimen Geometris</span>
              </button>
            </>
          )}

          {deepStage === 'merefleksi' && (
            <>
              <div className="space-y-1.5 max-w-2xl">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Tahap 3: Merefleksi Proses Berpikir & Penguasaan
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Evaluasi capaian belajarmu melalui soal asesmen, lalu dokumentasikan
                  pemahaman inti serta kesulitan yang masih ditemui pada Jurnal
                  Refleksi di Pengaturan Profil.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('profil')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 rounded-xl whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                <BookOpen className="w-4 h-4" />
                <span>Tulis Jurnal Refleksi</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* Systematic 12-Chapter Grid */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Struktur Sistematis Modul Ajar (Bab 01 – 12)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
            Klik tombol pada setiap bab untuk langsung membuka materi atau fitur interaktif terkait.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {MODUL_CHAPTERS.map((ch) => (
            <article
              key={ch.number}
              className="lab-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-blue-400 dark:hover:border-cyan-400/50 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-blue-600 dark:text-cyan-300">
                    Bagian {ch.number}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                </div>

                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {ch.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {ch.summary}
                </p>

                <ul className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-white/10">
                  {ch.keyPoints.map((kp, i) => (
                    <li
                      key={i}
                      className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2"
                    >
                      <span className="text-blue-600 dark:text-cyan-400 font-bold">
                        ·
                      </span>
                      <span>{kp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(ch.targetRoute)}
                className="inline-flex items-center justify-between px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-cyan-200 bg-blue-50 dark:bg-white/[0.06] hover:bg-blue-100 dark:hover:bg-white/12 border border-blue-200 dark:border-white/10 rounded-xl transition-colors"
              >
                <span>{ch.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Penerapan Nyata STEM */}
      <RealWorldStemGallery onNavigate={onNavigate} />
    </div>
  );
}
