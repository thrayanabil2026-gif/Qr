import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Eye,
  Heart,
  Maximize2,
  Moon,
  QrCode,
  Share2,
  Sun,
  UserPlus,
  X,
} from 'lucide-react';
import { BusinessCard, CardLink, LangCode, LinkType, ThemeKey } from '../types/card';
import { CARD_THEMES, getEffectiveThemePalette, THEME_LIST } from '../lib/themes';
import { CHANNEL_META, UI_TEXT } from '../lib/i18n';
import {
  buildActionHref,
  generateVCardAndDownload,
  isAdminFeaturedCard,
  isCardGoldVerified,
  isDirectHttpUrl,
  isPaymentOrWalletType,
  sortCardLinks,
} from '../lib/cardUtils';
import { ChannelIcon } from './ChannelIcon';

interface CardCanvasProps {
  card: BusinessCard;
  links: CardLink[];
  activeTheme: ThemeKey;
  onSelectTheme: (theme: ThemeKey) => void;
  nightMode?: boolean;
  onToggleNightMode?: () => void;
  lang: LangCode;
  onLinkClick?: (link: CardLink) => void;
  onLikeCard?: () => void;
  liked?: boolean;
  onOpenQr?: () => void;
  onShare?: () => void;
  shareCopied?: boolean;
  isPreview?: boolean;
}

interface GroupedEntry {
  key: string;
  type: LinkType;
  items: CardLink[];
}

