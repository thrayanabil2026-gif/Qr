import React, { Suspense, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  LayoutDashboard,
  MessageCircle,
  Share2,
  ShoppingBag,
  UserPlus,
  X,
} from 'lucide-react';
import {
  BusinessCard,
  CardLink,
  CardServiceItem,
  CardTeamMember,
  LangCode,
  ThemeKey,
} from '../types/card';
import {
  getEffectiveThemePalette,
  getSavedNightMode,
  getSavedVisitorTheme,
  saveNightMode,
  saveVisitorTheme,
} from '../lib/themes';
import { UI_TEXT } from '../lib/i18n';
import {
  buildInviteWhatsAppHref,
  getInviteShareUrl,
  getPermanentCardUrl,
  isAdminFeaturedCard,
} from '../lib/cardUtils';
import { fetchPublicCardSummaryBySlug } from '../lib/cardService';
import {
  isCardProductActive,
  isProductGloballyEnabled,
  PLATFORM_PRODUCTS,
} from '../lib/catalogProducts';
import { CardCanvas } from './CardCanvas';

const QrCodeModal = React.lazy(() =>
  import('./QrCodeModal').then((m) => ({ default: m.QrCodeModal }))
);

interface PublicCardViewProps {
  card: BusinessCard;
  links: CardLink[];
  lang: LangCode;
  onToggleLang: () => void;
  inviteRef?: string | null;
  onNavigateCard?: (slug: string) => void;
  onNavigateDashboard: (
    refSlug?: string,
    tab?: 'links' | 'products' | 'appearance' | 'qr' | 'overview' | 'admin'
  ) => void;
  isSignedIn: boolean;
  isDemo?: boolean;
  onRecordClick?: (linkId: string) => void;
  onLikeCard?: () => void;
  liked?: boolean;
  catalogOverrides?: Record<string, boolean>;
  services?: CardServiceItem[];
  teamMembers?: CardTeamMember[];
  onSubmitLead?: (payload: {
    visitorName: string;
    visitorPhone: string;
    message: string;
  }) => Promise<void>;
}

