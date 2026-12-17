import {
  BusinessCard,
  CardLink,
  LangCode,
  LinkType,
  VALIDATION_LIMITS,
} from '../types/card';

export const DEFAULT_AVATAR_PATH = '';
export const BRANDED_SITE_ORIGIN = 'https://qr.zadtoo.com';
export const ZADTOO_CALL_BASE_URL = 'https://zadtoo.com/call';

export function buildZadtooCallSetupHref(cardSlug?: string): string {
  const params = new URLSearchParams({ source: 'qr.zadtoo' });
  if (cardSlug?.trim()) {
    params.set('card', cardSlug.trim());
  }
  return `${ZADTOO_CALL_BASE_URL}?${params.toString()}`;
}

export function buildZadtooCallHref(phoneNumber?: string, cardSlug?: string): string {
  const params = new URLSearchParams({ source: 'qr.zadtoo' });
  const cleaned = (phoneNumber || '').trim().replace(/[^\d+]/g, '');
  if (cleaned) {
    params.set('to', cleaned);
  }
  if (cardSlug?.trim()) {
    params.set('card', cardSlug.trim());
  }
  return `${ZADTOO_CALL_BASE_URL}?${params.toString()}`;
}

export function isPaymentOrWalletType(type: LinkType): boolean {
  return type === 'instapay' || type === 'wallet' || type === 'usdt' || type === 'payment';
}

export function isDirectHttpUrl(rawValue: string): boolean {
  return /^https?:\/\//i.test(rawValue.trim());
}

export function sortCardLinks(links: CardLink[]): CardLink[] {
  const rank = (pin?: string) => (pin === 'top' ? 0 : pin === 'bottom' ? 2 : 1);
  return [...links].sort((a, b) => {
    const rDiff = rank(a.pinPosition) - rank(b.pinPosition);
    if (rDiff !== 0) return rDiff;
    return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
  });
}