export const CardCanvas: React.FC<CardCanvasProps> = ({
  card,
  links,
  activeTheme,
  onSelectTheme,
  nightMode = false,
  onToggleNightMode,
  lang,
  onLinkClick,
  onLikeCard,
  liked = false,
  onOpenQr,
  onShare,
  shareCopied = false,
  isPreview = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const [cardImgError, setCardImgError] = useState(false);
  const [cardZoomOpen, setCardZoomOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<GroupedEntry | null>(null);
  const [copiedItemId, setCopiedItemId] = useState<string | null>(null);
  const [colorMenuOpen, setColorMenuOpen] = useState(false);
  const colorPickerRef = useRef<HTMLDivElement>(null);

  const isAdminCard = isAdminFeaturedCard(card);
  const isGoldVerified = isCardGoldVerified(card);

  const [onlineCount, setOnlineCount] = useState<number>(() => {
    const seed = card.slug.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return 125 + (seed % 140);
  });
  const [adminLikes, setAdminLikes] = useState<number>(() =>
    Math.min(2950, 1420 + ((card.likesCount ?? 0) % 1200))
  );
  const [adminViews, setAdminViews] = useState<number>(() =>
    Math.min(2950, 1860 + ((card.viewsCount ?? 0) % 900))
  );
  const [previewLiked, setPreviewLiked] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [card.avatarUrl]);

  useEffect(() => {
    setCardImgError(false);
  }, [card.businessCardImageUrl]);

  useEffect(() => {
    setPreviewLiked(false);
    setAdminLikes(Math.min(2950, 1420 + ((card.likesCount ?? 0) % 1200)));
    setAdminViews(Math.min(2950, 1860 + ((card.viewsCount ?? 0) % 900)));
  }, [card.id]);

  useEffect(() => {
    const onlineTimer = window.setInterval(() => {
      setOnlineCount((prev) => {
        const delta = Math.floor(Math.random() * 11) - 5; // -5..+5
        const next = prev + delta;
        if (next < 100) return 100 + Math.floor(Math.random() * 12);
        if (next > 300) return 300 - Math.floor(Math.random() * 12);
        return next;
      });
    }, 3500);

    let adminTimer: number | undefined;
    if (isAdminCard) {
      adminTimer = window.setInterval(() => {
        setAdminLikes((prev) => (prev >= 3000 ? 1380 : prev + 1));
        setAdminViews((prev) => (prev >= 3000 ? 1820 : prev + 1));
      }, 4200);
    }

    return () => {
      window.clearInterval(onlineTimer);
      if (adminTimer !== undefined) {
        window.clearInterval(adminTimer);
      }
    };
  }, [isAdminCard]);

  useEffect(() => {
    if (!colorMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        colorPickerRef.current &&
        !colorPickerRef.current.contains(event.target as Node)
      ) {
        setColorMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setColorMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [colorMenuOpen]);

  const theme = getEffectiveThemePalette(activeTheme, nightMode);
  const activeColorMeta = CARD_THEMES[activeTheme] || CARD_THEMES.blue;
  const t = UI_TEXT[lang];
  const isRtl = lang === 'ar';

  const displayName =
    lang === 'en' && card.fullNameEn?.trim() ? card.fullNameEn : card.fullName;
  const displayTitle =
    lang === 'en' && card.jobTitleEn?.trim() ? card.jobTitleEn : card.jobTitle;
  const displayBio =
    lang === 'en' && card.bioEn?.trim() ? card.bioEn : card.bio;

  const sortedActiveLinks = useMemo(
    () => sortCardLinks(links.filter((l) => l.isActive)),
    [links]
  );

  // Group multiple items of the same channel type, and unify all payment/wallet types into one menu
  const groupedEntries = useMemo<GroupedEntry[]>(() => {
    const getBucketKey = (type: LinkType): string =>
      isPaymentOrWalletType(type) ? 'payments' : type;

    const byBucket = new Map<string, CardLink[]>();
    for (const item of sortedActiveLinks) {
      if (item.type === 'custom') continue;
      const bucket = getBucketKey(item.type);
      const list = byBucket.get(bucket) || [];
      list.push(item);
      byBucket.set(bucket, list);
    }

    const emittedBuckets = new Set<string>();
    const result: GroupedEntry[] = [];

    for (const item of sortedActiveLinks) {
      if (item.type === 'custom') {
        result.push({ key: item.id, type: 'custom', items: [item] });
        continue;
      }
      const bucket = getBucketKey(item.type);
      if (emittedBuckets.has(bucket)) continue;
      emittedBuckets.add(bucket);
      const groupItems = byBucket.get(bucket) || [item];
      result.push({
        key: `group-${bucket}`,
        type: bucket === 'payments' && groupItems.length > 1 ? 'payment' : item.type,
        items: groupItems,
      });
    }

    return result;
  }, [sortedActiveLinks]);

  // Quick-action icons above Save Contact strictly show personal Phone, WhatsApp, and Telegram only (no channels)
  const quickActions = useMemo(() => {
    const phoneItem = sortedActiveLinks.find((l) => l.type === 'phone');
    const whatsappItem =
      sortedActiveLinks.find((l) => l.type === 'whatsapp') ||
      sortedActiveLinks.find(
        (l) =>
          l.type !== 'whatsapp_channel' &&
          l.type !== 'whatsapp_page' &&
          (l.icon === 'whatsapp' || /wa\.me\//i.test(l.value.trim())) &&
          !/قناة|channel/i.test(`${l.label} ${l.labelEn || ''} ${l.value}`)
      );
    const telegramItem =
      sortedActiveLinks.find((l) => l.type === 'telegram') ||
      sortedActiveLinks.find(
        (l) =>
          l.type !== 'telegram_channel' &&
          (l.icon === 'telegram' ||
            /(?:^|https?:\/\/)(?:www\.)?(?:t\.me|telegram\.me)\//i.test(
              l.value.trim()
            )) &&
          !/قناة|channel|\/s\//i.test(`${l.label} ${l.labelEn || ''} ${l.value}`)
      );

    return [
      {
        key: 'quick-phone',
        icon: 'phone',
        linkType: 'phone' as LinkType,
        target: phoneItem,
        label: lang === 'ar' ? CHANNEL_META.phone.labelAr : CHANNEL_META.phone.labelEn,
        colorClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm shadow-blue-600/25',
      },
      {
        key: 'quick-whatsapp',
        icon: 'whatsapp',
        linkType: 'whatsapp' as LinkType,
        target: whatsappItem,
        label: lang === 'ar' ? CHANNEL_META.whatsapp.labelAr : CHANNEL_META.whatsapp.labelEn,
        colorClass: 'bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-sm shadow-emerald-600/25',
      },
      {
        key: 'quick-telegram',
        icon: 'telegram',
        linkType: 'telegram' as LinkType,
        target: telegramItem,
        label: lang === 'ar' ? CHANNEL_META.telegram.labelAr : CHANNEL_META.telegram.labelEn,
        colorClass: 'bg-[#229ED9] hover:bg-[#1C8BC0] text-white shadow-sm shadow-sky-600/25',
      },
    ].filter((action): action is typeof action & { target: CardLink } => Boolean(action.target));
  }, [sortedActiveLinks, lang]);

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || '')
    .join('')
    .toUpperCase();

  const headerRadius =
    card.layoutStyle === 'modern'
      ? 'rounded-[28px]'
      : card.layoutStyle === 'executive'
        ? 'rounded-2xl'
        : 'rounded-3xl';

  const handleCopyValue = async (link: CardLink) => {
    try {
      await navigator.clipboard.writeText(link.value.trim());
      setCopiedItemId(link.id);
      setTimeout(() => setCopiedItemId(null), 2000);
      if (!isPreview) {
        onLinkClick?.(link);
      }
    } catch {
      // ignore clipboard errors
    }
  };

  const getItemLabel = (item: CardLink) =>
    lang === 'en' && item.labelEn?.trim() ? item.labelEn : item.label;

  const getItemDescription = (item: CardLink) =>
    lang === 'en' && item.descriptionEn?.trim()
      ? item.descriptionEn
      : item.description;

  return (
    <>
      <div
        className={`w-full ${theme.cardBgClass} border ${theme.cardBorderClass} ${headerRadius} overflow-hidden transition-colors duration-200 shadow-sm`}
      >
        {/* Top Executive Accent Banner */}
        {card.layoutStyle === 'executive' && (
          <div
            className="h-20 w-full transition-colors duration-200"
            style={{
              background: `linear-gradient(135deg, ${theme.swatchHex}, ${theme.swatchHex}cc)`,
            }}
          />
        )}

        <div
          className={`px-5 sm:px-7 ${
            card.layoutStyle === 'executive' ? '-mt-12 pb-6' : 'pt-6 pb-6'
          }`}
        >
          {/* Top Utility Row inside Card */}
          <div
            className={`flex items-center justify-between mb-2 ${
              card.layoutStyle === 'executive' ? 'pt-12' : ''
            }`}
          >
            <button
              type="button"
              onClick={onOpenQr}
              aria-label={t.qrCode}
              title={t.qrCode}
              className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${theme.secondaryBtnClass}`}
            >
              <QrCode className="w-5 h-5" />
            </button>

            <div className="relative flex items-center gap-2" ref={colorPickerRef}>
              {/* Circular Color Picker Button next to Night Mode */}
              <button
                type="button"
                onClick={() => setColorMenuOpen((prev) => !prev)}
                aria-expanded={colorMenuOpen}
                aria-label={t.choosePageColor}
                title={t.choosePageColor}
                className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${theme.secondaryBtnClass}`}
              >
                <span
                  className="w-6 h-6 rounded-full border border-white/60 shadow-sm transition-colors duration-200"
                  style={{ backgroundColor: activeColorMeta.swatchHex }}
                />
              </button>

              {onToggleNightMode && (
                <button
                  type="button"
                  onClick={onToggleNightMode}
                  aria-pressed={nightMode}
                  aria-label={nightMode ? t.dayMode : t.nightMode}
                  title={nightMode ? t.dayMode : t.nightMode}
                  className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${theme.secondaryBtnClass}`}
                >
                  {nightMode ? (
                    <Sun className="w-5 h-5 text-amber-400" />
                  ) : (
                    <Moon className="w-5 h-5" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onShare}
                aria-label={t.share}
                title={t.share}
                className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors cursor-pointer ${theme.secondaryBtnClass}`}
              >
                {shareCopied ? (
                  <Check className="w-5 h-5 text-emerald-500" />
                ) : (
                  <Share2 className="w-5 h-5" />
                )}
              </button>

              {/* Expandable All-Colors Palette Row */}
              {colorMenuOpen && (
                <div
                  role="radiogroup"
                  aria-label={t.choosePageColor}
                  className={`absolute top-full end-0 mt-2 z-30 flex items-center gap-1 p-1.5 rounded-2xl border shadow-lg backdrop-blur-md transition-all ${
                    theme.isDark
                      ? 'bg-zinc-900/95 border-zinc-700'
                      : 'bg-white/95 border-slate-200'
                  }`}
                >
                  {THEME_LIST.map((item) => {
                    const selected = activeTheme === item.key;
                    const title = lang === 'ar' ? item.labelAr : item.labelEn;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={title}
                        title={title}
                        onClick={() => {
                          onSelectTheme(item.key);
                          setColorMenuOpen(false);
                        }}
                        className="w-9 h-9 flex items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                      >
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                            selected
                              ? 'ring-2 ring-offset-2 ring-slate-400 scale-110 shadow-sm'
                              : 'border border-black/15'
                          }`}
                          style={{ backgroundColor: item.swatchHex }}
                        >
                          {selected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Avatar + Identity */}
          <div className="flex flex-col items-center text-center">
            <div
              className={`w-28 h-28 rounded-full overflow-hidden flex items-center justify-center shrink-0 mb-4 transition-all duration-200 ${theme.avatarRingClass} ${
                theme.isDark ? 'bg-zinc-800' : 'bg-slate-100'
              }`}
            >
              {card.avatarUrl && !imgError ? (
                <img
                  src={card.avatarUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span
                  className={`text-2xl font-bold ${theme.titleTextClass}`}
                  aria-hidden="true"
                >
                  {initials || 'QR'}
                </span>
              )}
            </div>

            <div className="inline-flex items-center justify-center gap-1.5 flex-wrap max-w-full">
              <h1
                className={`text-2xl font-bold tracking-tight text-balance ${theme.titleTextClass}`}
              >
                {displayName}
              </h1>
              {isGoldVerified && (
                <span
                  title={t.verifiedBadgeTitle}
                  aria-label={t.verifiedBadgeTitle}
                  className="inline-flex items-center justify-center shrink-0"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-6 h-6 drop-shadow-sm"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id={`gold-seal-${card.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FCD34D" />
                        <stop offset="50%" stopColor="#F59E0B" />
                        <stop offset="100%" stopColor="#D97706" />
                      </linearGradient>
                    </defs>
                    <path
                      fill={`url(#gold-seal-${card.id})`}
                      d="M12 1.75l2.37 1.74 2.91-.36 1.07 2.74 2.57 1.42-.67 2.86 1.24 2.66-2.19 1.97-.36 2.91-2.86.67-1.74 2.37-2.74-1.07-2.66 1.24-1.97-2.19-2.91-.36-.67-2.86-2.37-1.74 1.07-2.74-1.24-2.66 2.19-1.97.36-2.91 2.86-.67L12 1.75z"
                    />
                    <path
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.7 12.3l2.2 2.2 4.6-4.8"
                    />
                  </svg>
                </span>
              )}
            </div>

            {displayTitle && (
              <p className={`text-sm sm:text-base font-semibold mt-1 ${theme.subtitleTextClass}`}>
                {displayTitle}
              </p>
            )}

            {displayBio && (
              <p
                className={`text-sm leading-relaxed mt-2.5 max-w-md ${theme.mutedTextClass}`}
              >
                {displayBio}
              </p>
            )}
          </div>

          {/* Colored Quick-Action Icons (Personal Phone, Personal WhatsApp, Personal Telegram only) */}
          {quickActions.length > 0 && (
            <div className="mt-5 flex items-center justify-center gap-3.5">
              {quickActions.map((action) => {
                const target = action.target;
                const href = buildActionHref(action.linkType, target.value);
                const isExternal = href.startsWith('http');

                return (
                  <a
                    key={action.key}
                    href={isPreview ? undefined : href}
                    target={isExternal && !isPreview ? '_blank' : undefined}
                    rel={isExternal && !isPreview ? 'noopener noreferrer' : undefined}
                    onClick={(e) => {
                      if (isPreview) {
                        e.preventDefault();
                        return;
                      }
                      onLinkClick?.(target);
                    }}
                    aria-label={action.label}
                    title={action.label}
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer ${action.colorClass}`}
                  >
                    <ChannelIcon icon={action.icon} className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          )}

          {/* Primary VCF Save Contact Button */}
          <div className={quickActions.length > 0 ? 'mt-4' : 'mt-6'}>
            <button
              type="button"
              onClick={() => generateVCardAndDownload(card, links, lang)}
              className={`w-full min-h-[48px] px-5 py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap ${theme.primaryBtnClass}`}
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.saveContact}</span>
            </button>
          </div>

          {/* Rectangular Personal Business Card Image Box (rendered only if uploaded/set) */}
          {card.businessCardImageUrl && !cardImgError && (
            <div className="mt-3.5">
              <button
                type="button"
                onClick={() => setCardZoomOpen(true)}
                aria-label={t.cardImageTapZoom}
                title={t.cardImageTapZoom}
                className={`group relative block w-full aspect-[16/10] rounded-2xl overflow-hidden border transition-all cursor-pointer ${
                  theme.isDark
                    ? 'border-zinc-700/80 bg-zinc-950 hover:border-zinc-500'
                    : 'border-slate-200/90 bg-slate-50 hover:border-slate-300'
                }`}
              >
                <img
                  src={card.businessCardImageUrl}
                  alt={`${t.personalCardBadge} - ${displayName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setCardImgError(true)}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-2.5 end-2.5 w-8 h-8 rounded-xl bg-slate-950/65 text-white backdrop-blur-sm flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 className="w-4 h-4" />
                </span>
              </button>
            </div>
          )}

          {/* Contact, Social, Website & Payment Buttons */}
          <div className="mt-6 space-y-2.5">
            {groupedEntries.map((entry) => {
              const isMulti = entry.items.length > 1;
              const first = entry.items[0];
              const meta = CHANNEL_META[entry.type];

              if (isMulti) {
                const groupLabel =
                  lang === 'ar' ? meta.groupLabelAr : meta.groupLabelEn;

                const groupIcon =
                  entry.key === 'group-payments'
                    ? 'credit-card'
                    : first.icon || meta.defaultIcon;

                return (
                  <button
                    key={entry.key}
                    type="button"
                    onClick={() => setOpenGroup(entry)}
                    className={`group flex items-center justify-between gap-3 w-full min-h-[56px] px-4 py-2.5 rounded-2xl transition-all duration-150 active:scale-[0.99] cursor-pointer text-start ${theme.linkRowClass}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${theme.linkIconWrapClass}`}
                      >
                        <ChannelIcon
                          icon={groupIcon}
                          className="w-[18px] h-[18px]"
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[15px] font-semibold truncate flex items-center gap-1.5">
                          <span className="truncate">{groupLabel}</span>
                          <span className={`text-xs font-normal tabular-nums ${theme.mutedTextClass}`}>
                            · {entry.items.length}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 opacity-50 group-hover:opacity-90 transition-opacity ${theme.mutedTextClass}`}
                      aria-hidden="true"
                    >
                      {isRtl ? (
                        <ChevronLeft className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </span>
                  </button>
                );
              }

              // Single item
              const label = getItemLabel(first);
              const desc = getItemDescription(first);
              const isPaymentAddress =
                isPaymentOrWalletType(first.type) && !isDirectHttpUrl(first.value);
              const href = buildActionHref(first.type, first.value);
              const isExternal = href.startsWith('http');

              if (isPaymentAddress) {
                return (
                  <button
                    key={entry.key}
                    type="button"
                    onClick={() => setOpenGroup(entry)}
                    className={`group flex items-center justify-between gap-3 w-full min-h-[56px] px-4 py-2.5 rounded-2xl transition-all duration-150 active:scale-[0.99] cursor-pointer text-start ${theme.linkRowClass}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${theme.linkIconWrapClass}`}
                      >
                        <ChannelIcon icon={first.icon} className="w-[18px] h-[18px]" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[15px] font-semibold truncate">{label}</div>
                        {desc && (
                          <div className={`text-xs truncate mt-0.5 ${theme.mutedTextClass}`}>
                            {desc}
                          </div>
                        )}
                      </div>
                    </div>

                    <span
                      className={`shrink-0 opacity-50 group-hover:opacity-90 transition-opacity ${theme.mutedTextClass}`}
                      aria-hidden="true"
                    >
                      {isRtl ? (
                        <ChevronLeft className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </span>
                  </button>
                );
              }

              return (
                <a
                  key={entry.key}
                  href={isPreview ? undefined : href}
                  target={isExternal && !isPreview ? '_blank' : undefined}
                  rel={isExternal && !isPreview ? 'noopener noreferrer' : undefined}
                  onClick={(e) => {
                    if (isPreview) {
                      e.preventDefault();
                      return;
                    }
                    onLinkClick?.(first);
                  }}
                  className={`group flex items-center justify-between gap-3 w-full min-h-[56px] px-4 py-2.5 rounded-2xl transition-all duration-150 active:scale-[0.99] cursor-pointer ${theme.linkRowClass}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${theme.linkIconWrapClass}`}
                    >
                      <ChannelIcon icon={first.icon} className="w-[18px] h-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[15px] font-semibold truncate">{label}</div>
                      {desc && (
                        <div className={`text-xs truncate mt-0.5 ${theme.mutedTextClass}`}>
                          {desc}
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    className={`shrink-0 opacity-50 group-hover:opacity-90 transition-opacity ${theme.mutedTextClass}`}
                    aria-hidden="true"
                  >
                    {isRtl ? (
                      <ChevronLeft className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </span>
                </a>
              );
            })}
          </div>

          {/* Bottom Live Stats Bar: Online Now, Likes (Heart), Views (Eye) */}
          <div
            className={`mt-7 pt-4 border-t grid grid-cols-3 gap-2 text-center ${theme.dividerClass}`}
          >
            {/* Online Now (Simulated 100–300) */}
            <div className="flex flex-col items-center justify-center py-1 px-1.5 rounded-2xl">
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className={`text-sm sm:text-base font-bold tabular-nums ${theme.titleTextClass}`}>
                  {onlineCount.toLocaleString()}
                </span>
              </div>
              <span className={`text-[11px] font-medium mt-0.5 truncate max-w-full ${theme.mutedTextClass}`}>
                {t.onlineNow}
              </span>
            </div>

            {/* Likes (Interactive Heart — Real for members, 1000-3000 ticking for Admin) */}
            <button
              type="button"
              onClick={() => {
                if (isAdminCard) {
                  setAdminLikes((prev) => (prev >= 3000 ? 1380 : prev + 1));
                  if (!isPreview && !liked) {
                    onLikeCard?.();
                  }
                  return;
                }
                if (isPreview) {
                  setPreviewLiked(true);
                  return;
                }
                if (!liked) {
                  onLikeCard?.();
                }
              }}
              aria-label={t.likeCardAria}
              aria-pressed={liked || previewLiked}
              className={`flex flex-col items-center justify-center py-1 px-1.5 rounded-2xl transition-colors cursor-pointer ${
                theme.isDark ? 'hover:bg-zinc-800/60' : 'hover:bg-slate-100/70'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Heart
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    liked || previewLiked
                      ? 'fill-rose-500 text-rose-500 scale-110'
                      : 'text-rose-500'
                  }`}
                />
                <span className={`text-sm sm:text-base font-bold tabular-nums ${theme.titleTextClass}`}>
                  {(isAdminCard
                    ? adminLikes
                    : (card.likesCount ?? 0) + (isPreview && previewLiked ? 1 : 0)
                  ).toLocaleString()}
                </span>
              </div>
              <span className={`text-[11px] font-medium mt-0.5 truncate max-w-full ${theme.mutedTextClass}`}>
                {t.likesLabel}
              </span>
            </button>

            {/* Views (Real for members, 1000-3000 ticking for Admin) */}
            <div className="flex flex-col items-center justify-center py-1 px-1.5 rounded-2xl">
              <div className="flex items-center gap-1.5">
                <Eye className={`w-4 h-4 shrink-0 ${theme.accentTextClass}`} />
                <span className={`text-sm sm:text-base font-bold tabular-nums ${theme.titleTextClass}`}>
                  {(isAdminCard ? adminViews : card.viewsCount).toLocaleString()}
                </span>
              </div>
              <span className={`text-[11px] font-medium mt-0.5 truncate max-w-full ${theme.mutedTextClass}`}>
                {t.views}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Business Card Lightbox Modal */}
      {cardZoomOpen && card.businessCardImageUrl && !cardImgError && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          onClick={() => setCardZoomOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-2xl rounded-3xl border p-3 sm:p-4 shadow-2xl ${
              theme.isDark
                ? 'bg-zinc-900 border-zinc-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between gap-3 mb-3 px-1">
              <span className={`text-sm font-bold truncate ${theme.titleTextClass}`}>
                {t.personalCardBadge} — {displayName}
              </span>
              <button
                type="button"
                onClick={() => setCardZoomOpen(false)}
                aria-label={t.close}
                className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl cursor-pointer ${
                  theme.isDark
                    ? 'text-zinc-300 hover:bg-zinc-800'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-black/10 bg-white">
              <img
                src={card.businessCardImageUrl}
                alt={`${t.personalCardBadge} - ${displayName}`}
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-[75vh] object-contain mx-auto"
              />
            </div>
          </div>
        </div>
      )}

      {/* Multi-Item / Payment Chooser Bottom Sheet / Modal */}
      {openGroup && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm sm:p-4"
          onClick={() => setOpenGroup(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border p-5 sm:p-6 shadow-xl max-h-[85vh] overflow-y-auto ${
              theme.isDark
                ? 'bg-zinc-900 border-zinc-800'
                : 'bg-white border-slate-200'
            }`}
          >
            {/* Mobile Sheet Handle */}
            <div
              className={`sm:hidden w-10 h-1.5 rounded-full mx-auto mb-4 ${
                theme.isDark ? 'bg-zinc-700' : 'bg-slate-300'
              }`}
            />

            <div className="flex items-center justify-between gap-3 mb-1">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: theme.swatchHex }}
                >
                  <ChannelIcon
                    icon={
                      openGroup.key === 'group-payments' && openGroup.items.length > 1
                        ? 'credit-card'
                        : openGroup.items[0]?.icon || CHANNEL_META[openGroup.type].defaultIcon
                    }
                    className="w-4 h-4"
                  />
                </span>
                <h3 className={`text-base font-bold truncate ${theme.titleTextClass}`}>
                  {openGroup.items.length > 1
                    ? lang === 'ar'
                      ? CHANNEL_META[openGroup.type].groupLabelAr
                      : CHANNEL_META[openGroup.type].groupLabelEn
                    : getItemLabel(openGroup.items[0])}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setOpenGroup(null)}
                aria-label={t.close}
                className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl cursor-pointer ${
                  theme.isDark
                    ? 'text-zinc-400 hover:bg-zinc-800'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {openGroup.items.length > 1 && (
              <p className={`text-xs mb-4 ${theme.mutedTextClass}`}>{t.selectOptionDesc}</p>
            )}

            <div className="space-y-2.5 mt-4">
              {openGroup.items.map((item) => {
                const label = getItemLabel(item);
                const desc = getItemDescription(item);
                const href = buildActionHref(item.type, item.value);
                const isUrl = Boolean(href && href !== '#');
                const isPay = isPaymentOrWalletType(item.type);
                const isCopied = copiedItemId === item.id;

                if (isPay && !isUrl) {
                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-2xl border space-y-3 ${
                        theme.isDark
                          ? 'border-zinc-800 bg-zinc-950/60'
                          : 'border-slate-200 bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${theme.linkIconWrapClass}`}
                        >
                          <ChannelIcon icon={item.icon} className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className={`text-sm font-bold ${theme.titleTextClass}`}>{label}</div>
                          {desc && (
                            <div className={`text-xs mt-0.5 ${theme.mutedTextClass}`}>{desc}</div>
                          )}
                        </div>
                      </div>

                      <div
                        className={`p-2.5 rounded-xl border text-xs font-mono-tabular break-all select-all ${
                          theme.isDark
                            ? 'bg-zinc-900 border-zinc-700 text-zinc-100'
                            : 'bg-white border-slate-200 text-slate-900'
                        }`}
                        dir="ltr"
                      >
                        {item.value}
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleCopyValue(item)}
                        className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${theme.primaryBtnClass}`}
                      >
                        {isCopied ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                        <span>{isCopied ? t.copiedAddress : t.copyAddress}</span>
                      </button>
                    </div>
                  );
                }

                return (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-2xl border transition-colors ${
                      theme.isDark
                        ? 'border-zinc-800 hover:border-zinc-700 bg-zinc-950/50'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <a
                        href={isPreview ? undefined : href}
                        target={href.startsWith('http') && !isPreview ? '_blank' : undefined}
                        rel={
                          href.startsWith('http') && !isPreview
                            ? 'noopener noreferrer'
                            : undefined
                        }
                        onClick={(e) => {
                          if (isPreview) {
                            e.preventDefault();
                            return;
                          }
                          onLinkClick?.(item);
                        }}
                        className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                      >
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${theme.linkIconWrapClass}`}
                        >
                          <ChannelIcon icon={item.icon} className="w-5 h-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className={`text-sm font-bold truncate ${theme.titleTextClass}`}>
                            {label}
                          </div>
                          {desc ? (
                            <div className={`text-xs mt-0.5 line-clamp-2 ${theme.mutedTextClass}`}>
                              {desc}
                            </div>
                          ) : (
                            <div
                              className={`text-xs font-mono-tabular truncate mt-0.5 ${theme.mutedTextClass}`}
                              dir="ltr"
                            >
                              {item.value}
                            </div>
                          )}
                        </div>
                        <ExternalLink className={`w-4 h-4 shrink-0 ${theme.mutedTextClass}`} />
                      </a>

                      {isPay && (
                        <button
                          type="button"
                          onClick={() => void handleCopyValue(item)}
                          title={t.copyAddress}
                          className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border shrink-0 cursor-pointer ${
                            theme.isDark
                              ? 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {isCopied ? (
                            <Check className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
