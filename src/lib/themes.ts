import { ThemeKey } from '../types/card';

export interface CardThemePalette {
  key: ThemeKey;
  labelAr: string;
  labelEn: string;
  swatchHex: string;
  isDark: boolean;
  pageBgClass: string;
  cardBgClass: string;
  cardBorderClass: string;
  titleTextClass: string;
  subtitleTextClass: string;
  mutedTextClass: string;
  avatarRingClass: string;
  linkRowClass: string;
  linkIconWrapClass: string;
  primaryBtnClass: string;
  secondaryBtnClass: string;
  accentTextClass: string;
  dividerClass: string;
}

export const CARD_THEMES: Record<ThemeKey, CardThemePalette> = {
  blue: {
    key: 'blue',
    labelAr: 'الأزرق',
    labelEn: 'Blue',
    swatchHex: '#2563EB',
    isDark: false,
    pageBgClass: 'bg-slate-50',
    cardBgClass: 'bg-white',
    cardBorderClass: 'border-slate-200/90',
    titleTextClass: 'text-slate-900',
    subtitleTextClass: 'text-blue-700',
    mutedTextClass: 'text-slate-600',
    avatarRingClass: 'ring-4 ring-blue-100 border-2 border-blue-600/20',
    linkRowClass:
      'bg-white hover:bg-blue-50/70 border border-slate-200/90 hover:border-blue-300 text-slate-800',
    linkIconWrapClass: 'bg-blue-50 text-blue-600',
    primaryBtnClass: 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm',
    secondaryBtnClass:
      'bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-slate-200',
    accentTextClass: 'text-blue-600',
    dividerClass: 'border-slate-200/80',
  },
  gold: {
    key: 'gold',
    labelAr: 'الذهبي',
    labelEn: 'Gold',
    swatchHex: '#CA8A04',
    isDark: false,
    pageBgClass: 'bg-stone-50',
    cardBgClass: 'bg-white',
    cardBorderClass: 'border-amber-200/70',
    titleTextClass: 'text-stone-900',
    subtitleTextClass: 'text-amber-800',
    mutedTextClass: 'text-stone-600',
    avatarRingClass: 'ring-4 ring-amber-100 border-2 border-amber-500/30',
    linkRowClass:
      'bg-white hover:bg-amber-50/70 border border-stone-200 hover:border-amber-300 text-stone-800',
    linkIconWrapClass: 'bg-amber-50 text-amber-700',
    primaryBtnClass: 'bg-amber-700 hover:bg-amber-800 text-white shadow-sm',
    secondaryBtnClass:
      'bg-stone-100 hover:bg-stone-200/80 text-stone-800 border border-stone-200',
    accentTextClass: 'text-amber-700',
    dividerClass: 'border-stone-200/80',
  },
  green: {
    key: 'green',
    labelAr: 'الأخضر',
    labelEn: 'Green',
    swatchHex: '#16A34A',
    isDark: false,
    pageBgClass: 'bg-emerald-50/40',
    cardBgClass: 'bg-white',
    cardBorderClass: 'border-emerald-200/70',
    titleTextClass: 'text-slate-900',
    subtitleTextClass: 'text-emerald-700',
    mutedTextClass: 'text-slate-600',
    avatarRingClass: 'ring-4 ring-emerald-100 border-2 border-emerald-600/20',
    linkRowClass:
      'bg-white hover:bg-emerald-50/70 border border-slate-200 hover:border-emerald-300 text-slate-800',
    linkIconWrapClass: 'bg-emerald-50 text-emerald-700',
    primaryBtnClass: 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm',
    secondaryBtnClass:
      'bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-slate-200',
    accentTextClass: 'text-emerald-700',
    dividerClass: 'border-slate-200/80',
  },
  purple: {
    key: 'purple',
    labelAr: 'البنفسجي',
    labelEn: 'Purple',
    swatchHex: '#7C3AED',
    isDark: false,
    pageBgClass: 'bg-violet-50/40',
    cardBgClass: 'bg-white',
    cardBorderClass: 'border-violet-200/70',
    titleTextClass: 'text-slate-900',
    subtitleTextClass: 'text-violet-700',
    mutedTextClass: 'text-slate-600',
    avatarRingClass: 'ring-4 ring-violet-100 border-2 border-violet-600/20',
    linkRowClass:
      'bg-white hover:bg-violet-50/70 border border-slate-200 hover:border-violet-300 text-slate-800',
    linkIconWrapClass: 'bg-violet-50 text-violet-700',
    primaryBtnClass: 'bg-violet-700 hover:bg-violet-800 text-white shadow-sm',
    secondaryBtnClass:
      'bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-slate-200',
    accentTextClass: 'text-violet-700',
    dividerClass: 'border-slate-200/80',
  },
  black: {
    key: 'black',
    labelAr: 'الأسود',
    labelEn: 'Black',
    swatchHex: '#18181B',
    isDark: true,
    pageBgClass: 'bg-zinc-950',
    cardBgClass: 'bg-zinc-900',
    cardBorderClass: 'border-zinc-800',
    titleTextClass: 'text-zinc-50',
    subtitleTextClass: 'text-zinc-300',
    mutedTextClass: 'text-zinc-400',
    avatarRingClass: 'ring-4 ring-zinc-800 border-2 border-zinc-600',
    linkRowClass:
      'bg-zinc-800/70 hover:bg-zinc-800 border border-zinc-700/80 hover:border-zinc-500 text-zinc-100',
    linkIconWrapClass: 'bg-zinc-700/70 text-zinc-100',
    primaryBtnClass: 'bg-zinc-100 hover:bg-white text-zinc-950 shadow-sm',
    secondaryBtnClass:
      'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700',
    accentTextClass: 'text-zinc-200',
    dividerClass: 'border-zinc-800',
  },
  red: {
    key: 'red',
    labelAr: 'الأحمر',
    labelEn: 'Red',
    swatchHex: '#DC2626',
    isDark: false,
    pageBgClass: 'bg-red-50/35',
    cardBgClass: 'bg-white',
    cardBorderClass: 'border-red-200/70',
    titleTextClass: 'text-slate-900',
    subtitleTextClass: 'text-red-700',
    mutedTextClass: 'text-slate-600',
    avatarRingClass: 'ring-4 ring-red-100 border-2 border-red-600/20',
    linkRowClass:
      'bg-white hover:bg-red-50/70 border border-slate-200 hover:border-red-300 text-slate-800',
    linkIconWrapClass: 'bg-red-50 text-red-600',
    primaryBtnClass: 'bg-red-600 hover:bg-red-700 text-white shadow-sm',
    secondaryBtnClass:
      'bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-slate-200',
    accentTextClass: 'text-red-600',
    dividerClass: 'border-slate-200/80',
  },
  pink: {
    key: 'pink',
    labelAr: 'الوردي',
    labelEn: 'Pink',
    swatchHex: '#DB2777',
    isDark: false,
    pageBgClass: 'bg-pink-50/40',
    cardBgClass: 'bg-white',
    cardBorderClass: 'border-pink-200/70',
    titleTextClass: 'text-slate-900',
    subtitleTextClass: 'text-pink-700',
    mutedTextClass: 'text-slate-600',
    avatarRingClass: 'ring-4 ring-pink-100 border-2 border-pink-600/20',
    linkRowClass:
      'bg-white hover:bg-pink-50/70 border border-slate-200 hover:border-pink-300 text-slate-800',
    linkIconWrapClass: 'bg-pink-50 text-pink-600',
    primaryBtnClass: 'bg-pink-600 hover:bg-pink-700 text-white shadow-sm',
    secondaryBtnClass:
      'bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-slate-200',
    accentTextClass: 'text-pink-600',
    dividerClass: 'border-slate-200/80',
  },
};

