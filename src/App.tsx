import React, { Suspense, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './lib/firebase';
import {
  fetchCatalogProductOverrides,
  fetchOwnerCard,
  fetchOwnerLeadsCount,
  fetchPublicCardById,
  fetchPublicCardBySlug,
  recordCardLike,
  recordCardView,
  recordLinkClick,
  submitCardLead,
  syncCardLeadsCount,
} from './lib/cardService';
import {
  getDefaultShowcaseData,
  hasLikedCard,
  markCardLiked,
  normalizeSlug,
} from './lib/cardUtils';
import { saveGoogleLogin } from './lib/savedLogins';
import { writeOwnerWorkspaceCache } from './lib/ownerCache';
import { UI_TEXT } from './lib/i18n';
import {
  BusinessCard,
  CardLink,
  CardServiceItem,
  CardTeamMember,
  LangCode,
} from './types/card';
import { PublicCardView } from './components/PublicCardView';
import { useOnlineStatus } from './hooks/usePWAInstall';

const loadDashboardModule = () =>
  import('./components/DashboardView').then((m) => ({ default: m.DashboardView }));

const DashboardView = React.lazy(loadDashboardModule);

const INVITE_REF_STORAGE_KEY = 'zadtoo_invite_ref';
const LEGACY_CARD_CACHE_PREFIX = 'zadtoo_card_cache_v1_';
const CARD_CACHE_PREFIX = 'zadtoo_card_cache_v2_';

function purgeLegacyCardCache(): void {
  try {
    const keysToDelete: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(LEGACY_CARD_CACHE_PREFIX)) {
        keysToDelete.push(k);
      }
    }
    keysToDelete.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
}

interface CachedCardPayload {
  card: BusinessCard;
  links: CardLink[];
  services?: CardServiceItem[];
  team?: CardTeamMember[];
  cachedAt: number;
}

function getCacheKey(route: RouteState): string | null {
  if (route.kind === 'home') return `${CARD_CACHE_PREFIX}home`;
  if (route.kind === 'slug') return `${CARD_CACHE_PREFIX}slug_${route.slug}`;
  if (route.kind === 'cardId') return `${CARD_CACHE_PREFIX}id_${route.cardId}`;
  return null;
}

function readCardCache(route: RouteState): CachedCardPayload | null {
  const key = getCacheKey(route);
  if (!key) return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedCardPayload;
    if (parsed && parsed.card && Array.isArray(parsed.links)) {
      return parsed;
    }
  } catch {
    // ignore corrupted cache
  }
  return null;
}

function writeCardCache(
  route: RouteState,
  card: BusinessCard,
  links: CardLink[],
  services: CardServiceItem[] = [],
  team: CardTeamMember[] = []
): void {
  const key = getCacheKey(route);
  if (!key) return;
  try {
    const payload: CachedCardPayload = {
      card,
      links,
      services,
      team,
      cachedAt: Date.now(),
    };
    const serialized = JSON.stringify(payload);
    if (serialized.length < 400000) {
      localStorage.setItem(key, serialized);
    }
  } catch {
    // ignore storage quota errors
  }
}

function extractInviteRef(search: string): string | null {
  try {
    const raw = new URLSearchParams(search).get('ref');
    if (!raw) return null;
    const clean = normalizeSlug(raw);
    return clean.length >= 2 ? clean : null;
  } catch {
    return null;
  }
}

function getInitialInviteRef(): string | null {
  const fromUrl = extractInviteRef(window.location.search);
  if (fromUrl) {
    try {
      sessionStorage.setItem(INVITE_REF_STORAGE_KEY, fromUrl);
    } catch {
      // ignore
    }
    return fromUrl;
  }
  try {
    return sessionStorage.getItem(INVITE_REF_STORAGE_KEY);
  } catch {
    return null;
  }
}

type RouteState =
  | { kind: 'home' }
  | { kind: 'dashboard' }
  | { kind: 'cardId'; cardId: string }
  | { kind: 'slug'; slug: string };

function parseRoute(pathname: string): RouteState {
  const pathOnly = pathname.split('?')[0] || '/';
  const clean = pathOnly.replace(/\/+$/, '') || '/';
  if (clean === '/') return { kind: 'home' };
  if (clean === '/dashboard' || clean === '/admin' || clean === '/login') {
    return { kind: 'dashboard' };
  }
  const cMatch = clean.match(/^\/c\/([a-zA-Z0-9_-]+)$/);
  if (cMatch) {
    return { kind: 'cardId', cardId: cMatch[1] };
  }
  const slugMatch = clean.match(/^\/([a-zA-Z0-9_-]+)$/);
  if (slugMatch) {
    return { kind: 'slug', slug: slugMatch[1].toLowerCase() };
  }
  return { kind: 'home' };
}

