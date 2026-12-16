import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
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
  CardLink,
  LangCode,
  LayoutStyle,
  LinkType,
  PinPosition,
  ThemeKey,
  VALIDATION_LIMITS,
} from '../types/card';
import { getDefaultShowcaseData, sortCardLinks } from './cardUtils';
import { db, handleFirestoreError, OperationType } from './firebase';

function sanitizeStr(value: string | undefined, max: number): string {
  return (value ?? '').trim().slice(0, max);
}

export async function syncUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const displayName = sanitizeStr(user.displayName || user.email || 'User', 100);
    const email = sanitizeStr(user.email || '', 254);
    const photoUrl = sanitizeStr(user.photoURL || '', 2048);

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

export async function fetchPublicCardBySlug(
  slug: string
): Promise<{ card: BusinessCard; links: CardLink[] } | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!VALIDATION_LIMITS.SLUG_REGEX.test(cleanSlug) || cleanSlug.length < VALIDATION_LIMITS.SLUG_MIN) {
    return null;
  }
  try {
    const slugSnap = await getDoc(doc(db, 'slugs', cleanSlug));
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
): Promise<{ card: BusinessCard; links: CardLink[] } | null> {
  if (!VALIDATION_LIMITS.ID_REGEX.test(cardId)) return null;
  const cardPath = `cards/${cardId}`;
  try {
    const cardSnap = await getDoc(doc(db, 'cards', cardId));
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
    const linksSnap = await getDocs(linksQ);
    const links: CardLink[] = sortCardLinks(
      linksSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CardLink, 'id'>),
      }))
    );

    return {
      card: { id: cardSnap.id, ...cardData },
      links,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, cardPath);
  }
}

export async function fetchOwnerCard(uid: string): Promise<BusinessCard | null> {
  const path = 'cards';
  try {
    const q = query(collection(db, 'cards'), where('ownerId', '==', uid), limit(5));
    const snap = await getDocs(q);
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
  isAdminUser = false
): Promise<BusinessCard> {
  const cardRef = doc(collection(db, 'cards'));
  const cardId = cardRef.id;
  const cleanSlug = sanitizeStr(input.slug.toLowerCase(), VALIDATION_LIMITS.SLUG_MAX);
  const slugRef = doc(db, 'slugs', cleanSlug);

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
    isVerified: isAdminUser,
    verificationStatus: (isAdminUser ? 'approved' : 'none') as 'approved' | 'none',
    isAdminCard: isAdminUser,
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
    const linksSnap = await getDocs(query(collection(db, 'cards', cardId, 'links'), limit(100)));
    const batch = writeBatch(db);
    linksSnap.docs.forEach((d) => batch.delete(d.ref));
    if (slug) {
      batch.delete(doc(db, 'slugs', slug));
    }
    batch.delete(doc(db, 'cards', cardId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