export const THEME_LIST: CardThemePalette[] = [
  CARD_THEMES.blue,
  CARD_THEMES.gold,
  CARD_THEMES.green,
  CARD_THEMES.purple,
  CARD_THEMES.red,
  CARD_THEMES.pink,
  CARD_THEMES.black,
];

const STORAGE_PREFIX = 'zadtoo_visitor_theme_';
const NIGHT_MODE_KEY = 'zadtoo_night_mode';

const DARK_ACCENT_OVERRIDES: Record<
  ThemeKey,
  Pick<
    CardThemePalette,
    | 'subtitleTextClass'
    | 'avatarRingClass'
    | 'linkRowClass'
    | 'linkIconWrapClass'
    | 'primaryBtnClass'
    | 'accentTextClass'
  >
> = {
  blue: {
    subtitleTextClass: 'text-blue-400',
    avatarRingClass: 'ring-4 ring-blue-500/20 border-2 border-blue-500/40',
    linkRowClass:
      'bg-zinc-800/75 hover:bg-zinc-800 border border-zinc-700/80 hover:border-blue-500/50 text-zinc-100',
    linkIconWrapClass: 'bg-blue-500/15 text-blue-400',
    primaryBtnClass: 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm',
    accentTextClass: 'text-blue-400',
  },
  gold: {
    subtitleTextClass: 'text-amber-400',
    avatarRingClass: 'ring-4 ring-amber-500/20 border-2 border-amber-500/40',
    linkRowClass:
      'bg-zinc-800/75 hover:bg-zinc-800 border border-zinc-700/80 hover:border-amber-500/50 text-zinc-100',
    linkIconWrapClass: 'bg-amber-500/15 text-amber-400',
    primaryBtnClass: 'bg-amber-600 hover:bg-amber-500 text-white shadow-sm',
    accentTextClass: 'text-amber-400',
  },
  green: {
    subtitleTextClass: 'text-emerald-400',
    avatarRingClass: 'ring-4 ring-emerald-500/20 border-2 border-emerald-500/40',
    linkRowClass:
      'bg-zinc-800/75 hover:bg-zinc-800 border border-zinc-700/80 hover:border-emerald-500/50 text-zinc-100',
    linkIconWrapClass: 'bg-emerald-500/15 text-emerald-400',
    primaryBtnClass: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm',
    accentTextClass: 'text-emerald-400',
  },
  purple: {
    subtitleTextClass: 'text-violet-400',
    avatarRingClass: 'ring-4 ring-violet-500/20 border-2 border-violet-500/40',
    linkRowClass:
      'bg-zinc-800/75 hover:bg-zinc-800 border border-zinc-700/80 hover:border-violet-500/50 text-zinc-100',
    linkIconWrapClass: 'bg-violet-500/15 text-violet-400',
    primaryBtnClass: 'bg-violet-600 hover:bg-violet-500 text-white shadow-sm',
    accentTextClass: 'text-violet-400',
  },
  black: {
    subtitleTextClass: 'text-zinc-300',
    avatarRingClass: 'ring-4 ring-zinc-800 border-2 border-zinc-600',
    linkRowClass:
      'bg-zinc-800/70 hover:bg-zinc-800 border border-zinc-700/80 hover:border-zinc-500 text-zinc-100',
    linkIconWrapClass: 'bg-zinc-700/70 text-zinc-100',
    primaryBtnClass: 'bg-zinc-100 hover:bg-white text-zinc-950 shadow-sm',
    accentTextClass: 'text-zinc-200',
  },
  red: {
    subtitleTextClass: 'text-red-400',
    avatarRingClass: 'ring-4 ring-red-500/20 border-2 border-red-500/40',
    linkRowClass:
      'bg-zinc-800/75 hover:bg-zinc-800 border border-zinc-700/80 hover:border-red-500/50 text-zinc-100',
    linkIconWrapClass: 'bg-red-500/15 text-red-400',
    primaryBtnClass: 'bg-red-600 hover:bg-red-500 text-white shadow-sm',
    accentTextClass: 'text-red-400',
  },
  pink: {
    subtitleTextClass: 'text-pink-400',
    avatarRingClass: 'ring-4 ring-pink-500/20 border-2 border-pink-500/40',
    linkRowClass:
      'bg-zinc-800/75 hover:bg-zinc-800 border border-zinc-700/80 hover:border-pink-500/50 text-zinc-100',
    linkIconWrapClass: 'bg-pink-500/15 text-pink-400',
    primaryBtnClass: 'bg-pink-600 hover:bg-pink-500 text-white shadow-sm',
    accentTextClass: 'text-pink-400',
  },
};