export function buildActionHref(type: LinkType, rawValue: string): string {
  const value = rawValue.trim();
  if (!value) return '#';

  switch (type) {
    case 'phone': {
      const cleaned = value.replace(/[^\d+]/g, '');
      return `tel:${cleaned || value}`;
    }
    case 'whatsapp': {
      if (/^https?:\/\//i.test(value)) return value;
      const digits = value.replace(/[^\d]/g, '');
      return `https://wa.me/${digits}`;
    }
    case 'whatsapp_page': {
      if (/^https?:\/\//i.test(value)) return value;
      if (/^(wa\.me|api\.whatsapp\.com|whatsapp\.com)/i.test(value)) {
        return `https://${value}`;
      }
      const digits = value.replace(/[^\d]/g, '');
      return digits ? `https://wa.me/${digits}` : `https://${value}`;
    }
    case 'whatsapp_channel': {
      if (/^https?:\/\//i.test(value)) return value;
      if (/^whatsapp\.com/i.test(value)) return `https://${value}`;
      return `https://whatsapp.com/channel/${value.replace(/^@/, '')}`;
    }
    case 'telegram': {
      if (/^https?:\/\//i.test(value)) return value;
      return `https://t.me/${value.replace(/^@/, '')}`;
    }
    case 'telegram_channel': {
      if (/^https?:\/\//i.test(value)) return value;
      if (/^t\.me/i.test(value)) return `https://${value}`;
      return `https://t.me/${value.replace(/^@/, '')}`;
    }
    case 'instagram': {
      if (/^https?:\/\//i.test(value)) return value;
      return `https://instagram.com/${value.replace(/^@/, '')}`;
    }
    case 'tiktok': {
      if (/^https?:\/\//i.test(value)) return value;
      const handle = value.startsWith('@') ? value : `@${value}`;
      return `https://www.tiktok.com/${handle}`;
    }
    case 'x': {
      if (/^https?:\/\//i.test(value)) return value;
      return `https://x.com/${value.replace(/^@/, '')}`;
    }
    case 'email': {
      return value.startsWith('mailto:') ? value : `mailto:${value}`;
    }
    case 'instapay':
    case 'wallet':
    case 'usdt':
    case 'payment': {
      if (/^https?:\/\//i.test(value)) return value;
      return '';
    }
    case 'facebook':
    case 'youtube':
    case 'linkedin':
    case 'snapchat':
    case 'website':
    case 'location':
    case 'custom': {
      if (/^(https?:\/\/|mailto:|tel:)/i.test(value)) return value;
      return `https://${value}`;
    }
  }
}

export function getBrandedSlugUrl(slug: string): string {
  return `${BRANDED_SITE_ORIGIN}/${slug.replace(/^\/+/, '')}`;
}

export function getPermanentCardUrl(cardId: string, origin?: string): string {
  const base = (origin || BRANDED_SITE_ORIGIN).replace(/\/+$/, '');
  return `${base}/c/${cardId}`;
}

export function getCustomSlugUrl(slug: string, origin?: string): string {
  const base = (origin || BRANDED_SITE_ORIGIN).replace(/\/+$/, '');
  return `${base}/${slug.replace(/^\/+/, '')}`;
}

export function getInviteShareUrl(slug: string, origin?: string): string {
  return `${getCustomSlugUrl(slug, origin)}?ref=${encodeURIComponent(slug)}`;
}

export function isAdminFeaturedCard(card: BusinessCard): boolean {
  return Boolean(card.isAdminCard) || card.slug.trim().toLowerCase() === 'nabil';
}

export function isCardGoldVerified(card: BusinessCard): boolean {
  if (card.verificationStatus === 'suspended') return false;
  if (card.isVerified === true) return true;
  if (card.slug.trim().toLowerCase() === 'nabil' && card.isVerified === undefined) {
    return true;
  }
  return false;
}

export function getMembershipDays(createdAt: unknown): number | null {
  if (!createdAt) return null;
  let ms: number | null = null;
  if (typeof createdAt === 'number') {
    ms = createdAt;
  } else if (typeof createdAt === 'string') {
    const parsed = Date.parse(createdAt);
    if (!Number.isNaN(parsed)) ms = parsed;
  } else if (createdAt instanceof Date) {
    ms = createdAt.getTime();
  } else if (typeof createdAt === 'object') {
    const obj = createdAt as { toMillis?: () => number; seconds?: number };
    if (typeof obj.toMillis === 'function') {
      ms = obj.toMillis();
    } else if (typeof obj.seconds === 'number') {
      ms = obj.seconds * 1000;
    }
  }
  if (ms === null || Number.isNaN(ms)) return null;
  const diffDays = Math.floor((Date.now() - ms) / 86400000);
  return Math.max(1, diffDays + 1);
}

export function hasLikedCard(cardId: string): boolean {
  try {
    return localStorage.getItem(`zadtoo_liked_${cardId}`) === '1';
  } catch {
    return false;
  }
}

export function markCardLiked(cardId: string): void {
  try {
    localStorage.setItem(`zadtoo_liked_${cardId}`, '1');
  } catch {
    // ignore storage errors
  }
}

export function invalidateAllCardCaches(): void {
  try {
    const keysToDelete: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('zadtoo_card_cache_v1_') || k.startsWith('zadtoo_card_cache_v2_'))) {
        keysToDelete.push(k);
      }
    }
    keysToDelete.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore storage errors
  }
}

export function buildInviteWhatsAppHref(
  inviterName: string,
  shareUrl: string,
  lang: LangCode
): string {
  const text =
    lang === 'ar'
      ? `تعرّف على البطاقة الرقمية الخاصة بـ ${inviterName}، ويمكنك امتلاك بطاقتك الرقمية الآن عبر الرابط:\n${shareUrl}`
      : `Check out ${inviterName}'s digital business card and create your own digital card here:\n${shareUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function formatDisplayDomainUrl(path: string): string {
  return `QR.Zadtoo.com/${path.replace(/^\/+/, '')}`;
}

export function generateVCardAndDownload(
  card: BusinessCard,
  links: CardLink[],
  lang: LangCode
): void {
  const name = (lang === 'en' && card.fullNameEn?.trim() ? card.fullNameEn : card.fullName).trim();
  const title = (lang === 'en' && card.jobTitleEn?.trim() ? card.jobTitleEn : card.jobTitle).trim();
  const bio = (lang === 'en' && card.bioEn?.trim() ? card.bioEn : card.bio).trim();

  const lines: string[] = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN;CHARSET=UTF-8:${escapeVcf(name)}`,
    `N;CHARSET=UTF-8:;${escapeVcf(name)};;;`,
  ];

  if (title) {
    lines.push(`TITLE;CHARSET=UTF-8:${escapeVcf(title)}`);
  }
  if (bio) {
    lines.push(`NOTE;CHARSET=UTF-8:${escapeVcf(bio)}`);
  }

  const activeLinks = sortCardLinks(links.filter((l) => l.isActive));
  for (const link of activeLinks) {
    if (link.type === 'phone') {
      lines.push(`TEL;TYPE=CELL,VOICE:${link.value.trim()}`);
    } else if (link.type === 'whatsapp') {
      const digits = link.value.replace(/[^\d+]/g, '');
      if (digits) {
        lines.push(`TEL;TYPE=CELL:${digits}`);
      }
      lines.push(`URL;TYPE=WhatsApp:${buildActionHref('whatsapp', link.value)}`);
    } else if (link.type === 'email') {
      lines.push(`EMAIL;TYPE=INTERNET:${link.value.trim()}`);
    } else {
      const href = buildActionHref(link.type, link.value);
      if (href && href !== '#') {
        lines.push(`URL:${href}`);
      }
    }
  }

  if (
    card.enabledProducts?.includes('intl_call_number') &&
    card.intlCallNumber?.trim()
  ) {
    lines.push(`TEL;TYPE=WORK,VOICE:${card.intlCallNumber.trim()}`);
  }

  lines.push(`URL:${getBrandedSlugUrl(card.slug)}`);
  lines.push('END:VCARD');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${card.slug || 'contact'}.vcf`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function escapeVcf(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export function compressImageToDataUrl(
  file: File,
  targetSize = 256,
  maxLength = 95000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);

        let quality = 0.85;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > maxLength && quality > 0.3) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(dataUrl.slice(0, VALIDATION_LIMITS.AVATAR_MAX));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function compressLandscapeCardImageToDataUrl(
  file: File,
  targetWidth = 640,
  targetHeight = 400,
  maxLength = 110000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        let width = targetWidth;
        let height = targetHeight;
        let dataUrl = '';

        for (let attempt = 0; attempt < 3; attempt++) {
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context unavailable'));
            return;
          }

          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);

          // Fit image cleanly within the landscape business card frame without cropping text
          const scale = Math.min(width / img.width, height / img.height);
          const drawW = img.width * scale;
          const drawH = img.height * scale;
          const dx = (width - drawW) / 2;
          const dy = (height - drawH) / 2;
          ctx.drawImage(img, dx, dy, drawW, drawH);

          let quality = 0.86;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
          while (dataUrl.length > maxLength && quality > 0.35) {
            quality -= 0.1;
            dataUrl = canvas.toDataURL('image/jpeg', quality);
          }

          if (dataUrl.length <= VALIDATION_LIMITS.CARD_IMAGE_MAX) {
            resolve(dataUrl);
            return;
          }
          width = Math.round(width * 0.75);
          height = Math.round(height * 0.75);
        }

        reject(new Error('Image is too large even after compression'));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, VALIDATION_LIMITS.SLUG_MAX);
}

export function getDefaultShowcaseData(): { card: BusinessCard; links: CardLink[] } {
  const card: BusinessCard = {
    id: 'nabil',
    ownerId: 'showcase',
    slug: 'nabil',
    fullName: 'QR.Zadtoo',
    fullNameEn: 'QR.Zadtoo',
    jobTitle: 'بطاقة التواصل الإلكترونية الذكية',
    jobTitleEn: 'Smart Digital Business Card',
    bio: 'مرحباً بك في بطاقة التواصل الإلكترونية — جميع قنوات التواصل والمواقع ووسائل الدفع في مكان واحد.',
    bioEn: 'Welcome to your digital business card — all your direct contacts, websites, and payment channels in one place.',
    avatarUrl: '',
    defaultTheme: 'blue',
    layoutStyle: 'classic',
    defaultLang: 'ar',
    isPublished: true,
    viewsCount: 0,
    totalClicks: 0,
  };

  const links: CardLink[] = [
    {
      id: 'demo-phone',
      ownerId: 'showcase',
      type: 'phone',
      label: 'اتصل بي',
      labelEn: 'Call Me',
      description: 'الاتصال المباشر خلال أوقات العمل',
      descriptionEn: 'Direct call during business hours',
      value: '+966500000000',
      icon: 'phone',
      isActive: true,
      sortOrder: 0,
      pinPosition: 'top',
      clicksCount: 142,
    },
    {
      id: 'demo-whatsapp-work',
      ownerId: 'showcase',
      type: 'whatsapp',
      label: 'واتساب العمل والمبيعات',
      labelEn: 'Business & Sales WhatsApp',
      description: 'للاستفسارات التجارية وحجز الاستشارات',
      descriptionEn: 'For business inquiries and bookings',
      value: '+966500000000',
      icon: 'whatsapp',
      isActive: true,
      sortOrder: 1,
      pinPosition: 'none',
      clicksCount: 118,
    },
    {
      id: 'demo-whatsapp-support',
      ownerId: 'showcase',
      type: 'whatsapp',
      label: 'واتساب خدمة العملاء',
      labelEn: 'Customer Support WhatsApp',
      description: 'الدعم الفني السريع ومتابعة الطلبات',
      descriptionEn: 'Technical support & order tracking',
      value: '+966511111111',
      icon: 'whatsapp',
      isActive: true,
      sortOrder: 2,
      pinPosition: 'none',
      clicksCount: 66,
    },
    {
      id: 'demo-telegram',
      ownerId: 'showcase',
      type: 'telegram',
      label: 'تليجرام',
      labelEn: 'Telegram',
      value: 'zadtoo',
      icon: 'telegram',
      isActive: true,
      sortOrder: 3,
      pinPosition: 'none',
      clicksCount: 47,
    },
    {
      id: 'demo-facebook',
      ownerId: 'showcase',
      type: 'facebook',
      label: 'فيسبوك',
      labelEn: 'Facebook',
      value: 'https://facebook.com',
      icon: 'facebook',
      isActive: true,
      sortOrder: 4,
      pinPosition: 'none',
      clicksCount: 31,
    },
    {
      id: 'demo-website-main',
      ownerId: 'showcase',
      type: 'website',
      label: 'منصة زادتو الرئيسية',
      labelEn: 'Zadtoo Main Platform',
      description: 'الموقع الرسمي للخدمات والحلول الرقمية',
      descriptionEn: 'Official digital services platform',
      value: 'https://zadtoo.com',
      icon: 'globe',
      isActive: true,
      sortOrder: 5,
      pinPosition: 'none',
      clicksCount: 30,
    },
    {
      id: 'demo-website-store',
      ownerId: 'showcase',
      type: 'website',
      label: 'متجر زادتو الإلكتروني',
      labelEn: 'Zadtoo Online Store',
      description: 'الباقات والبطاقات الذكية والمنتجات الرقمية',
      descriptionEn: 'Smart cards & digital packages store',
      value: 'https://qr.zadtoo.com',
      icon: 'shopping-bag',
      isActive: true,
      sortOrder: 6,
      pinPosition: 'none',
      clicksCount: 24,
    },
    {
      id: 'demo-instapay',
      ownerId: 'showcase',
      type: 'instapay',
      label: 'إنستا باي — InstaPay',
      labelEn: 'InstaPay Transfer',
      description: 'التحويل الفوري عبر إنستا باي',
      descriptionEn: 'Instant transfer via InstaPay',
      value: 'nabil@instapay',
      icon: 'instapay',
      isActive: true,
      sortOrder: 7,
      pinPosition: 'bottom',
      clicksCount: 18,
    },
    {
      id: 'demo-wallet',
      ownerId: 'showcase',
      type: 'wallet',
      label: 'محفظة فودافون كاش / إلكترونية',
      labelEn: 'E-Wallet / Vodafone Cash',
      description: 'التحويل عبر المحافظ الإلكترونية',
      descriptionEn: 'Instant mobile wallet transfer',
      value: '01000000000',
      icon: 'wallet',
      isActive: true,
      sortOrder: 8,
      pinPosition: 'bottom',
      clicksCount: 14,
    },
    {
      id: 'demo-usdt',
      ownerId: 'showcase',
      type: 'usdt',
      label: 'محفظة USDT (TRC20)',
      labelEn: 'USDT Wallet (TRC20)',
      description: 'الدفع بالعملات الرقمية على شبكة TRON TRC20',
      descriptionEn: 'Crypto payment via TRON TRC20 network',
      value: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE',
      icon: 'usdt',
      isActive: true,
      sortOrder: 9,
      pinPosition: 'bottom',
      clicksCount: 10,
    },
  ];

  return { card, links };
}
