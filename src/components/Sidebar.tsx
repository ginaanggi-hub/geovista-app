import React from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Box,
  Calculator,
  CheckSquare,
  Compass,
  FlipHorizontal2,
  GraduationCap,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Maximize2,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCw,
  Settings,
  Shapes,
  Sliders,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { PageRoute } from '../types/geometry';
import { GeoVistaLogo } from './Navbar';

interface SidebarProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface MenuItem {
  id: PageRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  kawaiiShape: 'triangle' | 'square' | 'circle' | 'diamond' | 'cube' | 'star';
  kawaiiBg: string;
  kawaiiStroke: string;
}

interface MenuGroup {
  title: string;
  items: MenuItem[];
}

function KawaiiGeoMenuIcon({
  shape,
  fill,
  stroke,
}: {
  shape: MenuItem['kawaiiShape'];
  fill: string;
  stroke: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-5 h-5 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      {shape === 'triangle' && (
        <path
          d="M12 3.2L21 19.5H3L12 3.2Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      )}
      {shape === 'square' && (
        <rect
          x="3.5"
          y="3.5"
          width="17"
          height="17"
          rx="5"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
        />
      )}
      {shape === 'circle' && (
        <circle
          cx="12"
          cy="12"
          r="8.8"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
        />
      )}
      {shape === 'diamond' && (
        <path
          d="M12 2.8L21 12L12 21.2L3 12L12 2.8Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      )}
      {shape === 'cube' && (
        <>
          <path
            d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M4 7.5L12 12L20 7.5" stroke={stroke} strokeWidth="1.2" opacity="0.55" />
          <path d="M12 12V21" stroke={stroke} strokeWidth="1.2" opacity="0.55" />
        </>
      )}
      {shape === 'star' && (
        <path
          d="M12 2.8L14.7 8.4L20.8 9.2L16.3 13.5L17.4 19.6L12 16.7L6.6 19.6L7.7 13.5L3.2 9.2L9.3 8.4L12 2.8Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}

      {/* Kawaii cartoon eyes & rosy smile */}
      <circle cx={shape === 'triangle' ? 9.8 : 9.4} cy={shape === 'triangle' ? 14 : 11.4} r="1.05" fill="#1E1B4B" />
      <circle cx={shape === 'triangle' ? 14.2 : 14.6} cy={shape === 'triangle' ? 14 : 11.4} r="1.05" fill="#1E1B4B" />
      <circle cx={shape === 'triangle' ? 9.5 : 9.1} cy={shape === 'triangle' ? 13.7 : 11.1} r="0.35" fill="#FFFFFF" />
      <circle cx={shape === 'triangle' ? 13.9 : 14.3} cy={shape === 'triangle' ? 13.7 : 11.1} r="0.35" fill="#FFFFFF" />
      <circle cx={shape === 'triangle' ? 8.3 : 7.8} cy={shape === 'triangle' ? 15.3 : 12.9} r="0.9" fill="#F472B6" opacity="0.6" />
      <circle cx={shape === 'triangle' ? 15.7 : 16.2} cy={shape === 'triangle' ? 15.3 : 12.9} r="0.9" fill="#F472B6" opacity="0.6" />
      <path
        d={
          shape === 'triangle'
            ? 'M10.8 15.8C11.4 16.5 12.6 16.5 13.2 15.8'
            : 'M10.6 13.6C11.3 14.4 12.7 14.4 13.4 13.6'
        }
        stroke="#1E1B4B"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  );
}

const MENU_GROUPS: MenuGroup[] = [
  {
    title: 'Menu Utama',
    items: [
      {
        id: 'cover',
        label: 'Cover GEOVISTA',
        icon: Layers,
        kawaiiShape: 'star',
        kawaiiBg: '#FEF08A',
        kawaiiStroke: '#D97706',
      },
      {
        id: 'dashboard',
        label: 'Beranda Dashboard',
        icon: LayoutDashboard,
        kawaiiShape: 'square',
        kawaiiBg: '#BAE6FD',
        kawaiiStroke: '#0284C7',
      },
      {
        id: 'modul-materi',
        label: 'Modul Materi',
        icon: GraduationCap,
        kawaiiShape: 'diamond',
        kawaiiBg: '#FBCFE8',
        kawaiiStroke: '#DB2777',
      },
    ],
  },
  {
    title: 'Visualisasi Geometri',
    items: [
      {
        id: 'koordinat-transformasi',
        label: 'Bidang Koordinat & Transformasi',
        icon: Compass,
        kawaiiShape: 'triangle',
        kawaiiBg: '#A7F3D0',
        kawaiiStroke: '#059669',
      },
      {
        id: 'bangun-datar',
        label: 'Eksplorasi Bangun Datar',
        icon: Shapes,
        kawaiiShape: 'diamond',
        kawaiiBg: '#FED7AA',
        kawaiiStroke: '#EA580C',
      },
      {
        id: 'bangun-ruang-3d',
        label: 'Eksplorasi Bangun Ruang 3D',
        icon: Box,
        kawaiiShape: 'cube',
        kawaiiBg: '#DDD6FE',
        kawaiiStroke: '#7C3AED',
      },
    ],
  },
  {
    title: 'Materi Transformasi Geometri',
    items: [
      {
        id: 'translasi',
        label: 'Translasi',
        icon: ArrowUpRight,
        kawaiiShape: 'square',
        kawaiiBg: '#BAE6FD',
        kawaiiStroke: '#0284C7',
      },
      {
        id: 'refleksi',
        label: 'Refleksi',
        icon: FlipHorizontal2,
        kawaiiShape: 'diamond',
        kawaiiBg: '#FBCFE8',
        kawaiiStroke: '#DB2777',
      },
      {
        id: 'rotasi',
        label: 'Rotasi',
        icon: RotateCw,
        kawaiiShape: 'circle',
        kawaiiBg: '#A7F3D0',
        kawaiiStroke: '#059669',
      },
      {
        id: 'dilatasi',
        label: 'Dilatasi',
        icon: Maximize2,
        kawaiiShape: 'triangle',
        kawaiiBg: '#FED7AA',
        kawaiiStroke: '#EA580C',
      },
    ],
  },
  {
    title: 'Pembelajaran',
    items: [
      {
        id: 'modul-ajar',
        label: 'Modul Ajar',
        icon: BookOpen,
        kawaiiShape: 'square',
        kawaiiBg: '#DDD6FE',
        kawaiiStroke: '#6D28D9',
      },
      {
        id: 'latihan-soal',
        label: 'Latihan Soal',
        icon: CheckSquare,
        kawaiiShape: 'circle',
        kawaiiBg: '#A7F3D0',
        kawaiiStroke: '#059669',
      },
      {
        id: 'kuis',
        label: 'Kuis Interaktif',
        icon: HelpCircle,
        kawaiiShape: 'circle',
        kawaiiBg: '#FBCFE8',
        kawaiiStroke: '#DB2777',
      },
      {
        id: 'tantangan',
        label: 'Tantangan Matematika',
        icon: Trophy,
        kawaiiShape: 'star',
        kawaiiBg: '#FED7AA',
        kawaiiStroke: '#EA580C',
      },
      {
        id: 'evaluasi',
        label: 'Evaluasi Pembelajaran',
        icon: Award,
        kawaiiShape: 'diamond',
        kawaiiBg: '#A7F3D0',
        kawaiiStroke: '#059669',
      },
    ],
  },
  {
    title: 'Laboratorium Interaktif',
    items: [
      {
        id: 'playground',
        label: 'Geometry Playground',
        icon: Sliders,
        kawaiiShape: 'triangle',
        kawaiiBg: '#BAE6FD',
        kawaiiStroke: '#0284C7',
      },
      {
        id: 'kalkulator',
        label: 'Kalkulator Transformasi',
        icon: Calculator,
        kawaiiShape: 'square',
        kawaiiBg: '#FBCFE8',
        kawaiiStroke: '#DB2777',
      },
      {
        id: 'eksperimen',
        label: 'Eksperimen Geometris',
        icon: Sparkles,
        kawaiiShape: 'star',
        kawaiiBg: '#DDD6FE',
        kawaiiStroke: '#7C3AED',
      },
    ],
  },
];

export default function Sidebar({
  activePage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (page: PageRoute) => {
    onNavigate(page);
    onCloseMobile();
  };

  const sidebarContent = (isDrawer: boolean) => {
    const isMini = collapsed && !isDrawer;
    return (
      <div className="flex flex-col h-full bg-[#F3EEFF] dark:bg-[#0B152E] text-[#262250] dark:text-slate-100 border-r border-purple-200/80 dark:border-slate-700/60 shadow-[6px_0_28px_-10px_rgba(124,92,191,0.16)] dark:shadow-[6px_0_28px_-10px_rgba(0,0,0,0.45)] lg:rounded-r-[24px] overflow-hidden select-none transition-colors duration-200">
        {/* Brand Identity Header */}
        <div
          className={`px-4 py-4 border-b border-purple-200/70 dark:border-slate-700/60 bg-[#FFF9F2]/80 dark:bg-[#0F1D3D]/95 flex items-start justify-between gap-2 shrink-0 ${
            isMini ? 'justify-center px-2' : ''
          }`}
        >
          <button
            type="button"
            onClick={() => handleSelect('cover')}
            className={`flex items-start gap-3 text-left min-w-0 group pastel-bouncy ${
              isMini ? 'justify-center' : ''
            }`}
          >
            <GeoVistaLogo className="w-9 h-9 shrink-0 mt-0.5" />
            {!isMini && (
              <div className="min-w-0">
                <span className="font-display text-lg font-bold tracking-tight text-[#262250] dark:text-white block leading-tight group-hover:text-pink-600 dark:group-hover:text-sky-300 transition-colors">
                  GEOVISTA
                </span>
                <span className="text-[11px] leading-snug text-[#544E82] dark:text-slate-300/85 block mt-0.5">
                  Geometry Exploration, Visualization, and Interactive Study
                </span>
              </div>
            )}
          </button>

          {isDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup sidebar"
              className="p-1.5 rounded-2xl text-[#312E81] dark:text-slate-200 hover:bg-white/80 dark:hover:bg-white/10 pastel-bouncy shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={isMini ? 'Perluas Sidebar' : 'Ciutkan Sidebar'}
              aria-label={isMini ? 'Perluas Sidebar' : 'Ciutkan Sidebar'}
              className="hidden lg:inline-flex p-1.5 rounded-2xl text-[#312E81] dark:text-slate-200 hover:text-pink-600 dark:hover:text-sky-300 hover:bg-white/80 dark:hover:bg-white/10 pastel-bouncy shrink-0"
            >
              {isMini ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Scrollable Navigation Groups (scrollbar hidden) */}
        <nav
          aria-label="Navigasi Platform GEOVISTA"
          className="flex-1 overflow-y-auto no-scrollbar px-3 py-4 space-y-5"
        >
          {MENU_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1.5">
              {!isMini && (
                <h2 className="px-2.5 pb-0.5 text-[11px] font-bold tracking-wide text-[#5B528F] dark:text-sky-200/75">
                  {group.title}
                </h2>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={isMini ? item.label : undefined}
                      onClick={() => handleSelect(item.id)}
                      className={`pastel-bouncy w-full flex items-center gap-2.5 px-3 py-2.5 lg:py-2 rounded-[20px] text-xs sm:text-[13px] ${
                        isMini ? 'justify-center px-2' : 'text-left'
                      } ${
                        active
                          ? 'bg-gradient-to-r from-[#D1FAE5] via-[#E0F2FE] to-[#FCE7F3] dark:from-sky-500/25 dark:via-indigo-500/20 dark:to-emerald-500/20 border border-[#86EFAC] dark:border-sky-400/45 text-[#1E1B4B] dark:text-white font-bold shadow-[0_6px_16px_-6px_rgba(16,185,129,0.28)]'
                          : 'text-[#2D275E] dark:text-slate-200 font-semibold border border-transparent hover:bg-[#FFF9F2] dark:hover:bg-white/[0.08] hover:border-pink-200/80 dark:hover:border-sky-400/25 hover:text-[#1E1B4B] dark:hover:text-white hover:shadow-[0_4px_14px_-6px_rgba(139,92,246,0.22)]'
                      }`}
                    >
                      <KawaiiGeoMenuIcon
                        shape={item.kawaiiShape}
                        fill={item.kawaiiBg}
                        stroke={item.kawaiiStroke}
                      />
                      {!isMini && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Menu Pengaturan (ikon roda gigi) */}
          <div className="space-y-1.5 pt-2 border-t border-purple-200/70 dark:border-slate-700/60">
            {!isMini && (
              <h2 className="px-2.5 pb-0.5 text-[11px] font-bold tracking-wide text-[#5B528F] dark:text-sky-200/75">
                Lainnya
              </h2>
            )}
            <button
              type="button"
              title={isMini ? 'Pengaturan' : undefined}
              onClick={() => handleSelect('profil')}
              className={`pastel-bouncy w-full flex items-center gap-2.5 px-3 py-2.5 lg:py-2 rounded-[20px] text-xs sm:text-[13px] ${
                isMini ? 'justify-center px-2' : 'text-left'
              } ${
                activePage === 'profil'
                  ? 'bg-gradient-to-r from-[#D1FAE5] via-[#E0F2FE] to-[#FCE7F3] dark:from-sky-500/25 dark:via-indigo-500/20 dark:to-emerald-500/20 border border-[#86EFAC] dark:border-sky-400/45 text-[#1E1B4B] dark:text-white font-bold shadow-[0_6px_16px_-6px_rgba(16,185,129,0.28)]'
                  : 'text-[#2D275E] dark:text-slate-200 font-semibold border border-transparent hover:bg-[#FFF9F2] dark:hover:bg-white/[0.08] hover:border-pink-200/80 dark:hover:border-sky-400/25 hover:text-[#1E1B4B] dark:hover:text-white'
              }`}
            >
              <span className="w-6 h-6 rounded-xl bg-[#EDE9FE] dark:bg-sky-500/25 border border-purple-300/60 dark:border-sky-400/30 flex items-center justify-center shrink-0">
                <Settings className="w-3.5 h-3.5 text-[#6D28D9] dark:text-sky-200" />
              </span>
              {!isMini && <span className="truncate">Pengaturan</span>}
            </button>
          </div>
        </nav>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 h-screen z-30 transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[74px]' : 'w-[272px]'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1E1B4B]/35 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[280px] max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
