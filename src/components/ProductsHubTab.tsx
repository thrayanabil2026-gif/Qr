import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Award,
  BadgeCheck,
  Ban,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Gift,
  Globe,
  MessageCircle,
  MessageSquare,
  PhoneCall,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  Users,
} from 'lucide-react';
import {
  BusinessCard,
  CardLead,
  CardReferral,
  CardServiceItem,
  CardTeamMember,
  CatalogProductId,
  LangCode,
  VALIDATION_LIMITS,
} from '../types/card';
import {
  isCardProductActive,
  isProductGloballyEnabled,
  PLATFORM_PRODUCTS,
  PlatformProductDefinition,
} from '../lib/catalogProducts';
import { CARD_THEMES } from '../lib/themes';
import {
  buildZadtooCallHref,
  buildZadtooCallSetupHref,
  getInviteShareUrl,
  getMembershipDays,
  getPermanentCardUrl,
  isCardGoldVerified,
} from '../lib/cardUtils';
import { UI_TEXT } from '../lib/i18n';

interface ProductsHubTabProps {
  card: BusinessCard;
  lang: LangCode;
  isAdmin: boolean;
  catalogOverrides: Record<string, boolean>;
  services: CardServiceItem[];
  leads: CardLead[];
  teamMembers: CardTeamMember[];
  referrals: CardReferral[];
  verificationBusy: boolean;
  verificationNotice: boolean;
  onRequestVerification: () => Promise<void>;
  onToggleProduct: (productId: CatalogProductId) => Promise<void>;
  onUpdateAddons: (
    updates: Partial<{
      companyName: string;
      workHours: string;
      intlCallNumber: string;
      intlCallNote: string;
    }>
  ) => Promise<void>;
  onAddService: (input: {
    title: string;
    titleEn?: string;
    description?: string;
    descriptionEn?: string;
    price?: string;
    actionType: 'whatsapp' | 'link';
    actionValue?: string;
  }) => Promise<void>;
  onToggleServiceActive: (service: CardServiceItem) => Promise<void>;
  onDeleteService: (serviceId: string) => Promise<void>;
  onDeleteLead: (leadId: string) => Promise<void>;
  onAddTeamMember: (input: {
    name: string;
    role?: string;
    slugOrPhone?: string;
  }) => Promise<void>;
  onDeleteTeamMember: (memberId: string) => Promise<void>;
}

function ProductIcon({
  icon,
  className = 'w-5 h-5',
}: {
  icon: PlatformProductDefinition['icon'];
  className?: string;
}) {
  switch (icon) {
    case 'shopping-bag':
      return <ShoppingBag className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
    case 'gift':
      return <Gift className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'message-square':
      return <MessageSquare className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'phone-call':
      return <PhoneCall className={className} />;
  }
}

