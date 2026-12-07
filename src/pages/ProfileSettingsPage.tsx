import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Bookmark,
  Camera,
  Check,
  CheckCircle2,
  Circle,
  ClipboardList,
  Lock,
  Moon,
  RotateCcw,
  School,
  SlidersHorizontal,
  Star,
  Sun,
  Target,
  Trash2,
  Trophy,
  Upload,
  User,
  UserCog,
  X,
} from 'lucide-react';
import WorkspaceHeader from '../components/WorkspaceHeader';
import { BADGES_DATA } from '../data/badgesData';
import { MATERIALS_DATA } from '../data/materialsData';
import ReflectionPage from './ReflectionPage';
import {
  PageRoute,
  SavedExperiment,
  StudentProfile,
  ThemeMode,
  TransformType,
} from '../types/geometry';
import { getStudentLevelInfo } from '../utils/levelSystem';
import {
  buildStudentClassSummary,
  formatStudentIdentitySubtitle,
} from '../utils/profileDisplay';

interface ProfileSettingsPageProps {
  profile: StudentProfile;
  onUpdateProfile: (next: StudentProfile) => boolean;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  completedTopics: TransformType[];
  completedMissions: string[];
  solvedPractices: string[];
  bestEvalScore: number | null;
  overallProgressPct: number;
  xp: number;
  unlockedBadges: string[];
  savedExperiments: SavedExperiment[];
  onDeleteExperiment: (id: string) => void;
  onNavigate: (route: PageRoute) => void;
  onResetProgress: () => void;
  onBack: () => void;
  isPresentation: boolean;
  onTogglePresentation: () => void;
}

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const AVATAR_EXPORT_SIZE = 256;

