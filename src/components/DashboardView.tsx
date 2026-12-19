import React, { Suspense, useEffect, useRef, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  Award,
  BadgeCheck,
  Ban,
  BarChart3,
  Calendar,
  Check,
  Clock,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  GripVertical,
  Heart,
  Inbox,
  Link2,
  LogOut,
  MessageCircle,
  Palette,
  Pencil,
  Plus,
  QrCode,
  Search,
  Shield,
  ShieldCheck,
  ShoppingBag,
  StickyNote,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BusinessCard,
  CardLead,
  CardLink,
  CardReferral,
  CardReport,
  CardServiceItem,
  CardTeamMember,
  CatalogProductId,
  LangCode,
  LayoutStyle,
  LinkType,
  PinPosition,
  ReportStatus,
  ThemeKey,
  VALIDATION_LIMITS,
} from '../types/card';
import { auth, createQuickGoogleProvider, googleProvider } from '../lib/firebase';
import {
  readSavedGoogleLogins,
  removeSavedGoogleLogin,
  SavedGoogleLogin,
  saveGoogleLogin,
} from '../lib/savedLogins';
import {
  addCardLink,
  addCardService,
  addCardTeamMember,
  adminDeleteCard,
  adminSetCardVerification,
  adminSetCatalogProductEnabled,
  adminToggleCardPublished,
  checkSlugAvailable,
  createCardWithStarterLinks,
  deleteCardLead,
  deleteCardLink,
  deleteCardReport,
  deleteCardService,
  deleteCardTeamMember,
  fetchAllCardsForAdmin,
  fetchCardReportsForAdmin,
  fetchCatalogProductOverrides,
  fetchOpenReportsCountForAdmin,
  fetchOwnerCard,
  fetchOwnerCardLinks,
  fetchOwnerLeads,
  fetchOwnerReferrals,
  fetchOwnerServices,
  fetchOwnerTeamMembers,
  fetchPublicCardSummaryBySlug,
  reorderCardLinks,
  requestCardVerification,
  syncCardLeadsCount,
  syncUserProfile,
  updateCardAddons,
  updateCardLeadNote,
  updateCardLink,
  updateCardProfile,
  updateCardReportStatus,
  updateCardService,
} from '../lib/cardService';
import {
  buildZadtooCallSetupHref,
  compressImageToDataUrl,
  compressLandscapeCardImageToDataUrl,
  DEFAULT_AVATAR_PATH,
  getCustomSlugUrl,
  getMembershipDays,
  getPermanentCardUrl,
  invalidateAllCardCaches,
  isCardGoldVerified,
  isPaymentOrWalletType,
  normalizeSlug,
  sortCardLinks,
} from '../lib/cardUtils';
import {
  CARD_THEMES,
  getSavedNightMode,
  saveNightMode,
  THEME_LIST,
} from '../lib/themes';
import { isProductGloballyEnabled, PLATFORM_PRODUCTS } from '../lib/catalogProducts';
import {
  clearOwnerWorkspaceCache,
  readOwnerWorkspaceCache,
  writeOwnerWorkspaceCache,
} from '../lib/ownerCache';
import { CHANNEL_META, ICON_OPTIONS, UI_TEXT } from '../lib/i18n';
import { ChannelIcon } from './ChannelIcon';
import { CardCanvas } from './CardCanvas';

const ProductsHubTab = React.lazy(() =>
  import('./ProductsHubTab').then((m) => ({ default: m.ProductsHubTab }))
);

const AdminReportsPanel = React.lazy(() =>
  import('./AdminReportsPanel').then((m) => ({ default: m.AdminReportsPanel }))
);

interface DashboardViewProps {
  user: User | null;
  authReady: boolean;
  lang: LangCode;
  onToggleLang: () => void;
  inviteRef?: string | null;
  initialTab?: DashboardTab;
  onNavigateCard?: (slug: string) => void;
  onExitDashboard: (targetSlug?: string) => void;
}

type DashboardTab = 'links' | 'products' | 'inbox' | 'appearance' | 'qr' | 'overview' | 'admin';

function formatLeadDate(ts: unknown, lang: LangCode): string {
  try {
    let date: Date | null = null;
    if (ts && typeof (ts as { toDate?: () => Date }).toDate === 'function') {
      date = (ts as { toDate: () => Date }).toDate();
    } else if (ts && typeof (ts as { seconds?: number }).seconds === 'number') {
      date = new Date((ts as { seconds: number }).seconds * 1000);
    } else if (ts instanceof Date) {
      date = ts;
    }
    if (!date || Number.isNaN(date.getTime())) return '';
    return date.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return '';
  }
}

