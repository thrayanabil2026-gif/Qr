export type ThemeKey = 'blue' | 'gold' | 'green' | 'purple' | 'black' | 'red' | 'pink';

export type LayoutStyle = 'classic' | 'modern' | 'executive';

export type LangCode = 'ar' | 'en';

export type PinPosition = 'none' | 'top' | 'bottom';

export type VerificationStatus = 'none' | 'pending' | 'approved' | 'suspended';

export type CatalogProductId =
  | 'services_storefront'
  | 'qr_wallpaper_nfc'
  | 'referral_rewards'
  | 'team_cards'
  | 'lead_capture'
  | 'business_hours'
  | 'gold_verification'
  | 'intl_call_number';

export type LinkType =
  | 'phone'
  | 'whatsapp'
  | 'whatsapp_page'
  | 'whatsapp_channel'
  | 'telegram'
  | 'telegram_channel'
  | 'facebook'
  | 'instagram'
  | 'youtube'
  | 'tiktok'
  | 'linkedin'
  | 'website'
  | 'email'
  | 'x'
  | 'snapchat'
  | 'location'
  | 'instapay'
  | 'wallet'
  | 'usdt'
  | 'payment'
  | 'custom';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BusinessCard {
  id: string;
  ownerId: string;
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
  viewsCount: number;
  totalClicks: number;
  likesCount?: number;
  leadsCount?: number;
  isVerified?: boolean;
  verificationStatus?: VerificationStatus;
  verificationRequestedAt?: unknown;
  isAdminCard?: boolean;
  enabledProducts?: CatalogProductId[];
  referredBy?: string;
  companyName?: string;
  workHours?: string;
  intlCallNumber?: string;
  intlCallNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CatalogProductSetting {
  id: CatalogProductId;
  isEnabledForMembers: boolean;
  updatedAt?: unknown;
}

export interface CardServiceItem {
  id: string;
  ownerId: string;
  title: string;
  titleEn?: string;
  description?: string;
  descriptionEn?: string;
  price?: string;
  actionType: 'whatsapp' | 'link';
  actionValue?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CardLead {
  id: string;
  cardOwnerId: string;
  visitorName: string;
  visitorPhone: string;
  message: string;
  note?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CardTeamMember {
  id: string;
  ownerId: string;
  name: string;
  role?: string;
  slugOrPhone?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CardReferral {
  id: string;
  inviterCardId: string;
  referredSlug: string;
  createdAt?: unknown;
}

export interface CardLink {
  id: string;
  ownerId: string;
  type: LinkType;
  label: string;
  labelEn?: string;
  description?: string;
  descriptionEn?: string;
  value: string;
  icon: string;
  isActive: boolean;
  sortOrder: number;
  pinPosition?: PinPosition;
  clicksCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ReportReason =
  | 'impersonation'
  | 'fraud'
  | 'spam'
  | 'inappropriate'
  | 'wrong_info'
  | 'other';

export type ReportStatus = 'open' | 'reviewed' | 'action_taken' | 'dismissed';

export interface CardReport {
  id: string;
  cardId: string;
  cardSlug: string;
  cardName: string;
  reason: ReportReason;
  details?: string;
  reporterContact?: string;
  status: ReportStatus;
  adminNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SlugMapping {
  cardId: string;
  ownerId: string;
  createdAt?: unknown;
}

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  SLUG_REGEX: /^[a-z0-9_-]+$/,
  SLUG_MIN: 2,
  SLUG_MAX: 40,
  FULL_NAME_MIN: 1,
  FULL_NAME_MAX: 100,
  JOB_TITLE_MAX: 120,
  BIO_MAX: 400,
  AVATAR_MAX: 120000,
  CARD_IMAGE_MAX: 140000,
  LINK_LABEL_MIN: 1,
  LINK_LABEL_MAX: 80,
  LINK_DESC_MAX: 160,
  LINK_VALUE_MIN: 1,
  LINK_VALUE_MAX: 500,
  LINK_ICON_MAX: 40,
  SORT_ORDER_MAX: 1000,
  COMPANY_NAME_MAX: 120,
  WORK_HOURS_MAX: 240,
  SERVICE_TITLE_MAX: 100,
  SERVICE_DESC_MAX: 240,
  SERVICE_PRICE_MAX: 40,
  LEAD_NAME_MAX: 80,
  LEAD_PHONE_MAX: 40,
  LEAD_MSG_MAX: 400,
  LEAD_NOTE_MAX: 400,
  TEAM_NAME_MAX: 80,
  TEAM_ROLE_MAX: 80,
  TEAM_CONTACT_MAX: 80,
  INTL_CALL_NUMBER_MAX: 40,
  INTL_CALL_NOTE_MAX: 120,
  REPORT_DETAILS_MAX: 500,
  REPORT_CONTACT_MAX: 120,
  REPORT_ADMIN_NOTE_MAX: 400,
} as const;