function drawFramedAvatar(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  zoom: number,
  offsetX: number,
  offsetY: number
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const size = AVATAR_EXPORT_SIZE;
  canvas.width = size;
  canvas.height = size;
  ctx.clearRect(0, 0, size, size);

  const baseScale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
  const drawW = img.naturalWidth * baseScale * zoom;
  const drawH = img.naturalHeight * baseScale * zoom;

  const maxShiftX = Math.max(0, (drawW - size) / 2);
  const maxShiftY = Math.max(0, (drawH - size) / 2);

  const dx = (size - drawW) / 2 + (offsetX / 100) * maxShiftX;
  const dy = (size - drawH) / 2 + (offsetY / 100) * maxShiftY;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

export default function ProfileSettingsPage({
  profile,
  onUpdateProfile,
  theme,
  onChangeTheme,
  completedTopics,
  completedMissions,
  solvedPractices,
  bestEvalScore,
  overallProgressPct,
  xp,
  unlockedBadges,
  savedExperiments,
  onDeleteExperiment,
  onNavigate,
  onResetProgress,
  onBack,
  isPresentation,
  onTogglePresentation,
}: ProfileSettingsPageProps) {
  const materialPct = Math.round((completedTopics.length / 4) * 100);
  const levelInfo = getStudentLevelInfo(xp);
  const [draft, setDraft] = useState<StudentProfile>(profile);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Photo upload & framing state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);

  const [pendingPhotoSrc, setPendingPhotoSrc] = useState<string | null>(null);
  const [photoZoom, setPhotoZoom] = useState(1);
  const [photoOffsetX, setPhotoOffsetX] = useState(0);
  const [photoOffsetY, setPhotoOffsetY] = useState(0);
  const [photoReady, setPhotoReady] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Load pending image into HTMLImageElement and render WYSIWYG canvas preview
  useEffect(() => {
    if (!pendingPhotoSrc) {
      loadedImageRef.current = null;
      setPhotoReady(false);
      return;
    }

    const img = new Image();
    img.onload = () => {
      loadedImageRef.current = img;
      setPhotoReady(true);
      if (previewCanvasRef.current) {
        drawFramedAvatar(
          previewCanvasRef.current,
          img,
          photoZoom,
          photoOffsetX,
          photoOffsetY
        );
      }
    };
    img.onerror = () => {
      setPendingPhotoSrc(null);
      showToast('error', 'Gambar tidak dapat dimuat. Silakan pilih file lain.');
    };
    img.src = pendingPhotoSrc;
  }, [pendingPhotoSrc]);

  useEffect(() => {
    if (!photoReady || !loadedImageRef.current || !previewCanvasRef.current) {
      return;
    }
    drawFramedAvatar(
      previewCanvasRef.current,
      loadedImageRef.current,
      photoZoom,
      photoOffsetX,
      photoOffsetY
    );
  }, [photoReady, photoZoom, photoOffsetX, photoOffsetY]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const isValidType =
      ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase()) ||
      ['jpg', 'jpeg', 'png', 'webp'].includes(ext);

    if (!isValidType) {
      showToast(
        'error',
        'Format foto tidak didukung. Gunakan file JPG, JPEG, PNG, atau WebP.'
      );
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      showToast(
        'error',
        'Ukuran file terlalu besar. Pilih foto berukuran maksimal 5 MB.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoZoom(1);
        setPhotoOffsetX(0);
        setPhotoOffsetY(0);
        setPendingPhotoSrc(reader.result);
      }
    };
    reader.onerror = () => {
      showToast('error', 'Terjadi kesalahan saat membaca file gambar.');
    };
    reader.readAsDataURL(file);
  };

  const handleSavePhoto = () => {
    if (!loadedImageRef.current) return;
    try {
      const exportCanvas = document.createElement('canvas');
      drawFramedAvatar(
        exportCanvas,
        loadedImageRef.current,
        photoZoom,
        photoOffsetX,
        photoOffsetY
      );
      let dataUrl = exportCanvas.toDataURL('image/webp', 0.86);
      if (!dataUrl.startsWith('data:image/webp')) {
        dataUrl = exportCanvas.toDataURL('image/jpeg', 0.86);
      }

      const nextProfile: StudentProfile = {
        ...draft,
        avatarUrl: dataUrl,
      };
      const saved = onUpdateProfile(nextProfile);
      if (saved) {
        setDraft(nextProfile);
        setPendingPhotoSrc(null);
        showToast('success', 'Foto berhasil diperbarui');
      } else {
        showToast('error', 'Terjadi kesalahan saat menyimpan');
      }
    } catch {
      showToast('error', 'Terjadi kesalahan saat menyimpan');
    }
  };

  const handleRemovePhoto = () => {
    const nextProfile: StudentProfile = {
      ...draft,
      avatarUrl: '',
    };
    const saved = onUpdateProfile(nextProfile);
    if (saved) {
      setDraft(nextProfile);
      setPendingPhotoSrc(null);
      showToast('success', 'Foto berhasil dihapus');
    } else {
      showToast('error', 'Terjadi kesalahan saat menyimpan');
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = draft.name.trim();
    if (!cleanedName) {
      showToast('error', 'Nama lengkap tidak boleh kosong.');
      return;
    }

    const trimmedGrade = draft.gradeClass?.trim() ?? '';
    const trimmedMajor = draft.major?.trim() ?? '';

    const nextProfile: StudentProfile = {
      ...draft,
      name: cleanedName,
      nickname: draft.nickname?.trim() || '',
      gradeClass: trimmedGrade,
      major: trimmedMajor,
      studentClass: buildStudentClassSummary(trimmedGrade, trimmedMajor),
      school: draft.school.trim(),
      learningGoal: draft.learningGoal.trim(),
      bio: draft.bio?.trim() || '',
    };

    const saved = onUpdateProfile(nextProfile);
    if (saved) {
      setDraft(nextProfile);
      showToast('success', 'Profil berhasil disimpan');
    } else {
      showToast('error', 'Terjadi kesalahan saat menyimpan');
    }
  };

  const displayName = draft.name.trim() || 'Siswa SMA/SMK';
  const displayNickname = draft.nickname?.trim();
  const displayIdentitySubtitle = formatStudentIdentitySubtitle(draft);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <WorkspaceHeader
        categoryLabel="Pengaturan · Progres Belajar, Tema & Profil"
        title="Pengaturan"
        subtitle="Pantau progres belajar (Materi & Tantangan), ganti tema tampilan, reset progres, serta kelola profil dan refleksi pembelajaran."
        onBack={onBack}
        isPresentation={isPresentation}
        onTogglePresentation={onTogglePresentation}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border text-sm font-medium transition-all ${
            toast.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-400/30 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/35 border-rose-200 dark:border-rose-400/30 text-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
            className="p-1 rounded-lg opacity-70 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TUGAS TAMBAHAN: Progres Belajar (Dipindahkan dari Sidebar ke Menu Pengaturan) */}
      <section className="lab-panel rounded-[20px] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-[#D1FAE5] dark:bg-emerald-500/20 border border-[#6EE7B7] dark:border-emerald-400/30 text-[#065F46] dark:text-emerald-200 flex items-center justify-center shrink-0">
              <ClipboardList className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[#1E1B4B] dark:text-white">
                Progres Belajar Siswa
              </h2>
              <p className="text-xs text-[#5B528F] dark:text-purple-200">
                Ringkasan penyelesaian materi, tantangan matematika, latihan soal, dan skor evaluasi
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-2xl border text-xs font-extrabold bg-gradient-to-r ${levelInfo.badgeGradient}`}
            >
              {levelInfo.shortLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-2xl bg-[#FEF9C3] dark:bg-amber-500/20 border border-[#FDE68A] dark:border-amber-400/35 font-mono text-xs sm:text-sm font-extrabold text-[#92400E] dark:text-amber-200 tabular-nums">
              <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#FBBF24]" />
              <span>XP: {xp}</span>
            </span>
            <span className="font-mono text-xl font-bold text-[#DB2777] dark:text-pink-300 tabular-nums">
              {overallProgressPct}%
            </span>
          </div>
        </div>

        {/* Pastel Progress Bar */}
        <div className="w-full h-3 rounded-full bg-purple-100 dark:bg-white/10 overflow-hidden border border-purple-200/70 dark:border-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#6EE7B7] via-[#7DD3FC] to-[#F9A8D4] transition-all duration-300 rounded-full"
            style={{ width: `${overallProgressPct}%` }}
          />
        </div>

        {/* Summary Cards: Materi & Tantangan + Latihan & Evaluasi */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="rounded-2xl bg-[#ECFEFF] dark:bg-white/[0.05] border border-sky-200/80 dark:border-white/10 p-3.5 space-y-1">
            <span className="text-[#5B528F] dark:text-purple-300 font-semibold block">
              Materi Selesai
            </span>
            <span className="font-mono text-base sm:text-lg font-bold text-[#1E1B4B] dark:text-white tabular-nums block">
              {completedTopics.length}/4 ({materialPct}%)
            </span>
          </div>

          <div className="rounded-2xl bg-[#FCE7F3]/80 dark:bg-white/[0.05] border border-pink-200/80 dark:border-white/10 p-3.5 space-y-1">
            <span className="text-[#5B528F] dark:text-purple-300 font-semibold block">
              Tantangan
            </span>
            <span className="font-mono text-base sm:text-lg font-bold text-[#BE185D] dark:text-pink-300 tabular-nums block flex items-center gap-1.5">
              <Trophy className="w-4 h-4 shrink-0" />
              <span>{completedMissions.length}/4 misi</span>
            </span>
          </div>

          <div className="rounded-2xl bg-[#EFFBF5] dark:bg-white/[0.05] border border-emerald-200/80 dark:border-white/10 p-3.5 space-y-1">
            <span className="text-[#5B528F] dark:text-purple-300 font-semibold block">
              Latihan Terjawab
            </span>
            <span className="font-mono text-base sm:text-lg font-bold text-[#065F46] dark:text-emerald-300 tabular-nums block">
              {solvedPractices.length} soal
            </span>
          </div>

          <div className="rounded-2xl bg-[#FFF7ED] dark:bg-white/[0.05] border border-orange-200/80 dark:border-white/10 p-3.5 space-y-1">
            <span className="text-[#5B528F] dark:text-purple-300 font-semibold block">
              Skor Evaluasi Terbaik
            </span>
            <span className="font-mono text-base sm:text-lg font-bold text-[#9A3412] dark:text-orange-300 tabular-nums block flex items-center gap-1.5">
              <Award className="w-4 h-4 shrink-0" />
              <span>{bestEvalScore !== null ? `${bestEvalScore}%` : 'Belum ada'}</span>
            </span>
          </div>
        </div>

        {/* Status 4 Materi Transformasi */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {MATERIALS_DATA.map((mat) => {
            const done = completedTopics.includes(mat.id);
            return (
              <button
                key={mat.id}
                type="button"
                onClick={() => onNavigate(mat.id)}
                className="pastel-bouncy flex items-center justify-between gap-2 p-3 rounded-2xl bg-[#FFF9F2] dark:bg-[#16132B] border border-purple-200/80 dark:border-white/10 hover:border-pink-300 text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[#1E1B4B] dark:text-white block truncate">
                      {mat.title.split(' (')[0]}
                    </span>
                    <span className="text-[11px] text-[#5B528F] dark:text-purple-300 block truncate">
                      {done ? 'Selesai' : 'Belum selesai'}
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#DB2777] dark:text-pink-300 shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Koleksi Lencana Gamifikasi */}
        <div className="pt-3 border-t border-purple-200/70 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#1E1B4B] dark:text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#DB2777] dark:text-pink-300" />
              <span>Koleksi Lencana Pencapaian</span>
            </h3>
            <span className="font-mono text-xs font-bold text-[#6D28D9] dark:text-purple-300 tabular-nums">
              {unlockedBadges.length}/{BADGES_DATA.length} terbuka
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {BADGES_DATA.map((badge) => {
              const isUnlocked = unlockedBadges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl p-3 border transition-all space-y-1.5 ${
                    isUnlocked
                      ? `${badge.accentBg} ${badge.accentBorder} shadow-xs`
                      : 'bg-slate-100/80 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/10 opacity-70 grayscale'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center border ${
                        isUnlocked
                          ? 'bg-white/85 dark:bg-white/15 border-white/60'
                          : 'bg-slate-200 dark:bg-white/10 border-slate-300/60'
                      }`}
                    >
                      {isUnlocked ? (
                        <Award className={`w-4 h-4 ${badge.accentText}`} />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                      )}
                    </span>
                    <span
                      className={`text-[10px] font-bold ${
                        isUnlocked
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {isUnlocked ? 'Terbuka' : 'Terkunci'}
                    </span>
                  </div>
                  <p
                    className={`text-xs font-bold leading-snug ${
                      isUnlocked
                        ? badge.accentText
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {badge.title}
                  </p>
                  <p className="text-[11px] text-[#5B528F] dark:text-purple-200/80 leading-snug">
                    {badge.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Two-Column Modern Card Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Section 1: Identitas Siswa & Foto Profil */}
        <section className="lg:col-span-7 lab-panel rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <UserCog className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
              <span>Identitas Siswa</span>
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Tersimpan otomatis di perangkat
            </span>
          </div>

          {/* Foto Profil Area */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              {/* Avatar Frame */}
              <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-2 border-blue-200 dark:border-cyan-400/35 bg-gradient-to-br from-blue-50 via-indigo-50 to-violet-50 dark:from-[#0C1D42] dark:to-[#1B144A] flex items-center justify-center shrink-0 shadow-xs">
                {draft.avatarUrl ? (
                  <img
                    src={draft.avatarUrl}
                    alt={`Foto profil ${displayName}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-blue-600/80 dark:text-cyan-300/80">
                    <User className="w-11 h-11" strokeWidth={1.6} />
                    <span className="text-[10px] font-semibold mt-1 tracking-wide uppercase opacity-75">
                      Foto Profil
                    </span>
                  </div>
                )}
              </div>

              {/* Photo Actions */}
              <div className="flex-1 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                    <span>Foto Profil Siswa</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Unggah foto berformat JPG, JPEG, PNG, atau WebP (maks. 5 MB).
                    Anda dapat mengatur posisi dan perbesaran foto sebelum
                    disimpan.
                  </p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 rounded-xl transition-all"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{draft.avatarUrl ? 'Ganti Foto' : 'Unggah Foto'}</span>
                  </button>

                  {draft.avatarUrl && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-400/25 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-950/50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus Foto</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Interactive Pre-Save Photo Position & Zoom Editor */}
            {pendingPhotoSrc && (
              <div className="mt-5 pt-5 border-t border-slate-200 dark:border-white/10 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <SlidersHorizontal className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                    <span>Pratinjau & Atur Posisi Foto</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoZoom(1);
                      setPhotoOffsetX(0);
                      setPhotoOffsetY(0);
                    }}
                    className="text-xs font-semibold text-blue-600 dark:text-cyan-300 hover:underline"
                  >
                    Reset Posisi
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-5">
                  <div className="shrink-0">
                    <canvas
                      ref={previewCanvasRef}
                      className="w-36 h-36 rounded-2xl border-2 border-blue-500/40 dark:border-cyan-400/50 bg-slate-200 dark:bg-slate-900 shadow-sm"
                    />
                    <span className="block text-[11px] text-center text-slate-500 dark:text-slate-400 mt-1.5">
                      Hasil kotak proporsional 1:1
                    </span>
                  </div>

                  <div className="flex-1 w-full space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <label
                          htmlFor="avatar-zoom"
                          className="font-semibold text-slate-700 dark:text-slate-200"
                        >
                          Perbesaran (Zoom)
                        </label>
                        <span className="font-mono text-slate-500 dark:text-cyan-300 tabular-nums">
                          {photoZoom.toFixed(2)}x
                        </span>
                      </div>
                      <input
                        id="avatar-zoom"
                        type="range"
                        min={1}
                        max={2.5}
                        step={0.05}
                        value={photoZoom}
                        onChange={(e) => setPhotoZoom(Number(e.target.value))}
                        className="w-full accent-blue-600 dark:accent-cyan-400"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <label
                          htmlFor="avatar-offset-x"
                          className="font-semibold text-slate-700 dark:text-slate-200"
                        >
                          Geser Horizontal
                        </label>
                        <span className="font-mono text-slate-500 dark:text-cyan-300 tabular-nums">
                          {photoOffsetX}%
                        </span>
                      </div>
                      <input
                        id="avatar-offset-x"
                        type="range"
                        min={-100}
                        max={100}
                        step={2}
                        value={photoOffsetX}
                        onChange={(e) =>
                          setPhotoOffsetX(Number(e.target.value))
                        }
                        className="w-full accent-blue-600 dark:accent-cyan-400"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <label
                          htmlFor="avatar-offset-y"
                          className="font-semibold text-slate-700 dark:text-slate-200"
                        >
                          Geser Vertikal
                        </label>
                        <span className="font-mono text-slate-500 dark:text-cyan-300 tabular-nums">
                          {photoOffsetY}%
                        </span>
                      </div>
                      <input
                        id="avatar-offset-y"
                        type="range"
                        min={-100}
                        max={100}
                        step={2}
                        value={photoOffsetY}
                        onChange={(e) =>
                          setPhotoOffsetY(Number(e.target.value))
                        }
                        className="w-full accent-blue-600 dark:accent-cyan-400"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={handleSavePhoto}
                        disabled={!photoReady}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 disabled:opacity-50 rounded-xl transition-all"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Simpan Foto</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingPhotoSrc(null)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/15 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                      >
                        <span>Batal</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Student Identity Form */}
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="profile-fullname"
                  className="block text-xs font-semibold text-slate-700 dark:text-cyan-300 mb-1.5"
                >
                  Nama Lengkap
                </label>
                <input
                  id="profile-fullname"
                  type="text"
                  required
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="Contoh: Nadia Putri Maharani"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:focus:ring-cyan-400/40"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-nickname"
                  className="block text-xs font-semibold text-slate-700 dark:text-cyan-300 mb-1.5"
                >
                  Nama Panggilan{' '}
                  <span className="font-normal text-slate-400">(opsional)</span>
                </label>
                <input
                  id="profile-nickname"
                  type="text"
                  value={draft.nickname ?? ''}
                  onChange={(e) =>
                    setDraft({ ...draft, nickname: e.target.value })
                  }
                  placeholder="Contoh: Nadia"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:focus:ring-cyan-400/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="profile-grade-class"
                  className="block text-xs font-semibold text-slate-700 dark:text-cyan-300 mb-1.5"
                >
                  Kelas{' '}
                  <span className="font-normal text-slate-400">(opsional)</span>
                </label>
                <input
                  id="profile-grade-class"
                  type="text"
                  value={draft.gradeClass ?? ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      gradeClass: e.target.value,
                      studentClass: buildStudentClassSummary(
                        e.target.value,
                        draft.major
                      ),
                    })
                  }
                  placeholder="Contoh: XII"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:focus:ring-cyan-400/40"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-major"
                  className="block text-xs font-semibold text-slate-700 dark:text-cyan-300 mb-1.5"
                >
                  Jurusan{' '}
                  <span className="font-normal text-slate-400">(opsional)</span>
                </label>
                <input
                  id="profile-major"
                  type="text"
                  value={draft.major ?? ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      major: e.target.value,
                      studentClass: buildStudentClassSummary(
                        draft.gradeClass,
                        e.target.value
                      ),
                    })
                  }
                  placeholder="Contoh: MIPA"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:focus:ring-cyan-400/40"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-school"
                className="block text-xs font-semibold text-slate-700 dark:text-cyan-300 mb-1.5"
              >
                Nama Sekolah
              </label>
              <input
                id="profile-school"
                type="text"
                value={draft.school}
                onChange={(e) => setDraft({ ...draft, school: e.target.value })}
                placeholder="Contoh: SMA Negeri 1 Pacitan"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:focus:ring-cyan-400/40"
              />
            </div>

            <div>
              <label
                htmlFor="profile-goal"
                className="block text-xs font-semibold text-slate-700 dark:text-cyan-300 mb-1.5"
              >
                Target Belajar
              </label>
              <input
                id="profile-goal"
                type="text"
                value={draft.learningGoal}
                onChange={(e) =>
                  setDraft({ ...draft, learningGoal: e.target.value })
                }
                placeholder="Contoh: Menguasai Transformasi Geometri dan Matriks STEM"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:focus:ring-cyan-400/40"
              />
            </div>

            <div>
              <label
                htmlFor="profile-bio"
                className="block text-xs font-semibold text-slate-700 dark:text-cyan-300 mb-1.5"
              >
                Deskripsi Singkat Siswa{' '}
                <span className="font-normal text-slate-400">(opsional)</span>
              </label>
              <textarea
                id="profile-bio"
                rows={2}
                value={draft.bio ?? ''}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                placeholder="Contoh: Tertarik pada desain arsitektur dan simulasi koordinat 2D/3D."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/15 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:focus:ring-cyan-400/40 resize-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:brightness-110 rounded-xl transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Simpan Perubahan</span>
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-400/25 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-950/50 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Semua Progres</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-400/30 px-3 py-1.5 rounded-xl">
                  <span className="text-xs font-semibold text-rose-700 dark:text-rose-200">
                    Reset progres belajar?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                      showToast('success', 'Progres belajar berhasil direset');
                    }}
                    className="px-2.5 py-1 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
                  >
                    Ya, Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:underline"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </form>
        </section>

        {/* Section 2: Live Student Profile Card Preview, Tampilan Area Kerja, & Eksperimen Tersimpan */}
        <div className="lg:col-span-5 space-y-6">
          {/* Live Student Profile Card Preview */}
          <section className="lab-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Pratinjau Kartu Profil Siswa
              </h2>
              <span className="text-[11px] font-semibold text-blue-600 dark:text-cyan-300">
                Sinkron dengan Navbar
              </span>
            </div>

            <div className="rounded-2xl p-5 bg-gradient-to-br from-[#0B1736] via-[#102454] to-[#261860] text-white border border-white/10 space-y-4 shadow-md">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-cyan-400/50 bg-white/10 flex items-center justify-center shrink-0">
                  {draft.avatarUrl ? (
                    <img
                      src={draft.avatarUrl}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-8 h-8 text-cyan-200" strokeWidth={1.6} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-display text-base font-bold text-white truncate">
                    {displayName}
                  </p>
                  {displayNickname && (
                    <p className="text-xs text-cyan-300 truncate">
                      Panggilan: {displayNickname}
                    </p>
                  )}
                  <p className="text-xs text-slate-200/90 mt-0.5 truncate">
                    {displayIdentitySubtitle}
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-white/15 text-xs">
                <div className="flex items-start gap-2 text-slate-200">
                  <School className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                  <span className="leading-snug">
                    {draft.school.trim() || 'Nama sekolah belum diisi'}
                  </span>
                </div>
                <div className="flex items-start gap-2 text-slate-200">
                  <Target className="w-4 h-4 text-violet-300 shrink-0 mt-0.5" />
                  <span className="leading-snug">
                    {draft.learningGoal.trim() ||
                      'Menguasai Transformasi Geometri'}
                  </span>
                </div>
                {draft.bio?.trim() && (
                  <p className="text-xs text-slate-300/90 pt-1 leading-relaxed">
                    {draft.bio.trim()}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Tampilan Area Kerja */}
          <section className="lab-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Tampilan Area Kerja
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onChangeTheme('light')}
                className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-colors ${
                  theme === 'light'
                    ? 'bg-blue-50 border-blue-500 text-blue-900 font-semibold'
                    : 'bg-slate-50 dark:bg-[#060D21] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Sun className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                  <span className="block text-sm font-bold">Mode Terang</span>
                  <span className="text-xs opacity-75">
                    Kanvas putih bersih & kontras akademis
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onChangeTheme('dark')}
                className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-colors ${
                  theme === 'dark'
                    ? 'bg-violet-600/25 border-violet-400 text-white font-semibold'
                    : 'bg-slate-50 dark:bg-[#060D21] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Moon className="w-5 h-5 text-violet-400 shrink-0" />
                <div>
                  <span className="block text-sm font-bold">Mode Gelap</span>
                  <span className="text-xs opacity-75">
                    Tema navy futuristik nyaman di ruang redup
                  </span>
                </div>
              </button>
            </div>
          </section>

          {/* Eksperimen Tersimpan */}
          <section className="lab-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                <span>Eksperimen Tersimpan</span>
              </h2>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {savedExperiments.length} catatan
              </span>
            </div>

            {savedExperiments.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Belum ada eksperimen tersimpan. Tekan tombol{' '}
                <strong>Simpan</strong> di halaman Bidang Koordinat, Geometri &
                Transformasi, atau Materi untuk menyimpan konfigurasi.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {savedExperiments.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#060D21] border border-slate-200 dark:border-white/10"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate(exp.route)}
                      className="text-left min-w-0 flex-1"
                    >
                      <span className="text-sm font-semibold text-slate-900 dark:text-white block truncate hover:text-blue-600 dark:hover:text-cyan-300">
                        {exp.title}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">
                        {exp.summary} · {exp.savedAt}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteExperiment(exp.id)}
                      aria-label={`Hapus ${exp.title}`}
                      className="p-1.5 text-slate-400 hover:text-rose-500 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Embedded Learning Reflection Journal */}
      <div className="pt-4 border-t border-slate-200 dark:border-white/10">
        <ReflectionPage embedded />
      </div>
    </div>
  );
}
