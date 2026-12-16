import { LangCode, LinkType } from '../types/card';

export const CHANNEL_META: Record<
  LinkType,
  {
    labelAr: string;
    labelEn: string;
    groupLabelAr: string;
    groupLabelEn: string;
    placeholder: string;
    defaultIcon: string;
  }
> = {
  phone: {
    labelAr: 'اتصال هاتفي',
    labelEn: 'Phone Call',
    groupLabelAr: 'أرقام الاتصال',
    groupLabelEn: 'Phone Numbers',
    placeholder: '+966500000000',
    defaultIcon: 'phone',
  },
  whatsapp: {
    labelAr: 'واتساب (حساب شخصي)',
    labelEn: 'WhatsApp (Personal)',
    groupLabelAr: 'تواصل عبر واتساب',
    groupLabelEn: 'WhatsApp Accounts',
    placeholder: '+966500000000',
    defaultIcon: 'whatsapp',
  },
  whatsapp_page: {
    labelAr: 'قناة واتساب',
    labelEn: 'WhatsApp Channel',
    groupLabelAr: 'قنوات واتساب',
    groupLabelEn: 'WhatsApp Channels',
    placeholder: 'https://whatsapp.com/channel/...',
    defaultIcon: 'whatsapp',
  },
  whatsapp_channel: {
    labelAr: 'قناة واتساب',
    labelEn: 'WhatsApp Channel',
    groupLabelAr: 'قنوات واتساب',
    groupLabelEn: 'WhatsApp Channels',
    placeholder: 'https://whatsapp.com/channel/...',
    defaultIcon: 'whatsapp',
  },
  telegram: {
    labelAr: 'تليجرام (حساب شخصي)',
    labelEn: 'Telegram (Personal)',
    groupLabelAr: 'حسابات تليجرام',
    groupLabelEn: 'Telegram Accounts',
    placeholder: 'username',
    defaultIcon: 'telegram',
  },
  telegram_channel: {
    labelAr: 'قناة تليجرام',
    labelEn: 'Telegram Channel',
    groupLabelAr: 'قنوات تليجرام',
    groupLabelEn: 'Telegram Channels',
    placeholder: 'https://t.me/... أو @channel',
    defaultIcon: 'telegram',
  },
  facebook: {
    labelAr: 'فيسبوك',
    labelEn: 'Facebook',
    groupLabelAr: 'صفحات فيسبوك',
    groupLabelEn: 'Facebook Pages',
    placeholder: 'https://facebook.com/username',
    defaultIcon: 'facebook',
  },
  instagram: {
    labelAr: 'إنستغرام',
    labelEn: 'Instagram',
    groupLabelAr: 'حسابات إنستغرام',
    groupLabelEn: 'Instagram Accounts',
    placeholder: 'username',
    defaultIcon: 'instagram',
  },
  youtube: {
    labelAr: 'يوتيوب',
    labelEn: 'YouTube',
    groupLabelAr: 'قنوات يوتيوب',
    groupLabelEn: 'YouTube Channels',
    placeholder: 'https://youtube.com/@channel',
    defaultIcon: 'youtube',
  },
  tiktok: {
    labelAr: 'تيك توك',
    labelEn: 'TikTok',
    groupLabelAr: 'حسابات تيك توك',
    groupLabelEn: 'TikTok Accounts',
    placeholder: '@username',
    defaultIcon: 'tiktok',
  },
  linkedin: {
    labelAr: 'لينكدإن',
    labelEn: 'LinkedIn',
    groupLabelAr: 'حسابات لينكدإن',
    groupLabelEn: 'LinkedIn Profiles',
    placeholder: 'https://linkedin.com/in/username',
    defaultIcon: 'linkedin',
  },
  website: {
    labelAr: 'موقع إلكتروني',
    labelEn: 'Website',
    groupLabelAr: 'مواقعي الإلكترونية',
    groupLabelEn: 'My Websites',
    placeholder: 'https://zadtoo.com',
    defaultIcon: 'globe',
  },
  email: {
    labelAr: 'البريد الإلكتروني',
    labelEn: 'Email',
    groupLabelAr: 'عناوين البريد الإلكتروني',
    groupLabelEn: 'Email Addresses',
    placeholder: 'name@company.com',
    defaultIcon: 'mail',
  },
  x: {
    labelAr: 'منصة X',
    labelEn: 'X (Twitter)',
    groupLabelAr: 'حسابات منصة X',
    groupLabelEn: 'X Accounts',
    placeholder: 'username',
    defaultIcon: 'x',
  },
  snapchat: {
    labelAr: 'سناب شات',
    labelEn: 'Snapchat',
    groupLabelAr: 'حسابات سناب شات',
    groupLabelEn: 'Snapchat Accounts',
    placeholder: 'https://snapchat.com/add/username',
    defaultIcon: 'snapchat',
  },
  location: {
    labelAr: 'الموقع على الخريطة',
    labelEn: 'Location / Map',
    groupLabelAr: 'عناوين المواقع والفروع',
    groupLabelEn: 'Locations & Branches',
    placeholder: 'https://maps.google.com/?q=...',
    defaultIcon: 'map-pin',
  },
  instapay: {
    labelAr: 'إنستا باي (InstaPay)',
    labelEn: 'InstaPay',
    groupLabelAr: 'حسابات إنستا باي',
    groupLabelEn: 'InstaPay Accounts',
    placeholder: 'username@instapay أو https://ipn.eg/...',
    defaultIcon: 'instapay',
  },
  wallet: {
    labelAr: 'محفظة إلكترونية',
    labelEn: 'E-Wallet',
    groupLabelAr: 'المحافظ الإلكترونية',
    groupLabelEn: 'E-Wallets',
    placeholder: '01000000000 أو PayPal / STC Pay',
    defaultIcon: 'wallet',
  },
  usdt: {
    labelAr: 'محفظة USDT',
    labelEn: 'USDT Wallet',
    groupLabelAr: 'محافظ USDT',
    groupLabelEn: 'USDT Wallets',
    placeholder: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE',
    defaultIcon: 'usdt',
  },
  payment: {
    labelAr: 'وسيلة دفع / تحويل بنكي',
    labelEn: 'Payment / Bank Transfer',
    groupLabelAr: 'وسائل الدفع والمحافظ',
    groupLabelEn: 'Payment Methods & Wallets',
    placeholder: 'IBAN أو رابط الدفع المباشر',
    defaultIcon: 'credit-card',
  },
  custom: {
    labelAr: 'رابط مخصص',
    labelEn: 'Custom Link',
    groupLabelAr: 'روابط إضافية',
    groupLabelEn: 'Custom Links',
    placeholder: 'https://example.com',
    defaultIcon: 'link',
  },
};

