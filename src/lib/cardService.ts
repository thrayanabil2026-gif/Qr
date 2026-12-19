import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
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
  ReportReason,
  ReportStatus,
  ThemeKey,
  VALIDATION_LIMITS,
} from '../types/card';
import { getDefaultShowcaseData, sortCardLinks } from './cardUtils';
import {
  db,
  handleFirestoreError,
  isTransientFirestoreOfflineError,
  OperationType,
} from './firebase';

async function withOfflineRetry<T>(fn: () => Promise<T>, delayMs = 900): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (!isTransientFirestoreOfflineError(error)) {
      throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return await fn();
  }
}

function sanitizeStr(value: string | undefined, max: number): string {
  return (value ?? '').trim().slice(0, max);
}

const syncedSessionUids = new Set<string>();

export async function syncUserProfile(user: User): Promise<void> {
  const displayName = sanitizeStr(user.displayName || user.email || 'User', 100);
  const email = sanitizeStr(user.email || '', 254);
  const photoUrl = sanitizeStr(user.photoURL || '', 2048);
  const sig = `${email}|${displayName}|${photoUrl}`;
  const sessionKey = `zadtoo_profile_sig_${user.uid}`;

  if (syncedSessionUids.has(user.uid)) {
    return;
  }
  try {
    if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(sessionKey) === sig) {
      syncedSessionUids.add(user.uid);
      return;
    }
  } catch {
    // ignore sessionStorage errors
  }

  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email,
        displayName,
        ...(photoUrl ? { photoUrl } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        email,
        displayName,
        ...(photoUrl ? { photoUrl } : {}),
        updatedAt: serverTimestamp(),
      });
    }

    syncedSessionUids.add(user.uid);
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(sessionKey, sig);
      }
    } catch {
      // ignore
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function checkSlugAvailable(slug: string): Promise<boolean> {
  const clean = slug.trim().toLowerCase();
  if (!VALIDATION_LIMITS.SLUG_REGEX.test(clean) || clean.length < VALIDATION_LIMITS.SLUG_MIN) {
    return false;
  }
  const path = `slugs/${clean}`;
  try {
    const snap = await getDoc(doc(db, 'slugs', clean));
    return !snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface PublicCardBundle {
  card: BusinessCard;
  links: CardLink[];
  services: CardServiceItem[];
  team: CardTeamMember[];
}

export async function fetchPublicCardBySlug(
  slug: string
): Promise<PublicCardBundle | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!VALIDATION_LIMITS.SLUG_REGEX.test(cleanSlug) || cleanSlug.length < VALIDATION_LIMITS.SLUG_MIN) {
    return null;
  }
  try {
    const slugSnap = await withOfflineRetry(() => getDoc(doc(db, 'slugs', cleanSlug)));
    if (!slugSnap.exists()) return null;
    const { cardId } = slugSnap.data() as { cardId: string };
    return await fetchPublicCardById(cardId);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `slugs/${cleanSlug}`);
  }
}

export async function fetchPublicCardSummaryBySlug(
  slug: string
): Promise<BusinessCard | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!VALIDATION_LIMITS.SLUG_REGEX.test(cleanSlug) || cleanSlug.length < VALIDATION_LIMITS.SLUG_MIN) {
    return null;
  }
  try {
    const slugSnap = await getDoc(doc(db, 'slugs', cleanSlug));
    if (!slugSnap.exists()) {
      return cleanSlug === 'nabil' ? getDefaultShowcaseData().card : null;
    }
    const { cardId } = slugSnap.data() as { cardId: string };
    if (!VALIDATION_LIMITS.ID_REGEX.test(cardId)) return null;
    const cardSnap = await getDoc(doc(db, 'cards', cardId));
    if (!cardSnap.exists()) return null;
    const data = cardSnap.data() as Omit<BusinessCard, 'id'>;
    if (!data.isPublished) return null;
    return { id: cardSnap.id, ...data };
  } catch {
    return cleanSlug === 'nabil' ? getDefaultShowcaseData().card : null;
  }
}

