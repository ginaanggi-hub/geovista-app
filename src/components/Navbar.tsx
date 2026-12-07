import { useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Grid,
  Lock,
  Menu,
  Moon,
  PanelLeftOpen,
  Star,
  Sun,
  User,
} from 'lucide-react';
import { BADGES_DATA } from '../data/badgesData';
import { PageRoute, StudentProfile, ThemeMode } from '../types/geometry';
import { getStudentLevelInfo } from '../utils/levelSystem';
import { formatStudentIdentitySubtitle } from '../utils/profileDisplay';

interface NavbarProps {
  activePage: PageRoute;
  activeTitle: string;
  activeGroup: string;
  onNavigate: (page: PageRoute) => void;
  onOpenMobileSidebar: () => void;
  sidebarCollapsed: boolean;
  onExpandSidebar: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  profile: StudentProfile;
  xp: number;
  unlockedBadges: string[];
}

export function GeoVistaLogo({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        width="36"
        height="36"
        rx="12"
        fill="#FFF5EA"
        stroke="#C4B5FD"
        strokeWidth="1.5"
      />
      <path
        d="M8 25L18 9L28 25H8Z"
        fill="#A7F3D0"
        fillOpacity="0.55"
        stroke="#059669"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeDasharray="2.5 2.5"
      />
      <path
        d="M11.5 25L19.5 11.5L27 25H11.5Z"
        fill="#FBCFE8"
        stroke="#DB2777"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Cute kawaii eyes on the triangle */}
      <circle cx="17.2" cy="19.6" r="1.2" fill="#1E1B4B" />
      <circle cx="21.4" cy="19.6" r="1.2" fill="#1E1B4B" />
      <path
        d="M18.2 21.7C18.8 22.3 19.8 22.3 20.4 21.7"
        stroke="#1E1B4B"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle
        cx="19.5"
        cy="11.5"
        r="1.8"
        fill="#FFFFFF"
        stroke="#DB2777"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export default function Navbar({
  activePage,
  activeTitle,
  activeGroup,
  onNavigate,
  onOpenMobileSidebar,
  sidebarCollapsed,
  onExpandSidebar,
  theme,
  onToggleTheme,
  profile,
  xp,
  unlockedBadges,
}: NavbarProps) {
  const [badgeMenuOpen, setBadgeMenuOpen] = useState(false);
  const badgePopoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!badgeMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        badgePopoverRef.current &&
        !badgePopoverRef.current.contains(e.target as Node)
      ) {
        setBadgeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [badgeMenuOpen]);

  const masterTranslasiUnlocked = unlockedBadges.includes('master-translasi');
  const levelInfo = getStudentLevelInfo(xp);

  return (
    <header className="sticky top-0 z-20 h-14 sm:h-16 bg-[#FFFDF9]/92 dark:bg-[#14171F]/95 backdrop-blur-md border-b border-purple-200/70 dark:border-slate-800 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 transition-colors duration-200">
      {/* Left: Mobile Drawer / Expand Trigger + Breadcrumb */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Buka menu sidebar"
          className="pastel-bouncy lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-[20px] border border-purple-200 dark:border-white/15 bg-[#F3EEFF]/60 dark:bg-white/5 text-[#262250] dark:text-purple-100 hover:bg-[#EDE9FE] dark:hover:bg-white/10 shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        {sidebarCollapsed && (
          <button
            type="button"
            onClick={onExpandSidebar}
            title="Perluas Sidebar"
            aria-label="Perluas Sidebar"
            className="pastel-bouncy hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-[20px] border border-purple-200 dark:border-white/15 bg-[#F3EEFF]/60 dark:bg-white/5 text-[#262250] dark:text-purple-100 hover:bg-[#EDE9FE] dark:hover:bg-white/10 shrink-0"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm min-w-0 truncate">
          <button
            type="button"
            onClick={() => onNavigate('cover')}
            className="inline-flex items-center gap-1.5 font-display font-bold text-[#262250] dark:text-white hover:text-pink-600 dark:hover:text-pink-300 transition-colors shrink-0"
          >
            <GeoVistaLogo className="w-6 h-6 lg:hidden shrink-0" />
            <span>GEOVISTA</span>
          </button>
          <span className="text-purple-300 dark:text-purple-500">/</span>
          <span className="hidden md:inline text-[#5B528F] dark:text-purple-300 truncate">
            {activeGroup}
          </span>
          <span className="hidden md:inline text-purple-300 dark:text-purple-500">
            /
          </span>
          <span className="font-bold text-pink-600 dark:text-pink-300 truncate">
            {activeTitle}
          </span>
        </div>
      </div>

      {/* Right: Quick Workspace Actions + Gamification XP & Lencana */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {activePage === 'cover' ? (
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="pastel-bouncy hidden xl:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#1E1B4B] bg-gradient-to-r from-[#A7F3D0] via-[#BAE6FD] to-[#FBCFE8] hover:brightness-102 border border-[#86EFAC] rounded-[20px] whitespace-nowrap shrink-0 shadow-[0_6px_16px_-6px_rgba(16,185,129,0.28)]"
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Beranda Dashboard</span>
          </button>
        ) : (
          activePage !== 'koordinat-transformasi' && (
            <button
              type="button"
              onClick={() => onNavigate('koordinat-transformasi')}
              className="pastel-bouncy hidden xl:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#1E1B4B] bg-gradient-to-r from-[#A7F3D0] via-[#BAE6FD] to-[#FBCFE8] hover:brightness-102 border border-[#86EFAC] rounded-[20px] whitespace-nowrap shrink-0 shadow-[0_6px_16px_-6px_rgba(16,185,129,0.28)]"
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Bidang &amp; Transformasi</span>
            </button>
          )
        )}

        {/* TUGAS 2 & TAHAP 2: Gamification Level, XP & Badge Chip in Top Bar */}
        <div className="relative" ref={badgePopoverRef}>
          <button
            type="button"
            onClick={() => setBadgeMenuOpen((prev) => !prev)}
            title={`${levelInfo.shortLabel} (${xp} XP) — Klik untuk lihat detail level & lencana`}
            aria-expanded={badgeMenuOpen}
            className="pastel-bouncy inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-[20px] border border-[#FDE68A] dark:border-amber-400/35 bg-gradient-to-r from-[#FEF9C3] via-[#FFF9F2] to-[#FCE7F3] dark:from-amber-500/20 dark:via-[#231E46] dark:to-pink-500/20 shadow-2xs"
          >
            <span className="inline-flex items-center gap-1 font-mono text-xs font-extrabold text-[#92400E] dark:text-amber-200 tabular-nums">
              <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#FBBF24] shrink-0" />
              <span>{xp} XP</span>
            </span>

            <span className="hidden sm:inline-block w-px h-4 bg-amber-300/70 dark:bg-white/15" />

            <span
              className={`hidden md:inline-flex items-center px-2 py-0.5 rounded-xl text-[11px] font-bold border bg-gradient-to-r ${levelInfo.badgeGradient}`}
            >
              {levelInfo.shortLabel}
            </span>

            <span
              className={`hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-xl text-[11px] font-bold border transition-colors ${
                masterTranslasiUnlocked
                  ? 'bg-[#E0F2FE] dark:bg-sky-500/25 border-[#7DD3FC] text-[#0369A1] dark:text-sky-200'
                  : 'bg-slate-100/90 dark:bg-white/[0.06] border-slate-300/80 dark:border-white/15 text-slate-500 dark:text-slate-400'
              }`}
            >
              {masterTranslasiUnlocked ? (
                <Award className="w-3 h-3 shrink-0" />
              ) : (
                <Lock className="w-3 h-3 shrink-0" />
              )}
              <span>Master Translasi</span>
            </span>

            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-lg bg-white/80 dark:bg-white/10 text-[#6D28D9] dark:text-purple-200 tabular-nums">
              {unlockedBadges.length}/{BADGES_DATA.length}
            </span>
          </button>

          {/* Popover: Daftar Level, Poin XP & Lencana */}
          {badgeMenuOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-[24px] p-4 bg-[#FFFDF9] dark:bg-[#181B22] border border-purple-200 dark:border-slate-700 shadow-[0_18px_40px_-10px_rgba(109,93,166,0.28)] z-40 space-y-3">
              <div className="space-y-2 pb-2.5 border-b border-purple-200/70 dark:border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#1E1B4B] dark:text-white flex items-center gap-1.5">
                      <Star className="w-4 h-4 text-[#F59E0B] fill-[#FBBF24]" />
                      <span>{levelInfo.shortLabel}</span>
                    </h3>
                    <p className="text-[11px] text-[#5B528F] dark:text-purple-200">
                      {levelInfo.nextXp !== null
                        ? `Kumpulkan ${levelInfo.nextXp - xp} XP lagi untuk naik level!`
                        : 'Level tertinggi tercapai! Pertahankan eksplorasimu!'}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-xl bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] tabular-nums shrink-0">
                    {xp} XP
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-purple-100 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#FBBF24] via-[#F472B6] to-[#34D399] transition-all duration-300 rounded-full"
                    style={{ width: `${levelInfo.progressPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                {BADGES_DATA.map((badge) => {
                  const isUnlocked = unlockedBadges.includes(badge.id);
                  return (
                    <div
                      key={badge.id}
                      className={`flex items-start gap-2.5 p-2.5 rounded-2xl border transition-all ${
                        isUnlocked
                          ? `${badge.accentBg} ${badge.accentBorder}`
                          : 'bg-slate-100/80 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/10 opacity-75 grayscale'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                          isUnlocked
                            ? 'bg-white/85 dark:bg-white/15 border-white/60'
                            : 'bg-slate-200/80 dark:bg-white/10 border-slate-300/60 text-slate-500'
                        }`}
                      >
                        {isUnlocked ? (
                          <Award className={`w-4 h-4 ${badge.accentText}`} />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-bold truncate ${
                              isUnlocked
                                ? badge.accentText
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {badge.title}
                          </span>
                          <span className="text-[10px] font-bold shrink-0">
                            {isUnlocked ? (
                              <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-300">
                                <CheckCircle2 className="w-3 h-3" />
                                Terbuka
                              </span>
                            ) : (
                              <span className="text-slate-500 dark:text-slate-400">
                                Terkunci
                              </span>
                            )}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5B528F] dark:text-purple-200/80 leading-snug mt-0.5">
                          {badge.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setBadgeMenuOpen(false);
                  onNavigate('profil');
                }}
                className="pastel-bouncy w-full py-2 text-xs font-bold rounded-2xl bg-gradient-to-r from-[#A7F3D0] via-[#BAE6FD] to-[#FBCFE8] text-[#1E1B4B] border border-[#86EFAC]"
              >
                Lihat Semua Progres di Pengaturan →
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={
            theme === 'dark' ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'
          }
          title={theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
          className="pastel-bouncy inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-2.5 rounded-[20px] border border-purple-200 dark:border-slate-700 bg-[#FFF9F2] dark:bg-slate-800/80 text-[#262250] dark:text-slate-100 hover:bg-[#F3EEFF] dark:hover:bg-slate-700/80 shrink-0"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="hidden lg:inline text-[11px] font-bold whitespace-nowrap">
                Terang
              </span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-purple-600 shrink-0" />
              <span className="hidden lg:inline text-[11px] font-bold whitespace-nowrap">
                Gelap
              </span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profil')}
          title={
            profile.school?.trim()
              ? `${profile.name} · ${formatStudentIdentitySubtitle(profile)} · ${profile.school.trim()}`
              : `${profile.name} · ${formatStudentIdentitySubtitle(profile)}`
          }
          className="pastel-bouncy inline-flex items-center gap-2 p-1.5 sm:pl-2 sm:pr-3 sm:py-1 rounded-[20px] border border-purple-200 dark:border-white/15 bg-[#FFF9F2] dark:bg-white/[0.06] hover:bg-[#F3EEFF] dark:hover:bg-white/10 shrink-0"
        >
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-7 h-7 rounded-2xl object-cover border border-pink-200 dark:border-purple-400/40 shrink-0"
            />
          ) : (
            <span className="w-7 h-7 rounded-2xl bg-gradient-to-br from-[#F9A8D4] to-[#A78BFA] text-white flex items-center justify-center shrink-0">
              <User className="w-3.5 h-3.5" />
            </span>
          )}
          <span className="hidden md:flex flex-col text-left leading-tight max-w-[150px]">
            <span className="text-xs font-bold text-[#262250] dark:text-purple-100 truncate">
              {profile.nickname?.trim() || profile.name.trim() || 'Siswa SMA/SMK'}
            </span>
            <span className="text-[10px] font-semibold text-[#5B528F] dark:text-pink-300/85 truncate">
              {formatStudentIdentitySubtitle(profile)}
            </span>
          </span>
        </button>
      </div>
    </header>
  );
}