const ADMIN_EMAIL = 'thrayanabil2026@gmail.com';

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  authReady,
  lang,
  onToggleLang,
  inviteRef,
  initialTab,
  onNavigateCard,
  onExitDashboard,
}) => {
  const t = UI_TEXT[lang];

  const initialCache = user?.uid ? readOwnerWorkspaceCache(user.uid) : null;
  const initialCard = initialCache?.card ?? null;

  const [loading, setLoading] = useState(() =>
    Boolean(authReady && user && !initialCard)
  );
  const [linksLoading, setLinksLoading] = useState(
    Boolean(user && initialCard && (initialCache?.links.length ?? 0) === 0)
  );
  const [authError, setAuthError] = useState<string>('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authHintEmail, setAuthHintEmail] = useState<string | null>(null);
  const [savedLogins, setSavedLogins] = useState<SavedGoogleLogin[]>(() =>
    readSavedGoogleLogins()
  );
  const [failedSavedAvatars, setFailedSavedAvatars] = useState<Record<string, boolean>>({});
  const [card, setCard] = useState<BusinessCard | null>(initialCard);
  const [links, setLinks] = useState<CardLink[]>(initialCache?.links ?? []);
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab || 'links');

  useEffect(() => {
    if (user?.emailVerified && user.email) {
      setSavedLogins(saveGoogleLogin(user));
    } else if (!user) {
      setSavedLogins(readSavedGoogleLogins());
    }
  }, [user]);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Onboarding Form State (when user has no card yet)
  const [obSlug, setObSlug] = useState('');
  const [obFullName, setObFullName] = useState('');
  const [obFullNameEn, setObFullNameEn] = useState('');
  const [obJobTitle, setObJobTitle] = useState('');
  const [obBio, setObBio] = useState('');
  const [obTheme, setObTheme] = useState<ThemeKey>('blue');
  const [obLayout, setObLayout] = useState<LayoutStyle>('classic');
  const [obStarter, setObStarter] = useState(true);
  const [obBusy, setObBusy] = useState(false);

  // Profile & Design Draft State
  const [draftSlug, setDraftSlug] = useState(initialCard?.slug ?? '');
  const [draftFullName, setDraftFullName] = useState(initialCard?.fullName ?? '');
  const [draftFullNameEn, setDraftFullNameEn] = useState(initialCard?.fullNameEn || '');
  const [draftJobTitle, setDraftJobTitle] = useState(initialCard?.jobTitle ?? '');
  const [draftJobTitleEn, setDraftJobTitleEn] = useState(initialCard?.jobTitleEn || '');
  const [draftBio, setDraftBio] = useState(initialCard?.bio ?? '');
  const [draftBioEn, setDraftBioEn] = useState(initialCard?.bioEn || '');
  const [draftAvatarUrl, setDraftAvatarUrl] = useState(initialCard?.avatarUrl ?? '');
  const [draftCardImageUrl, setDraftCardImageUrl] = useState(
    initialCard?.businessCardImageUrl || ''
  );
  const [draftTheme, setDraftTheme] = useState<ThemeKey>(
    initialCard?.defaultTheme ?? 'blue'
  );
  const [draftLayout, setDraftLayout] = useState<LayoutStyle>(
    initialCard?.layoutStyle ?? 'classic'
  );
  const [draftDefaultLang, setDraftDefaultLang] = useState<LangCode>(
    initialCard?.defaultLang ?? 'ar'
  );
  const [draftPublished, setDraftPublished] = useState(initialCard?.isPublished ?? true);
  const [savingProfile, setSavingProfile] = useState(false);

  // Link Modal State
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<CardLink | null>(null);
  const [linkType, setLinkType] = useState<LinkType>('whatsapp');
  const [linkLabel, setLinkLabel] = useState('');
  const [linkLabelEn, setLinkLabelEn] = useState('');
  const [linkDesc, setLinkDesc] = useState('');
  const [linkDescEn, setLinkDescEn] = useState('');
  const [linkValue, setLinkValue] = useState('');
  const [linkIcon, setLinkIcon] = useState('whatsapp');
  const [linkPin, setLinkPin] = useState<PinPosition>('none');
  const [savingLink, setSavingLink] = useState(false);

  // Drag & Drop State
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Preview Visitor Theme & Night Mode Override
  const [previewTheme, setPreviewTheme] = useState<ThemeKey>(
    initialCard?.defaultTheme ?? 'blue'
  );
  const [previewNightMode, setPreviewNightMode] = useState<boolean>(() =>
    getSavedNightMode()
  );

  // QR Studio State
  const [qrPngUrl, setQrPngUrl] = useState('');
  const [qrSvgMarkup, setQrSvgMarkup] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Super Admin State
  const isAdmin = Boolean(
    user?.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL
  );
  const [adminCards, setAdminCards] = useState<BusinessCard[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminReports, setAdminReports] = useState<CardReport[]>([]);
  const [adminReportsLoading, setAdminReportsLoading] = useState(false);
  const [openReportsCount, setOpenReportsCount] = useState(0);
  const [adminSearch, setAdminSearch] = useState('');
  const [verificationBusy, setVerificationBusy] = useState(false);
  const [verificationNotice, setVerificationNotice] = useState(false);

  const [inviterCard, setInviterCard] = useState<BusinessCard | null>(null);
  const [inviterImgErr, setInviterImgErr] = useState(false);

  // Services & Products Hub State
  const [catalogOverrides, setCatalogOverrides] = useState<Record<string, boolean>>(
    initialCache?.catalogOverrides ?? {}
  );
  const [services, setServices] = useState<CardServiceItem[]>(initialCache?.services ?? []);
  const [leads, setLeads] = useState<CardLead[]>(initialCache?.leads ?? []);
  const [leadNoteDrafts, setLeadNoteDrafts] = useState<Record<string, string>>(() => {
    const drafts: Record<string, string> = {};
    (initialCache?.leads ?? []).forEach((l) => {
      drafts[l.id] = l.note || '';
    });
    return drafts;
  });
  const [savingLeadNoteId, setSavingLeadNoteId] = useState<string | null>(null);
  const [savedLeadNoteId, setSavedLeadNoteId] = useState<string | null>(null);
  const [teamMembers, setTeamMembers] = useState<CardTeamMember[]>(
    initialCache?.teamMembers ?? []
  );
  const [referrals, setReferrals] = useState<CardReferral[]>(
    initialCache?.referrals ?? []
  );
  const [adminTogglingProductId, setAdminTogglingProductId] =
    useState<CatalogProductId | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cardImageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const cleanRef = (inviteRef || '').trim().toLowerCase();
    setInviterImgErr(false);
    if (!cleanRef || card) {
      if (!cleanRef) setInviterCard(null);
      return;
    }
    let cancelled = false;
    void fetchPublicCardSummaryBySlug(cleanRef).then((found) => {
      if (!cancelled) {
        setInviterCard(found);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [inviteRef, card]);

  const hydrateDraftFromCard = (c: BusinessCard) => {
    setDraftSlug(c.slug);
    setDraftFullName(c.fullName);
    setDraftFullNameEn(c.fullNameEn || '');
    setDraftJobTitle(c.jobTitle);
    setDraftJobTitleEn(c.jobTitleEn || '');
    setDraftBio(c.bio);
    setDraftBioEn(c.bioEn || '');
    setDraftAvatarUrl(c.avatarUrl);
    setDraftCardImageUrl(c.businessCardImageUrl || '');
    setDraftTheme(c.defaultTheme);
    setDraftLayout(c.layoutStyle);
    setDraftDefaultLang(c.defaultLang);
    setDraftPublished(c.isPublished);
    setPreviewTheme(c.defaultTheme);
  };

  const userUid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !userUid || !user) {
      setCard(null);
      setLinks([]);
      setServices([]);
      setLeads([]);
      setTeamMembers([]);
      setReferrals([]);
      setLoading(false);
      setLinksLoading(false);
      return;
    }

    let cancelled = false;
    const cached = readOwnerWorkspaceCache(user.uid);
    if (cached?.card) {
      setCard(cached.card);
      hydrateDraftFromCard(cached.card);
      setCatalogOverrides(cached.catalogOverrides);
      setLinks(cached.links);
      setServices(cached.services);
      setLeads(cached.leads);
      setTeamMembers(cached.teamMembers);
      setReferrals(cached.referrals);
      const cachedDrafts: Record<string, string> = {};
      cached.leads.forEach((l) => {
        cachedDrafts[l.id] = l.note || '';
      });
      setLeadNoteDrafts(cachedDrafts);
      setLoading(false);
      setLinksLoading(cached.links.length === 0);
    } else {
      setLoading(true);
      setLinksLoading(true);
    }

    const loadOwnerWorkspace = async () => {
      setErrorMessage('');
      // Sync profile in background so it never delays opening the dashboard
      void syncUserProfile(user).catch(() => {});

      try {
        const [ownerCard, overrides] = await Promise.all([
          fetchOwnerCard(user.uid),
          fetchCatalogProductOverrides().catch(() => ({} as Record<string, boolean>)),
        ]);
        if (cancelled) return;
        setCatalogOverrides(overrides);

        if (ownerCard) {
          const userIsAdmin = Boolean(
            user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL
          );
          let resolvedCard = ownerCard;
          if (
            userIsAdmin &&
            (!ownerCard.isVerified || !ownerCard.isAdminCard) &&
            ownerCard.verificationStatus !== 'suspended'
          ) {
            resolvedCard = {
              ...ownerCard,
              isVerified: true,
              verificationStatus: 'approved',
              isAdminCard: true,
            };
            void adminSetCardVerification(ownerCard.id, 'approved', true);
          }

          // Unlock UI immediately once the card metadata is available
          setCard(resolvedCard);
          hydrateDraftFromCard(resolvedCard);
          setLoading(false);

          const enabled = Array.isArray(resolvedCard.enabledProducts)
            ? resolvedCard.enabledProducts
            : [];
          const needServices = enabled.includes('services_storefront');
          const needTeam = enabled.includes('team_cards');
          const needReferrals = enabled.includes('referral_rewards');

          const [ownerLinks, ownerLeads, ownerServices, ownerTeam, ownerReferrals] =
            await Promise.all([
              fetchOwnerCardLinks(resolvedCard.id),
              fetchOwnerLeads(resolvedCard.id).catch(() => [] as CardLead[]),
              needServices
                ? fetchOwnerServices(resolvedCard.id).catch(() => [] as CardServiceItem[])
                : Promise.resolve([] as CardServiceItem[]),
              needTeam
                ? fetchOwnerTeamMembers(resolvedCard.id).catch(() => [] as CardTeamMember[])
                : Promise.resolve([] as CardTeamMember[]),
              needReferrals
                ? fetchOwnerReferrals(resolvedCard.id).catch(() => [] as CardReferral[])
                : Promise.resolve([] as CardReferral[]),
            ]);

          if (!cancelled) {
            setLinks(ownerLinks);
            setLinksLoading(false);
            setServices(ownerServices);
            setLeads(ownerLeads);
            const drafts: Record<string, string> = {};
            ownerLeads.forEach((l) => {
              drafts[l.id] = l.note || '';
            });
            setLeadNoteDrafts(drafts);
            setTeamMembers(ownerTeam);
            setReferrals(ownerReferrals);

            let finalCard = resolvedCard;
            if (
              resolvedCard.leadsCount === undefined ||
              resolvedCard.leadsCount > ownerLeads.length
            ) {
              void syncCardLeadsCount(resolvedCard.id, ownerLeads.length);
              finalCard = { ...resolvedCard, leadsCount: ownerLeads.length };
              setCard(finalCard);
            }

            writeOwnerWorkspaceCache(user.uid, {
              card: finalCard,
              links: ownerLinks,
              catalogOverrides: overrides,
              leads: ownerLeads,
              services: ownerServices,
              teamMembers: ownerTeam,
              referrals: ownerReferrals,
            });
          }
        } else {
          setCard(null);
          setLoading(false);
          setLinksLoading(false);
          setObFullName(user.displayName || '');
          const suggested = normalizeSlug(
            (user.email || user.displayName || 'user').split('@')[0]
          );
          setObSlug(suggested.length >= 2 ? suggested : 'card');
        }
      } catch (err) {
        if (!cancelled) {
          setLoading(false);
          setLinksLoading(false);
          if (!cached?.card) {
            setErrorMessage(err instanceof Error ? err.message : 'Failed to load dashboard');
          }
        }
      }
    };

    void loadOwnerWorkspace();
    return () => {
      cancelled = true;
    };
  }, [authReady, userUid]);

  // Keep owner workspace cache fresh after mutations
  useEffect(() => {
    if (!user?.uid || !card) return;
    writeOwnerWorkspaceCache(user.uid, {
      card,
      links,
      catalogOverrides,
      leads,
      services,
      teamMembers,
      referrals,
    });
  }, [user?.uid, card, links, catalogOverrides, leads, services, teamMembers, referrals]);

  // Generate QR assets lazily only when QR tab is open
  useEffect(() => {
    if (!card || activeTab !== 'qr') return;
    const permanentUrl = getPermanentCardUrl(card.id);
    let active = true;

    void import('qrcode').then(({ default: QRCode }) => {
      if (!active) return;
      QRCode.toDataURL(permanentUrl, {
        width: 640,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      })
        .then((url) => {
          if (active) setQrPngUrl(url);
        })
        .catch(() => {});

      QRCode.toString(permanentUrl, {
        type: 'svg',
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      })
        .then((svg) => {
          if (active) setQrSvgMarkup(svg);
        })
        .catch(() => {});
    });

    return () => {
      active = false;
    };
  }, [card?.id, activeTab]);

  useEffect(() => {
    if (!authReady || !isAdmin) {
      setOpenReportsCount(0);
      return;
    }
    let cancelled = false;
    void fetchOpenReportsCountForAdmin().then((count) => {
      if (!cancelled) setOpenReportsCount(count);
    });
    return () => {
      cancelled = true;
    };
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (!isAdmin || activeTab !== 'admin') return;
    let cancelled = false;
    setAdminLoading(true);
    setAdminReportsLoading(true);
    Promise.all([
      fetchAllCardsForAdmin().then((list) => {
        if (!cancelled) setAdminCards(list);
      }),
      fetchCardReportsForAdmin().then((list) => {
        if (!cancelled) {
          setAdminReports(list);
          setOpenReportsCount(list.filter((r) => r.status === 'open').length);
        }
      }),
    ])
      .catch((err) => {
        if (!cancelled) {
          setErrorMessage(err instanceof Error ? err.message : 'Failed to load admin console');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setAdminLoading(false);
          setAdminReportsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin, activeTab]);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 2500);
  };

  const handleGoogleSignIn = async (hintEmail?: string) => {
    if (authBusy) return;
    setAuthError('');
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setAuthError(
        lang === 'ar'
          ? 'لا يوجد اتصال بالإنترنت حالياً. يرجى التحقق من الشبكة ثم المحاولة مرة أخرى.'
          : 'You appear to be offline. Please check your internet connection and try again.'
      );
      return;
    }
    const cleanHint = typeof hintEmail === 'string' && hintEmail.trim() ? hintEmail.trim() : null;
    setAuthBusy(true);
    setAuthHintEmail(cleanHint);
    try {
      const provider = cleanHint ? createQuickGoogleProvider(cleanHint) : googleProvider;
      const result = await signInWithPopup(auth, provider);
      if (!result.user.emailVerified) {
        setAuthError(t.verifyEmailError);
        await signOut(auth);
      } else {
        setSavedLogins(saveGoogleLogin(result.user));
      }
    } catch (err) {
      if (auth.currentUser?.emailVerified) {
        setSavedLogins(saveGoogleLogin(auth.currentUser));
        return;
      }
      const code = (err as { code?: string })?.code;
      if (
        code === 'auth/network-request-failed' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/popup-blocked'
      ) {
        console.warn('Google sign-in interrupted:', code);
      } else {
        console.warn('Sign in failed:', err);
      }

      if (code === 'auth/unauthorized-domain') {
        setAuthError(
          lang === 'ar'
            ? 'هذا النطاق غير مضاف في النطاقات المصرح بها (Authorized Domains) في Firebase Authentication.'
            : 'This domain is not listed in Firebase Authentication Authorized Domains.'
        );
      } else if (code === 'auth/network-request-failed') {
        setAuthError(
          lang === 'ar'
            ? 'تعذر الاتصال بخدمة تسجيل الدخول عبر Google. تأكد من استقرار الإنترنت أو عدم حجب النوافذ المنبثقة أو خدمات Google (مثل VPN أو مانع الإعلانات) ثم أعد المحاولة.'
            : 'Network error while connecting to Google Sign-In. Please check your connection or disable any VPN/ad-blocker blocking Google Auth and try again.'
        );
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          lang === 'ar'
            ? 'تم حظر نافذة تسجيل الدخول المنبثقة من المتصفح. يرجى السماح بالنوافذ المنبثقة لهذا الموقع ثم إعادة المحاولة.'
            : 'The sign-in popup was blocked by your browser. Please allow popups for this site and try again.'
        );
      } else if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        setAuthError(
          lang === 'ar'
            ? 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية. اضغط على الزر للمحاولة مرة أخرى.'
            : 'The sign-in window was closed before completing login. Click the button to try again.'
        );
      } else {
        setAuthError(t.authError);
      }
    } finally {
      setAuthBusy(false);
      setAuthHintEmail(null);
    }
  };

  const handleRemoveSavedLogin = (uidOrEmail: string) => {
    setSavedLogins(removeSavedGoogleLogin(uidOrEmail));
  };

  const handleSignOut = async () => {
    if (user?.uid) {
      clearOwnerWorkspaceCache(user.uid);
    }
    await signOut(auth);
    setCard(null);
    setLinks([]);
  };

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMessage('');

    const cleanSlug = normalizeSlug(obSlug);
    if (cleanSlug.length < VALIDATION_LIMITS.SLUG_MIN) {
      setErrorMessage(t.slugInvalid);
      return;
    }

    setObBusy(true);
    try {
      const available = await checkSlugAvailable(cleanSlug);
      if (!available) {
        setErrorMessage(t.slugTaken);
        setObBusy(false);
        return;
      }

      const starterLinks = obStarter
        ? [
            {
              type: 'phone' as LinkType,
              label: lang === 'ar' ? 'اتصل بي' : 'Call Me',
              labelEn: 'Call Me',
              value: '+966500000000',
              icon: 'phone',
            },
            {
              type: 'whatsapp' as LinkType,
              label: lang === 'ar' ? 'تواصل عبر واتساب' : 'WhatsApp',
              labelEn: 'WhatsApp',
              value: '+966500000000',
              icon: 'whatsapp',
            },
            {
              type: 'website' as LinkType,
              label: lang === 'ar' ? 'موقعي الإلكتروني' : 'My Website',
              labelEn: 'My Website',
              value: 'https://zadtoo.com',
              icon: 'globe',
            },
          ]
        : [];

      const created = await createCardWithStarterLinks(
        user.uid,
        {
          slug: cleanSlug,
          fullName: obFullName.trim() || user.displayName || 'My Card',
          fullNameEn: obFullNameEn.trim(),
          jobTitle: obJobTitle.trim(),
          bio: obBio.trim(),
          avatarUrl: user.photoURL || DEFAULT_AVATAR_PATH,
          defaultTheme: obTheme,
          layoutStyle: obLayout,
          defaultLang: lang,
        },
        starterLinks,
        isAdmin,
        inviterCard
          ? {
              cardId: inviterCard.id,
              slug: inviterCard.slug,
              ownerId: inviterCard.ownerId,
            }
          : undefined
      );

      setCard(created);
      hydrateDraftFromCard(created);
      const ownerLinks = await fetchOwnerCardLinks(created.id);
      setLinks(ownerLinks);
      setServices([]);
      setLeads([]);
      setTeamMembers([]);
      setReferrals([]);
      showToast(t.saved);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to create card');
    } finally {
      setObBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !card) return;
    setErrorMessage('');

    const cleanSlug = normalizeSlug(draftSlug);
    if (cleanSlug.length < VALIDATION_LIMITS.SLUG_MIN) {
      setErrorMessage(t.slugInvalid);
      return;
    }

    setSavingProfile(true);
    try {
      if (cleanSlug !== card.slug) {
        const available = await checkSlugAvailable(cleanSlug);
        if (!available) {
          setErrorMessage(t.slugTaken);
          setSavingProfile(false);
          return;
        }
      }

      await updateCardProfile(user.uid, card.id, card.slug, {
        slug: cleanSlug,
        fullName: draftFullName.trim() || card.fullName,
        fullNameEn: draftFullNameEn.trim(),
        jobTitle: draftJobTitle.trim(),
        jobTitleEn: draftJobTitleEn.trim(),
        bio: draftBio.trim(),
        bioEn: draftBioEn.trim(),
        avatarUrl: draftAvatarUrl.trim() || DEFAULT_AVATAR_PATH,
        businessCardImageUrl: draftCardImageUrl.trim(),
        defaultTheme: draftTheme,
        layoutStyle: draftLayout,
        defaultLang: draftDefaultLang,
        isPublished: draftPublished,
      });

      const updatedCard: BusinessCard = {
        ...card,
        slug: cleanSlug,
        fullName: draftFullName.trim() || card.fullName,
        fullNameEn: draftFullNameEn.trim(),
        jobTitle: draftJobTitle.trim(),
        jobTitleEn: draftJobTitleEn.trim(),
        bio: draftBio.trim(),
        bioEn: draftBioEn.trim(),
        avatarUrl: draftAvatarUrl.trim() || DEFAULT_AVATAR_PATH,
        businessCardImageUrl: draftCardImageUrl.trim(),
        defaultTheme: draftTheme,
        layoutStyle: draftLayout,
        defaultLang: draftDefaultLang,
        isPublished: draftPublished,
      };
      setCard(updatedCard);
      setDraftSlug(cleanSlug);
      setPreviewTheme(draftTheme);
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setDraftAvatarUrl(dataUrl);
    } catch {
      setErrorMessage('تعذر معالجة الصورة المختارة');
    }
  };

  const handleCardImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressLandscapeCardImageToDataUrl(file);
      setDraftCardImageUrl(dataUrl);
    } catch {
      setErrorMessage('تعذر معالجة صورة الكارت الشخصي');
    }
  };

  const openAddLinkModal = () => {
    setEditingLink(null);
    setLinkType('whatsapp');
    setLinkLabel(lang === 'ar' ? CHANNEL_META.whatsapp.labelAr : CHANNEL_META.whatsapp.labelEn);
    setLinkLabelEn(CHANNEL_META.whatsapp.labelEn);
    setLinkDesc('');
    setLinkDescEn('');
    setLinkValue('');
    setLinkIcon(CHANNEL_META.whatsapp.defaultIcon);
    setLinkPin('none');
    setLinkModalOpen(true);
  };

  const openEditLinkModal = (item: CardLink) => {
    setEditingLink(item);
    setLinkType(item.type);
    setLinkLabel(item.label);
    setLinkLabelEn(item.labelEn || '');
    setLinkDesc(item.description || '');
    setLinkDescEn(item.descriptionEn || '');
    setLinkValue(item.value);
    setLinkIcon(item.icon);
    setLinkPin(item.pinPosition || 'none');
    setLinkModalOpen(true);
  };

  const handleChannelTypeChange = (nextType: LinkType) => {
    setLinkType(nextType);
    if (!editingLink) {
      setLinkLabel(lang === 'ar' ? CHANNEL_META[nextType].labelAr : CHANNEL_META[nextType].labelEn);
      setLinkLabelEn(CHANNEL_META[nextType].labelEn);
      setLinkIcon(CHANNEL_META[nextType].defaultIcon);
    }
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !card) return;
    if (!linkLabel.trim() || !linkValue.trim()) return;

    setSavingLink(true);
    try {
      if (editingLink) {
        await updateCardLink(card.id, editingLink.id, {
          type: linkType,
          label: linkLabel.trim(),
          labelEn: linkLabelEn.trim(),
          description: linkDesc.trim(),
          descriptionEn: linkDescEn.trim(),
          value: linkValue.trim(),
          icon: linkIcon,
          pinPosition: linkPin,
        });
        setLinks((prev) =>
          sortCardLinks(
            prev.map((l) =>
              l.id === editingLink.id
                ? {
                    ...l,
                    type: linkType,
                    label: linkLabel.trim(),
                    labelEn: linkLabelEn.trim(),
                    description: linkDesc.trim(),
                    descriptionEn: linkDescEn.trim(),
                    value: linkValue.trim(),
                    icon: linkIcon,
                    pinPosition: linkPin,
                  }
                : l
            )
          )
        );
      } else {
        const nextOrder = links.length;
        const created = await addCardLink(user.uid, card.id, {
          type: linkType,
          label: linkLabel.trim(),
          labelEn: linkLabelEn.trim(),
          description: linkDesc.trim(),
          descriptionEn: linkDescEn.trim(),
          value: linkValue.trim(),
          icon: linkIcon,
          sortOrder: nextOrder,
          pinPosition: linkPin,
        });
        setLinks((prev) => sortCardLinks([...prev, created]));
      }
      setLinkModalOpen(false);
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save link');
    } finally {
      setSavingLink(false);
    }
  };

  const handleToggleLinkActive = async (item: CardLink) => {
    if (!card) return;
    const nextActive = !item.isActive;
    setLinks((prev) =>
      prev.map((l) => (l.id === item.id ? { ...l, isActive: nextActive } : l))
    );
    try {
      await updateCardLink(card.id, item.id, { isActive: nextActive });
      invalidateAllCardCaches();
    } catch (err) {
      setLinks((prev) =>
        prev.map((l) => (l.id === item.id ? { ...l, isActive: item.isActive } : l))
      );
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update visibility');
    }
  };

  const handleSetPinPosition = async (item: CardLink, targetPin: PinPosition) => {
    if (!card) return;
    const nextPin: PinPosition = item.pinPosition === targetPin ? 'none' : targetPin;
    const prevLinks = links;
    const updated = sortCardLinks(
      links.map((l) => (l.id === item.id ? { ...l, pinPosition: nextPin } : l))
    ).map((l, idx) => ({ ...l, sortOrder: idx }));
    setLinks(updated);
    try {
      await updateCardLink(card.id, item.id, { pinPosition: nextPin });
      await reorderCardLinks(card.id, updated);
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setLinks(prevLinks);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update pin');
    }
  };

  const handleDeleteLink = async (item: CardLink) => {
    if (!card) return;
    const prevLinks = links;
    const filtered = links.filter((l) => l.id !== item.id);
    setLinks(filtered);
    try {
      await deleteCardLink(card.id, item.id);
      if (filtered.length > 0) {
        await reorderCardLinks(card.id, filtered);
      }
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setLinks(prevLinks);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to delete link');
    }
  };

  const applyReorder = async (fromIdx: number, toIdx: number) => {
    if (!card || fromIdx === toIdx || toIdx < 0 || toIdx >= links.length) return;
    const reordered = [...links];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    const normalized = sortCardLinks(
      reordered.map((item, idx) => ({ ...item, sortOrder: idx }))
    );
    setLinks(normalized);
    try {
      await reorderCardLinks(card.id, normalized);
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to reorder links');
    }
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadQrPng = () => {
    if (!qrPngUrl || !card) return;
    const a = document.createElement('a');
    a.href = qrPngUrl;
    a.download = `qr-zadtoo-${card.slug}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadQrSvg = () => {
    if (!qrSvgMarkup || !card) return;
    const blob = new Blob([qrSvgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-zadtoo-${card.slug}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAdminTogglePublish = async (target: BusinessCard) => {
    const next = !target.isPublished;
    setAdminCards((prev) =>
      prev.map((c) => (c.id === target.id ? { ...c, isPublished: next } : c))
    );
    try {
      await adminToggleCardPublished(target.id, next);
      if (card && card.id === target.id) {
        setCard({ ...card, isPublished: next });
        setDraftPublished(next);
      }
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setAdminCards((prev) =>
        prev.map((c) => (c.id === target.id ? { ...c, isPublished: target.isPublished } : c))
      );
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update card');
    }
  };

  const handleRequestVerification = async () => {
    if (!card) return;
    setVerificationBusy(true);
    setErrorMessage('');
    try {
      await requestCardVerification(card.id);
      setCard({ ...card, verificationStatus: 'pending' });
      setVerificationNotice(true);
      invalidateAllCardCaches();
      showToast(t.verificationSentMsg);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to send verification request');
    } finally {
      setVerificationBusy(false);
    }
  };

  const handleAdminSetVerification = async (
    target: BusinessCard,
    status: 'approved' | 'suspended'
  ) => {
    const prevList = adminCards;
    const nextVerified = status === 'approved';
    setAdminCards((prev) =>
      prev.map((c) =>
        c.id === target.id
          ? { ...c, isVerified: nextVerified, verificationStatus: status }
          : c
      )
    );
    try {
      await adminSetCardVerification(target.id, status);
      if (card && card.id === target.id) {
        setCard({ ...card, isVerified: nextVerified, verificationStatus: status });
      }
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setAdminCards(prevList);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update verification');
    }
  };

  const handleAdminDelete = async (target: BusinessCard) => {
    const prevList = adminCards;
    setAdminCards((prev) => prev.filter((c) => c.id !== target.id));
    try {
      await adminDeleteCard(target.id, target.slug);
      if (card && card.id === target.id) {
        setCard(null);
        setLinks([]);
      }
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setAdminCards(prevList);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to delete card');
    }
  };

  const handleRefreshAdminReports = async () => {
    if (!isAdmin) return;
    setAdminReportsLoading(true);
    try {
      const list = await fetchCardReportsForAdmin();
      setAdminReports(list);
      setOpenReportsCount(list.filter((r) => r.status === 'open').length);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to refresh reports');
    } finally {
      setAdminReportsLoading(false);
    }
  };

  const handleAdminUpdateReport = async (
    reportId: string,
    status: ReportStatus,
    adminNote?: string
  ) => {
    const prevReports = adminReports;
    const nextReports = adminReports.map((r) =>
      r.id === reportId
        ? {
            ...r,
            status,
            ...(adminNote !== undefined ? { adminNote } : {}),
          }
        : r
    );
    setAdminReports(nextReports);
    setOpenReportsCount(nextReports.filter((r) => r.status === 'open').length);
    try {
      await updateCardReportStatus(reportId, status, adminNote);
      showToast(t.saved);
    } catch (err) {
      setAdminReports(prevReports);
      setOpenReportsCount(prevReports.filter((r) => r.status === 'open').length);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update report');
    }
  };

  const handleAdminDeleteReport = async (reportId: string) => {
    const prevReports = adminReports;
    const nextReports = adminReports.filter((r) => r.id !== reportId);
    setAdminReports(nextReports);
    setOpenReportsCount(nextReports.filter((r) => r.status === 'open').length);
    try {
      await deleteCardReport(reportId);
      showToast(t.saved);
    } catch (err) {
      setAdminReports(prevReports);
      setOpenReportsCount(prevReports.filter((r) => r.status === 'open').length);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to delete report');
    }
  };

  const handleAdminHideOrShowReportedCard = async (
    targetCard: BusinessCard,
    report: CardReport
  ) => {
    const nextPublished = !targetCard.isPublished;
    await handleAdminTogglePublish(targetCard);
    if (!nextPublished && report.status !== 'action_taken') {
      await handleAdminUpdateReport(report.id, 'action_taken');
    }
  };

  const handleAdminDeleteReportedCard = async (
    targetCard: BusinessCard,
    report: CardReport
  ) => {
    await handleAdminDelete(targetCard);
    await handleAdminUpdateReport(report.id, 'action_taken');
  };

  // Services & Products Hub Handlers
  const handleToggleProduct = async (productId: CatalogProductId) => {
    if (!card) return;
    const prev = card.enabledProducts || [];
    const exists = prev.includes(productId);
    const next = exists
      ? prev.filter((id) => id !== productId)
      : [...prev, productId];
    setCard({ ...card, enabledProducts: next });
    try {
      await updateCardAddons(card.id, { enabledProducts: next });
      if (!exists) {
        if (productId === 'services_storefront' && services.length === 0) {
          void fetchOwnerServices(card.id).then(setServices).catch(() => {});
        } else if (productId === 'team_cards' && teamMembers.length === 0) {
          void fetchOwnerTeamMembers(card.id).then(setTeamMembers).catch(() => {});
        } else if (productId === 'referral_rewards' && referrals.length === 0) {
          void fetchOwnerReferrals(card.id).then(setReferrals).catch(() => {});
        }
      }
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setCard({ ...card, enabledProducts: prev });
      setErrorMessage(err instanceof Error ? err.message : 'Failed to toggle product');
    }
  };

  const handleUpdateAddons = async (
    updates: Partial<{
      companyName: string;
      workHours: string;
      intlCallNumber: string;
      intlCallNote: string;
    }>
  ) => {
    if (!card) return;
    const prevCard = card;
    setCard({ ...card, ...updates });
    try {
      await updateCardAddons(card.id, updates);
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setCard(prevCard);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update settings');
    }
  };

  const handleAddService = async (input: {
    title: string;
    titleEn?: string;
    description?: string;
    descriptionEn?: string;
    price?: string;
    actionType: 'whatsapp' | 'link';
    actionValue?: string;
  }) => {
    if (!user || !card) return;
    try {
      const created = await addCardService(user.uid, card.id, {
        ...input,
        sortOrder: services.length,
      });
      setServices((prev) => [...prev, created]);
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to add service');
    }
  };

  const handleToggleServiceActive = async (svc: CardServiceItem) => {
    if (!card) return;
    const nextActive = !svc.isActive;
    setServices((prev) =>
      prev.map((s) => (s.id === svc.id ? { ...s, isActive: nextActive } : s))
    );
    try {
      await updateCardService(card.id, svc.id, { isActive: nextActive });
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setServices((prev) =>
        prev.map((s) => (s.id === svc.id ? { ...s, isActive: svc.isActive } : s))
      );
      setErrorMessage(err instanceof Error ? err.message : 'Failed to update service');
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!card) return;
    const prevList = services;
    setServices((prev) => prev.filter((s) => s.id !== serviceId));
    try {
      await deleteCardService(card.id, serviceId);
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setServices(prevList);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to delete service');
    }
  };

  const handleSaveLeadNote = async (leadId: string, rawNote: string) => {
    if (!card) return;
    const trimmed = rawNote.trim().slice(0, VALIDATION_LIMITS.LEAD_NOTE_MAX);
    const prevLeads = leads;
    setSavingLeadNoteId(leadId);
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, note: trimmed } : l))
    );
    try {
      await updateCardLeadNote(card.id, leadId, trimmed);
      setLeadNoteDrafts((prev) => ({ ...prev, [leadId]: trimmed }));
      setSavedLeadNoteId(leadId);
      setTimeout(() => {
        setSavedLeadNoteId((cur) => (cur === leadId ? null : cur));
      }, 2000);
      showToast(t.noteSavedLabel);
    } catch (err) {
      setLeads(prevLeads);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save note');
    } finally {
      setSavingLeadNoteId(null);
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    if (!card) return;
    const prevList = leads;
    const prevCount = card.leadsCount;
    const remaining = leads.filter((l) => l.id !== leadId);
    const nextCount =
      prevCount === undefined
        ? remaining.length
        : Math.max(0, Math.min(prevCount, remaining.length));
    setLeads(remaining);
    setCard({ ...card, leadsCount: nextCount });
    try {
      await deleteCardLead(card.id, leadId, nextCount);
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setLeads(prevList);
      setCard({ ...card, leadsCount: prevCount });
      setErrorMessage(err instanceof Error ? err.message : 'Failed to delete inquiry');
    }
  };

  const handleAddTeamMember = async (input: {
    name: string;
    role?: string;
    slugOrPhone?: string;
  }) => {
    if (!user || !card) return;
    try {
      const created = await addCardTeamMember(user.uid, card.id, {
        ...input,
        sortOrder: teamMembers.length,
      });
      setTeamMembers((prev) => [...prev, created]);
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to add team member');
    }
  };

  const handleDeleteTeamMember = async (memberId: string) => {
    if (!card) return;
    const prevList = teamMembers;
    setTeamMembers((prev) => prev.filter((m) => m.id !== memberId));
    try {
      await deleteCardTeamMember(card.id, memberId);
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setTeamMembers(prevList);
      setErrorMessage(err instanceof Error ? err.message : 'Failed to remove team member');
    }
  };

  const handleAdminToggleProductVisibility = async (productId: CatalogProductId) => {
    const currentlyEnabled = isProductGloballyEnabled(productId, catalogOverrides);
    const nextEnabled = !currentlyEnabled;
    const prevMap = catalogOverrides;
    setAdminTogglingProductId(productId);
    setCatalogOverrides((prev) => ({ ...prev, [productId]: nextEnabled }));
    try {
      await adminSetCatalogProductEnabled(productId, nextEnabled);
      invalidateAllCardCaches();
      showToast(t.saved);
    } catch (err) {
      setCatalogOverrides(prevMap);
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to update product visibility'
      );
    } finally {
      setAdminTogglingProductId(null);
    }
  };

  // Auth loading state
  if (!authReady || loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="w-full bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
            <span className="text-lg font-bold text-slate-900">{t.brand}</span>
            <span className="text-xs font-medium text-slate-500">{t.dashboard}</span>
          </div>
        </header>
        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6">
          <div className="w-full lg:w-60 shrink-0 bg-white border border-slate-200 rounded-2xl p-3 space-y-2">
            <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
            <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
            <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
          </div>
          <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[260px] gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-slate-900 animate-spin" />
            <p className="text-sm font-semibold text-slate-700">
              {lang === 'ar' ? 'جاري تحميل لوحة التحكم...' : 'Loading Dashboard...'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const inviterDisplayName = inviterCard
    ? lang === 'en' && inviterCard.fullNameEn?.trim()
      ? inviterCard.fullNameEn
      : inviterCard.fullName
    : '';

  const renderInviterBanner = () => {
    if (!inviterCard) return null;
    const initials = inviterDisplayName
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0] || '')
      .join('')
      .toUpperCase();

    return (
      <div className="mb-5 p-3.5 rounded-2xl border border-slate-200 bg-slate-50/90 flex items-center gap-3 text-start">
        <a
          href={`/${inviterCard.slug}`}
          onClick={(e) => {
            if (onNavigateCard) {
              e.preventDefault();
              onNavigateCard(inviterCard.slug);
            }
          }}
          className="w-11 h-11 rounded-full overflow-hidden border border-slate-200 bg-white flex items-center justify-center shrink-0"
        >
          {inviterCard.avatarUrl && !inviterImgErr ? (
            <img
              src={inviterCard.avatarUrl}
              alt={inviterDisplayName}
              referrerPolicy="no-referrer"
              onError={() => setInviterImgErr(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-xs font-bold text-slate-700">{initials || 'QR'}</span>
          )}
        </a>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-semibold text-slate-500">
            {t.invitedByLabel}
          </div>
          <div className="text-sm font-bold text-slate-900 truncate">
            {inviterDisplayName}
          </div>
          <a
            href={`/${inviterCard.slug}`}
            onClick={(e) => {
              if (onNavigateCard) {
                e.preventDefault();
                onNavigateCard(inviterCard.slug);
              }
            }}
            className="inline-flex items-center gap-1 text-xs font-mono-tabular text-blue-700 hover:underline mt-0.5"
            dir="ltr"
          >
            <span>QR.Zadtoo.com/{inviterCard.slug}</span>
            <ExternalLink className="w-3 h-3 shrink-0" />
          </a>
        </div>
      </div>
    );
  };

  // Unauthenticated Sign-In Screen
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="w-full border-b border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
            <button
              type="button"
              onClick={() => onExitDashboard()}
              className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.brand}
            </button>
            <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
              <button
                type="button"
                onClick={onToggleLang}
                className="hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {lang === 'ar' ? 'English' : 'العربية'}
              </button>
            </nav>
            <button
              type="button"
              onClick={() => onExitDashboard(inviterCard?.slug)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.backToCard}
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-sm text-center">
            {renderInviterBanner()}
            <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-5">
              <QrCode className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 text-balance mb-2">
              {t.signInTitle}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              {t.signInSubtitle}
            </p>

            {authError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {authError}
              </div>
            )}

            {savedLogins.length > 0 && (
              <div className="mb-5 text-start">
                <div className="mb-2.5">
                  <h2 className="text-xs font-bold text-slate-800">
                    {t.savedQuickLoginsTitle}
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {t.savedQuickLoginsDesc}
                  </p>
                </div>
                <div className="space-y-2">
                  {savedLogins.map((acc) => {
                    const isThisBusy = authBusy && authHintEmail === acc.email;
                    const initials = acc.displayName
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((p) => p[0] || '')
                      .join('')
                      .toUpperCase();
                    return (
                      <div
                        key={acc.uid}
                        className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-2 hover:border-slate-300 transition-colors"
                      >
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={() => void handleGoogleSignIn(acc.email)}
                          className="flex-1 min-w-0 min-h-[44px] flex items-center gap-3 px-1.5 py-1 rounded-xl text-start hover:bg-white/90 disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 bg-white flex items-center justify-center shrink-0">
                            {acc.photoURL && !failedSavedAvatars[acc.uid] ? (
                              <img
                                src={acc.photoURL}
                                alt={acc.displayName}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedSavedAvatars((prev) => ({
                                    ...prev,
                                    [acc.uid]: true,
                                  }))
                                }
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-xs font-bold text-slate-700">
                                {initials || 'G'}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold text-slate-900 truncate">
                              {acc.displayName}
                            </div>
                            <div
                              className="text-[11px] font-mono-tabular text-slate-500 truncate"
                              dir="ltr"
                            >
                              {acc.email}
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold whitespace-nowrap shrink-0">
                            {isThisBusy ? t.saving : t.quickSignInBtn}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={() => handleRemoveSavedLogin(acc.uid)}
                          aria-label={`${t.removeSavedLoginAria}: ${acc.email}`}
                          title={t.removeSavedLoginAria}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={authBusy}
              onClick={() => void handleGoogleSignIn()}
              className={`w-full min-h-[48px] px-5 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60 ${
                savedLogins.length > 0
                  ? 'border border-slate-300 bg-white hover:bg-slate-50 text-slate-800'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.3 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.6 7.4C.6 9.4 0 11.6 0 14s.6 4.6 1.6 6.6l3.7-2.8z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.4 7.4 24 12 24z"
                />
              </svg>
              <span>
                {authBusy && !authHintEmail
                  ? t.saving
                  : savedLogins.length > 0
                    ? t.signInAnotherGoogle
                    : t.signInGoogle}
              </span>
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Signed-in Onboarding (No Card Created Yet)
  if (!card) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <header className="w-full border-b border-slate-200 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
            <span className="text-lg font-bold text-slate-900 whitespace-nowrap shrink-0">
              {t.brand}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onToggleLang}
                className="text-sm text-slate-600 hover:text-slate-900 whitespace-nowrap cursor-pointer"
              >
                {lang === 'ar' ? 'English' : 'العربية'}
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                {t.signOut}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-10">
          <form
            onSubmit={handleCreateCard}
            className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5"
          >
            {renderInviterBanner()}
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{t.onboardingTitle}</h1>
              <p className="text-sm text-slate-600 mt-1">{t.onboardingSubtitle}</p>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {errorMessage}
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {t.slugLabel}
              </label>
              <div
                className="flex items-center rounded-xl border border-slate-300 overflow-hidden bg-slate-50 focus-within:border-slate-900 focus-within:bg-white"
                dir="ltr"
              >
                <span className="px-3 py-2.5 text-xs font-mono-tabular text-slate-500 border-r border-slate-200 bg-slate-100">
                  QR.Zadtoo.com/
                </span>
                <input
                  type="text"
                  required
                  value={obSlug}
                  onChange={(e) => setObSlug(normalizeSlug(e.target.value))}
                  maxLength={VALIDATION_LIMITS.SLUG_MAX}
                  placeholder="nabil"
                  className="flex-1 px-3 py-2.5 text-sm font-mono-tabular bg-transparent outline-none text-slate-900"
                />
              </div>
              <p className="text-xs text-slate-500 mt-1">{t.slugHint}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.fullNameAr}
                </label>
                <input
                  type="text"
                  required
                  value={obFullName}
                  onChange={(e) => setObFullName(e.target.value)}
                  maxLength={VALIDATION_LIMITS.FULL_NAME_MAX}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-slate-900 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.fullNameEn}
                </label>
                <input
                  type="text"
                  value={obFullNameEn}
                  onChange={(e) => setObFullNameEn(e.target.value)}
                  maxLength={VALIDATION_LIMITS.FULL_NAME_MAX}
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-slate-900 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {t.jobTitleAr}
              </label>
              <input
                type="text"
                value={obJobTitle}
                onChange={(e) => setObJobTitle(e.target.value)}
                maxLength={VALIDATION_LIMITS.JOB_TITLE_MAX}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {t.bioAr}
              </label>
              <textarea
                rows={3}
                value={obBio}
                onChange={(e) => setObBio(e.target.value)}
                maxLength={VALIDATION_LIMITS.BIO_MAX}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-slate-900 outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  {t.defaultThemeLabel}
                </label>
                <div className="flex items-center flex-wrap gap-2">
                  {THEME_LIST.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setObTheme(item.key)}
                      aria-label={lang === 'ar' ? item.labelAr : item.labelEn}
                      className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-transform ${
                        obTheme === item.key
                          ? 'ring-2 ring-offset-2 ring-slate-900 scale-110'
                          : 'border border-black/10'
                      }`}
                      style={{ backgroundColor: item.swatchHex }}
                    >
                      {obTheme === item.key && <Check className="w-4 h-4 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  {t.layoutStyleLabel}
                </label>
                <select
                  value={obLayout}
                  onChange={(e) => setObLayout(e.target.value as LayoutStyle)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none"
                >
                  <option value="classic">{t.layoutClassic}</option>
                  <option value="modern">{t.layoutModern}</option>
                  <option value="executive">{t.layoutExecutive}</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={obStarter}
                onChange={(e) => setObStarter(e.target.checked)}
                className="w-4 h-4 rounded accent-slate-900"
              />
              <span>{t.includeStarterLinks}</span>
            </label>

            <button
              type="submit"
              disabled={obBusy}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-bold cursor-pointer transition-colors"
            >
              {obBusy ? t.saving : t.createMyCardBtn}
            </button>
          </form>
        </main>
      </div>
    );
  }

  // Live Draft Preview Card Object
  const previewCard: BusinessCard = {
    ...card,
    slug: draftSlug || card.slug,
    fullName: draftFullName || card.fullName,
    fullNameEn: draftFullNameEn,
    jobTitle: draftJobTitle,
    jobTitleEn: draftJobTitleEn,
    bio: draftBio,
    bioEn: draftBioEn,
    avatarUrl: draftAvatarUrl || card.avatarUrl,
    businessCardImageUrl: draftCardImageUrl.trim() || undefined,
    defaultTheme: draftTheme,
    layoutStyle: draftLayout,
    defaultLang: draftDefaultLang,
    isPublished: draftPublished,
  };

  const activeLinksCount = links.filter((l) => l.isActive).length;
  const ctr =
    card.viewsCount > 0
      ? Math.min(100, Math.round((card.totalClicks / card.viewsCount) * 100))
      : 0;
  const maxLinkClicks = Math.max(1, ...links.map((l) => l.clicksCount));

  const navItems: {
    id: DashboardTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: 'links', label: t.tabLinks, icon: <Link2 className="w-4 h-4" /> },
    { id: 'products', label: t.tabProducts, icon: <ShoppingBag className="w-4 h-4" /> },
    {
      id: 'inbox',
      label: t.tabInbox,
      icon: <Inbox className="w-4 h-4" />,
      badge: leads.length,
    },
    { id: 'appearance', label: t.tabAppearance, icon: <Palette className="w-4 h-4" /> },
    { id: 'qr', label: t.tabQr, icon: <QrCode className="w-4 h-4" /> },
    { id: 'overview', label: t.tabOverview, icon: <BarChart3 className="w-4 h-4" /> },
    ...(isAdmin
      ? [
          {
            id: 'admin' as DashboardTab,
            label: t.tabAdmin,
            icon: <Shield className="w-4 h-4" />,
            badge: openReportsCount > 0 ? openReportsCount : undefined,
          },
        ]
      : []),
  ];

  const filteredAdminCards = adminCards.filter((c) => {
    const q = adminSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.fullName.toLowerCase().includes(q) ||
      (c.fullNameEn || '').toLowerCase().includes(q) ||
      c.slug.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top SaaS Header */}
      <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onExitDashboard(card.slug)}
              className="text-lg font-bold text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.brand}
            </button>
            <span className="text-slate-300 hidden sm:inline">/</span>
            <span className="text-sm font-medium text-slate-600 truncate hidden sm:inline">
              {t.dashboard}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {statusMessage && (
              <span className="hidden md:inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                <Check className="w-3.5 h-3.5" />
                <span>{statusMessage}</span>
              </span>
            )}

            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-[40px] px-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <Globe className="w-4 h-4" />
              <span>{lang === 'ar' ? 'EN' : 'AR'}</span>
            </button>

            <button
              type="button"
              onClick={() => onExitDashboard(card.slug)}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span>{t.viewCard}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              title={t.signOut}
              aria-label={t.signOut}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {errorMessage && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between gap-2">
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage('')}
              className="text-red-500 hover:text-red-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Sidebar Navigation */}
          <aside className="w-full lg:w-60 shrink-0 bg-white border border-slate-200 rounded-2xl p-2">
            <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center tabular-nums shrink-0 ${
                          active
                            ? 'bg-rose-500 text-white'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="hidden lg:block mt-4 pt-4 px-3 pb-2 border-t border-slate-100">
              <div className="text-xs text-slate-500">{t.customShortUrl}</div>
              <div className="text-xs font-mono-tabular text-slate-900 font-semibold mt-0.5 truncate" dir="ltr">
                QR.Zadtoo.com/{card.slug}
              </div>
            </div>
          </aside>

          {/* Center Panel */}
          <section className="flex-1 w-full min-w-0 space-y-6">
            {/* TAB 1: LINKS MANAGER */}
            {activeTab === 'links' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{t.tabLinks}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">{t.dragToReorder}</p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddLinkModal}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t.addLink}</span>
                  </button>
                </div>

                {linksLoading && links.length === 0 ? (
                  <div className="space-y-2.5">
                    <div className="h-16 bg-slate-100 rounded-xl animate-pulse" />
                    <div className="h-16 bg-slate-100 rounded-xl animate-pulse" />
                    <div className="h-16 bg-slate-100 rounded-xl animate-pulse" />
                  </div>
                ) : links.length === 0 ? (
                  <div className="border border-dashed border-slate-300 rounded-2xl p-10 text-center">
                    <p className="text-sm text-slate-600 mb-4">{t.noLinksYet}</p>
                    <button
                      type="button"
                      onClick={openAddLinkModal}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{t.addFirstLink}</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {links.map((item, idx) => (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={() => setDragIndex(idx)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverIndex(idx);
                        }}
                        onDragLeave={() => setDragOverIndex(null)}
                        onDrop={() => {
                          if (dragIndex !== null) {
                            void applyReorder(dragIndex, idx);
                          }
                          setDragIndex(null);
                          setDragOverIndex(null);
                        }}
                        onDragEnd={() => {
                          setDragIndex(null);
                          setDragOverIndex(null);
                        }}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
                          dragOverIndex === idx
                            ? 'border-slate-900 bg-slate-50'
                            : item.isActive
                              ? 'border-slate-200 bg-white'
                              : 'border-slate-200/70 bg-slate-50/70 opacity-65'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="text-slate-400 cursor-grab active:cursor-grabbing shrink-0"
                            aria-hidden="true"
                          >
                            <GripVertical className="w-5 h-5" />
                          </span>

                          <span className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                            <ChannelIcon icon={item.icon} className="w-4 h-4" />
                          </span>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-sm font-bold text-slate-900 truncate">
                                {item.label}
                              </span>
                              <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md shrink-0">
                                {lang === 'ar'
                                  ? CHANNEL_META[item.type].labelAr
                                  : CHANNEL_META[item.type].labelEn}
                              </span>
                              {item.pinPosition === 'top' && (
                                <span className="text-[11px] font-semibold text-blue-700 shrink-0">
                                  · {t.pinnedTopBadge}
                                </span>
                              )}
                              {item.pinPosition === 'bottom' && (
                                <span className="text-[11px] font-semibold text-amber-700 shrink-0">
                                  · {t.pinnedBottomBadge}
                                </span>
                              )}
                            </div>
                            {item.description && (
                              <div className="text-xs text-slate-600 truncate">
                                {item.description}
                              </div>
                            )}
                            <div className="text-xs text-slate-400 truncate font-mono-tabular" dir="ltr">
                              {item.value}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-1 shrink-0 flex-wrap">
                          <span className="hidden md:inline text-xs text-slate-500 tabular-nums px-2">
                            {item.clicksCount} {t.clicks}
                          </span>

                          {/* Pin to Top / Pin to Bottom */}
                          <button
                            type="button"
                            onClick={() => void handleSetPinPosition(item, 'top')}
                            title={t.pinTop}
                            aria-label={t.pinTop}
                            className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                              item.pinPosition === 'top'
                                ? 'border-blue-300 bg-blue-50 text-blue-700'
                                : 'border-slate-200 text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                            <ArrowUpToLine className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleSetPinPosition(item, 'bottom')}
                            title={t.pinBottom}
                            aria-label={t.pinBottom}
                            className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                              item.pinPosition === 'bottom'
                                ? 'border-amber-300 bg-amber-50 text-amber-700'
                                : 'border-slate-200 text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                            <ArrowDownToLine className="w-4 h-4" />
                          </button>

                          {/* Accessible Move Up / Down (Mobile & Desktop) */}
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => void applyReorder(idx, idx - 1)}
                            title={t.moveUp}
                            aria-label={t.moveUp}
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === links.length - 1}
                            onClick={() => void applyReorder(idx, idx + 1)}
                            title={t.moveDown}
                            aria-label={t.moveDown}
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>

                          {/* Visibility Toggle */}
                          <button
                            type="button"
                            onClick={() => void handleToggleLinkActive(item)}
                            title={item.isActive ? t.visibleOnCard : t.hiddenOnCard}
                            aria-label={item.isActive ? t.visibleOnCard : t.hiddenOnCard}
                            className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                              item.isActive
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'border-slate-200 bg-white text-slate-400 hover:bg-slate-100'
                            }`}
                          >
                            {item.isActive ? (
                              <Eye className="w-4 h-4" />
                            ) : (
                              <EyeOff className="w-4 h-4" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditLinkModal(item)}
                            aria-label={t.editLink}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDeleteLink(item)}
                            aria-label={t.deleteLink}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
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

            {/* TAB 1B: SERVICES & PRODUCTS HUB */}
            {activeTab === 'products' && (
              <Suspense
                fallback={
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                    <div className="h-6 w-48 bg-slate-100 rounded animate-pulse" />
                    <div className="h-24 bg-slate-100 rounded-xl animate-pulse" />
                    <div className="h-24 bg-slate-100 rounded-xl animate-pulse" />
                  </div>
                }
              >
                <ProductsHubTab
                  card={card}
                  lang={lang}
                  isAdmin={isAdmin}
                  catalogOverrides={catalogOverrides}
                  services={services}
                  leads={leads}
                  teamMembers={teamMembers}
                  referrals={referrals}
                  verificationBusy={verificationBusy}
                  verificationNotice={verificationNotice}
                  onRequestVerification={handleRequestVerification}
                  onToggleProduct={handleToggleProduct}
                  onUpdateAddons={handleUpdateAddons}
                  onAddService={handleAddService}
                  onToggleServiceActive={handleToggleServiceActive}
                  onDeleteService={handleDeleteService}
                  onDeleteLead={handleDeleteLead}
                  onAddTeamMember={handleAddTeamMember}
                  onDeleteTeamMember={handleDeleteTeamMember}
                />
              </Suspense>
            )}

            {/* TAB 1C: INBOX (ALL MEMBERS & ADMIN) */}
            {activeTab === 'inbox' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                      <Inbox className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">{t.tabInbox}</h2>
                      <p className="text-xs text-slate-500 mt-0.5">{t.inboxSubtitle}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold tabular-nums shrink-0">
                    {leads.length}
                  </span>
                </div>

                {leads.length === 0 ? (
                  <div className="border border-dashed border-slate-300 rounded-2xl p-10 text-center space-y-2">
                    <Inbox className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="text-sm text-slate-600 font-medium">{t.noLeadsYet}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {leads.map((lead) => {
                      const cleanDigits = lead.visitorPhone.replace(/[^\d]/g, '');
                      const waHref = cleanDigits
                        ? `https://wa.me/${cleanDigits}?text=${encodeURIComponent(
                            lang === 'ar'
                              ? `مرحباً ${lead.visitorName}، شكراً لتواصلك عبر بطاقتي الرقمية.`
                              : `Hi ${lead.visitorName}, thanks for reaching out via my digital card.`
                          )}`
                        : '';
                      const createdStr = formatLeadDate(lead.createdAt, lang);
                      const draftNote = leadNoteDrafts[lead.id] ?? lead.note ?? '';
                      const isSavingThisNote = savingLeadNoteId === lead.id;
                      const isJustSaved = savedLeadNoteId === lead.id;
                      const noteChanged = draftNote.trim() !== (lead.note || '').trim();

                      return (
                        <div
                          key={lead.id}
                          className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm sm:text-base font-bold text-slate-900">
                                  {lead.visitorName}
                                </span>
                                {createdStr && (
                                  <span className="text-[11px] text-slate-500">
                                    · {createdStr}
                                  </span>
                                )}
                              </div>
                              <div
                                className="text-xs font-mono-tabular text-slate-600 mt-0.5"
                                dir="ltr"
                              >
                                {lead.visitorPhone}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {waHref && (
                                <a
                                  href={waHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="min-h-[38px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>{t.replyWhatsAppBtn}</span>
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => void handleDeleteLead(lead.id)}
                                aria-label={t.deleteMessageBtn}
                                title={t.deleteMessageBtn}
                                className="min-h-[38px] px-3 rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{t.deleteMessageBtn}</span>
                              </button>
                            </div>
                          </div>

                          <div className="text-xs sm:text-sm text-slate-800 leading-relaxed bg-white border border-slate-200/80 rounded-xl p-3.5 whitespace-pre-line">
                            {lead.message}
                          </div>

                          {/* Internal Owner/Admin Note Editor */}
                          <div className="pt-1 space-y-2">
                            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                              <StickyNote className="w-3.5 h-3.5 text-amber-600" />
                              <span>{t.leadNoteLabel}</span>
                              {isJustSaved && (
                                <span className="text-emerald-700 font-bold inline-flex items-center gap-1 ms-1">
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{t.noteSavedLabel}</span>
                                </span>
                              )}
                            </label>
                            <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-start">
                              <textarea
                                rows={2}
                                value={draftNote}
                                onChange={(e) =>
                                  setLeadNoteDrafts((prev) => ({
                                    ...prev,
                                    [lead.id]: e.target.value,
                                  }))
                                }
                                maxLength={VALIDATION_LIMITS.LEAD_NOTE_MAX}
                                placeholder={t.leadNotePlaceholder}
                                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 outline-none focus:border-slate-900 resize-none"
                              />
                              <button
                                type="button"
                                disabled={isSavingThisNote || (!noteChanged && Boolean(lead.note))}
                                onClick={() => void handleSaveLeadNote(lead.id, draftNote)}
                                className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold shrink-0 cursor-pointer whitespace-nowrap"
                              >
                                {isSavingThisNote ? t.saving : t.saveNoteBtn}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: PROFILE & APPEARANCE */}
            {activeTab === 'appearance' && (
              <form
                onSubmit={handleSaveProfile}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-lg font-bold text-slate-900">{t.tabAppearance}</h2>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {savingProfile ? t.saving : t.saveChanges}
                  </button>
                </div>

                {/* Avatar Upload & URL */}
                <div className="flex flex-col sm:flex-row items-center gap-4 pb-5 border-b border-slate-100">
                  <div className="w-20 h-20 rounded-full overflow-hidden border border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center">
                    {draftAvatarUrl ? (
                      <img
                        src={draftAvatarUrl}
                        alt={draftFullName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-base font-bold text-slate-600">
                        {(draftFullName || 'QR').trim().slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 w-full space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-center gap-2 cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>{t.uploadPhoto}</span>
                      </button>
                      <span className="text-xs text-slate-500">{t.avatarSection}</span>
                    </div>
                    <input
                      type="text"
                      value={draftAvatarUrl.startsWith('data:') ? '' : draftAvatarUrl}
                      onChange={(e) => setDraftAvatarUrl(e.target.value)}
                      placeholder={t.avatarUrlPlaceholder}
                      dir="ltr"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono-tabular outline-none focus:border-slate-900"
                    />
                  </div>
                </div>

                {/* Rectangular Business Card Image Upload & URL */}
                <div className="flex flex-col sm:flex-row items-center gap-4 pb-5 border-b border-slate-100">
                  <div className="w-36 aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shrink-0 flex items-center justify-center">
                    {draftCardImageUrl ? (
                      <img
                        src={draftCardImageUrl}
                        alt={t.businessCardImageSection}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <CreditCard className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 w-full space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={cardImageInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleCardImageUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => cardImageInputRef.current?.click()}
                        className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-center gap-2 cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>{t.uploadCardImage}</span>
                      </button>
                      {draftCardImageUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setDraftCardImageUrl('');
                            if (cardImageInputRef.current) {
                              cardImageInputRef.current.value = '';
                            }
                          }}
                          className="min-h-[40px] px-3 py-2 rounded-xl border border-red-200 bg-red-50/70 hover:bg-red-100 text-xs font-semibold text-red-700 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{t.removeCardImage}</span>
                        </button>
                      )}
                      <span className="text-xs text-slate-500">
                        {t.businessCardImageSection}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={draftCardImageUrl.startsWith('data:') ? '' : draftCardImageUrl}
                      onChange={(e) => setDraftCardImageUrl(e.target.value)}
                      placeholder={t.cardImageUrlPlaceholder}
                      dir="ltr"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono-tabular outline-none focus:border-slate-900"
                    />
                  </div>
                </div>

                {/* Handle / Slug */}
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                    {t.slugLabel}
                  </label>
                  <div
                    className="flex items-center rounded-xl border border-slate-300 overflow-hidden bg-slate-50 focus-within:border-slate-900 focus-within:bg-white"
                    dir="ltr"
                  >
                    <span className="px-3 py-2.5 text-xs font-mono-tabular text-slate-500 border-r border-slate-200 bg-slate-100">
                      QR.Zadtoo.com/
                    </span>
                    <input
                      type="text"
                      required
                      value={draftSlug}
                      onChange={(e) => setDraftSlug(normalizeSlug(e.target.value))}
                      maxLength={VALIDATION_LIMITS.SLUG_MAX}
                      className="flex-1 px-3 py-2.5 text-sm font-mono-tabular bg-transparent outline-none"
                    />
                  </div>
                </div>

                {/* Names & Titles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                      {t.fullNameAr}
                    </label>
                    <input
                      type="text"
                      required
                      value={draftFullName}
                      onChange={(e) => setDraftFullName(e.target.value)}
                      maxLength={VALIDATION_LIMITS.FULL_NAME_MAX}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                      {t.fullNameEn}
                    </label>
                    <input
                      type="text"
                      value={draftFullNameEn}
                      onChange={(e) => setDraftFullNameEn(e.target.value)}
                      maxLength={VALIDATION_LIMITS.FULL_NAME_MAX}
                      dir="ltr"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                      {t.jobTitleAr}
                    </label>
                    <input
                      type="text"
                      value={draftJobTitle}
                      onChange={(e) => setDraftJobTitle(e.target.value)}
                      maxLength={VALIDATION_LIMITS.JOB_TITLE_MAX}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                      {t.jobTitleEn}
                    </label>
                    <input
                      type="text"
                      value={draftJobTitleEn}
                      onChange={(e) => setDraftJobTitleEn(e.target.value)}
                      maxLength={VALIDATION_LIMITS.JOB_TITLE_MAX}
                      dir="ltr"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-slate-900"
                    />
                  </div>
                </div>

                {/* Bios */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                      {t.bioAr}
                    </label>
                    <textarea
                      rows={3}
                      value={draftBio}
                      onChange={(e) => setDraftBio(e.target.value)}
                      maxLength={VALIDATION_LIMITS.BIO_MAX}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-slate-900 resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                      {t.bioEn}
                    </label>
                    <textarea
                      rows={3}
                      value={draftBioEn}
                      onChange={(e) => setDraftBioEn(e.target.value)}
                      maxLength={VALIDATION_LIMITS.BIO_MAX}
                      dir="ltr"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-slate-900 resize-none"
                    />
                  </div>
                </div>

                {/* Default Theme, Layout, Language */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      {t.defaultThemeLabel}
                    </label>
                    <div className="flex items-center flex-wrap gap-2">
                      {THEME_LIST.map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => {
                            setDraftTheme(item.key);
                            setPreviewTheme(item.key);
                          }}
                          aria-label={lang === 'ar' ? item.labelAr : item.labelEn}
                          className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-transform ${
                            draftTheme === item.key
                              ? 'ring-2 ring-offset-2 ring-slate-900 scale-110'
                              : 'border border-black/10'
                          }`}
                          style={{ backgroundColor: item.swatchHex }}
                        >
                          {draftTheme === item.key && (
                            <Check className="w-4 h-4 text-white" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      {t.layoutStyleLabel}
                    </label>
                    <select
                      value={draftLayout}
                      onChange={(e) => setDraftLayout(e.target.value as LayoutStyle)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none"
                    >
                      <option value="classic">{t.layoutClassic}</option>
                      <option value="modern">{t.layoutModern}</option>
                      <option value="executive">{t.layoutExecutive}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      {t.defaultLangLabel}
                    </label>
                    <select
                      value={draftDefaultLang}
                      onChange={(e) => setDraftDefaultLang(e.target.value as LangCode)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none"
                    >
                      <option value="ar">العربية (RTL)</option>
                      <option value="en">English (LTR)</option>
                    </select>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftPublished}
                    onChange={(e) => setDraftPublished(e.target.checked)}
                    className="w-4 h-4 rounded accent-slate-900"
                  />
                  <span>{t.publishCardLabel}</span>
                </label>
              </form>
            )}

            {/* TAB 3: QR CODE STUDIO */}
            {activeTab === 'qr' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-1">{t.tabQr}</h2>
                <p className="text-sm text-slate-600 mb-6">{t.staticQrNotice}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="flex flex-col items-center bg-slate-50 border border-slate-200 rounded-2xl p-6">
                    {qrPngUrl ? (
                      <div
                        className="p-3 bg-white rounded-2xl border-2 shadow-sm"
                        style={{ borderColor: CARD_THEMES[card.defaultTheme].swatchHex }}
                      >
                        <img
                          src={qrPngUrl}
                          alt={`Static QR Code for ${card.fullName}`}
                          className="w-52 h-52 object-contain"
                        />
                      </div>
                    ) : (
                      <div className="w-56 h-56 rounded-2xl bg-slate-200 animate-pulse" />
                    )}

                    <div className="grid grid-cols-2 gap-2.5 w-full mt-5">
                      <button
                        type="button"
                        onClick={handleDownloadQrPng}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>{t.downloadPng}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadQrSvg}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>{t.downloadSvg}</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70">
                      <div className="text-xs font-semibold text-slate-500 mb-1">
                        {t.permanentQrUrl}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-xs font-mono-tabular text-slate-900 truncate"
                          dir="ltr"
                        >
                          {getPermanentCardUrl(card.id)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyText('perm', getPermanentCardUrl(card.id))
                          }
                          className="min-h-[36px] px-3 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 shrink-0 flex items-center gap-1 cursor-pointer"
                        >
                          {copiedKey === 'perm' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedKey === 'perm' ? t.copied : t.copyLink}</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70">
                      <div className="text-xs font-semibold text-slate-500 mb-1">
                        {t.customShortUrl}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-xs font-mono-tabular text-slate-900 truncate"
                          dir="ltr"
                        >
                          {getCustomSlugUrl(card.slug)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyText('slug', getCustomSlugUrl(card.slug))
                          }
                          className="min-h-[36px] px-3 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 shrink-0 flex items-center gap-1 cursor-pointer"
                        >
                          {copiedKey === 'slug' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedKey === 'slug' ? t.copied : t.copyLink}</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 text-xs text-slate-600 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{t.staticQrNotice}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: ANALYTICS OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  <div className="bg-white border border-slate-200 rounded-2xl p-4">
                    <div className="text-xs text-slate-500">{t.totalViews}</div>
                    <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
                      {card.viewsCount.toLocaleString()}
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-4">
                    <div className="text-xs text-slate-500">{t.likesLabel}</div>
                    <div className="text-2xl font-bold text-rose-600 tabular-nums mt-1 flex items-center gap-1.5">
                      <Heart className="w-5 h-5 fill-rose-500 text-rose-500 shrink-0" />
                      <span>{(card.likesCount ?? 0).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-4">
                    <div className="text-xs text-slate-500">{t.totalClicks}</div>
                    <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
                      {card.totalClicks.toLocaleString()}
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-4">
                    <div className="text-xs text-slate-500">{t.activeLinks}</div>
                    <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
                      {activeLinksCount} / {links.length}
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-4">
                    <div className="text-xs text-slate-500">{t.memberSinceLabel}</div>
                    <div className="text-xl font-bold text-slate-900 tabular-nums mt-1 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>
                        {getMembershipDays(card.createdAt) ?? 1} {t.daysUnit}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Gold Account Verification Box */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <span className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                        <Award className="w-5 h-5" />
                      </span>
                      <div className="space-y-1">
                        <h2 className="text-base font-bold text-slate-900">
                          {t.verificationSectionTitle}
                        </h2>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {t.verificationSectionDesc}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isCardGoldVerified(card) ? (
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 text-xs font-bold">
                          <BadgeCheck className="w-4 h-4 text-amber-600" />
                          <span>{t.verificationApprovedBadge}</span>
                        </span>
                      ) : card.verificationStatus === 'pending' || verificationNotice ? (
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold">
                          <Clock className="w-4 h-4 text-blue-600" />
                          <span>{t.verificationPendingBadge}</span>
                        </span>
                      ) : card.verificationStatus === 'suspended' ? (
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                          <Ban className="w-4 h-4 text-rose-600" />
                          <span>{t.verificationSuspendedBadge}</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={verificationBusy}
                          onClick={() => void handleRequestVerification()}
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Award className="w-4 h-4" />
                          <span>{verificationBusy ? t.saving : t.requestVerificationBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {(card.verificationStatus === 'pending' || verificationNotice) &&
                    !isCardGoldVerified(card) && (
                      <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{t.verificationSentMsg}</span>
                      </div>
                    )}
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <h2 className="text-base font-bold text-slate-900">
                      {t.linkPerformance}
                    </h2>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      {t.ctrLabel}: {ctr}%
                    </span>
                  </div>
                  {links.length === 0 ? (
                    <p className="text-sm text-slate-500">{t.noLinksYet}</p>
                  ) : (
                    <div className="space-y-4">
                      {[...links]
                        .sort((a, b) => b.clicksCount - a.clicksCount)
                        .map((item) => {
                          const pct = Math.round((item.clicksCount / maxLinkClicks) * 100);
                          return (
                            <div key={item.id} className="space-y-1.5">
                              <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2 min-w-0">
                                  <ChannelIcon
                                    icon={item.icon}
                                    className="w-4 h-4 text-slate-600 shrink-0"
                                  />
                                  <span className="font-semibold text-slate-900 truncate">
                                    {item.label}
                                  </span>
                                  {!item.isActive && (
                                    <span className="text-xs text-slate-400">
                                      ({t.hiddenOnCard})
                                    </span>
                                  )}
                                </div>
                                <span className="text-xs font-mono-tabular font-semibold text-slate-700 shrink-0">
                                  {item.clicksCount.toLocaleString()} {t.clicks}
                                </span>
                              </div>
                              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{
                                    width: `${Math.max(item.clicksCount > 0 ? 4 : 0, pct)}%`,
                                    backgroundColor:
                                      CARD_THEMES[card.defaultTheme].swatchHex,
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: SUPER ADMIN CONSOLE */}
            {activeTab === 'admin' && isAdmin && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <div className="bg-white border border-slate-200 rounded-2xl p-4">
                    <div className="text-xs text-slate-500">{t.adminTotalCards}</div>
                    <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
                      {adminCards.length.toLocaleString()}
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-4">
                    <div className="text-xs text-slate-500">{t.adminPublishedCards}</div>
                    <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
                      {adminCards.filter((c) => c.isPublished).length.toLocaleString()}
                    </div>
                  </div>
                  <div className="bg-white border border-amber-200 bg-amber-50/30 rounded-2xl p-4">
                    <div className="text-xs text-amber-700 font-semibold">
                      {t.adminPendingVerification}
                    </div>
                    <div className="text-2xl font-bold text-amber-800 tabular-nums mt-1">
                      {adminCards
                        .filter((c) => c.verificationStatus === 'pending')
                        .length.toLocaleString()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById('admin-reports-section')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className={`text-start border rounded-2xl p-4 transition-colors cursor-pointer ${
                      openReportsCount > 0
                        ? 'border-rose-300 bg-rose-50/60 hover:bg-rose-50'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`text-xs font-semibold ${
                        openReportsCount > 0 ? 'text-rose-700' : 'text-slate-500'
                      }`}
                    >
                      {t.adminOpenReports}
                    </div>
                    <div
                      className={`text-2xl font-bold tabular-nums mt-1 ${
                        openReportsCount > 0 ? 'text-rose-700' : 'text-slate-900'
                      }`}
                    >
                      {openReportsCount.toLocaleString()}
                    </div>
                  </button>
                  <div className="bg-white border border-slate-200 rounded-2xl p-4">
                    <div className="text-xs text-slate-500">{t.totalViews}</div>
                    <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
                      {adminCards
                        .reduce((acc, c) => acc + c.viewsCount, 0)
                        .toLocaleString()}
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-4">
                    <div className="text-xs text-slate-500">{t.totalClicks}</div>
                    <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
                      {adminCards
                        .reduce((acc, c) => acc + c.totalClicks, 0)
                        .toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Admin Moderation: Incoming Card Reports */}
                <Suspense
                  fallback={
                    <div className="bg-white border border-slate-200 rounded-2xl p-6">
                      <div className="h-24 rounded-xl bg-slate-100 animate-pulse" />
                    </div>
                  }
                >
                  <AdminReportsPanel
                    reports={adminReports}
                    adminCards={adminCards}
                    loading={adminReportsLoading}
                    lang={lang}
                    onRefresh={() => void handleRefreshAdminReports()}
                    onUpdateStatus={handleAdminUpdateReport}
                    onDeleteReport={handleAdminDeleteReport}
                    onHideOrShowCard={handleAdminHideOrShowReportedCard}
                    onDeleteReportedCard={handleAdminDeleteReportedCard}
                    onViewCard={(slug) => onExitDashboard(slug)}
                  />
                </Suspense>

                {/* Admin Control: Member Product Visibility */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
                  <div className="mb-4">
                    <h2 className="text-lg font-bold text-slate-900">{t.adminProductsTitle}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">{t.adminProductsSubtitle}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {PLATFORM_PRODUCTS.map((prod) => {
                      const visible = isProductGloballyEnabled(prod.id, catalogOverrides);
                      const busy = adminTogglingProductId === prod.id;
                      const prodTitle = lang === 'ar' ? prod.titleAr : prod.titleEn;

                      return (
                        <div
                          key={prod.id}
                          className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/50"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-mono-tabular text-slate-500">
                              {prod.code} ·{' '}
                              {(lang === 'ar' ? prod.badgeLabelAr : prod.badgeLabelEn) ||
                                t.freeBadge}
                            </div>
                            <div className="text-sm font-bold text-slate-900 truncate">
                              {prodTitle}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleAdminToggleProductVisibility(prod.id)}
                            className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                              visible
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {visible ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" />
                            )}
                            <span>{visible ? t.adminProductVisible : t.adminProductHidden}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">{t.adminTitle}</h2>
                      <p className="text-xs text-slate-500 mt-0.5">{t.adminSubtitle}</p>
                    </div>
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                      <input
                        type="text"
                        value={adminSearch}
                        onChange={(e) => setAdminSearch(e.target.value)}
                        placeholder={t.adminSearchPlaceholder}
                        className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-slate-900"
                      />
                    </div>
                  </div>

                  {adminLoading ? (
                    <div className="space-y-3">
                      <div className="h-14 rounded-xl bg-slate-100 animate-pulse" />
                      <div className="h-14 rounded-xl bg-slate-100 animate-pulse" />
                    </div>
                  ) : filteredAdminCards.length === 0 ? (
                    <p className="text-sm text-slate-500 py-6 text-center">{t.adminNoCards}</p>
                  ) : (
                    <div className="space-y-3">
                      {filteredAdminCards.map((item) => {
                        const itemVerified = isCardGoldVerified(item);
                        const itemPending = item.verificationStatus === 'pending';
                        const itemSuspended = item.verificationStatus === 'suspended';
                        const membershipDays = getMembershipDays(item.createdAt);

                        return (
                          <div
                            key={item.id}
                            className={`flex flex-col md:flex-row md:items-center justify-between gap-3.5 p-4 rounded-2xl border ${
                              itemPending
                                ? 'border-amber-300 bg-amber-50/25'
                                : 'border-slate-200 bg-white'
                            }`}
                          >
                            <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                              <div className="w-11 h-11 rounded-full overflow-hidden border border-slate-200 bg-slate-100 shrink-0 flex items-center justify-center">
                                {item.avatarUrl ? (
                                  <img
                                    src={item.avatarUrl}
                                    alt={item.fullName}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="text-xs font-bold text-slate-600">
                                    {(item.fullName || 'QR').trim().slice(0, 2).toUpperCase()}
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-sm font-bold text-slate-900 truncate max-w-full">
                                    {item.fullName}
                                  </span>
                                  {itemVerified && (
                                    <span
                                      title={t.verificationApprovedBadge}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-300 text-amber-800 text-[11px] font-bold shrink-0"
                                    >
                                      <BadgeCheck className="w-3.5 h-3.5 text-amber-600" />
                                      <span>{t.verificationApprovedBadge}</span>
                                    </span>
                                  )}
                                  {itemPending && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-bold shrink-0">
                                      <Clock className="w-3 h-3" />
                                      <span>{t.verificationPendingBadge}</span>
                                    </span>
                                  )}
                                  {itemSuspended && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold shrink-0">
                                      <Ban className="w-3 h-3" />
                                      <span>{t.verificationSuspendedBadge}</span>
                                    </span>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 tabular-nums mt-1.5">
                                  <span
                                    className="font-mono-tabular font-semibold text-slate-700"
                                    dir="ltr"
                                  >
                                    /{item.slug}
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                                    <span>
                                      {item.viewsCount.toLocaleString()} {t.views}
                                    </span>
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <span>
                                      {item.totalClicks.toLocaleString()} {t.clicks}
                                    </span>
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Heart className="w-3.5 h-3.5 text-rose-400" />
                                    <span>
                                      {(item.likesCount ?? 0).toLocaleString()} {t.likesLabel}
                                    </span>
                                  </span>
                                  {membershipDays !== null && (
                                    <span className="inline-flex items-center gap-1 text-slate-600">
                                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                      <span>
                                        {t.memberSinceLabel}: {membershipDays} {t.daysUnit}
                                      </span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              {!itemVerified && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleAdminSetVerification(item, 'approved')
                                  }
                                  className="min-h-[38px] px-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                                >
                                  <Award className="w-3.5 h-3.5" />
                                  <span>{t.grantVerificationBtn}</span>
                                </button>
                              )}

                              {(itemVerified || itemPending) && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleAdminSetVerification(item, 'suspended')
                                  }
                                  className="min-h-[38px] px-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                                >
                                  <Ban className="w-3.5 h-3.5" />
                                  <span>{t.suspendVerificationBtn}</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => onExitDashboard(item.slug)}
                                aria-label={t.viewCard}
                                title={t.viewCard}
                                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => void handleAdminTogglePublish(item)}
                                title={item.isPublished ? t.statusPublished : t.statusHidden}
                                aria-label={item.isPublished ? t.statusPublished : t.statusHidden}
                                className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                                  item.isPublished
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                                }`}
                              >
                                {item.isPublished ? (
                                  <Eye className="w-3.5 h-3.5" />
                                ) : (
                                  <EyeOff className="w-3.5 h-3.5" />
                                )}
                                <span>
                                  {item.isPublished ? t.statusPublished : t.statusHidden}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => void handleAdminDelete(item)}
                                aria-label={t.deleteCard}
                                title={t.deleteCard}
                                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Right Live Preview Column (XL Desktop) */}
          <aside className="hidden xl:block w-[360px] shrink-0 sticky top-20">
            <div className="text-xs font-semibold text-slate-500 mb-2.5 px-1">
              {t.livePreview}
            </div>
            <CardCanvas
              card={previewCard}
              links={links}
              activeTheme={previewTheme}
              onSelectTheme={setPreviewTheme}
              nightMode={previewNightMode}
              onToggleNightMode={() => {
                setPreviewNightMode((prev) => {
                  const next = !prev;
                  saveNightMode(next);
                  return next;
                });
              }}
              lang={lang}
              catalogOverrides={catalogOverrides}
              services={services}
              teamMembers={teamMembers}
              leadsCountOverride={leads.length}
              isOwnerOrAdmin
              onOpenInbox={() => setActiveTab('inbox')}
              isPreview
            />
          </aside>
        </div>
      </div>

      {/* Add / Edit Link Modal */}
      {linkModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          onClick={() => setLinkModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveLink}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingLink ? t.editLink : t.addLink}
              </h3>
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {t.channelType}
              </label>
              <select
                value={linkType}
                onChange={(e) => handleChannelTypeChange(e.target.value as LinkType)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-slate-900"
              >
                <optgroup
                  label={
                    lang === 'ar'
                      ? 'التواصل والقنوات والصفحات'
                      : 'Direct Contact & Channels'
                  }
                >
                  {(
                    [
                      'phone',
                      'whatsapp',
                      'whatsapp_channel',
                      'telegram',
                      'telegram_channel',
                      'email',
                      'location',
                    ] as LinkType[]
                  ).map((key) => (
                    <option key={key} value={key}>
                      {lang === 'ar' ? CHANNEL_META[key].labelAr : CHANNEL_META[key].labelEn}
                    </option>
                  ))}
                </optgroup>

                <optgroup
                  label={
                    lang === 'ar'
                      ? 'وسائل الدفع والمحافظ'
                      : 'Payment Methods & Wallets'
                  }
                >
                  {(['instapay', 'wallet', 'usdt', 'payment'] as LinkType[]).map((key) => (
                    <option key={key} value={key}>
                      {lang === 'ar' ? CHANNEL_META[key].labelAr : CHANNEL_META[key].labelEn}
                    </option>
                  ))}
                </optgroup>

                <optgroup
                  label={
                    lang === 'ar'
                      ? 'المواقع ومنصات التواصل'
                      : 'Websites & Social Media'
                  }
                >
                  {(
                    [
                      'website',
                      'facebook',
                      'instagram',
                      'youtube',
                      'tiktok',
                      'linkedin',
                      'x',
                      'snapchat',
                      'custom',
                    ] as LinkType[]
                  ).map((key) => (
                    <option key={key} value={key}>
                      {lang === 'ar' ? CHANNEL_META[key].labelAr : CHANNEL_META[key].labelEn}
                    </option>
                  ))}
                </optgroup>
              </select>
              {isPaymentOrWalletType(linkType) && (
                <p className="mt-1.5 text-xs text-slate-500">
                  {lang === 'ar'
                    ? 'عند إضافة وسيلتين أو أكثر من وسائل الدفع والمحافظ، يتم تجميعها تلقائياً على بطاقتك تحت عنوان «وسائل الدفع والمحافظ».'
                    : 'When 2 or more payment or wallet methods are active, they automatically group on your card under "Payment Methods & Wallets".'}
                </p>
              )}
              {(linkType === 'telegram' || linkType === 'whatsapp') && (
                <p className="mt-1.5 text-xs text-blue-700">
                  {lang === 'ar'
                    ? 'يظهر هذا الحساب الشخصي في الأيقونات السريعة أسفل الاسم والصورة مباشرة.'
                    : 'This personal account appears in the quick-action icons right below your name and photo.'}
                </p>
              )}
              {(linkType === 'telegram_channel' || linkType === 'whatsapp_channel') && (
                <p className="mt-1.5 text-xs text-slate-500">
                  {lang === 'ar'
                    ? 'تظهر القناة ضمن قائمة الروابط فقط ولا تظهر في الأيقونات السريعة أسفل الاسم والصورة.'
                    : 'Channels appear in the links list only and not in the top quick-action icons.'}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.linkLabelAr}
                </label>
                <input
                  type="text"
                  required
                  value={linkLabel}
                  onChange={(e) => setLinkLabel(e.target.value)}
                  maxLength={VALIDATION_LIMITS.LINK_LABEL_MAX}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.linkLabelEn}
                </label>
                <input
                  type="text"
                  value={linkLabelEn}
                  onChange={(e) => setLinkLabelEn(e.target.value)}
                  maxLength={VALIDATION_LIMITS.LINK_LABEL_MAX}
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                {t.linkValue}
              </label>
              <input
                type="text"
                required
                value={linkValue}
                onChange={(e) => setLinkValue(e.target.value)}
                maxLength={VALIDATION_LIMITS.LINK_VALUE_MAX}
                placeholder={CHANNEL_META[linkType].placeholder}
                dir="ltr"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono-tabular outline-none focus:border-slate-900"
              />
              {linkType === 'phone' && (
                <div className="mt-2 flex items-center justify-between gap-2 flex-wrap rounded-xl border border-emerald-200 bg-emerald-50/75 px-3 py-2 text-xs">
                  <span className="font-semibold text-emerald-950">
                    {t.noPhoneNumberHint} — {t.getFreeNumberNowBtn}
                  </span>
                  <a
                    href={buildZadtooCallSetupHref(card.slug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-emerald-700 hover:text-emerald-800 underline underline-offset-2 inline-flex items-center gap-1"
                    dir="ltr"
                  >
                    <span>zadtoo.com/call</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.linkDescAr}
                </label>
                <input
                  type="text"
                  value={linkDesc}
                  onChange={(e) => setLinkDesc(e.target.value)}
                  maxLength={VALIDATION_LIMITS.LINK_DESC_MAX}
                  placeholder={t.linkDescPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {t.linkDescEn}
                </label>
                <input
                  type="text"
                  value={linkDescEn}
                  onChange={(e) => setLinkDescEn(e.target.value)}
                  maxLength={VALIDATION_LIMITS.LINK_DESC_MAX}
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                {t.pinLabel}
              </label>
              <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-xl">
                {(
                  [
                    { key: 'none', label: t.pinNone },
                    { key: 'top', label: t.pinTop },
                    { key: 'bottom', label: t.pinBottom },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setLinkPin(opt.key)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      linkPin === opt.key
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                {t.linkIcon}
              </label>
              <div className="grid grid-cols-7 gap-2">
                {ICON_OPTIONS.map((iconName) => (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => setLinkIcon(iconName)}
                    className={`min-h-[42px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                      linkIcon === iconName
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <ChannelIcon icon={iconName} className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={savingLink}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {savingLink ? t.saving : t.saveChanges}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
