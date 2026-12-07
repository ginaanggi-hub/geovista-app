import { PageRoute } from '../types/geometry';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-purple-200/70 dark:border-slate-800 bg-[#FFF9F2]/90 dark:bg-[#14171F]/95 text-[#4B4478] dark:text-slate-300 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <p>
          © {new Date().getFullYear()} <strong className="text-[#262250] dark:text-white">GEOVISTA</strong> ·
          Platform Eksplorasi Transformasi Geometri Kelas XII SMA/SMK
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('cover')}
            className="hover:text-pink-600 dark:hover:text-pink-300 transition-colors font-semibold"
          >
            Cover
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="hover:text-pink-600 dark:hover:text-pink-300 transition-colors font-semibold"
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => onNavigate('modul-materi')}
            className="hover:text-pink-600 dark:hover:text-pink-300 transition-colors font-semibold"
          >
            Modul Materi
          </button>
          <button
            type="button"
            onClick={() => onNavigate('koordinat-transformasi')}
            className="hover:text-pink-600 dark:hover:text-pink-300 transition-colors font-semibold"
          >
            Bidang Koordinat &amp; Transformasi
          </button>
          <button
            type="button"
            onClick={() => onNavigate('modul-ajar')}
            className="hover:text-pink-600 dark:hover:text-pink-300 transition-colors font-semibold"
          >
            Modul Ajar
          </button>
          <button
            type="button"
            onClick={() => onNavigate('evaluasi')}
            className="hover:text-pink-600 dark:hover:text-pink-300 transition-colors font-semibold"
          >
            Evaluasi
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profil')}
            className="hover:text-pink-600 dark:hover:text-pink-300 transition-colors font-semibold"
          >
            Refleksi & Profil
          </button>
        </div>
      </div>
    </footer>
  );
}
