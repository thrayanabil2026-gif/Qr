import { CatalogProductId } from '../types/card';

export interface PlatformProductDefinition {
  id: CatalogProductId;
  code: string;
  titleAr: string;
  titleEn: string;
  taglineAr: string;
  taglineEn: string;
  descriptionAr: string;
  descriptionEn: string;
  highlightsAr: string[];
  highlightsEn: string[];
  isFree: boolean;
  badgeLabelAr?: string;
  badgeLabelEn?: string;
  icon:
    | 'shopping-bag'
    | 'smartphone'
    | 'gift'
    | 'users'
    | 'message-square'
    | 'clock'
    | 'award'
    | 'phone-call';
}

export const PLATFORM_PRODUCTS: PlatformProductDefinition[] = [
  {
    id: 'services_storefront',
    code: '01',
    titleAr: 'قسم الخدمات والمنتجات على بطاقتك',
    titleEn: 'Services & Products Showcase',
    taglineAr: 'متجر مصغّر لعرض خدماتك ومنتجاتك مع الأسعار والطلب الفوري',
    taglineEn: 'Mini storefront for your services and products with instant order buttons',
    descriptionAr:
      'أضف خدماتك أو منتجاتك مع الوصف والسعر وزر طلب مباشر عبر واتساب أو رابط الدفع لتظهر للزوار على صفحتك الرئيسية بشكل منظم.',
    descriptionEn:
      'Add your services or products with pricing, descriptions, and direct WhatsApp or checkout links displayed cleanly on your main card.',
    highlightsAr: [
      'إضافة وتعديل غير محدود للخدمات والمنتجات',
      'زر طلب مباشر يفتح رسالة واتساب جاهزة باسم الخدمة',
      'إظهار أو إخفاء أي منتج من لوحة التحكم بضغطة واحدة',
    ],
    highlightsEn: [
      'Manage services and products directly from your dashboard',
      'One-tap WhatsApp order link pre-filled with the product name',
      'Toggle item visibility anytime without deleting data',
    ],
    isFree: true,
    icon: 'shopping-bag',
  },
  {
    id: 'qr_wallpaper_nfc',
    code: '02',
    titleAr: 'خلفية شاشة قفل QR وبطاقات NFC',
    titleEn: 'QR Lockscreen Wallpaper & NFC Toolkit',
    taglineAr: 'خلفية هاتف مخصصة باسمك ورمز QR الثابت + تجهيز بطاقة NFC',
    taglineEn: 'Custom phone lockscreen wallpaper with your QR code + NFC card setup',
    descriptionAr:
      'أنشئ وحمّل صورة خلفية جوال بمقاس الشاشة الكاملة تحتوي على اسمك ورمز QR الدائم للمشاركة السريعة في الاجتماعات، مع أداة نسخ رابط NFC الذكية.',
    descriptionEn:
      'Generate and download a crisp lockscreen wallpaper featuring your name and static QR code, plus quick copy tools for NFC smart cards.',
    highlightsAr: [
      'توليد تلقائي لخلفية هاتف عالية الدقة (PNG)',
      'نسخ الرابط الدائم الجاهز للكتابة على بطاقات NFC',
      'مثالي للمعارض واللقاءات السريعة بدون إنترنت',
    ],
    highlightsEn: [
      'Instant high-resolution phone wallpaper PNG generator',
      'Ready-to-write permanent link for NFC smart cards',
      'Zero extra apps needed for visitors to scan',
    ],
    isFree: true,
    icon: 'smartphone',
  },
  {
    id: 'referral_rewards',
    code: '03',
    titleAr: 'برنامج الدعوات والمكافآت',
    titleEn: 'Referral Tracker & Rewards',
    taglineAr: 'تتبّع المسجلين عبر رابط دعوتك الخاص ومكافآتك',
    taglineEn: 'Track members who joined using your personal invite link',
    descriptionAr:
      'احصل على عدّاد مباشر في لوحة تحكمك يوضح كل بطاقة تم إنشاؤها عبر رابط دعوتك الخاص، مع مؤشر التقدم نحو مزايا ومكافآت المنصة.',
    descriptionEn:
      'Monitor every card launched through your personal referral link in real time with milestone progress toward platform perks.',
    highlightsAr: [
      'تسجيل تلقائي للدعوات عند استخدام رابط ?ref',
      'قائمة بالبطاقات التي سجّلت عن طريقك',
      'جاهز للترقية لمكافآت وخصومات التوثيق الذهبي',
    ],
    highlightsEn: [
      'Automatic referral attribution when visitors join via your link',
      'Live list of referred card handles',
      'Milestone tracker for upcoming platform perks',
    ],
    isFree: true,
    icon: 'gift',
  },
  {
    id: 'team_cards',
    code: '04',
    titleAr: 'بطاقات الفرق والشركات',
    titleEn: 'Team & Company Directory',
    taglineAr: 'عرض اسم شركتك وقائمة أعضاء الفريق على صفحتك الرئيسية',
    taglineEn: 'Showcase your company name and team member cards on your profile',
    descriptionAr:
      'أضف اسم شركتك أو فريقك وقائمة بالموظفين وأدوارهم وروابط بطاقاتهم أو أرقامهم لتظهر في قسم موحّد على بطاقتك الرئيسية.',
    descriptionEn:
      'Display your organization name and link team members with their titles, card handles, or phone numbers right inside your main card.',
    highlightsAr: [
      'ربط بطاقات الموظفين أو أرقامهم المباشرة',
      'إظهار اسم الشركة والمسمى الوظيفي لكل عضو',
      'مناسب للشركات والعيادات والمكاتب الاستشارية',
    ],
    highlightsEn: [
      'Link team member digital cards or direct phone numbers',
      'Display organization header and each member role',
      'Built for agencies, clinics, and sales teams',
    ],
    isFree: true,
    icon: 'users',
  },
  {
    id: 'lead_capture',
    code: '05',
    titleAr: 'نموذج «اترك بياناتك» للتواصل السريع',
    titleEn: 'Visitor Contact & Lead Capture',
    taglineAr: 'استقبال طلبات واستفسارات الزوار مباشرة داخل لوحة التحكم',
    taglineEn: 'Receive visitor inquiries and phone numbers directly in your inbox',
    descriptionAr:
      'يضيف زر «أرسل لي رسالة / اترك بياناتك» على بطاقتك الرئيسية ليتمكن الزائر من ترك اسمه ورقم هاتفه ورسالته والرد عليه عبر واتساب.',
    descriptionEn:
      'Adds a quick inquiry form on your public card so visitors can leave their name, phone number, and message for one-tap WhatsApp follow-up.',
    highlightsAr: [
      'صندوق وارد خاص وآمن لطلبات الزوار في لوحة التحكم',
      'زر رد فوري عبر واتساب لكل عميل محتمل',
      'بيانات الزوار محمية ولا يطلع عليها غير صاحب البطاقة',
    ],
    highlightsEn: [
      'Private leads inbox inside your dashboard',
      'One-tap WhatsApp reply button for every visitor inquiry',
      'Strict privacy: only the card owner can read inquiries',
    ],
    isFree: true,
    icon: 'message-square',
  },
  {
    id: 'business_hours',
    code: '06',
    titleAr: 'ساعات العمل وحالة التوافر',
    titleEn: 'Business Hours & Availability',
    taglineAr: 'إظهار مواعيد العمل والتواصل المتاحة على صفحتك الرئيسية',
    taglineEn: 'Display your working days and hours clearly on your card',
    descriptionAr:
      'اعرض جدول ساعات العمل وأيام الدوام الرسمية في بطاقتك الرئيسية حتى يعرف العملاء والمراجعون أفضل أوقات الاتصال بك.',
    descriptionEn:
      'Display your official working schedule directly on your public card so clients know the best times to reach you.',
    highlightsAr: [
      'نص مرن لعرض أيام وساعات العمل',
      'يظهر بتنسيق أنيق ومتوافق مع الوضع الليلي والنهاري',
      'تعديل فوري من لوحة التحكم في أي وقت',
    ],
    highlightsEn: [
      'Flexible working hours schedule block',
      'Adapts seamlessly to light, dark, and colored card themes',
      'Instant update from your dashboard',
    ],
    isFree: true,
    icon: 'clock',
  },
  {
    id: 'gold_verification',
    code: '07',
    titleAr: 'منتج التوثيق بالشارة الذهبية',
    titleEn: 'Gold Account Verification',
    taglineAr: 'إظهار شارة التوثيق الذهبية بجانب اسمك لرفع موثوقية بطاقتك',
    taglineEn: 'Display the gold verification badge next to your name to boost trust',
    descriptionAr:
      'أضف منتج التوثيق إلى لوحة تحكمك لإرسال طلب مراجعة وتوثيق حسابك بالشارة الذهبية؛ ولا يُمنح التوثيق تلقائياً بل بعد مراجعة وموافقة المشرف العام.',
    descriptionEn:
      'Add the verification tool to your dashboard to submit a verification request. The gold badge is not granted automatically and requires Admin review and approval.',
    highlightsAr: [
      'إرسال طلب التوثيق ومتابعة حالته مباشرة من لوحة التحكم',
      'ظهور الشارة الذهبية بجانب الاسم على البطاقة الرئيسية فور الاعتماد',
      'إمكانية إدارة الصلاحية ومنح أو تعليق التوثيق من المشرف العام',
    ],
    highlightsEn: [
      'Submit and track your verification request directly in your dashboard',
      'Gold verification seal appears next to your name on your public card once approved',
      'Admin-reviewed verification status with full oversight',
    ],
    isFree: false,
    badgeLabelAr: 'خاضع لمراجعة الإدارة',
    badgeLabelEn: 'Admin Reviewed',
    icon: 'award',
  },
  {
    id: 'intl_call_number',
    code: '08',
    titleAr: 'الحصول على رقم اتصال دولي مجاناً',
    titleEn: 'Free International Calling Number',
    taglineAr: 'احصل على رقمك الدولي المجاني واربطه ببرنامج الاتصال zadtoo.com/call',
    taglineEn: 'Get a free international number and bridge it with zadtoo.com/call',
    descriptionAr:
      'أنشئ رقم اتصال دولي مجاني عبر موقع الاتصال zadtoo.com/call واربطه مباشرة ببطاقتك الرقمية ليتمكن عملاؤك وزوارك من الاتصال بك دولياً بضغطة واحدة.',
    descriptionEn:
      'Claim a free international phone number on zadtoo.com/call and connect it directly to your digital card so visitors can call you internationally in one tap.',
    highlightsAr: [
      'ربط مباشر مع منصة الاتصال السحابي zadtoo.com/call',
      'زر اتصال فوري عبر برنامج الاتصال + الاتصال الهاتفي المباشر',
      'تخصيص رقمك الدولي وعنوان الزر من لوحة التحكم بسهولة',
    ],
    highlightsEn: [
      'Direct integration bridge with zadtoo.com/call',
      'One-tap calling via Zadtoo Call web dialer or standard phone call',
      'Manage your linked international number and call label anytime',
    ],
    isFree: true,
    icon: 'phone-call',
  },
];

export function isProductGloballyEnabled(
  productId: CatalogProductId,
  overrides?: Record<string, boolean>
): boolean {
  if (!overrides) return true;
  if (Object.prototype.hasOwnProperty.call(overrides, productId)) {
    return overrides[productId] !== false;
  }
  return true;
}

export function isCardProductActive(
  enabledProducts: CatalogProductId[] | undefined,
  productId: CatalogProductId,
  overrides?: Record<string, boolean>
): boolean {
  if (!isProductGloballyEnabled(productId, overrides)) return false;
  return Boolean(enabledProducts && enabledProducts.includes(productId));
}