export async function fetchPublicCardById(
  cardId: string
): Promise<PublicCardBundle | null> {
  if (!VALIDATION_LIMITS.ID_REGEX.test(cardId)) return null;
  const cardPath = `cards/${cardId}`;
  try {
    const cardSnap = await withOfflineRetry(() => getDoc(doc(db, 'cards', cardId)));
    if (!cardSnap.exists()) return null;
    const cardData = cardSnap.data() as Omit<BusinessCard, 'id'>;
    if (!cardData.isPublished) return null;

    const linksRef = collection(db, 'cards', cardId, 'links');
    const linksQ = query(
      linksRef,
      where('isActive', '==', true),
      orderBy('sortOrder', 'asc'),
      limit(100)
    );

    const enabled = Array.isArray(cardData.enabledProducts) ? cardData.enabledProducts : [];
    const shouldFetchServices = enabled.includes('services_storefront');
    const shouldFetchTeam = enabled.includes('team_cards');

    const [linksSnap, servicesSnap, teamSnap] = await Promise.all([
      getDocs(linksQ),
      shouldFetchServices
        ? getDocs(
            query(
              collection(db, 'cards', cardId, 'services'),
              where('isActive', '==', true),
              limit(50)
            )
          ).catch((err) => {
            console.warn('Public services query failed:', err);
            return null;
          })
        : Promise.resolve(null),
      shouldFetchTeam
        ? getDocs(
            query(
              collection(db, 'cards', cardId, 'team'),
              where('isActive', '==', true),
              limit(50)
            )
          ).catch((err) => {
            console.warn('Public team query failed:', err);
            return null;
          })
        : Promise.resolve(null),
    ]);

    const links: CardLink[] = sortCardLinks(
      linksSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CardLink, 'id'>),
      }))
    );

    const services: CardServiceItem[] = servicesSnap
      ? servicesSnap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CardServiceItem, 'id'>),
          }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      : [];

    const team: CardTeamMember[] = teamSnap
      ? teamSnap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CardTeamMember, 'id'>),
          }))
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      : [];

    return {
      card: { id: cardSnap.id, ...cardData },
      links,
      services,
      team,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, cardPath);
  }
}