export function getEffectiveThemePalette(
  themeKey: ThemeKey,
  nightMode: boolean
): CardThemePalette {
  const base = CARD_THEMES[themeKey] || CARD_THEMES.blue;
  if (!nightMode || base.isDark) {
    return base;
  }
  const darkAccents = DARK_ACCENT_OVERRIDES[base.key] || DARK_ACCENT_OVERRIDES.blue;
  return {
    ...base,
    ...darkAccents,
    isDark: true,
    pageBgClass: 'bg-zinc-950',
    cardBgClass: 'bg-zinc-900',
    cardBorderClass: 'border-zinc-800',
    titleTextClass: 'text-zinc-50',
    mutedTextClass: 'text-zinc-400',
    secondaryBtnClass:
      'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700',
    dividerClass: 'border-zinc-800',
  };
}

export function getSavedVisitorTheme(cardId: string): ThemeKey | null {
  try {
    const val = localStorage.getItem(`${STORAGE_PREFIX}${cardId}`);
    if (val && val in CARD_THEMES) {
      return val as ThemeKey;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveVisitorTheme(cardId: string, theme: ThemeKey): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${cardId}`, theme);
  } catch {
    // Ignore storage quota errors
  }
}

export function getSavedNightMode(): boolean {
  try {
    return localStorage.getItem(NIGHT_MODE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveNightMode(enabled: boolean): void {
  try {
    localStorage.setItem(NIGHT_MODE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage quota errors
  }
}