function extractTabParam(
  search: string
): 'links' | 'products' | 'inbox' | 'appearance' | 'qr' | 'overview' | 'admin' | null {
  try {
    const raw = new URLSearchParams(search).get('tab');
    if (
      raw === 'links' ||
      raw === 'products' ||
      raw === 'inbox' ||
      raw === 'appearance' ||
      raw === 'qr' ||
      raw === 'overview' ||
      raw === 'admin'
    ) {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() =>
    parseRoute(window.location.pathname)
  );
  const [dashboardTabParam, setDashboardTabParam] = useState<
    'links' | 'products' | 'inbox' | 'appearance' | 'qr' | 'overview' | 'admin' | null
  >(() => extractTabParam(window.location.search));
  const [inviteRef, setInviteRef] = useState<string | null>(() =>
    getInitialInviteRef()
  );
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [lang, setLang] = useState<LangCode>(() => {
    try {
      const saved = localStorage.getItem('zadtoo_lang');
      return saved === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const [loadingCard, setLoadingCard] = useState(true);
  const [publicCard, setPublicCard] = useState<BusinessCard | null>(null);
  const [publicLinks, setPublicLinks] = useState<CardLink[]>([]);
  const [publicServices, setPublicServices] = useState<CardServiceItem[]>([]);
  const [publicTeam, setPublicTeam] = useState<CardTeamMember[]>([]);
  const [catalogOverrides, setCatalogOverrides] = useState<Record<string, boolean>>({});
  const [isDemo, setIsDemo] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [likedCards, setLikedCards] = useState<Record<string, boolean>>({});
  const [memberInbox, setMemberInbox] = useState<{ cardId: string; count: number } | null>(null);
  const [onlineTick, setOnlineTick] = useState(0);
  const isOnline = useOnlineStatus();

  // Sync document lang & RTL/LTR direction
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('zadtoo_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  // Auth subscription
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      if (nextUser?.emailVerified && nextUser.email) {
        saveGoogleLogin(nextUser);
      }
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
      setDashboardTabParam(extractTabParam(window.location.search));
      const nextRef = extractInviteRef(window.location.search);
      if (nextRef) {
        setInviteRef(nextRef);
        try {
          sessionStorage.setItem(INVITE_REF_STORAGE_KEY, nextRef);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('popstate', onPopState);
    const onOnline = () => setOnlineTick((n) => n + 1);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  const navigate = (
    path: string,
    refSlug?: string,
    tab?: 'links' | 'products' | 'inbox' | 'appearance' | 'qr' | 'overview' | 'admin'
  ) => {
    const params = new URLSearchParams();
    if (refSlug) params.set('ref', refSlug);
    if (tab) params.set('tab', tab);
    const queryStr = params.toString();
    const basePath = path.split('?')[0] || '/';
    if (basePath === '/dashboard' || basePath === '/admin' || basePath === '/login') {
      void loadDashboardModule();
    }
    const targetUrl = queryStr ? `${basePath}?${queryStr}` : basePath;
    const currentFull = `${window.location.pathname}${window.location.search}`;
    if (currentFull !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
    if (refSlug) {
      const clean = normalizeSlug(refSlug);
      if (clean.length >= 2) {
        setInviteRef(clean);
        try {
          sessionStorage.setItem(INVITE_REF_STORAGE_KEY, clean);
        } catch {
          // ignore
        }
      }
    }
    setDashboardTabParam(tab || null);
    setRoute(parseRoute(basePath));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Purge any old v1 cache and refresh global product visibility overrides whenever viewing public pages
  useEffect(() => {
    purgeLegacyCardCache();
    if (route.kind === 'dashboard') return;
    let cancelled = false;
    void fetchCatalogProductOverrides().then((map) => {
      if (!cancelled) setCatalogOverrides(map);
    });
    return () => {
      cancelled = true;
    };
  }, [route]);

  // Prefetch DashboardView chunk quietly after public card settles so opening Dashboard is instant
  useEffect(() => {
    if (route.kind === 'dashboard' || loadingCard) return;
    let timerId: number | undefined;
    let idleId: number | undefined;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(
        () => {
          void loadDashboardModule();
        },
        { timeout: 1500 }
      );
    } else {
      timerId = window.setTimeout(() => {
        void loadDashboardModule();
      }, 350);
    }
    return () => {
      if (idleId !== undefined && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [route.kind, loadingCard]);

  // Fetch signed-in member's real inbox message count for the top header Messenger badge
  // and warm owner card cache for instant Dashboard transitions
  useEffect(() => {
    if (!authReady || !user) {
      setMemberInbox(null);
      return;
    }
    if (route.kind === 'dashboard') return;
    let cancelled = false;

    const loadMemberInboxCount = async () => {
      try {
        const ownerCard = await fetchOwnerCard(user.uid);
        if (cancelled) return;
        if (!ownerCard) {
          setMemberInbox(null);
          return;
        }
        writeOwnerWorkspaceCache(user.uid, { card: ownerCard });
        const count = await fetchOwnerLeadsCount(ownerCard.id);
        if (cancelled) return;
        setMemberInbox({ cardId: ownerCard.id, count });
        if (ownerCard.leadsCount === undefined || ownerCard.leadsCount > count) {
          void syncCardLeadsCount(ownerCard.id, count);
        }
      } catch {
        // Keep previous state or null on transient error
      }
    };

    void loadMemberInboxCount();
    return () => {
      cancelled = true;
    };
  }, [authReady, user, route, onlineTick]);

  // Load Public Card for Home / Slug / Permanent CardId with instant v2 cache
  useEffect(() => {
    if (route.kind === 'dashboard') return;

    let cancelled = false;
    const cached = readCardCache(route);

    if (cached) {
      setPublicCard(cached.card);
      setPublicLinks(cached.links);
      setPublicServices(cached.services ?? []);
      setPublicTeam(cached.team ?? []);
      setIsDemo(false);
      setNotFound(false);
      setLoadingCard(false);
    } else {
      setLoadingCard(true);
      setNotFound(false);
      setIsDemo(false);
    }

    const loadCard = async () => {
      try {
        if (route.kind === 'cardId') {
          const res = await fetchPublicCardById(route.cardId);
          if (cancelled) return;
          if (res) {
            setPublicCard(res.card);
            setPublicLinks(res.links);
            setPublicServices(res.services);
            setPublicTeam(res.team);
            setIsDemo(false);
            writeCardCache(route, res.card, res.links, res.services, res.team);
            void recordCardView(res.card.id);
          } else if (!cached) {
            setPublicCard(null);
            setNotFound(true);
          }
          return;
        }

        if (route.kind === 'slug') {
          const res = await fetchPublicCardBySlug(route.slug);
          if (cancelled) return;
          if (res) {
            setPublicCard(res.card);
            setPublicLinks(res.links);
            setPublicServices(res.services);
            setPublicTeam(res.team);
            setIsDemo(false);
            writeCardCache(route, res.card, res.links, res.services, res.team);
            void recordCardView(res.card.id);
          } else if (route.slug === 'nabil') {
            const showcase = getDefaultShowcaseData();
            setPublicCard(showcase.card);
            setPublicLinks(showcase.links);
            setPublicServices([]);
            setPublicTeam([]);
            setIsDemo(true);
          } else if (!cached) {
            setPublicCard(null);
            setNotFound(true);
          }
          return;
        }

        // Home route: load live 'nabil' card if created, else fallback showcase
        const res = await fetchPublicCardBySlug('nabil');
        if (cancelled) return;
        if (res) {
          setPublicCard(res.card);
          setPublicLinks(res.links);
          setPublicServices(res.services);
          setPublicTeam(res.team);
          setIsDemo(false);
          writeCardCache(route, res.card, res.links, res.services, res.team);
          void recordCardView(res.card.id);
        } else if (!cached) {
          const showcase = getDefaultShowcaseData();
          setPublicCard(showcase.card);
          setPublicLinks(showcase.links);
          setPublicServices([]);
          setPublicTeam([]);
          setIsDemo(true);
        }
      } catch {
        if (!cancelled && !cached) {
          const showcase = getDefaultShowcaseData();
          setPublicCard(showcase.card);
          setPublicLinks(showcase.links);
          setPublicServices([]);
          setPublicTeam([]);
          setIsDemo(true);
        }
      } finally {
        if (!cancelled) setLoadingCard(false);
      }
    };

    void loadCard();
    return () => {
      cancelled = true;
    };
  }, [route, onlineTick]);

  const toggleLang = () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  const t = UI_TEXT[lang];

  if (route.kind === 'dashboard') {
    return (
      <Suspense
        fallback={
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
                  {lang === 'ar' ? 'جاري فتح لوحة التحكم...' : 'Opening Dashboard...'}
                </p>
              </div>
            </div>
          </div>
        }
      >
        <DashboardView
          user={user}
          authReady={authReady}
          lang={lang}
          onToggleLang={toggleLang}
          inviteRef={inviteRef}
          initialTab={dashboardTabParam || undefined}
          onNavigateCard={(slug) => navigate(`/${slug}`)}
          onExitDashboard={(targetSlug) => {
            navigate(targetSlug ? `/${targetSlug}` : '/');
          }}
        />
      </Suspense>
    );
  }

  if (loadingCard) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 space-y-5">
          <div className="w-28 h-28 rounded-full bg-slate-200 animate-pulse mx-auto" />
          <div className="h-6 w-44 bg-slate-200 rounded animate-pulse mx-auto" />
          <div className="h-4 w-56 bg-slate-100 rounded animate-pulse mx-auto" />
          <div className="space-y-3 pt-4">
            <div className="h-14 w-full bg-slate-100 rounded-2xl animate-pulse" />
            <div className="h-14 w-full bg-slate-100 rounded-2xl animate-pulse" />
            <div className="h-14 w-full bg-slate-100 rounded-2xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !publicCard) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900 mb-2">
            {t.cardNotFoundTitle}
          </h1>
          <p className="text-sm text-slate-600 mb-6">{t.cardNotFoundDesc}</p>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 cursor-pointer"
            >
              {t.goHome}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
            >
              {t.createCard}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <PublicCardView
      card={publicCard}
      links={publicLinks}
      lang={lang}
      onToggleLang={toggleLang}
      inviteRef={inviteRef}
      onNavigateCard={(slug) => navigate(`/${slug}`)}
      onNavigateDashboard={(refSlug, tab) =>
        navigate('/dashboard', refSlug || publicCard.slug, tab)
      }
      isSignedIn={Boolean(user)}
      currentUserUid={user?.uid}
      isCurrentUserAdmin={Boolean(
        user?.emailVerified && user.email?.toLowerCase() === 'thrayanabil2026@gmail.com'
      )}
      ownerCardId={memberInbox?.cardId ?? null}
      ownerInboxCount={memberInbox ? memberInbox.count : null}
      isDemo={isDemo}
      catalogOverrides={catalogOverrides}
      services={publicServices}
      teamMembers={publicTeam}
      onSubmitLead={
        isDemo
          ? undefined
          : async (payload) => {
              await submitCardLead(publicCard.id, publicCard.ownerId, payload);
              const updatedCard: BusinessCard = {
                ...publicCard,
                leadsCount: (publicCard.leadsCount ?? 0) + 1,
              };
              setPublicCard(updatedCard);
              writeCardCache(route, updatedCard, publicLinks, publicServices, publicTeam);
              if (memberInbox && memberInbox.cardId === publicCard.id) {
                setMemberInbox((prev) =>
                  prev ? { ...prev, count: prev.count + 1 } : prev
                );
              }
            }
      }
      liked={Boolean(likedCards[publicCard.id] || hasLikedCard(publicCard.id))}
      onLikeCard={() => {
        if (!isDemo && publicCard && !hasLikedCard(publicCard.id)) {
          markCardLiked(publicCard.id);
          setLikedCards((prev) => ({ ...prev, [publicCard.id]: true }));
          void recordCardLike(publicCard.id);
          const updatedCard: BusinessCard = {
            ...publicCard,
            likesCount: (publicCard.likesCount ?? 0) + 1,
          };
          setPublicCard(updatedCard);
          writeCardCache(route, updatedCard, publicLinks, publicServices, publicTeam);
        }
      }}
        onRecordClick={(linkId) => {
          if (!isDemo && publicCard) {
            void recordLinkClick(publicCard.id, linkId);
            setPublicCard((prev) =>
              prev ? { ...prev, totalClicks: prev.totalClicks + 1 } : prev
            );
            setPublicLinks((prev) =>
              prev.map((l) =>
                l.id === linkId ? { ...l, clicksCount: l.clicksCount + 1 } : l
              )
            );
          }
        }}
      />
      {!isOnline && (
        <div className="fixed bottom-4 start-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white shadow-lg">
          <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
          <span>
            {lang === 'ar'
              ? 'وضع عدم الاتصال — عرض البيانات المحفوظة'
              : 'Offline Mode — Using cached data'}
          </span>
        </div>
      )}
    </>
  );
}