export async function fetchOwnerCard(uid: string): Promise<BusinessCard | null> {
  const path = 'cards';
  try {
    const q = query(collection(db, 'cards'), where('ownerId', '==', uid), limit(5));
    const snap = await withOfflineRetry(() => getDocs(q));
    if (snap.empty) return null;
    const first = snap.docs[0];
    return {
      id: first.id,
      ...(first.data() as Omit<BusinessCard, 'id'>),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchOwnerCardLinks(cardId: string): Promise<CardLink[]> {
  const path = `cards/${cardId}/links`;
  try {
    const q = query(
      collection(db, 'cards', cardId, 'links'),
      orderBy('sortOrder', 'asc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return sortCardLinks(
      snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CardLink, 'id'>),
      }))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface CreateCardInput {
  slug: string;
  fullName: string;
  fullNameEn?: string;
  jobTitle: string;
  jobTitleEn?: string;
  bio: string;
  bioEn?: string;
  avatarUrl: string;
  businessCardImageUrl?: string;
  defaultTheme: ThemeKey;
  layoutStyle: LayoutStyle;
  defaultLang: LangCode;
}

export interface StarterLinkInput {
  type: LinkType;
  label: string;
  labelEn?: string;
  value: string;
  icon: string;
}

export async function createCardWithStarterLinks(
  uid: string,
  input: CreateCardInput,
  starterLinks: StarterLinkInput[],
  isAdminUser = false,
  inviter?: { cardId: string; slug: string; ownerId?: string }
): Promise<BusinessCard> {
  const cardRef = doc(collection(db, 'cards'));
  const cardId = cardRef.id;
  const cleanSlug = sanitizeStr(input.slug.toLowerCase(), VALIDATION_LIMITS.SLUG_MAX);
  const slugRef = doc(db, 'slugs', cleanSlug);
  const cleanInviterSlug = inviter?.slug
    ? sanitizeStr(inviter.slug.toLowerCase(), VALIDATION_LIMITS.SLUG_MAX)
    : '';

  const cardPayload = {
    ownerId: uid,
    slug: cleanSlug,
    fullName: sanitizeStr(input.fullName, VALIDATION_LIMITS.FULL_NAME_MAX) || 'My Card',
    ...(input.fullNameEn ? { fullNameEn: sanitizeStr(input.fullNameEn, VALIDATION_LIMITS.FULL_NAME_MAX) } : {}),
    jobTitle: sanitizeStr(input.jobTitle, VALIDATION_LIMITS.JOB_TITLE_MAX),
    ...(input.jobTitleEn ? { jobTitleEn: sanitizeStr(input.jobTitleEn, VALIDATION_LIMITS.JOB_TITLE_MAX) } : {}),
    bio: sanitizeStr(input.bio, VALIDATION_LIMITS.BIO_MAX),
    ...(input.bioEn ? { bioEn: sanitizeStr(input.bioEn, VALIDATION_LIMITS.BIO_MAX) } : {}),
    avatarUrl: sanitizeStr(input.avatarUrl, VALIDATION_LIMITS.AVATAR_MAX),
    ...(input.businessCardImageUrl
      ? {
          businessCardImageUrl: sanitizeStr(
            input.businessCardImageUrl,
            VALIDATION_LIMITS.CARD_IMAGE_MAX
          ),
        }
      : {}),
    defaultTheme: input.defaultTheme,
    layoutStyle: input.layoutStyle,
    defaultLang: input.defaultLang,
    isPublished: true,
    viewsCount: 0,
    totalClicks: 0,
    likesCount: 0,
    leadsCount: 0,
    isVerified: isAdminUser,
    verificationStatus: (isAdminUser ? 'approved' : 'none') as 'approved' | 'none',
    isAdminCard: isAdminUser,
    enabledProducts: [] as CatalogProductId[],
    ...(cleanInviterSlug ? { referredBy: cleanInviterSlug } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(cardRef, cardPayload);
    batch.set(slugRef, {
      cardId,
      ownerId: uid,
      createdAt: serverTimestamp(),
    });

    if (
      inviter?.cardId &&
      VALIDATION_LIMITS.ID_REGEX.test(inviter.cardId) &&
      inviter.ownerId &&
      inviter.ownerId !== 'showcase' &&
      inviter.cardId !== cardId &&
      cleanInviterSlug
    ) {
      batch.set(doc(db, 'cards', inviter.cardId, 'referrals', cardId), {
        inviterCardId: inviter.cardId,
        referredSlug: cleanSlug,
        createdAt: serverTimestamp(),
      });
    }

    starterLinks.forEach((link, idx) => {
      const linkRef = doc(collection(db, 'cards', cardId, 'links'));
      batch.set(linkRef, {
        ownerId: uid,
        type: link.type,
        label: sanitizeStr(link.label, VALIDATION_LIMITS.LINK_LABEL_MAX),
        ...(link.labelEn ? { labelEn: sanitizeStr(link.labelEn, VALIDATION_LIMITS.LINK_LABEL_MAX) } : {}),
        value: sanitizeStr(link.value, VALIDATION_LIMITS.LINK_VALUE_MAX),
        icon: sanitizeStr(link.icon, VALIDATION_LIMITS.LINK_ICON_MAX),
        isActive: true,
        sortOrder: idx,
        pinPosition: 'none',
        clicksCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();

    return {
      id: cardId,
      ...cardPayload,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `cards/${cardId}`);
  }
}

export async function updateCardProfile(
  uid: string,
  cardId: string,
  oldSlug: string,
  updates: {
    slug: string;
    fullName: string;
    fullNameEn?: string;
    jobTitle: string;
    jobTitleEn?: string;
    bio: string;
    bioEn?: string;
    avatarUrl: string;
    businessCardImageUrl?: string;
    defaultTheme: ThemeKey;
    layoutStyle: LayoutStyle;
    defaultLang: LangCode;
    isPublished: boolean;
  }
): Promise<void> {
  const cleanSlug = sanitizeStr(updates.slug.toLowerCase(), VALIDATION_LIMITS.SLUG_MAX);
  const path = `cards/${cardId}`;

  const payload = {
    slug: cleanSlug,
    fullName: sanitizeStr(updates.fullName, VALIDATION_LIMITS.FULL_NAME_MAX),
    fullNameEn: sanitizeStr(updates.fullNameEn, VALIDATION_LIMITS.FULL_NAME_MAX),
    jobTitle: sanitizeStr(updates.jobTitle, VALIDATION_LIMITS.JOB_TITLE_MAX),
    jobTitleEn: sanitizeStr(updates.jobTitleEn, VALIDATION_LIMITS.JOB_TITLE_MAX),
    bio: sanitizeStr(updates.bio, VALIDATION_LIMITS.BIO_MAX),
    bioEn: sanitizeStr(updates.bioEn, VALIDATION_LIMITS.BIO_MAX),
    avatarUrl: sanitizeStr(updates.avatarUrl, VALIDATION_LIMITS.AVATAR_MAX),
    businessCardImageUrl: sanitizeStr(
      updates.businessCardImageUrl,
      VALIDATION_LIMITS.CARD_IMAGE_MAX
    ),
    defaultTheme: updates.defaultTheme,
    layoutStyle: updates.layoutStyle,
    defaultLang: updates.defaultLang,
    isPublished: updates.isPublished,
    updatedAt: serverTimestamp(),
  };

  try {
    if (cleanSlug !== oldSlug) {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'slugs', oldSlug));
      batch.set(doc(db, 'slugs', cleanSlug), {
        cardId,
        ownerId: uid,
        createdAt: serverTimestamp(),
      });
      batch.update(doc(db, 'cards', cardId), payload);
      await batch.commit();
    } else {
      await updateDoc(doc(db, 'cards', cardId), payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addCardLink(
  uid: string,
  cardId: string,
  input: {
    type: LinkType;
    label: string;
    labelEn?: string;
    description?: string;
    descriptionEn?: string;
    value: string;
    icon: string;
    sortOrder: number;
    pinPosition?: PinPosition;
  }
): Promise<CardLink> {
  const linksCol = collection(db, 'cards', cardId, 'links');
  const linkRef = doc(linksCol);
  const payload = {
    ownerId: uid,
    type: input.type,
    label: sanitizeStr(input.label, VALIDATION_LIMITS.LINK_LABEL_MAX),
    labelEn: sanitizeStr(input.labelEn, VALIDATION_LIMITS.LINK_LABEL_MAX),
    description: sanitizeStr(input.description, VALIDATION_LIMITS.LINK_DESC_MAX),
    descriptionEn: sanitizeStr(input.descriptionEn, VALIDATION_LIMITS.LINK_DESC_MAX),
    value: sanitizeStr(input.value, VALIDATION_LIMITS.LINK_VALUE_MAX),
    icon: sanitizeStr(input.icon, VALIDATION_LIMITS.LINK_ICON_MAX),
    isActive: true,
    sortOrder: Math.max(0, Math.min(VALIDATION_LIMITS.SORT_ORDER_MAX, Math.round(input.sortOrder))),
    pinPosition: input.pinPosition ?? 'none',
    clicksCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(linkRef, payload);
    return { id: linkRef.id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `cards/${cardId}/links/${linkRef.id}`);
  }
}

export async function updateCardLink(
  cardId: string,
  linkId: string,
  updates: Partial<{
    type: LinkType;
    label: string;
    labelEn: string;
    description: string;
    descriptionEn: string;
    value: string;
    icon: string;
    isActive: boolean;
    sortOrder: number;
    pinPosition: PinPosition;
  }>
): Promise<void> {
  const path = `cards/${cardId}/links/${linkId}`;
  const cleanUpdates: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.type !== undefined) cleanUpdates.type = updates.type;
  if (updates.label !== undefined) {
    cleanUpdates.label = sanitizeStr(updates.label, VALIDATION_LIMITS.LINK_LABEL_MAX);
  }
  if (updates.labelEn !== undefined) {
    cleanUpdates.labelEn = sanitizeStr(updates.labelEn, VALIDATION_LIMITS.LINK_LABEL_MAX);
  }
  if (updates.description !== undefined) {
    cleanUpdates.description = sanitizeStr(updates.description, VALIDATION_LIMITS.LINK_DESC_MAX);
  }
  if (updates.descriptionEn !== undefined) {
    cleanUpdates.descriptionEn = sanitizeStr(updates.descriptionEn, VALIDATION_LIMITS.LINK_DESC_MAX);
  }
  if (updates.value !== undefined) {
    cleanUpdates.value = sanitizeStr(updates.value, VALIDATION_LIMITS.LINK_VALUE_MAX);
  }
  if (updates.icon !== undefined) {
    cleanUpdates.icon = sanitizeStr(updates.icon, VALIDATION_LIMITS.LINK_ICON_MAX);
  }
  if (updates.isActive !== undefined) cleanUpdates.isActive = updates.isActive;
  if (updates.pinPosition !== undefined) cleanUpdates.pinPosition = updates.pinPosition;
  if (updates.sortOrder !== undefined) {
    cleanUpdates.sortOrder = Math.max(
      0,
      Math.min(VALIDATION_LIMITS.SORT_ORDER_MAX, Math.round(updates.sortOrder))
    );
  }

  try {
    await updateDoc(doc(db, 'cards', cardId, 'links', linkId), cleanUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCardLink(cardId: string, linkId: string): Promise<void> {
  const path = `cards/${cardId}/links/${linkId}`;
  try {
    await deleteDoc(doc(db, 'cards', cardId, 'links', linkId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function reorderCardLinks(
  cardId: string,
  orderedLinks: CardLink[]
): Promise<void> {
  const path = `cards/${cardId}/links`;
  try {
    const batch = writeBatch(db);
    orderedLinks.forEach((item, index) => {
      const ref = doc(db, 'cards', cardId, 'links', item.id);
      batch.update(ref, {
        sortOrder: index,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function recordCardView(cardId: string): Promise<void> {
  const sessionKey = `zadtoo_viewed_${cardId}`;
  try {
    if (sessionStorage.getItem(sessionKey)) return;
    sessionStorage.setItem(sessionKey, '1');
  } catch {
    // proceed even if sessionStorage is restricted
  }

  try {
    await updateDoc(doc(db, 'cards', cardId), {
      viewsCount: increment(1),
    });
  } catch {
    // Non-fatal analytics increment
  }
}

export async function recordLinkClick(cardId: string, linkId: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'cards', cardId, 'links', linkId), {
      clicksCount: increment(1),
    });
    batch.update(doc(db, 'cards', cardId), {
      totalClicks: increment(1),
    });
    await batch.commit();
  } catch {
    // Non-fatal analytics increment
  }
}

export async function fetchAllCardsForAdmin(): Promise<BusinessCard[]> {
  const path = 'cards';
  try {
    const q = query(collection(db, 'cards'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<BusinessCard, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminToggleCardPublished(
  cardId: string,
  isPublished: boolean
): Promise<void> {
  const path = `cards/${cardId}`;
  try {
    await updateDoc(doc(db, 'cards', cardId), {
      isPublished,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordCardLike(cardId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'cards', cardId), {
      likesCount: increment(1),
    });
  } catch {
    // Non-fatal analytics increment
  }
}

export async function requestCardVerification(cardId: string): Promise<void> {
  const path = `cards/${cardId}`;
  try {
    await updateDoc(doc(db, 'cards', cardId), {
      verificationStatus: 'pending',
      verificationRequestedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminSetCardVerification(
  cardId: string,
  status: 'approved' | 'suspended' | 'none',
  isAdminCard?: boolean
): Promise<void> {
  const path = `cards/${cardId}`;
  try {
    await updateDoc(doc(db, 'cards', cardId), {
      isVerified: status === 'approved',
      verificationStatus: status,
      ...(isAdminCard !== undefined ? { isAdminCard } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteCard(cardId: string, slug: string): Promise<void> {
  const path = `cards/${cardId}`;
  try {
    const [linksSnap, servicesSnap, leadsSnap, teamSnap, referralsSnap] = await Promise.all([
      getDocs(query(collection(db, 'cards', cardId, 'links'), limit(100))),
      getDocs(query(collection(db, 'cards', cardId, 'services'), limit(60))).catch(() => null),
      getDocs(query(collection(db, 'cards', cardId, 'leads'), limit(60))).catch(() => null),
      getDocs(query(collection(db, 'cards', cardId, 'team'), limit(60))).catch(() => null),
      getDocs(query(collection(db, 'cards', cardId, 'referrals'), limit(60))).catch(() => null),
    ]);
    const batch = writeBatch(db);
    linksSnap.docs.forEach((d) => batch.delete(d.ref));
    servicesSnap?.docs.forEach((d) => batch.delete(d.ref));
    leadsSnap?.docs.forEach((d) => batch.delete(d.ref));
    teamSnap?.docs.forEach((d) => batch.delete(d.ref));
    referralsSnap?.docs.forEach((d) => batch.delete(d.ref));
    if (slug) {
      batch.delete(doc(db, 'slugs', slug));
    }
    batch.delete(doc(db, 'cards', cardId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------
// Services & Products Catalog + Card Add-on Workspaces
// ---------------------------------------------------------

const VALID_PRODUCT_IDS: ReadonlySet<CatalogProductId> = new Set([
  'services_storefront',
  'qr_wallpaper_nfc',
  'referral_rewards',
  'team_cards',
  'lead_capture',
  'business_hours',
  'gold_verification',
  'intl_call_number',
]);

export async function fetchCatalogProductOverrides(): Promise<Record<string, boolean>> {
  try {
    const snap = await getDocs(query(collection(db, 'catalogProducts'), limit(30)));
    const map: Record<string, boolean> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as { id?: string; isEnabledForMembers?: boolean };
      if (typeof data.isEnabledForMembers === 'boolean') {
        map[data.id || d.id] = data.isEnabledForMembers;
      }
    });
    return map;
  } catch {
    return {};
  }
}

export async function adminSetCatalogProductEnabled(
  productId: CatalogProductId,
  isEnabledForMembers: boolean
): Promise<void> {
  const path = `catalogProducts/${productId}`;
  try {
    await setDoc(doc(db, 'catalogProducts', productId), {
      id: productId,
      isEnabledForMembers,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateCardAddons(
  cardId: string,
  updates: Partial<{
    enabledProducts: CatalogProductId[];
    companyName: string;
    workHours: string;
    intlCallNumber: string;
    intlCallNote: string;
  }>
): Promise<void> {
  const path = `cards/${cardId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.enabledProducts !== undefined) {
    const deduped = Array.from(
      new Set(updates.enabledProducts.filter((id) => VALID_PRODUCT_IDS.has(id)))
    ).slice(0, 10);
    payload.enabledProducts = deduped;
  }
  if (updates.companyName !== undefined) {
    payload.companyName = sanitizeStr(updates.companyName, VALIDATION_LIMITS.COMPANY_NAME_MAX);
  }
  if (updates.workHours !== undefined) {
    payload.workHours = sanitizeStr(updates.workHours, VALIDATION_LIMITS.WORK_HOURS_MAX);
  }
  if (updates.intlCallNumber !== undefined) {
    payload.intlCallNumber = sanitizeStr(
      updates.intlCallNumber,
      VALIDATION_LIMITS.INTL_CALL_NUMBER_MAX
    );
  }
  if (updates.intlCallNote !== undefined) {
    payload.intlCallNote = sanitizeStr(
      updates.intlCallNote,
      VALIDATION_LIMITS.INTL_CALL_NOTE_MAX
    );
  }

  try {
    await updateDoc(doc(db, 'cards', cardId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchOwnerServices(cardId: string): Promise<CardServiceItem[]> {
  const path = `cards/${cardId}/services`;
  try {
    const q = query(
      collection(db, 'cards', cardId, 'services'),
      orderBy('sortOrder', 'asc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CardServiceItem, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addCardService(
  uid: string,
  cardId: string,
  input: {
    title: string;
    titleEn?: string;
    description?: string;
    descriptionEn?: string;
    price?: string;
    actionType: 'whatsapp' | 'link';
    actionValue?: string;
    sortOrder: number;
  }
): Promise<CardServiceItem> {
  const ref = doc(collection(db, 'cards', cardId, 'services'));
  const title = sanitizeStr(input.title, VALIDATION_LIMITS.SERVICE_TITLE_MAX);
  const titleEn = sanitizeStr(input.titleEn, VALIDATION_LIMITS.SERVICE_TITLE_MAX);
  const description = sanitizeStr(input.description, VALIDATION_LIMITS.SERVICE_DESC_MAX);
  const descriptionEn = sanitizeStr(input.descriptionEn, VALIDATION_LIMITS.SERVICE_DESC_MAX);
  const price = sanitizeStr(input.price, VALIDATION_LIMITS.SERVICE_PRICE_MAX);
  const actionValue = sanitizeStr(input.actionValue, VALIDATION_LIMITS.LINK_VALUE_MAX);

  const payload = {
    ownerId: uid,
    title,
    ...(titleEn ? { titleEn } : {}),
    ...(description ? { description } : {}),
    ...(descriptionEn ? { descriptionEn } : {}),
    ...(price ? { price } : {}),
    actionType: input.actionType,
    ...(actionValue ? { actionValue } : {}),
    isActive: true,
    sortOrder: Math.max(0, Math.min(VALIDATION_LIMITS.SORT_ORDER_MAX, Math.round(input.sortOrder))),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    return { id: ref.id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `cards/${cardId}/services/${ref.id}`);
  }
}

export async function updateCardService(
  cardId: string,
  serviceId: string,
  updates: Partial<{
    title: string;
    titleEn: string;
    description: string;
    descriptionEn: string;
    price: string;
    actionType: 'whatsapp' | 'link';
    actionValue: string;
    isActive: boolean;
    sortOrder: number;
  }>
): Promise<void> {
  const path = `cards/${cardId}/services/${serviceId}`;
  const clean: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.title !== undefined) {
    clean.title = sanitizeStr(updates.title, VALIDATION_LIMITS.SERVICE_TITLE_MAX);
  }
  if (updates.titleEn !== undefined) {
    clean.titleEn = sanitizeStr(updates.titleEn, VALIDATION_LIMITS.SERVICE_TITLE_MAX);
  }
  if (updates.description !== undefined) {
    clean.description = sanitizeStr(updates.description, VALIDATION_LIMITS.SERVICE_DESC_MAX);
  }
  if (updates.descriptionEn !== undefined) {
    clean.descriptionEn = sanitizeStr(updates.descriptionEn, VALIDATION_LIMITS.SERVICE_DESC_MAX);
  }
  if (updates.price !== undefined) {
    clean.price = sanitizeStr(updates.price, VALIDATION_LIMITS.SERVICE_PRICE_MAX);
  }
  if (updates.actionType !== undefined) clean.actionType = updates.actionType;
  if (updates.actionValue !== undefined) {
    clean.actionValue = sanitizeStr(updates.actionValue, VALIDATION_LIMITS.LINK_VALUE_MAX);
  }
  if (updates.isActive !== undefined) clean.isActive = updates.isActive;
  if (updates.sortOrder !== undefined) {
    clean.sortOrder = Math.max(
      0,
      Math.min(VALIDATION_LIMITS.SORT_ORDER_MAX, Math.round(updates.sortOrder))
    );
  }

  try {
    await updateDoc(doc(db, 'cards', cardId, 'services', serviceId), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCardService(cardId: string, serviceId: string): Promise<void> {
  const path = `cards/${cardId}/services/${serviceId}`;
  try {
    await deleteDoc(doc(db, 'cards', cardId, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitCardLead(
  cardId: string,
  cardOwnerId: string,
  input: {
    visitorName: string;
    visitorPhone: string;
    message: string;
  }
): Promise<void> {
  const ref = doc(collection(db, 'cards', cardId, 'leads'));
  const path = `cards/${cardId}/leads/${ref.id}`;
  try {
    const batch = writeBatch(db);
    batch.set(ref, {
      cardOwnerId,
      visitorName: sanitizeStr(input.visitorName, VALIDATION_LIMITS.LEAD_NAME_MAX),
      visitorPhone: sanitizeStr(input.visitorPhone, VALIDATION_LIMITS.LEAD_PHONE_MAX),
      message: sanitizeStr(input.message, VALIDATION_LIMITS.LEAD_MSG_MAX),
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'cards', cardId), {
      leadsCount: increment(1),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchOwnerLeads(cardId: string): Promise<CardLead[]> {
  const path = `cards/${cardId}/leads`;
  try {
    const q = query(
      collection(db, 'cards', cardId, 'leads'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CardLead, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchOwnerLeadsCount(cardId: string): Promise<number> {
  const path = `cards/${cardId}/leads`;
  try {
    const snap = await withOfflineRetry(() =>
      getCountFromServer(query(collection(db, 'cards', cardId, 'leads'), limit(500)))
    );
    return snap.data().count;
  } catch (error) {
    try {
      const items = await fetchOwnerLeads(cardId);
      return items.length;
    } catch {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }
}

export async function updateCardLeadNote(
  cardId: string,
  leadId: string,
  note: string
): Promise<void> {
  const path = `cards/${cardId}/leads/${leadId}`;
  try {
    await updateDoc(doc(db, 'cards', cardId, 'leads', leadId), {
      note: sanitizeStr(note, VALIDATION_LIMITS.LEAD_NOTE_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCardLead(
  cardId: string,
  leadId: string,
  nextLeadsCount?: number
): Promise<void> {
  const path = `cards/${cardId}/leads/${leadId}`;
  try {
    if (typeof nextLeadsCount === 'number' && Number.isFinite(nextLeadsCount)) {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'cards', cardId, 'leads', leadId));
      batch.update(doc(db, 'cards', cardId), {
        leadsCount: Math.max(0, Math.round(nextLeadsCount)),
      });
      await batch.commit();
    } else {
      await deleteDoc(doc(db, 'cards', cardId, 'leads', leadId));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncCardLeadsCount(cardId: string, leadsCount: number): Promise<void> {
  try {
    await updateDoc(doc(db, 'cards', cardId), {
      leadsCount: Math.max(0, Math.round(leadsCount)),
    });
  } catch {
    // Non-fatal sync
  }
}

export async function fetchOwnerTeamMembers(cardId: string): Promise<CardTeamMember[]> {
  const path = `cards/${cardId}/team`;
  try {
    const q = query(
      collection(db, 'cards', cardId, 'team'),
      orderBy('sortOrder', 'asc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CardTeamMember, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addCardTeamMember(
  uid: string,
  cardId: string,
  input: {
    name: string;
    role?: string;
    slugOrPhone?: string;
    sortOrder: number;
  }
): Promise<CardTeamMember> {
  const ref = doc(collection(db, 'cards', cardId, 'team'));
  const role = sanitizeStr(input.role, VALIDATION_LIMITS.TEAM_ROLE_MAX);
  const slugOrPhone = sanitizeStr(input.slugOrPhone, VALIDATION_LIMITS.TEAM_CONTACT_MAX);

  const payload = {
    ownerId: uid,
    name: sanitizeStr(input.name, VALIDATION_LIMITS.TEAM_NAME_MAX),
    ...(role ? { role } : {}),
    ...(slugOrPhone ? { slugOrPhone } : {}),
    isActive: true,
    sortOrder: Math.max(0, Math.min(VALIDATION_LIMITS.SORT_ORDER_MAX, Math.round(input.sortOrder))),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    return { id: ref.id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `cards/${cardId}/team/${ref.id}`);
  }
}

export async function deleteCardTeamMember(cardId: string, memberId: string): Promise<void> {
  const path = `cards/${cardId}/team/${memberId}`;
  try {
    await deleteDoc(doc(db, 'cards', cardId, 'team', memberId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchOwnerReferrals(cardId: string): Promise<CardReferral[]> {
  const path = `cards/${cardId}/referrals`;
  try {
    const q = query(
      collection(db, 'cards', cardId, 'referrals'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CardReferral, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------------------------------------------------------
// Card Abuse / Moderation Reports (/reports/{reportId})
// ---------------------------------------------------------

export async function submitCardReport(input: {
  cardId: string;
  cardSlug: string;
  cardName: string;
  reason: ReportReason;
  details?: string;
  reporterContact?: string;
}): Promise<void> {
  const ref = doc(collection(db, 'reports'));
  const path = `reports/${ref.id}`;
  const cleanDetails = sanitizeStr(input.details, VALIDATION_LIMITS.REPORT_DETAILS_MAX);
  const cleanContact = sanitizeStr(input.reporterContact, VALIDATION_LIMITS.REPORT_CONTACT_MAX);

  const payload = {
    cardId: sanitizeStr(input.cardId, 128),
    cardSlug: sanitizeStr(input.cardSlug.toLowerCase(), VALIDATION_LIMITS.SLUG_MAX),
    cardName: sanitizeStr(input.cardName, VALIDATION_LIMITS.FULL_NAME_MAX) || input.cardSlug,
    reason: input.reason,
    ...(cleanDetails ? { details: cleanDetails } : {}),
    ...(cleanContact ? { reporterContact: cleanContact } : {}),
    status: 'open' as const,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchCardReportsForAdmin(): Promise<CardReport[]> {
  const path = 'reports';
  try {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CardReport, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchOpenReportsCountForAdmin(): Promise<number> {
  try {
    const q = query(
      collection(db, 'reports'),
      where('status', '==', 'open'),
      limit(500)
    );
    const snap = await getCountFromServer(q);
    return snap.data().count;
  } catch {
    try {
      const list = await fetchCardReportsForAdmin();
      return list.filter((r) => r.status === 'open').length;
    } catch {
      return 0;
    }
  }
}

export async function updateCardReportStatus(
  reportId: string,
  status: ReportStatus,
  adminNote?: string
): Promise<void> {
  const path = `reports/${reportId}`;
  const cleanUpdates: Record<string, unknown> = {
    status,
    updatedAt: serverTimestamp(),
  };
  if (adminNote !== undefined) {
    cleanUpdates.adminNote = sanitizeStr(adminNote, VALIDATION_LIMITS.REPORT_ADMIN_NOTE_MAX);
  }
  try {
    await updateDoc(doc(db, 'reports', reportId), cleanUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCardReport(reportId: string): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    await deleteDoc(doc(db, 'reports', reportId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