export const PublicCardView: React.FC<PublicCardViewProps> = ({
  card,
  links,
  lang,
  onToggleLang,
  inviteRef,
  onNavigateCard,
  onNavigateDashboard,
  isSignedIn,
  isDemo = false,
  onRecordClick,
  onLikeCard,
  liked = false,
  catalogOverrides,
  services = [],
  teamMembers = [],
  onSubmitLead,
}) => {
  const [activeTheme, setActiveTheme] = useState<ThemeKey>(() => {
    return getSavedVisitorTheme(card.id) || card.defaultTheme || 'blue';
  });
  const [nightMode, setNightMode] = useState<boolean>(() => getSavedNightMode());
  const [qrOpen, setQrOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [desktopQrDataUrl, setDesktopQrDataUrl] = useState<string>('');
  const [inviterCard, setInviterCard] = useState<BusinessCard>(card);
  const [inviterAvatarErr, setInviterAvatarErr] = useState(false);
  const [shareAvatarErr, setShareAvatarErr] = useState(false);

  useEffect(() => {
    const saved = getSavedVisitorTheme(card.id);
    setActiveTheme(saved || card.defaultTheme || 'blue');
  }, [card.id, card.defaultTheme]);

  useEffect(() => {
    const cleanRef = (inviteRef || '').trim().toLowerCase();
    setInviterAvatarErr(false);
    if (!cleanRef || cleanRef === card.slug.toLowerCase()) {
      setInviterCard(card);
      return;
    }
    let cancelled = false;
    void fetchPublicCardSummaryBySlug(cleanRef).then((found) => {
      if (!cancelled) {
        setInviterCard(found || card);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [inviteRef, card]);

  useEffect(() => {
    setShareAvatarErr(false);
  }, [card.avatarUrl]);

  const permanentUrl = getPermanentCardUrl(card.id);
  const inviteShareUrl = getInviteShareUrl(card.slug);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(min-width: 1024px)').matches) return;
    let active = true;
    void import('qrcode').then(({ default: QRCode }) => {
      if (!active) return;
      QRCode.toDataURL(permanentUrl, {
        width: 360,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      })
        .then((url) => {
          if (active) setDesktopQrDataUrl(url);
        })
        .catch(() => {});
    });
    return () => {
      active = false;
    };
  }, [permanentUrl]);

  const theme = getEffectiveThemePalette(activeTheme, nightMode);
  const t = UI_TEXT[lang];

  const cardDisplayName =
    lang === 'en' && card.fullNameEn?.trim() ? card.fullNameEn : card.fullName;
  const inviterDisplayName =
    lang === 'en' && inviterCard.fullNameEn?.trim()
      ? inviterCard.fullNameEn
      : inviterCard.fullName;
  const inviterInitials = inviterDisplayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || '')
    .join('')
    .toUpperCase();

  const handleSelectTheme = (next: ThemeKey) => {
    setActiveTheme(next);
    saveVisitorTheme(card.id, next);
  };

  const handleToggleNightMode = () => {
    setNightMode((prev) => {
      const next = !prev;
      saveNightMode(next);
      return next;
    });
  };

  const handleCopyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteShareUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: cardDisplayName,
          text: t.inviteHeadline.replace('{name}', cardDisplayName),
          url: inviteShareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopyInviteLink();
  };

  const handleOpenShare = () => {
    setShareModalOpen(true);
  };

  const handleDownloadDesktopQr = () => {
    if (!desktopQrDataUrl) return;
    const link = document.createElement('a');
    link.href = desktopQrDataUrl;
    link.download = `qr-zadtoo-${card.slug}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isAdminCard = isAdminFeaturedCard(card);
  const displayedDesktopViews = isAdminCard
    ? Math.min(2950, 1860 + (card.viewsCount % 900))
    : card.viewsCount;
  const displayedDesktopLikes = isAdminCard
    ? Math.min(2950, 1420 + ((card.likesCount ?? 0) % 1200))
    : card.likesCount ?? 0;

  const visiblePublicProducts = PLATFORM_PRODUCTS.filter((p) =>
    isProductGloballyEnabled(p.id, catalogOverrides)
  );

  const handleScrollToProducts = () => {
    const el = document.getElementById('public-products-catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onNavigateDashboard(inviterCard.slug, 'products');
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${theme.pageBgClass}`}
    >
      {/* Top Bar (3-zone contract) */}
      <header
        className={`w-full border-b ${
          theme.isDark
            ? 'border-zinc-800 bg-zinc-950/90'
            : 'border-slate-200/80 bg-white/85'
        } backdrop-blur-md sticky top-0 z-30`}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="/"
            className={`text-lg font-bold tracking-tight whitespace-nowrap shrink-0 ${theme.titleTextClass}`}
          >
            {t.brand}
          </a>

          <nav className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm font-medium">
            {visiblePublicProducts.length > 0 && (
              <button
                type="button"
                onClick={handleScrollToProducts}
                className={`min-h-[40px] px-2 flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:underline cursor-pointer ${theme.titleTextClass}`}
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>{t.tabProducts}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleLang}
              className={`min-h-[40px] px-2 flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:underline cursor-pointer ${theme.mutedTextClass}`}
            >
              <Globe className="w-4 h-4" />
              <span>{lang === 'ar' ? 'English' : 'العربية'}</span>
            </button>
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className={`hidden sm:inline-flex min-h-[40px] px-2 items-center whitespace-nowrap shrink-0 hover:underline cursor-pointer ${theme.mutedTextClass}`}
            >
              {t.qrCode}
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onNavigateDashboard(inviterCard.slug)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${theme.primaryBtnClass}`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>{isSignedIn ? t.dashboard : t.createCard}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Primary Digital Business Card + Visitor Invitation Card */}
          <div className="lg:col-span-7 max-w-md w-full mx-auto lg:max-w-none">
            <CardCanvas
              card={card}
              links={links}
              activeTheme={activeTheme}
              onSelectTheme={handleSelectTheme}
              nightMode={nightMode}
              onToggleNightMode={handleToggleNightMode}
              lang={lang}
              onOpenQr={() => setQrOpen(true)}
              onShare={handleOpenShare}
              shareCopied={shareCopied}
              onLikeCard={onLikeCard}
              liked={liked}
              catalogOverrides={catalogOverrides}
              services={services}
              teamMembers={teamMembers}
              onSubmitLead={onSubmitLead}
              onNavigateSlug={onNavigateCard}
              onLinkClick={(link) => {
                if (!isDemo) {
                  onRecordClick?.(link.id);
                }
              }}
            />

            {/* Visitor Invitation Card showing Inviter's Photo, Name, and Link */}
            <div
              className={`mt-4 rounded-3xl border p-4 sm:p-5 shadow-sm transition-colors duration-200 ${theme.cardBgClass} ${theme.cardBorderClass}`}
            >
              <div className="flex items-center gap-3.5">
                <a
                  href={`/${inviterCard.slug}`}
                  onClick={(e) => {
                    if (onNavigateCard) {
                      e.preventDefault();
                      onNavigateCard(inviterCard.slug);
                    }
                  }}
                  className={`w-12 h-12 rounded-full overflow-hidden flex items-center justify-center shrink-0 ${theme.avatarRingClass} ${
                    theme.isDark ? 'bg-zinc-800' : 'bg-slate-100'
                  }`}
                >
                  {inviterCard.avatarUrl && !inviterAvatarErr ? (
                    <img
                      src={inviterCard.avatarUrl}
                      alt={inviterDisplayName}
                      referrerPolicy="no-referrer"
                      onError={() => setInviterAvatarErr(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className={`text-sm font-bold ${theme.titleTextClass}`}>
                      {inviterInitials || 'QR'}
                    </span>
                  )}
                </a>

                <div className="min-w-0 flex-1">
                  <div className={`text-sm font-bold leading-snug ${theme.titleTextClass}`}>
                    {t.inviteHeadline.replace('{name}', inviterDisplayName)}
                  </div>
                  <a
                    href={`/${inviterCard.slug}`}
                    onClick={(e) => {
                      if (onNavigateCard) {
                        e.preventDefault();
                        onNavigateCard(inviterCard.slug);
                      }
                    }}
                    className={`inline-flex items-center gap-1 text-xs font-mono-tabular mt-1 hover:underline ${theme.accentTextClass}`}
                    dir="ltr"
                  >
                    <span>QR.Zadtoo.com/{inviterCard.slug}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              </div>

              <p className={`text-xs leading-relaxed mt-3 ${theme.mutedTextClass}`}>
                {t.inviteSubtext}
              </p>

              <button
                type="button"
                onClick={() => onNavigateDashboard(inviterCard.slug)}
                className={`mt-3.5 w-full min-h-[44px] px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer ${theme.primaryBtnClass}`}
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>{isSignedIn ? t.dashboard : t.inviteCreateNow}</span>
              </button>
            </div>

            {/* Public Services & Products Catalog Showcase (Controlled by Admin visibility settings) */}
            {visiblePublicProducts.length > 0 && (
              <section
                id="public-products-catalog"
                className={`mt-4 rounded-3xl border p-4 sm:p-5 shadow-sm transition-colors duration-200 ${theme.cardBgClass} ${theme.cardBorderClass}`}
              >
                <div className="flex items-center justify-between gap-3 mb-3.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${theme.linkIconWrapClass}`}
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <h2 className={`text-sm sm:text-base font-bold truncate ${theme.titleTextClass}`}>
                        {t.productsCatalogTitle}
                      </h2>
                      <p className={`text-xs truncate ${theme.mutedTextClass}`}>
                        {t.productsCatalogDesc}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {visiblePublicProducts.map((product) => {
                    const pTitle = lang === 'ar' ? product.titleAr : product.titleEn;
                    const pTagline = lang === 'ar' ? product.taglineAr : product.taglineEn;
                    const pBadge =
                      (lang === 'ar' ? product.badgeLabelAr : product.badgeLabelEn) ||
                      t.freeBadge;
                    const activeOnViewedCard = isCardProductActive(
                      card.enabledProducts,
                      product.id,
                      catalogOverrides
                    );

                    return (
                      <div
                        key={product.id}
                        className={`p-3.5 rounded-2xl border transition-colors ${
                          theme.isDark
                            ? 'border-zinc-800 bg-zinc-950/50'
                            : 'border-slate-200/80 bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div
                              className={`text-[11px] font-mono-tabular font-semibold flex items-center gap-1.5 flex-wrap ${theme.mutedTextClass}`}
                            >
                              <span>{product.code}</span>
                              <span aria-hidden="true">·</span>
                              <span className={product.isFree ? 'text-emerald-600' : 'text-amber-600'}>
                                {pBadge}
                              </span>
                              {activeOnViewedCard && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className={theme.accentTextClass}>
                                    {t.enabledOnCardBadge}
                                  </span>
                                </>
                              )}
                            </div>
                            <div className={`text-sm font-bold mt-0.5 ${theme.titleTextClass}`}>
                              {pTitle}
                            </div>
                            <p className={`text-xs leading-relaxed mt-1 ${theme.mutedTextClass}`}>
                              {pTagline}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateDashboard(inviterCard.slug, 'products')}
                  className={`mt-4 w-full min-h-[44px] px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap ${theme.primaryBtnClass}`}
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>{t.enableProductBtn}</span>
                </button>
              </section>
            )}

            {/* Quiet Unboxed Footer Meta on Mobile */}
            <div className={`lg:hidden mt-5 text-center text-xs ${theme.mutedTextClass}`}>
              <div className="flex items-center justify-center gap-2 tabular-nums">
                <span className="font-mono-tabular" dir="ltr">
                  QR.Zadtoo.com/{card.slug}
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Companion Panel (Static QR + Stats + Platform CTA) */}
          <aside className="hidden lg:flex lg:col-span-5 flex-col gap-5 sticky top-22">
            {isDemo && (
              <div
                className={`rounded-2xl border p-4 text-xs leading-relaxed ${
                  theme.isDark
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-300'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                {t.demoNotice}
              </div>
            )}

            <div
              className={`rounded-3xl border p-6 shadow-sm transition-colors duration-200 ${theme.cardBgClass} ${theme.cardBorderClass}`}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className={`text-base font-bold ${theme.titleTextClass}`}>
                  {t.scanQrTitle}
                </h2>
                <span className={`text-xs font-mono-tabular ${theme.mutedTextClass}`} dir="ltr">
                  /{card.slug}
                </span>
              </div>

              <div
                className={`flex flex-col items-center rounded-2xl p-5 border ${
                  theme.isDark
                    ? 'bg-zinc-950/60 border-zinc-800'
                    : 'bg-slate-50 border-slate-200/80'
                }`}
              >
                {desktopQrDataUrl ? (
                  <div className="p-2.5 bg-white rounded-2xl shadow-sm">
                    <img
                      src={desktopQrDataUrl}
                      alt={`QR Code for ${card.fullName}`}
                      className="w-40 h-40 object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-44 h-44 bg-slate-200 rounded-2xl animate-pulse" />
                )}

                <p className={`text-xs text-center mt-3 leading-relaxed ${theme.mutedTextClass}`}>
                  {t.staticQrNotice}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 mt-4">
                <button
                  type="button"
                  onClick={() => void handleCopyInviteLink()}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${theme.secondaryBtnClass}`}
                >
                  {shareCopied ? (
                    <Check className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>{shareCopied ? t.copied : t.copyInviteLink}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadDesktopQr}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${theme.secondaryBtnClass}`}
                >
                  <Download className="w-4 h-4" />
                  <span>{t.downloadPng}</span>
                </button>
              </div>

              {/* Quiet Unboxed Stats Row */}
              <div
                className={`mt-5 pt-4 border-t grid grid-cols-3 gap-2 text-center ${theme.dividerClass}`}
              >
                <div>
                  <div className={`text-lg font-bold tabular-nums ${theme.titleTextClass}`}>
                    {displayedDesktopViews.toLocaleString()}
                  </div>
                  <div className={`text-xs ${theme.mutedTextClass}`}>{t.views}</div>
                </div>
                <div>
                  <div className={`text-lg font-bold tabular-nums ${theme.titleTextClass}`}>
                    {displayedDesktopLikes.toLocaleString()}
                  </div>
                  <div className={`text-xs ${theme.mutedTextClass}`}>{t.likesLabel}</div>
                </div>
                <div>
                  <div className={`text-lg font-bold tabular-nums ${theme.titleTextClass}`}>
                    {card.totalClicks.toLocaleString()}
                  </div>
                  <div className={`text-xs ${theme.mutedTextClass}`}>{t.clicks}</div>
                </div>
              </div>
            </div>

            {/* Platform Multi-User Referral CTA */}
            <div
              className={`rounded-3xl border p-5 flex items-center justify-between gap-3 ${theme.cardBgClass} ${theme.cardBorderClass}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-full overflow-hidden flex items-center justify-center shrink-0 ${theme.avatarRingClass} ${
                    theme.isDark ? 'bg-zinc-800' : 'bg-slate-100'
                  }`}
                >
                  {inviterCard.avatarUrl && !inviterAvatarErr ? (
                    <img
                      src={inviterCard.avatarUrl}
                      alt={inviterDisplayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className={`text-xs font-bold ${theme.titleTextClass}`}>
                      {inviterInitials || 'QR'}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className={`text-xs font-bold truncate ${theme.titleTextClass}`}>
                    {inviterDisplayName}
                  </div>
                  <div className={`text-[11px] truncate font-mono-tabular ${theme.mutedTextClass}`} dir="ltr">
                    QR.Zadtoo.com/{inviterCard.slug}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateDashboard(inviterCard.slug)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${theme.primaryBtnClass}`}
              >
                <UserPlus className="w-4 h-4" />
                <span>{isSignedIn ? t.dashboard : t.createCard}</span>
              </button>
            </div>
          </aside>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer
        className={`w-full border-t py-5 px-4 ${
          theme.isDark ? 'border-zinc-900' : 'border-slate-200/70'
        }`}
      >
        <div
          className={`max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs ${theme.mutedTextClass}`}
        >
          <span className="font-mono-tabular" dir="ltr">
            © {new Date().getFullYear()} QR.Zadtoo.com
          </span>
          <button
            type="button"
            onClick={() => onNavigateDashboard(inviterCard.slug)}
            className="inline-flex items-center gap-1.5 hover:underline cursor-pointer"
          >
            <span>{isSignedIn ? t.dashboard : t.createAccountCta}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </footer>

      {/* Share & Invite Modal */}
      {shareModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm sm:p-4"
          onClick={() => setShareModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border p-5 sm:p-6 shadow-xl ${
              theme.isDark
                ? 'bg-zinc-900 border-zinc-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <div
              className={`sm:hidden w-10 h-1.5 rounded-full mx-auto mb-4 ${
                theme.isDark ? 'bg-zinc-700' : 'bg-slate-300'
              }`}
            />

            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: theme.swatchHex }}
                >
                  <Share2 className="w-4 h-4" />
                </span>
                <h3 className={`text-base font-bold truncate ${theme.titleTextClass}`}>
                  {t.shareCardTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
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

            <p className={`text-xs leading-relaxed mb-4 ${theme.mutedTextClass}`}>
              {t.shareCardSubtitle}
            </p>

            {/* Preview of Invitation Card sent to Visitors */}
            <div
              className={`rounded-2xl border p-3.5 mb-4 flex items-center gap-3 ${
                theme.isDark
                  ? 'border-zinc-800 bg-zinc-950/70'
                  : 'border-slate-200 bg-slate-50/80'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-full overflow-hidden flex items-center justify-center shrink-0 ${theme.avatarRingClass} ${
                  theme.isDark ? 'bg-zinc-800' : 'bg-slate-100'
                }`}
              >
                {card.avatarUrl && !shareAvatarErr ? (
                  <img
                    src={card.avatarUrl}
                    alt={cardDisplayName}
                    referrerPolicy="no-referrer"
                    onError={() => setShareAvatarErr(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className={`text-sm font-bold ${theme.titleTextClass}`}>
                    {cardDisplayName.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className={`text-xs font-bold leading-snug ${theme.titleTextClass}`}>
                  {t.inviteHeadline.replace('{name}', cardDisplayName)}
                </div>
                <div
                  className={`text-[11px] font-mono-tabular truncate mt-0.5 ${theme.accentTextClass}`}
                  dir="ltr"
                >
                  QR.Zadtoo.com/{card.slug}
                </div>
              </div>
            </div>

            <div
              className={`p-2.5 rounded-xl border text-xs font-mono-tabular truncate mb-4 ${
                theme.isDark
                  ? 'bg-zinc-950 border-zinc-800 text-zinc-200'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
              dir="ltr"
            >
              {inviteShareUrl}
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => void handleCopyInviteLink()}
                className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer ${theme.primaryBtnClass}`}
              >
                {shareCopied ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>{shareCopied ? t.copied : t.copyInviteLink}</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={buildInviteWhatsAppHref(cardDisplayName, inviteShareUrl, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${theme.secondaryBtnClass}`}
                >
                  <MessageCircle className="w-4 h-4 text-emerald-500" />
                  <span>{t.shareViaWhatsApp}</span>
                </a>

                {typeof navigator !== 'undefined' && 'share' in navigator && (
                  <button
                    type="button"
                    onClick={() => void handleNativeShare()}
                    className={`min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${theme.secondaryBtnClass}`}
                  >
                    <Share2 className="w-4 h-4" />
                    <span>{t.shareViaNative}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {qrOpen && (
        <Suspense fallback={null}>
          <QrCodeModal
            isOpen={qrOpen}
            onClose={() => setQrOpen(false)}
            cardId={card.id}
            slug={card.slug}
            fullName={cardDisplayName}
            lang={lang}
            accentHex={theme.swatchHex}
          />
        </Suspense>
      )}
    </div>
  );
};