export const ICON_OPTIONS = [
  'phone',
  'whatsapp',
  'telegram',
  'facebook',
  'instagram',
  'youtube',
  'tiktok',
  'linkedin',
  'globe',
  'mail',
  'x',
  'snapchat',
  'map-pin',
  'instapay',
  'wallet',
  'usdt',
  'credit-card',
  'landmark',
  'coins',
  'link',
  'briefcase',
  'shopping-bag',
  'calendar',
  'file-text',
  'star',
] as const;

export const UI_TEXT: Record<
  LangCode,
  {
    brand: string;
    createCard: string;
    dashboard: string;
    viewCard: string;
    saveContact: string;
    share: string;
    copied: string;
    qrCode: string;
    choosePageColor: string;
    resetToDefaultColor: string;
    views: string;
    clicks: string;
    scanQrTitle: string;
    scanQrDesc: string;
    staticQrNotice: string;
    downloadPng: string;
    downloadSvg: string;
    copyLink: string;
    close: string;
    signInTitle: string;
    signInSubtitle: string;
    signInGoogle: string;
    signOut: string;
    backToCard: string;
    onboardingTitle: string;
    onboardingSubtitle: string;
    createMyCardBtn: string;
    slugLabel: string;
    slugHint: string;
    slugTaken: string;
    slugInvalid: string;
    fullNameAr: string;
    fullNameEn: string;
    jobTitleAr: string;
    jobTitleEn: string;
    bioAr: string;
    bioEn: string;
    includeStarterLinks: string;
    tabOverview: string;
    tabLinks: string;
    tabAppearance: string;
    tabQr: string;
    totalViews: string;
    totalClicks: string;
    activeLinks: string;
    ctrLabel: string;
    linkPerformance: string;
    noLinksYet: string;
    addFirstLink: string;
    addLink: string;
    editLink: string;
    deleteLink: string;
    saveChanges: string;
    cancel: string;
    saving: string;
    saved: string;
    channelType: string;
    linkLabelAr: string;
    linkLabelEn: string;
    linkValue: string;
    linkIcon: string;
    visibleOnCard: string;
    hiddenOnCard: string;
    dragToReorder: string;
    moveUp: string;
    moveDown: string;
    avatarSection: string;
    uploadPhoto: string;
    avatarUrlPlaceholder: string;
    defaultThemeLabel: string;
    layoutStyleLabel: string;
    layoutClassic: string;
    layoutModern: string;
    layoutExecutive: string;
    defaultLangLabel: string;
    publishCardLabel: string;
    livePreview: string;
    permanentQrUrl: string;
    customShortUrl: string;
    demoNotice: string;
    cardNotFoundTitle: string;
    cardNotFoundDesc: string;
    goHome: string;
    createAccountCta: string;
    verifyEmailError: string;
    authError: string;
    tabAdmin: string;
    adminTitle: string;
    adminSubtitle: string;
    adminTotalCards: string;
    adminPublishedCards: string;
    adminSearchPlaceholder: string;
    adminNoCards: string;
    statusPublished: string;
    statusHidden: string;
    deleteCard: string;
    linkDescAr: string;
    linkDescEn: string;
    linkDescPlaceholder: string;
    pinLabel: string;
    pinNone: string;
    pinTop: string;
    pinBottom: string;
    pinnedTopBadge: string;
    pinnedBottomBadge: string;
    copyAddress: string;
    copiedAddress: string;
    openChannel: string;
    selectOptionDesc: string;
    nightMode: string;
    dayMode: string;
    businessCardImageSection: string;
    uploadCardImage: string;
    removeCardImage: string;
    cardImageUrlPlaceholder: string;
    cardImageTapZoom: string;
    personalCardBadge: string;
    inviteHeadline: string;
    inviteSubtext: string;
    inviteCreateNow: string;
    invitedByLabel: string;
    shareCardTitle: string;
    shareCardSubtitle: string;
    shareViaNative: string;
    shareViaWhatsApp: string;
    copyInviteLink: string;
    onlineNow: string;
    likesLabel: string;
    likeCardAria: string;
    verifiedBadgeTitle: string;
    verificationSectionTitle: string;
    verificationSectionDesc: string;
    requestVerificationBtn: string;
    verificationSentMsg: string;
    verificationPendingBadge: string;
    verificationApprovedBadge: string;
    verificationSuspendedBadge: string;
    grantVerificationBtn: string;
    suspendVerificationBtn: string;
    memberSinceLabel: string;
    daysUnit: string;
    adminPendingVerification: string;
  }