export const ProductsHubTab: React.FC<ProductsHubTabProps> = ({
  card,
  lang,
  isAdmin,
  catalogOverrides,
  services,
  leads,
  teamMembers,
  referrals,
  verificationBusy,
  verificationNotice,
  onRequestVerification,
  onToggleProduct,
  onUpdateAddons,
  onAddService,
  onToggleServiceActive,
  onDeleteService,
  onDeleteLead,
  onAddTeamMember,
  onDeleteTeamMember,
}) => {
  const t = UI_TEXT[lang];
  const [togglingId, setTogglingId] = useState<CatalogProductId | null>(null);

  // Add Service Form State
  const [svcTitle, setSvcTitle] = useState('');
  const [svcTitleEn, setSvcTitleEn] = useState('');
  const [svcPrice, setSvcPrice] = useState('');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcActionType, setSvcActionType] = useState<'whatsapp' | 'link'>('whatsapp');
  const [svcActionValue, setSvcActionValue] = useState('');
  const [svcBusy, setSvcBusy] = useState(false);

  // Team & Company State
  const [companyDraft, setCompanyDraft] = useState(card.companyName || '');
  const [savingCompany, setSavingCompany] = useState(false);
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState('');
  const [memberContact, setMemberContact] = useState('');
  const [teamBusy, setTeamBusy] = useState(false);

  // Business Hours State
  const [hoursDraft, setHoursDraft] = useState(card.workHours || '');
  const [savingHours, setSavingHours] = useState(false);

  // International Calling Number & zadtoo.com/call Bridge State
  const [intlNumberDraft, setIntlNumberDraft] = useState(card.intlCallNumber || '');
  const [intlNoteDraft, setIntlNoteDraft] = useState(card.intlCallNote || '');
  const [savingIntlCall, setSavingIntlCall] = useState(false);

  // Wallpaper & NFC State
  const [wallpaperDataUrl, setWallpaperDataUrl] = useState('');
  const [generatingWallpaper, setGeneratingWallpaper] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const workspaceRefs = useRef<Partial<Record<CatalogProductId, HTMLDivElement | null>>>({});

  useEffect(() => {
    setCompanyDraft(card.companyName || '');
  }, [card.companyName]);

  useEffect(() => {
    setHoursDraft(card.workHours || '');
  }, [card.workHours]);

  useEffect(() => {
    setIntlNumberDraft(card.intlCallNumber || '');
    setIntlNoteDraft(card.intlCallNote || '');
  }, [card.intlCallNumber, card.intlCallNote]);

  const visibleCatalog = PLATFORM_PRODUCTS.filter(
    (p) => isAdmin || isProductGloballyEnabled(p.id, catalogOverrides)
  );

  const enabledProducts = card.enabledProducts || [];

  const isServicesActive = isCardProductActive(
    enabledProducts,
    'services_storefront',
    catalogOverrides
  );
  const isWallpaperActive = isCardProductActive(
    enabledProducts,
    'qr_wallpaper_nfc',
    catalogOverrides
  );
  const isReferralsActive = isCardProductActive(
    enabledProducts,
    'referral_rewards',
    catalogOverrides
  );
  const isTeamActive = isCardProductActive(
    enabledProducts,
    'team_cards',
    catalogOverrides
  );
  const isLeadsActive = isCardProductActive(
    enabledProducts,
    'lead_capture',
    catalogOverrides
  );
  const isHoursActive = isCardProductActive(
    enabledProducts,
    'business_hours',
    catalogOverrides
  );
  const isVerificationActive = isCardProductActive(
    enabledProducts,
    'gold_verification',
    catalogOverrides
  );
  const isIntlCallActive = isCardProductActive(
    enabledProducts,
    'intl_call_number',
    catalogOverrides
  );

  const hasAnyActiveWorkspace =
    isServicesActive ||
    isWallpaperActive ||
    isReferralsActive ||
    isTeamActive ||
    isLeadsActive ||
    isHoursActive ||
    isVerificationActive ||
    isIntlCallActive;

  const permanentUrl = getPermanentCardUrl(card.id);
  const inviteUrl = getInviteShareUrl(card.slug);
  const zadtooSetupHref = buildZadtooCallSetupHref(card.slug);
  const zadtooBridgeHref = buildZadtooCallHref(intlNumberDraft || card.intlCallNumber, card.slug);

  const copyValue = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedToken(key);
      setTimeout(() => setCopiedToken(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleToggle = async (productId: CatalogProductId) => {
    const wasEnabled = enabledProducts.includes(productId);
    setTogglingId(productId);
    try {
      await onToggleProduct(productId);
      if (!wasEnabled) {
        window.setTimeout(() => {
          workspaceRefs.current[productId]?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
          });
        }, 120);
      }
    } finally {
      setTogglingId(null);
    }
  };

  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!svcTitle.trim()) return;
    setSvcBusy(true);
    try {
      await onAddService({
        title: svcTitle.trim(),
        titleEn: svcTitleEn.trim() || undefined,
        description: svcDesc.trim() || undefined,
        price: svcPrice.trim() || undefined,
        actionType: svcActionType,
        actionValue: svcActionValue.trim() || undefined,
      });
      setSvcTitle('');
      setSvcTitleEn('');
      setSvcPrice('');
      setSvcDesc('');
      setSvcActionValue('');
    } finally {
      setSvcBusy(false);
    }
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCompany(true);
    try {
      await onUpdateAddons({ companyName: companyDraft.trim() });
    } finally {
      setSavingCompany(false);
    }
  };

  const handleTeamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim()) return;
    setTeamBusy(true);
    try {
      await onAddTeamMember({
        name: memberName.trim(),
        role: memberRole.trim() || undefined,
        slugOrPhone: memberContact.trim() || undefined,
      });
      setMemberName('');
      setMemberRole('');
      setMemberContact('');
    } finally {
      setTeamBusy(false);
    }
  };

  const handleSaveHours = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingHours(true);
    try {
      await onUpdateAddons({ workHours: hoursDraft.trim() });
    } finally {
      setSavingHours(false);
    }
  };

  const handleSaveIntlCall = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingIntlCall(true);
    try {
      await onUpdateAddons({
        intlCallNumber: intlNumberDraft.trim(),
        intlCallNote: intlNoteDraft.trim(),
      });
    } finally {
      setSavingIntlCall(false);
    }
  };

  const generateLockscreenWallpaper = async () => {
    setGeneratingWallpaper(true);
    try {
      const W = 1080;
      const H = 1920;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const themeHex = (CARD_THEMES[card.defaultTheme] || CARD_THEMES.blue).swatchHex;

      // Rich dark-accent gradient backdrop
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#090D16');
      grad.addColorStop(0.55, '#111827');
      grad.addColorStop(1, themeHex);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle top glow
      const glow = ctx.createRadialGradient(W / 2, 420, 40, W / 2, 420, 520);
      glow.addColorStop(0, `${themeHex}55`);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Brand header
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 34px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('QR.Zadtoo.com', W / 2, 340);

      // Member display name
      const displayName =
        lang === 'en' && card.fullNameEn?.trim() ? card.fullNameEn : card.fullName;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 62px system-ui, -apple-system, sans-serif';
      ctx.fillText(displayName.slice(0, 32), W / 2, 470);

      const displayTitle =
        lang === 'en' && card.jobTitleEn?.trim() ? card.jobTitleEn : card.jobTitle;
      if (displayTitle) {
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '500 36px system-ui, -apple-system, sans-serif';
        ctx.fillText(displayTitle.slice(0, 46), W / 2, 535);
      }

      // White rounded QR frame
      const boxSize = 620;
      const boxX = (W - boxSize) / 2;
      const boxY = 640;
      const r = 48;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(boxX + r, boxY);
      ctx.lineTo(boxX + boxSize - r, boxY);
      ctx.quadraticCurveTo(boxX + boxSize, boxY, boxX + boxSize, boxY + r);
      ctx.lineTo(boxX + boxSize, boxY + boxSize - r);
      ctx.quadraticCurveTo(boxX + boxSize, boxY + boxSize, boxX + boxSize - r, boxY + boxSize);
      ctx.lineTo(boxX + r, boxY + boxSize);
      ctx.quadraticCurveTo(boxX, boxY + boxSize, boxX, boxY + boxSize - r);
      ctx.lineTo(boxX, boxY + r);
      ctx.quadraticCurveTo(boxX, boxY, boxX + r, boxY);
      ctx.closePath();
      ctx.fill();

      // Render crisp QR code onto offscreen canvas
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, permanentUrl, {
        width: 520,
        margin: 1,
        color: { dark: '#0f172a', light: '#ffffff' },
      });
      ctx.drawImage(qrCanvas, (W - 520) / 2, boxY + 50, 520, 520);

      // Footer slug handle
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 38px monospace';
      ctx.fillText(`QR.Zadtoo.com/${card.slug}`, W / 2, boxY + boxSize + 95);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '500 28px system-ui, -apple-system, sans-serif';
      ctx.fillText(
        lang === 'ar' ? 'امسح الرمز لحفظ جهة الاتصال' : 'Scan QR to save digital card',
        W / 2,
        boxY + boxSize + 150
      );

      setWallpaperDataUrl(canvas.toDataURL('image/png'));
    } finally {
      setGeneratingWallpaper(false);
    }
  };

  useEffect(() => {
    if (isWallpaperActive && !wallpaperDataUrl) {
      void generateLockscreenWallpaper();
    }
  }, [isWallpaperActive, card.id, card.defaultTheme, card.slug]);

  const downloadWallpaper = () => {
    if (!wallpaperDataUrl) return;
    const a = document.createElement('a');
    a.href = wallpaperDataUrl;
    a.download = `qr-wallpaper-${card.slug}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const referralTarget =
    referrals.length < 5 ? 5 : referrals.length < 15 ? 15 : 30;
  const referralPct = Math.min(100, Math.round((referrals.length / referralTarget) * 100));

  return (
    <div className="space-y-6">
      {/* Catalog Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-900">{t.productsCatalogTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            {t.productsCatalogDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleCatalog.map((product) => {
            const title = lang === 'ar' ? product.titleAr : product.titleEn;
            const tagline = lang === 'ar' ? product.taglineAr : product.taglineEn;
            const description = lang === 'ar' ? product.descriptionAr : product.descriptionEn;
            const highlights = lang === 'ar' ? product.highlightsAr : product.highlightsEn;
            const globallyVisible = isProductGloballyEnabled(product.id, catalogOverrides);
            const activeOnCard = enabledProducts.includes(product.id);
            const busy = togglingId === product.id;

            return (
              <div
                key={product.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 sm:p-5 transition-colors ${
                  activeOnCard
                    ? 'border-slate-900 bg-slate-50/70'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          activeOnCard
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <ProductIcon icon={product.icon} className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-mono-tabular font-semibold text-slate-500 flex items-center gap-1.5 flex-wrap">
                          <span>{product.code}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              product.isFree ? 'text-emerald-700' : 'text-amber-700'
                            }
                          >
                            {(lang === 'ar'
                              ? product.badgeLabelAr
                              : product.badgeLabelEn) || t.freeBadge}
                          </span>
                          {!globallyVisible && isAdmin && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-rose-600">{t.adminProductHidden}</span>
                            </>
                          )}
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug mt-0.5">
                          {title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-slate-700 mt-3">{tagline}</p>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1.5">{description}</p>

                  <ul className="mt-3 space-y-1">
                    {highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-600 flex items-start gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-200/70 flex items-center justify-between gap-3">
                  <span
                    className={`text-xs font-semibold ${
                      activeOnCard
                        ? 'text-emerald-700'
                        : product.isFree
                          ? 'text-slate-500'
                          : 'text-amber-700'
                    }`}
                  >
                    {activeOnCard
                      ? t.enabledOnCardBadge
                      : (lang === 'ar' ? product.badgeLabelAr : product.badgeLabelEn) ||
                        t.freeBadge}
                  </span>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleToggle(product.id)}
                    className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60 ${
                      activeOnCard
                        ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    {busy
                      ? t.saving
                      : activeOnCard
                        ? t.disableProductBtn
                        : t.enableProductBtn}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Product Workspaces */}
      <div className="space-y-4">
        <div className="px-1">
          <h3 className="text-base font-bold text-slate-900">{t.activeWorkspacesTitle}</h3>
          {!hasAnyActiveWorkspace && (
            <p className="text-xs text-slate-500 mt-1">{t.noProductsEnabledHint}</p>
          )}
        </div>

        {/* Workspace 1: Services & Products Storefront */}
        {isServicesActive && (
          <div
            ref={(el) => {
              workspaceRefs.current.services_storefront = el;
            }}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </span>
              <h4 className="text-base font-bold text-slate-900">{t.servicesSectionTitle}</h4>
            </div>
            {services.length === 0 && (
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
                {lang === 'ar'
                  ? 'المنتج مفعّل الآن! أضف خدمة أو منتجاً واحداً على الأقل أدناه ليظهر هذا القسم للزوار على بطاقتك الرئيسية.'
                  : 'Storefront active! Add at least one service or product below to display this section on your public card.'}
              </div>
            )}

            <form
              onSubmit={handleServiceSubmit}
              className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.serviceTitleLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={svcTitle}
                    onChange={(e) => setSvcTitle(e.target.value)}
                    maxLength={VALIDATION_LIMITS.SERVICE_TITLE_MAX}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.servicePriceLabel}
                  </label>
                  <input
                    type="text"
                    value={svcPrice}
                    onChange={(e) => setSvcPrice(e.target.value)}
                    maxLength={VALIDATION_LIMITS.SERVICE_PRICE_MAX}
                    placeholder={lang === 'ar' ? 'مثال: 150 ر.س' : 'e.g. $49'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.serviceDescLabel}
                  </label>
                  <input
                    type="text"
                    value={svcDesc}
                    onChange={(e) => setSvcDesc(e.target.value)}
                    maxLength={VALIDATION_LIMITS.SERVICE_DESC_MAX}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.serviceTitleEnLabel}
                  </label>
                  <input
                    type="text"
                    value={svcTitleEn}
                    onChange={(e) => setSvcTitleEn(e.target.value)}
                    maxLength={VALIDATION_LIMITS.SERVICE_TITLE_MAX}
                    dir="ltr"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.serviceActionTypeLabel}
                  </label>
                  <select
                    value={svcActionType}
                    onChange={(e) =>
                      setSvcActionType(e.target.value as 'whatsapp' | 'link')
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-slate-900"
                  >
                    <option value="whatsapp">{t.serviceActionWhatsapp}</option>
                    <option value="link">{t.serviceActionLink}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.serviceActionValueLabel}
                  </label>
                  <input
                    type="text"
                    value={svcActionValue}
                    onChange={(e) => setSvcActionValue(e.target.value)}
                    maxLength={VALIDATION_LIMITS.LINK_VALUE_MAX}
                    dir="ltr"
                    placeholder={
                      svcActionType === 'whatsapp' ? '+966500000000' : 'https://...'
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-mono-tabular outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={svcBusy}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>{svcBusy ? t.saving : t.addServiceBtn}</span>
              </button>
            </form>

            {services.length === 0 ? (
              <p className="text-xs text-slate-500">{t.noServicesYet}</p>
            ) : (
              <div className="space-y-2.5">
                {services.map((svc) => (
                  <div
                    key={svc.id}
                    className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border ${
                      svc.isActive
                        ? 'border-slate-200 bg-white'
                        : 'border-slate-200/70 bg-slate-50 opacity-65'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-slate-900 truncate">
                          {svc.title}
                        </span>
                        {svc.price && (
                          <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                            · {svc.price}
                          </span>
                        )}
                      </div>
                      {svc.description && (
                        <p className="text-xs text-slate-600 truncate mt-0.5">
                          {svc.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void onToggleServiceActive(svc)}
                        aria-label={svc.isActive ? t.visibleOnCard : t.hiddenOnCard}
                        className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border cursor-pointer ${
                          svc.isActive
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 text-slate-400'
                        }`}
                      >
                        {svc.isActive ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteService(svc.id)}
                        aria-label={t.deleteLink}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Workspace 2: QR Lockscreen Wallpaper & NFC */}
        {isWallpaperActive && (
          <div
            ref={(el) => {
              workspaceRefs.current.qr_wallpaper_nfc = el;
            }}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </span>
              <h4 className="text-base font-bold text-slate-900">
                {lang === 'ar'
                  ? 'خلفية شاشة القفل QR وأداة NFC'
                  : 'QR Lockscreen Wallpaper & NFC Toolkit'}
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
              <div className="flex flex-col items-center p-4 rounded-2xl border border-slate-200 bg-slate-50">
                {wallpaperDataUrl ? (
                  <img
                    src={wallpaperDataUrl}
                    alt="QR Lockscreen Wallpaper"
                    className="w-44 rounded-2xl shadow-md border border-slate-200 object-cover aspect-[9/16]"
                  />
                ) : (
                  <div className="w-44 aspect-[9/16] rounded-2xl bg-slate-200 animate-pulse" />
                )}
              </div>

              <div className="space-y-3.5">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void generateLockscreenWallpaper()}
                    disabled={generatingWallpaper}
                    className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    {generatingWallpaper ? t.saving : t.generateWallpaperBtn}
                  </button>
                  <button
                    type="button"
                    onClick={downloadWallpaper}
                    disabled={!wallpaperDataUrl}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t.downloadWallpaperBtn}</span>
                  </button>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2">
                  <p className="text-xs text-slate-600 leading-relaxed">{t.nfcGuideText}</p>
                  <div className="flex items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
                    <span className="text-xs font-mono-tabular text-slate-900 truncate" dir="ltr">
                      {permanentUrl}
                    </span>
                    <button
                      type="button"
                      onClick={() => void copyValue('nfc', permanentUrl)}
                      className="min-h-[34px] px-3 rounded-lg bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      {copiedToken === 'nfc' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedToken === 'nfc' ? t.copied : t.copyNfcLinkBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Workspace 3: Referral Tracker & Rewards */}
        {isReferralsActive && (
          <div
            ref={(el) => {
              workspaceRefs.current.referral_rewards = el;
            }}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <Gift className="w-4 h-4" />
                </span>
                <h4 className="text-base font-bold text-slate-900">
                  {lang === 'ar' ? 'برنامج الدعوات والمكافآت' : 'Referral Tracker & Rewards'}
                </h4>
              </div>
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                {t.referralsCountLabel}: {referrals.length} / {referralTarget}
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.max(referrals.length > 0 ? 6 : 0, referralPct)}%`,
                  backgroundColor: (CARD_THEMES[card.defaultTheme] || CARD_THEMES.blue).swatchHex,
                }}
              />
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-500">{t.referralLinkLabel}</div>
                <div className="text-xs font-mono-tabular text-slate-900 truncate mt-0.5" dir="ltr">
                  {inviteUrl}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void copyValue('ref', inviteUrl)}
                className="min-h-[38px] px-3 rounded-xl bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
              >
                {copiedToken === 'ref' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedToken === 'ref' ? t.copied : t.copyInviteLink}</span>
              </button>
            </div>

            {referrals.length === 0 ? (
              <p className="text-xs text-slate-500">{t.noReferralsYet}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {referrals.map((ref) => (
                  <div
                    key={ref.id}
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono-tabular text-slate-800 flex items-center justify-between"
                    dir="ltr"
                  >
                    <span>QR.Zadtoo.com/{ref.referredSlug}</span>
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Workspace 4: Team & Company Directory */}
        {isTeamActive && (
          <div
            ref={(el) => {
              workspaceRefs.current.team_cards = el;
            }}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </span>
              <h4 className="text-base font-bold text-slate-900">{t.teamSectionTitle}</h4>
            </div>

            <form onSubmit={handleSaveCompany} className="flex flex-col sm:flex-row gap-2.5 items-end">
              <div className="flex-1 w-full">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.companyNameLabel}
                </label>
                <input
                  type="text"
                  value={companyDraft}
                  onChange={(e) => setCompanyDraft(e.target.value)}
                  maxLength={VALIDATION_LIMITS.COMPANY_NAME_MAX}
                  placeholder={t.companyNamePlaceholder}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-slate-900"
                />
              </div>
              <button
                type="submit"
                disabled={savingCompany}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold shrink-0 cursor-pointer whitespace-nowrap"
              >
                {savingCompany ? t.saving : t.saveChanges}
              </button>
            </form>

            <form
              onSubmit={handleTeamSubmit}
              className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.teamNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    maxLength={VALIDATION_LIMITS.TEAM_NAME_MAX}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.teamRoleLabel}
                  </label>
                  <input
                    type="text"
                    value={memberRole}
                    onChange={(e) => setMemberRole(e.target.value)}
                    maxLength={VALIDATION_LIMITS.TEAM_ROLE_MAX}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.teamContactLabel}
                  </label>
                  <input
                    type="text"
                    value={memberContact}
                    onChange={(e) => setMemberContact(e.target.value)}
                    maxLength={VALIDATION_LIMITS.TEAM_CONTACT_MAX}
                    dir="ltr"
                    placeholder="slug أو +9665..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-mono-tabular outline-none focus:border-slate-900"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={teamBusy}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>{teamBusy ? t.saving : t.addTeamMemberBtn}</span>
              </button>
            </form>

            {teamMembers.length === 0 ? (
              <p className="text-xs text-slate-500">{t.noTeamYet}</p>
            ) : (
              <div className="space-y-2">
                {teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-white"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {member.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {[member.role, member.slugOrPhone].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onDeleteTeamMember(member.id)}
                      aria-label={t.deleteLink}
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Workspace 5: Visitor Leads Inbox */}
        {isLeadsActive && (
          <div
            ref={(el) => {
              workspaceRefs.current.lead_capture = el;
            }}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </span>
                <h4 className="text-base font-bold text-slate-900">{t.leadsInboxTitle}</h4>
              </div>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {leads.length}
              </span>
            </div>

            {leads.length === 0 ? (
              <p className="text-xs text-slate-500">{t.noLeadsYet}</p>
            ) : (
              <div className="space-y-3">
                {leads.map((lead) => {
                  const cleanDigits = lead.visitorPhone.replace(/[^\d]/g, '');
                  const waHref = cleanDigits
                    ? `https://wa.me/${cleanDigits}?text=${encodeURIComponent(
                        lang === 'ar'
                          ? `مرحباً ${lead.visitorName}، شكراً لتواصلك عبر بطاقتي الرقمية.`
                          : `Hi ${lead.visitorName}, thanks for reaching out via my digital card.`
                      )}`
                    : '';

                  return (
                    <div
                      key={lead.id}
                      className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900">
                            {lead.visitorName}
                          </div>
                          <div
                            className="text-xs font-mono-tabular text-slate-600 mt-0.5"
                            dir="ltr"
                          >
                            {lead.visitorPhone}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {waHref && (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[36px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>{t.replyWhatsAppBtn}</span>
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => void onDeleteLead(lead.id)}
                            aria-label={t.deleteLink}
                            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl border border-slate-200 bg-white text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed bg-white border border-slate-200/80 rounded-xl p-3">
                        {lead.message}
                      </p>
                      {lead.note && (
                        <div className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                          <span className="font-bold">{t.leadNoteLabel}: </span>
                          <span>{lead.note}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Workspace 6: Business Hours */}
        {isHoursActive && (
          <div
            ref={(el) => {
              workspaceRefs.current.business_hours = el;
            }}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </span>
              <h4 className="text-base font-bold text-slate-900">{t.workHoursLabel}</h4>
            </div>

            <form onSubmit={handleSaveHours} className="space-y-3">
              <textarea
                rows={2}
                value={hoursDraft}
                onChange={(e) => setHoursDraft(e.target.value)}
                maxLength={VALIDATION_LIMITS.WORK_HOURS_MAX}
                placeholder={t.workHoursPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-slate-900 resize-none"
              />
              <button
                type="submit"
                disabled={savingHours}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                {savingHours ? t.saving : t.saveChanges}
              </button>
            </form>
          </div>
        )}

        {/* Workspace 7: Gold Account Verification */}
        {isVerificationActive && (
          <div
            ref={(el) => {
              workspaceRefs.current.gold_verification = el;
            }}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </span>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-slate-900">
                    {t.verificationSectionTitle}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {t.verificationSectionDesc}
                  </p>
                  <div className="text-xs text-slate-500 flex items-center gap-1.5 pt-0.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {t.memberSinceLabel}: {getMembershipDays(card.createdAt) ?? 1} {t.daysUnit}
                    </span>
                  </div>
                </div>
              </div>

              <div className="shrink-0">
                {isCardGoldVerified(card) ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 text-xs font-bold whitespace-nowrap">
                    <BadgeCheck className="w-4 h-4 text-amber-600" />
                    <span>{t.verificationApprovedBadge}</span>
                  </span>
                ) : card.verificationStatus === 'pending' || verificationNotice ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold whitespace-nowrap">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span>{t.verificationPendingBadge}</span>
                  </span>
                ) : card.verificationStatus === 'suspended' ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold whitespace-nowrap">
                    <Ban className="w-4 h-4 text-rose-600" />
                    <span>{t.verificationSuspendedBadge}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={verificationBusy}
                    onClick={() => void onRequestVerification()}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Award className="w-4 h-4" />
                    <span>{verificationBusy ? t.saving : t.requestVerificationBtn}</span>
                  </button>
                )}
              </div>
            </div>

            {(card.verificationStatus === 'pending' || verificationNotice) &&
              !isCardGoldVerified(card) && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t.verificationSentMsg}</span>
                </div>
              )}
          </div>
        )}

        {/* Workspace 8: Free International Number & zadtoo.com/call Bridge */}
        {isIntlCallActive && (
          <div
            ref={(el) => {
              workspaceRefs.current.intl_call_number = el;
            }}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <PhoneCall className="w-5 h-5" />
              </span>
              <div>
                <h4 className="text-base font-bold text-slate-900">
                  {t.intlCallSectionTitle}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed mt-1">
                  {t.intlCallSectionDesc}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/85 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 text-start">
                <p className="text-xs sm:text-sm font-bold text-emerald-950">
                  {t.noPhoneNumberHint}
                </p>
                <p className="text-xs font-semibold text-emerald-800">
                  {t.getFreeNumberNowBtn}
                </p>
              </div>
              <a
                href={zadtooSetupHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap transition-colors"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span dir="ltr">zadtoo.com/call</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>

            <form
              onSubmit={handleSaveIntlCall}
              className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.intlCallNumberLabel}
                  </label>
                  <input
                    type="text"
                    value={intlNumberDraft}
                    onChange={(e) => setIntlNumberDraft(e.target.value)}
                    maxLength={VALIDATION_LIMITS.INTL_CALL_NUMBER_MAX}
                    placeholder={t.intlCallNumberPlaceholder}
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono-tabular outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.intlCallNoteLabel}
                  </label>
                  <input
                    type="text"
                    value={intlNoteDraft}
                    onChange={(e) => setIntlNoteDraft(e.target.value)}
                    maxLength={VALIDATION_LIMITS.INTL_CALL_NOTE_MAX}
                    placeholder={t.intlCallNotePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingIntlCall}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                {savingIntlCall ? t.saving : t.saveChanges}
              </button>
            </form>

            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2.5">
              <div className="text-xs font-semibold text-slate-600">
                {t.intlCallBridgeLinkLabel}
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl p-2.5">
                <span className="text-xs font-mono-tabular text-slate-900 truncate px-1" dir="ltr">
                  {zadtooBridgeHref}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void copyValue('zadtoo-call', zadtooBridgeHref)}
                    className="min-h-[36px] px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {copiedToken === 'zadtoo-call' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedToken === 'zadtoo-call' ? t.copied : t.copyLink}</span>
                  </button>
                  <a
                    href={zadtooBridgeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>{t.openDialerTestBtn}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
