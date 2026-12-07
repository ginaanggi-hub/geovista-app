import { useEffect, useState } from 'react';
import { Check, Download, PenTool, Trash2 } from 'lucide-react';
import { ReflectionEntry, TransformType } from '../types/geometry';

const STORAGE_KEY = 'geovista_reflections_v1';

const TOPIC_NAMES: Record<TransformType, string> = {
  translasi: 'Translasi (Pergeseran)',
  refleksi: 'Refleksi (Pencerminan)',
  rotasi: 'Rotasi (Perputaran)',
  dilatasi: 'Dilatasi (Perubahan Ukuran)',
};

interface ReflectionPageProps {
  embedded?: boolean;
}

export default function ReflectionPage({ embedded = false }: ReflectionPageProps) {
  const [entries, setEntries] = useState<ReflectionEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ReflectionEntry[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [ratings, setRatings] = useState<Record<TransformType, number>>({
    translasi: 4,
    refleksi: 4,
    rotasi: 3,
    dilatasi: 4,
  });
  const [understanding, setUnderstanding] = useState('');
  const [experience, setExperience] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [nextPlan, setNextPlan] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore
    }
  }, [entries]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!understanding.trim() && !experience.trim() && !difficulty.trim()) {
      return;
    }

    const newEntry: ReflectionEntry = {
      id: `ref-${Date.now()}`,
      studentName: studentName.trim() || 'Siswa Kelas XII',
      studentClass: studentClass.trim() || 'XII SMA/SMK',
      createdAt: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      ratings: { ...ratings },
      understanding: understanding.trim(),
      experience: experience.trim(),
      difficulty: difficulty.trim(),
      nextPlan: nextPlan.trim(),
    };

    setEntries((prev) => [newEntry, ...prev]);
    setUnderstanding('');
    setExperience('');
    setDifficulty('');
    setNextPlan('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleDownloadTxt = (entry: ReflectionEntry) => {
    const content = [
      'JURNAL REFLEKSI PEMBELAJARAN GEOVISTA',
      '=======================================',
      `Nama Siswa  : ${entry.studentName}`,
      `Kelas       : ${entry.studentClass}`,
      `Tanggal     : ${entry.createdAt}`,
      '',
      'Tingkat Pemahaman Diri (Skala 1-5):',
      `- Translasi : ${entry.ratings.translasi}/5`,
      `- Refleksi  : ${entry.ratings.refleksi}/5`,
      `- Rotasi    : ${entry.ratings.rotasi}/5`,
      `- Dilatasi  : ${entry.ratings.dilatasi}/5`,
      '',
      '1. Pemahaman Konsep:',
      entry.understanding || '-',
      '',
      '2. Pengalaman Belajar & Eksplorasi STEM:',
      entry.experience || '-',
      '',
      '3. Kesulitan yang Dialami:',
      entry.difficulty || '-',
      '',
      '4. Rencana Tindak Lanjut:',
      entry.nextPlan || '-',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `refleksi-${entry.studentName.toLowerCase().replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={
        embedded
          ? 'space-y-6'
          : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8'
      }
    >
      <div>
        <p className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-cyan-400 mb-1">
          Metakognisi & Pendekatan Deep Learning
        </p>
        {embedded ? (
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Jurnal Refleksi Pembelajaran
          </h2>
        ) : (
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
            Refleksi Pembelajaran
          </h1>
        )}
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          Tuliskan pemahaman konseptual, pengalaman selama bereksplorasi di
          Laboratorium Geometri, GeoGebra, Kalkulator, atau Eksperimen
          Geometris, serta kesulitan yang masih kamu temui.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 lab-panel rounded-2xl p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="ref-name"
                className="block text-xs font-semibold text-slate-700 dark:text-cyan-300 mb-1.5"
              >
                Nama Siswa
              </label>
              <input
                id="ref-name"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Masukkan nama lengkap"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-2 focus:outline-blue-500 dark:focus:outline-cyan-400"
              />
            </div>
            <div>
              <label
                htmlFor="ref-class"
                className="block text-xs font-semibold text-slate-700 dark:text-cyan-300 mb-1.5"
              >
                Kelas
              </label>
              <input
                id="ref-class"
                type="text"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                placeholder="Contoh: XII MIPA 1 / XII TKJ"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-2 focus:outline-blue-500 dark:focus:outline-cyan-400"
              />
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10 rounded-xl p-4 space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Penilaian Pemahaman Diri per Materi (Skala 1 – 5)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(Object.keys(TOPIC_NAMES) as TransformType[]).map((topic) => (
                <div key={topic} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {TOPIC_NAMES[topic]}
                    </span>
                    <span className="font-mono font-bold text-blue-600 dark:text-cyan-300 tabular-nums">
                      {ratings[topic]}/5
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={ratings[topic]}
                    onChange={(e) =>
                      setRatings((prev) => ({
                        ...prev,
                        [topic]: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-blue-600 dark:accent-cyan-400"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="ref-understanding"
                className="block text-xs font-semibold text-slate-700 dark:text-cyan-300 mb-1.5"
              >
                1. Pemahaman Konsep Utama
              </label>
              <textarea
                id="ref-understanding"
                rows={3}
                required
                value={understanding}
                onChange={(e) => setUnderstanding(e.target.value)}
                placeholder="Tuliskan konsep penting yang kamu pahami (misal: perbedaan transformasi yang mempertahankan ukuran dan yang mengubah ukuran)..."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-2 focus:outline-blue-500 dark:focus:outline-cyan-400"
              />
            </div>

            <div>
              <label
                htmlFor="ref-experience"
                className="block text-xs font-semibold text-slate-700 dark:text-cyan-300 mb-1.5"
              >
                2. Pengalaman Belajar & Koneksi STEM
              </label>
              <textarea
                id="ref-experience"
                rows={3}
                required
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Ceritakan pengalamanmu mencoba visualisasi 3D, Geometry Playground, GeoGebra, atau Eksperimen Geometris..."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-2 focus:outline-blue-500 dark:focus:outline-cyan-400"
              />
            </div>

            <div>
              <label
                htmlFor="ref-difficulty"
                className="block text-xs font-semibold text-slate-700 dark:text-cyan-300 mb-1.5"
              >
                3. Kesulitan yang Masih Ditemui
              </label>
              <textarea
                id="ref-difficulty"
                rows={3}
                required
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                placeholder="Bagian mana yang masih membingungkan (misal: rotasi dengan pusat P(a, b) atau dilatasi skala negatif)?"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-2 focus:outline-blue-500 dark:focus:outline-cyan-400"
              />
            </div>

            <div>
              <label
                htmlFor="ref-next"
                className="block text-xs font-semibold text-slate-700 dark:text-cyan-300 mb-1.5"
              >
                4. Rencana Belajar Berikutnya (Opsional)
              </label>
              <input
                id="ref-next"
                type="text"
                value={nextPlan}
                onChange={(e) => setNextPlan(e.target.value)}
                placeholder="Misal: berlatih 5 soal komposisi transformasi di kalkulator..."
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-2 focus:outline-blue-500 dark:focus:outline-cyan-400"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 rounded-xl transition-all"
            >
              <PenTool className="w-4 h-4" />
              <span>Simpan Refleksi</span>
            </button>

            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                <Check className="w-4 h-4" />
                <span>Refleksi berhasil disimpan!</span>
              </span>
            )}
          </div>
        </form>

        <aside className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Jurnal Refleksi Tersimpan
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {entries.length} catatan
            </span>
          </div>

          {entries.length === 0 ? (
            <div className="lab-panel rounded-2xl p-6 text-sm text-slate-500 dark:text-slate-400">
              Belum ada catatan refleksi tersimpan. Isi formulir di samping untuk
              menyimpan refleksi belajarmu dan mengunduhnya sebagai laporan
              belajar.
            </div>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <article
                  key={entry.id}
                  className="lab-panel rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {entry.studentName}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {entry.studentClass} · {entry.createdAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDownloadTxt(entry)}
                        title="Unduh catatan (.txt)"
                        className="p-1.5 text-slate-500 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-300 rounded-md hover:bg-slate-100 dark:hover:bg-white/10"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(entry.id)}
                        title="Hapus catatan"
                        className="p-1.5 text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 rounded-md hover:bg-slate-100 dark:hover:bg-white/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 text-[11px] font-mono text-center bg-slate-50 dark:bg-[#060D21] p-2 rounded-xl border border-slate-200 dark:border-white/10 text-blue-700 dark:text-cyan-300 tabular-nums">
                    <div>Tr: {entry.ratings.translasi}/5</div>
                    <div>Rf: {entry.ratings.refleksi}/5</div>
                    <div>Rt: {entry.ratings.rotasi}/5</div>
                    <div>Dl: {entry.ratings.dilatasi}/5</div>
                  </div>

                  <div className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    <p>
                      <strong className="text-slate-900 dark:text-white">
                        Pemahaman:{' '}
                      </strong>
                      {entry.understanding}
                    </p>
                    <p>
                      <strong className="text-slate-900 dark:text-white">
                        Pengalaman:{' '}
                      </strong>
                      {entry.experience}
                    </p>
                    <p>
                      <strong className="text-slate-900 dark:text-white">
                        Kesulitan:{' '}
                      </strong>
                      {entry.difficulty}
                    </p>
                    {entry.nextPlan && (
                      <p>
                        <strong className="text-slate-900 dark:text-white">
                          Rencana:{' '}
                        </strong>
                        {entry.nextPlan}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