> = {
  ar: {
    brand: 'QR.Zadtoo',
    createCard: 'أنشئ بطاقتك',
    dashboard: 'لوحة التحكم',
    viewCard: 'عرض البطاقة',
    saveContact: 'حفظ جهة الاتصال',
    share: 'مشاركة',
    copied: 'تم نسخ الرابط',
    qrCode: 'رمز QR',
    choosePageColor: 'اختر لون الصفحة',
    resetToDefaultColor: 'الافتراضي',
    views: 'زيارة',
    clicks: 'نقرة',
    scanQrTitle: 'رمز QR الدائم للبطاقة',
    scanQrDesc: 'امسح الرمز بكاميرا الهاتف لفتح بطاقة التواصل مباشرة.',
    staticQrNotice:
      'هذا الرمز ثابت ولا يتغير أبداً عند تعديل الاسم أو الصورة أو الأرقام أو الروابط.',
    downloadPng: 'تحميل PNG',
    downloadSvg: 'تحميل SVG',
    copyLink: 'نسخ الرابط',
    close: 'إغلاق',
    signInTitle: 'إدارة بطاقتك الذكية على QR.Zadtoo.com',
    signInSubtitle:
      'سجّل الدخول بحساب جوجل لإنشاء بطاقتك الخاصة، تخصيص رابطك، وإدارة الروابط وإحصائيات الزيارات.',
    signInGoogle: 'تسجيل الدخول عبر Google',
    signOut: 'تسجيل الخروج',
    backToCard: 'العودة للبطاقة',
    onboardingTitle: 'أنشئ بطاقة تواصلك الإلكترونية',
    onboardingSubtitle:
      'اختر رابطك المخصص وأدخل بياناتك الأساسية لإنشاء بطاقتك ورمز QR الثابت فوراً.',
    createMyCardBtn: 'إنشاء البطاقة وتفعيلها',
    slugLabel: 'الرابط المخصص (Slug)',
    slugHint: 'أحرف إنجليزية صغيرة وأرقام وشرطة فقط، مثال: nabil',
    slugTaken: 'هذا الرابط مستخدم بالفعل، اختر اسماً آخر.',
    slugInvalid: 'يرجى إدخال رابط مكون من حرفين على الأقل (a-z, 0-9, -, _).',
    fullNameAr: 'الاسم الكامل (عربي)',
    fullNameEn: 'الاسم الكامل (إنجليزي - اختياري)',
    jobTitleAr: 'الصفة أو المسمى الوظيفي',
    jobTitleEn: 'المسمى الوظيفي (إنجليزي - اختياري)',
    bioAr: 'نبذة تعريفية اختيارية',
    bioEn: 'النبذة (إنجليزي - اختياري)',
    includeStarterLinks: 'إضافة روابط مبدئية جاهزة للتعديل (اتصال، واتساب، موقع)',
    tabOverview: 'الإحصائيات',
    tabLinks: 'الروابط والأرقام',
    tabAppearance: 'الملف والتصميم',
    tabQr: 'QR Code الثابت',
    totalViews: 'إجمالي الزيارات',
    totalClicks: 'إجمالي النقرات',
    activeLinks: 'الروابط المفعّلة',
    ctrLabel: 'معدل التفاعل',
    linkPerformance: 'إحصائيات النقرات على كل رابط',
    noLinksYet: 'لا توجد روابط مضافة بعد',
    addFirstLink: 'أضف أول رابط أو رقم تواصل',
    addLink: 'إضافة رابط جديد',
    editLink: 'تعديل الرابط',
    deleteLink: 'حذف',
    saveChanges: 'حفظ التغييرات',
    cancel: 'إلغاء',
    saving: 'جارٍ الحفظ...',
    saved: 'تم الحفظ بنجاح',
    channelType: 'نوع القناة / الوسيلة',
    linkLabelAr: 'اسم الزر الظاهر للزائر',
    linkLabelEn: 'الاسم بالإنجليزية (اختياري)',
    linkValue: 'الرقم أو الرابط أو المعرّف',
    linkIcon: 'الأيقونة',
    visibleOnCard: 'مفعّل',
    hiddenOnCard: 'مخفي',
    dragToReorder: 'اسحب لإعادة الترتيب أو استخدم أسهم النقل',
    moveUp: 'نقل للأعلى',
    moveDown: 'نقل للأسفل',
    avatarSection: 'الصورة الشخصية الدائرية',
    uploadPhoto: 'رفع صورة من الجهاز',
    avatarUrlPlaceholder: 'أو الصق رابط صورة مباشر (https://...)',
    defaultThemeLabel: 'اللون الافتراضي للبطاقة',
    layoutStyleLabel: 'نمط تصميم البطاقة',
    layoutClassic: 'كلاسيكي أنيق',
    layoutModern: 'عصري بارز',
    layoutExecutive: 'تنفيذي فخم',
    defaultLangLabel: 'لغة البطاقة الافتراضية',
    publishCardLabel: 'نشر البطاقة وإتاحتها للزوار عبر الرابط والـ QR',
    livePreview: 'معاينة فورية للبطاقة',
    permanentQrUrl: 'رابط QR الثابت الدائم',
    customShortUrl: 'الرابط المختصر المخصص',
    demoNotice: 'معاينة نموذجية جاهزة — يمكنك تسجيل الدخول وإنشاء بطاقتك الخاصة في ثوانٍ.',
    cardNotFoundTitle: 'البطاقة غير موجودة',
    cardNotFoundDesc: 'لم نتمكن من العثور على بطاقة بهذا الرابط، أو أن صاحبها قام بإخفائها مؤقتاً.',
    goHome: 'العودة للرئيسية',
    createAccountCta: 'أنشئ بطاقتك مجاناً',
    verifyEmailError: 'يرجى استخدام حساب جوجل موثق البريد الإلكتروني.',
    authError: 'تعذر تسجيل الدخول، يرجى المحاولة مرة أخرى.',
    tabAdmin: 'إدارة المشرف',
    adminTitle: 'لوحة إدارة المنصة (المشرف العام)',
    adminSubtitle: 'عرض وإدارة جميع البطاقات المسجلة على QR.Zadtoo.com، تفعيلها أو إخفاؤها، ومتابعة الإحصائيات.',
    adminTotalCards: 'إجمالي البطاقات',
    adminPublishedCards: 'البطاقات المنشورة',
    adminSearchPlaceholder: 'ابحث بالاسم أو الرابط المختصر...',
    adminNoCards: 'لا توجد بطاقات مطابقة للبحث.',
    statusPublished: 'منشورة',
    statusHidden: 'مخفية',
    deleteCard: 'حذف البطاقة',
    linkDescAr: 'نبذة قصيرة أسفل العنوان (اختياري)',
    linkDescEn: 'نبذة بالإنجليزية (اختياري)',
    linkDescPlaceholder: 'مثال: متجر المنتجات الرقمية، أو شبكة TRC20، أو واتساب المبيعات',
    pinLabel: 'تثبيت الترتيب',
    pinNone: 'عادي',
    pinTop: 'تثبيت بالأعلى',
    pinBottom: 'تثبيت بالأسفل',
    pinnedTopBadge: 'مثبّت بالأعلى',
    pinnedBottomBadge: 'مثبّت بالأسفل',
    copyAddress: 'نسخ العنوان / الرقم',
    copiedAddress: 'تم النسخ',
    openChannel: 'فتح الرابط',
    selectOptionDesc: 'اختر الحساب أو الرابط المطلوب',
    nightMode: 'الوضع الليلي',
    dayMode: 'الوضع النهاري',
    businessCardImageSection: 'صورة الكارت الشخصي (مستطيل)',
    uploadCardImage: 'رفع صورة الكارت',
    removeCardImage: 'إزالة صورة الكارت',
    cardImageUrlPlaceholder: 'أو الصق رابط صورة الكارت (https://...)',
    cardImageTapZoom: 'اضغط لتكبير الكارت',
    personalCardBadge: 'الكارت الشخصي',
    inviteHeadline: 'قام {name} بدعوتك لامتلاك بطاقة رقمية',
    inviteSubtext: 'اجمع أرقامك وحساباتك وروابطك في صفحة ذكية واحدة مع رمز QR ثابت.',
    inviteCreateNow: 'أنشئ بطاقتك الرقمية الآن',
    invitedByLabel: 'دعوة خاصة من',
    shareCardTitle: 'مشاركة البطاقة ودعوة الزوار',
    shareCardSubtitle: 'عند فتح هذا الرابط، تظهر للزائر دعوة لامتلاك بطاقة رقمية باسمك وصورتك ورابطك.',
    shareViaNative: 'مشاركة عبر الجهاز',
    shareViaWhatsApp: 'إرسال عبر واتساب',
    copyInviteLink: 'نسخ رابط الدعوة',
    onlineNow: 'المتصلون الآن',
    likesLabel: 'الإعجابات',
    likeCardAria: 'الإعجاب بالبطاقة',
    verifiedBadgeTitle: 'حساب موثّق بالشارة الذهبية',
    verificationSectionTitle: 'توثيق الحساب بالشارة الذهبية',
    verificationSectionDesc:
      'شارة التوثيق الذهبية ميزة مدفوعة تخضع لمراجعة الإدارة ولا تُمنح تلقائياً مجاناً.',
    requestVerificationBtn: 'طلب التوثيق',
    verificationSentMsg: 'تم إرسال طلبك بنجاح، وهو الآن قيد المراجعة من قِبل الإدارة.',
    verificationPendingBadge: 'طلب التوثيق قيد المراجعة',
    verificationApprovedBadge: 'حساب موثّق بالشارة الذهبية',
    verificationSuspendedBadge: 'التوثيق معلّق',
    grantVerificationBtn: 'منح التوثيق',
    suspendVerificationBtn: 'تعليق',
    memberSinceLabel: 'مدة العضوية',
    daysUnit: 'يوم',
    adminPendingVerification: 'طلبات التوثيق',
  },
  en: {
    brand: 'QR.Zadtoo',
    createCard: 'Create Card',
    dashboard: 'Dashboard',
    viewCard: 'View Card',
    saveContact: 'Save Contact',
    share: 'Share',
    copied: 'Link copied',
    qrCode: 'QR Code',
    choosePageColor: 'Choose Page Color',
    resetToDefaultColor: 'Default',
    views: 'views',
    clicks: 'clicks',
    scanQrTitle: 'Permanent Card QR Code',
    scanQrDesc: 'Scan with any smartphone camera to open this digital card.',
    staticQrNotice:
      'This QR code is static and never changes when you edit your profile, photo, numbers, or links.',
    downloadPng: 'Download PNG',
    downloadSvg: 'Download SVG',
    copyLink: 'Copy Link',
    close: 'Close',
    signInTitle: 'Manage Your Smart Card on QR.Zadtoo.com',
    signInSubtitle:
      'Sign in with Google to create your personal card, claim your custom handle, and track visits and clicks.',
    signInGoogle: 'Continue with Google',
    signOut: 'Sign Out',
    backToCard: 'Back to Card',
    onboardingTitle: 'Create Your Digital Business Card',
    onboardingSubtitle:
      'Claim your custom handle and enter your details to launch your card and permanent QR code.',
    createMyCardBtn: 'Launch My Card',
    slugLabel: 'Custom Handle (Slug)',
    slugHint: 'Lowercase letters, numbers, and hyphens only, e.g. nabil',
    slugTaken: 'This handle is already claimed. Please choose another.',
    slugInvalid: 'Please enter at least 2 characters (a-z, 0-9, -, _).',
    fullNameAr: 'Full Name (Primary)',
    fullNameEn: 'Full Name (English - Optional)',
    jobTitleAr: 'Role or Job Title',
    jobTitleEn: 'Job Title (English - Optional)',
    bioAr: 'Short Bio (Optional)',
    bioEn: 'Bio (English - Optional)',
    includeStarterLinks: 'Add starter contact links (Phone, WhatsApp, Website)',
    tabOverview: 'Analytics',
    tabLinks: 'Links & Numbers',
    tabAppearance: 'Profile & Theme',
    tabQr: 'Static QR Code',
    totalViews: 'Total Visits',
    totalClicks: 'Total Clicks',
    activeLinks: 'Active Links',
    ctrLabel: 'Click Rate',
    linkPerformance: 'Click Statistics per Link',
    noLinksYet: 'No links added yet',
    addFirstLink: 'Add your first contact button',
    addLink: 'Add New Link',
    editLink: 'Edit Link',
    deleteLink: 'Delete',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    saving: 'Saving...',
    saved: 'Saved successfully',
    channelType: 'Channel Type',
    linkLabelAr: 'Button Label',
    linkLabelEn: 'English Label (Optional)',
    linkValue: 'Phone Number, Username, or URL',
    linkIcon: 'Icon',
    visibleOnCard: 'Active',
    hiddenOnCard: 'Hidden',
    dragToReorder: 'Drag rows to reorder or use move arrows',
    moveUp: 'Move Up',
    moveDown: 'Move Down',
    avatarSection: 'Circular Profile Photo',
    uploadPhoto: 'Upload Photo',
    avatarUrlPlaceholder: 'Or paste a direct image URL (https://...)',
    defaultThemeLabel: 'Default Card Theme Color',
    layoutStyleLabel: 'Card Layout Style',
    layoutClassic: 'Classic Clean',
    layoutModern: 'Modern Crisp',
    layoutExecutive: 'Executive Bold',
    defaultLangLabel: 'Default Card Language',
    publishCardLabel: 'Publish card for public access via link & QR',
    livePreview: 'Live Card Preview',
    permanentQrUrl: 'Permanent Static QR URL',
    customShortUrl: 'Custom Short URL',
    demoNotice: 'Interactive showcase preview — sign in to create and manage your own live card.',
    cardNotFoundTitle: 'Card Not Found',
    cardNotFoundDesc: 'We could not find a card at this link, or its owner has temporarily hidden it.',
    goHome: 'Back to Home',
    createAccountCta: 'Create Your Free Card',
    verifyEmailError: 'Please sign in with a verified Google email account.',
    authError: 'Sign-in failed. Please try again.',
    tabAdmin: 'Admin Console',
    adminTitle: 'Platform Super Admin Console',
    adminSubtitle: 'Manage all registered cards across QR.Zadtoo.com, toggle visibility, and monitor totals.',
    adminTotalCards: 'Total Cards',
    adminPublishedCards: 'Published Cards',
    adminSearchPlaceholder: 'Search by name or slug...',
    adminNoCards: 'No matching cards found.',
    statusPublished: 'Published',
    statusHidden: 'Hidden',
    deleteCard: 'Delete Card',
    linkDescAr: 'Short Description Below Title (Optional)',
    linkDescEn: 'English Description (Optional)',
    linkDescPlaceholder: 'e.g., Official store, TRC20 network, or Sales WhatsApp',
    pinLabel: 'Pin Position',
    pinNone: 'Normal',
    pinTop: 'Pin to Top',
    pinBottom: 'Pin to Bottom',
    pinnedTopBadge: 'Pinned Top',
    pinnedBottomBadge: 'Pinned Bottom',
    copyAddress: 'Copy Address / Number',
    copiedAddress: 'Copied',
    openChannel: 'Open Link',
    selectOptionDesc: 'Choose an account or link below',
    nightMode: 'Night Mode',
    dayMode: 'Day Mode',
    businessCardImageSection: 'Personal Business Card Image',
    uploadCardImage: 'Upload Card Image',
    removeCardImage: 'Remove Card Image',
    cardImageUrlPlaceholder: 'Or paste business card image URL (https://...)',
    cardImageTapZoom: 'Tap to enlarge card',
    personalCardBadge: 'Business Card',
    inviteHeadline: '{name} invited you to own a digital card',
    inviteSubtext: 'Unite all your contacts, links, and permanent QR code on one smart page.',
    inviteCreateNow: 'Get Your Digital Card',
    invitedByLabel: 'Invited by',
    shareCardTitle: 'Share Card & Invite Visitors',
    shareCardSubtitle: 'Visitors opening this link see an invitation featuring your name, photo, and card link.',
    shareViaNative: 'Share via Device',
    shareViaWhatsApp: 'Share on WhatsApp',
    copyInviteLink: 'Copy Invite Link',
    onlineNow: 'Online Now',
    likesLabel: 'Likes',
    likeCardAria: 'Like card',
    verifiedBadgeTitle: 'Gold Verified Account',
    verificationSectionTitle: 'Gold Account Verification',
    verificationSectionDesc:
      'The gold verification badge is a paid/reviewed status and is not granted automatically for free.',
    requestVerificationBtn: 'Request Verification',
    verificationSentMsg: 'Your request has been sent and is under admin review.',
    verificationPendingBadge: 'Verification Pending',
    verificationApprovedBadge: 'Gold Verified',
    verificationSuspendedBadge: 'Verification Suspended',
    grantVerificationBtn: 'Verify',
    suspendVerificationBtn: 'Suspend',
    memberSinceLabel: 'Member for',
    daysUnit: 'days',
    adminPendingVerification: 'Verification Requests',
  },
};
