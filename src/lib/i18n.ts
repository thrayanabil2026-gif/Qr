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
    tabProducts: string;
    freeBadge: string;
    enableProductBtn: string;
    enabledOnCardBadge: string;
    disableProductBtn: string;
    productsCatalogTitle: string;
    productsCatalogDesc: string;
    activeWorkspacesTitle: string;
    noProductsEnabledHint: string;
    servicesSectionTitle: string;
    addServiceBtn: string;
    serviceTitleLabel: string;
    serviceTitleEnLabel: string;
    serviceDescLabel: string;
    serviceDescEnLabel: string;
    servicePriceLabel: string;
    serviceActionTypeLabel: string;
    serviceActionWhatsapp: string;
    serviceActionLink: string;
    serviceActionValueLabel: string;
    noServicesYet: string;
    orderNowBtn: string;
    leadCaptureBtn: string;
    leadFormTitle: string;
    leadFormSubtitle: string;
    visitorNameLabel: string;
    visitorPhoneLabel: string;
    visitorMessageLabel: string;
    sendLeadBtn: string;
    leadSentSuccess: string;
    leadsInboxTitle: string;
    noLeadsYet: string;
    replyWhatsAppBtn: string;
    teamSectionTitle: string;
    companyNameLabel: string;
    companyNamePlaceholder: string;
    addTeamMemberBtn: string;
    teamNameLabel: string;
    teamRoleLabel: string;
    teamContactLabel: string;
    noTeamYet: string;
    workHoursLabel: string;
    workHoursPlaceholder: string;
    generateWallpaperBtn: string;
    downloadWallpaperBtn: string;
    copyNfcLinkBtn: string;
    nfcGuideText: string;
    referralsCountLabel: string;
    referralTargetLabel: string;
    referralLinkLabel: string;
    noReferralsYet: string;
    adminProductsTitle: string;
    adminProductsSubtitle: string;
    adminProductVisible: string;
    adminProductHidden: string;
    tabInbox: string;
    inboxSubtitle: string;
    messengerTooltip: string;
    leadNoteLabel: string;
    leadNotePlaceholder: string;
    saveNoteBtn: string;
    noteSavedLabel: string;
    deleteMessageBtn: string;
    intlCallSectionTitle: string;
    intlCallSectionDesc: string;
    getFreeNumberBtn: string;
    noPhoneNumberHint: string;
    getFreeNumberNowBtn: string;
    intlCallNumberLabel: string;
    intlCallNumberPlaceholder: string;
    intlCallNoteLabel: string;
    intlCallNotePlaceholder: string;
    intlCallBridgeLinkLabel: string;
    callViaZadtooBtn: string;
    dialDirectBtn: string;
    copyNumberBtn: string;
    openDialerTestBtn: string;
    savedQuickLoginsTitle: string;
    savedQuickLoginsDesc: string;
    quickSignInBtn: string;
    removeSavedLoginAria: string;
    signInAnotherGoogle: string;
    reportCardBtn: string;
    reportModalTitle: string;
    reportModalSubtitle: string;
    reportReasonLabel: string;
    reportReasonImpersonation: string;
    reportReasonFraud: string;
    reportReasonSpam: string;
    reportReasonInappropriate: string;
    reportReasonWrongInfo: string;
    reportReasonOther: string;
    reportDetailsLabel: string;
    reportDetailsPlaceholder: string;
    reportContactLabel: string;
    reportContactPlaceholder: string;
    submitReportBtn: string;
    reportSentSuccess: string;
    reportErrorMsg: string;
    reportDemoNotice: string;
    adminReportsTitle: string;
    adminReportsSubtitle: string;
    adminOpenReports: string;
    adminNoReports: string;
    reportFilterAll: string;
    reportFilterOpen: string;
    reportFilterActionTaken: string;
    reportFilterDismissed: string;
    reportStatusOpen: string;
    reportStatusReviewed: string;
    reportStatusActionTaken: string;
    reportStatusDismissed: string;
    reportAdminNoteLabel: string;
    reportAdminNotePlaceholder: string;
    reportHideCardBtn: string;
    reportShowCardBtn: string;
    reportDeleteCardBtn: string;
    reportConfirmDeleteCardBtn: string;
    reportMarkActionBtn: string;
    reportDismissBtn: string;
    reportReopenBtn: string;
    reportDeleteBtn: string;
    reportCardRemovedBadge: string;
    reportReporterContactLabel: string;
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
    tabProducts: 'الخدمات والمنتجات',
    freeBadge: 'مجاني حالياً',
    enableProductBtn: 'إضافة وتفعيل على بطاقتي',
    enabledOnCardBadge: 'مفعّل على بطاقتك',
    disableProductBtn: 'إلغاء التفعيل',
    productsCatalogTitle: 'قسم الخدمات والمنتجات',
    productsCatalogDesc:
      'أضف المنتجات والأدوات الإضافية إلى لوحة تحكمك وبطاقتك الرئيسية مجاناً في الوقت الحالي.',
    activeWorkspacesTitle: 'إدارة المنتجات المفعّلة على بطاقتك',
    noProductsEnabledHint:
      'فعّل أي منتج من القائمة أعلاه لإعداده هنا وإظهاره مباشرة على صفحتك الرئيسية.',
    servicesSectionTitle: 'الخدمات والمنتجات',
    addServiceBtn: 'إضافة خدمة / منتج',
    serviceTitleLabel: 'اسم الخدمة أو المنتج',
    serviceTitleEnLabel: 'الاسم بالإنجليزية (اختياري)',
    serviceDescLabel: 'وصف مختصر (اختياري)',
    serviceDescEnLabel: 'الوصف بالإنجليزية (اختياري)',
    servicePriceLabel: 'السعر (اختياري)',
    serviceActionTypeLabel: 'طريقة الطلب',
    serviceActionWhatsapp: 'طلب مباشر عبر واتساب',
    serviceActionLink: 'رابط طلب أو دفع خارجي',
    serviceActionValueLabel: 'رقم واتساب أو رابط الطلب (اتركه فارغاً لاستخدام واتساب البطاقة)',
    noServicesYet: 'لم تضف أي خدمات أو منتجات بعد.',
    orderNowBtn: 'اطلب الآن',
    leadCaptureBtn: 'أرسل لي رسالة / اترك بياناتك',
    leadFormTitle: 'أرسل رسالة أو اطلب تواصلاً',
    leadFormSubtitle: 'اترك بياناتك وسيصلك الرد مباشرة من صاحب البطاقة.',
    visitorNameLabel: 'الاسم',
    visitorPhoneLabel: 'رقم الهاتف أو واتساب',
    visitorMessageLabel: 'رسالتك أو استفسارك',
    sendLeadBtn: 'إرسال البيانات',
    leadSentSuccess: 'تم إرسال رسالتك بنجاح! سيتواصل معك صاحب البطاقة قريباً.',
    leadsInboxTitle: 'صندوق طلبات ورسائل الزوار',
    noLeadsYet: 'لا توجد رسائل من الزوار حتى الآن.',
    replyWhatsAppBtn: 'رد عبر واتساب',
    teamSectionTitle: 'فريق العمل والشركة',
    companyNameLabel: 'اسم الشركة أو الجهة',
    companyNamePlaceholder: 'مثال: مجموعة زادتو للاستشارات',
    addTeamMemberBtn: 'إضافة عضو للفريق',
    teamNameLabel: 'اسم العضو',
    teamRoleLabel: 'المسمى الوظيفي',
    teamContactLabel: 'معرّف بطاقته (slug) أو رقم هاتفه',
    noTeamYet: 'لم تتم إضافة أعضاء فريق بعد.',
    workHoursLabel: 'ساعات العمل وحالة التوافر',
    workHoursPlaceholder: 'مثال: الأحد - الخميس | 9:00 صباحاً - 6:00 مساءً',
    generateWallpaperBtn: 'إنشاء خلفية شاشة القفل',
    downloadWallpaperBtn: 'تحميل خلفية QR (PNG)',
    copyNfcLinkBtn: 'نسخ رابط NFC الدائم',
    nfcGuideText:
      'استخدم هذا الرابط الثابت للكتابة على أي بطاقة أو ملصق NFC بدون الحاجة لتعديله مستقبلاً.',
    referralsCountLabel: 'الدعوات المسجلة',
    referralTargetLabel: 'الهدف التالي للمكافأة',
    referralLinkLabel: 'رابط الدعوة الخاص بك',
    noReferralsYet: 'لم يسجل أحد عبر رابط دعوتك بعد — شارك بطاقتك للبدء.',
    adminProductsTitle: 'التحكم في ظهور المنتجات للأعضاء',
    adminProductsSubtitle: 'يمكنك تفعيل أو إخفاء كل منتج من قسم الخدمات والمنتجات لدى جميع الأعضاء.',
    adminProductVisible: 'ظاهر للأعضاء',
    adminProductHidden: 'مخفي عن الأعضاء',
    tabInbox: 'صندوق الوارد',
    inboxSubtitle: 'جميع الرسائل الواردة عبر «اترك رسالتك» مع إمكانية إضافة ملاحظة على كل رسالة أو حذفها.',
    messengerTooltip: 'الرسائل الواردة / اترك رسالتك',
    leadNoteLabel: 'ملاحظة على الرسالة',
    leadNotePlaceholder: 'أضف ملاحظتك هنا (مثال: تم التواصل، متابعة يوم الأحد...)',
    saveNoteBtn: 'حفظ الملاحظة',
    noteSavedLabel: 'تم حفظ الملاحظة',
    deleteMessageBtn: 'حذف الرسالة',
    intlCallSectionTitle: 'رقم الاتصال الدولي وبرنامج زاد (zadtoo.com/call)',
    intlCallSectionDesc:
      'احصل على رقمك الدولي المجاني من موقع zadtoo.com/call ثم أدخله هنا لربط بطاقتك ببرنامج الاتصال مباشرة.',
    getFreeNumberBtn: 'احصل على رقم دولي مجاناً (zadtoo.com/call)',
    noPhoneNumberHint: 'إن لم يكن لديك رقم هاتف',
    getFreeNumberNowBtn: 'احصل على رقم الآن مجاناً',
    intlCallNumberLabel: 'رقمك الدولي المرتبط',
    intlCallNumberPlaceholder: 'مثال: +12025550148',
    intlCallNoteLabel: 'وصف أو عنوان زر الاتصال (اختياري)',
    intlCallNotePlaceholder: 'مثال: اتصال دولي مجاني عبر برنامج زاد',
    intlCallBridgeLinkLabel: 'رابط الربط المباشر مع برنامج الاتصال',
    callViaZadtooBtn: 'اتصال عبر برنامج زاد',
    dialDirectBtn: 'اتصال هاتفي',
    copyNumberBtn: 'نسخ الرقم',
    openDialerTestBtn: 'فتح برنامج الاتصال',
    savedQuickLoginsTitle: 'تسجيلات الدخول المثبتة (الدخول السريع)',
    savedQuickLoginsDesc: 'اضغط على الحساب للدخول السريع عبر Google أو احذفه من القائمة.',
    quickSignInBtn: 'دخول سريع',
    removeSavedLoginAria: 'حذف الدخول المحفوظ',
    signInAnotherGoogle: 'تسجيل الدخول بحساب Google آخر',
    reportCardBtn: 'الإبلاغ عن البطاقة',
    reportModalTitle: 'الإبلاغ عن هذه البطاقة',
    reportModalSubtitle: 'يصل بلاغك مباشرة وبسرّية تامة إلى إدارة المنصة لمراجعته واتخاذ الإجراء المناسب.',
    reportReasonLabel: 'سبب البلاغ',
    reportReasonImpersonation: 'انتحال شخصية أو هوية مزيفة',
    reportReasonFraud: 'احتيال أو نصب أو روابط ضارة',
    reportReasonSpam: 'إزعاج أو محتوى ترويجي مضلل',
    reportReasonInappropriate: 'محتوى غير لائق أو مسيء',
    reportReasonWrongInfo: 'معلومات خاطئة أو أرقام وهمية',
    reportReasonOther: 'سبب آخر',
    reportDetailsLabel: 'تفاصيل البلاغ (اختياري)',
    reportDetailsPlaceholder: 'اشرح بإيجاز المشكلة أو المخالفة التي لاحظتها...',
    reportContactLabel: 'بريدك أو رقمك للتواصل (اختياري)',
    reportContactPlaceholder: 'مثال: email@example.com أو +9665...',
    submitReportBtn: 'إرسال البلاغ للمشرف',
    reportSentSuccess: 'تم استلام بلاغك بنجاح وإرساله إلى الإدارة للمراجعة واتخاذ الإجراء المناسب.',
    reportErrorMsg: 'تعذر إرسال البلاغ، يرجى المحاولة مرة أخرى.',
    reportDemoNotice: 'هذه بطاقة معاينة نموذجية لا يمكن إرسال بلاغ عنها.',
    adminReportsTitle: 'بلاغات البطاقات',
    adminReportsSubtitle: 'مراجعة البلاغات الواردة من الزوار واتخاذ الإجراء المباشر (إخفاء، حذف، أو رفض البلاغ).',
    adminOpenReports: 'البلاغات المفتوحة',
    adminNoReports: 'لا توجد بلاغات في هذا التصنيف حالياً.',
    reportFilterAll: 'الكل',
    reportFilterOpen: 'مفتوحة',
    reportFilterActionTaken: 'تم الإجراء',
    reportFilterDismissed: 'مرفوضة',
    reportStatusOpen: 'بلاغ مفتوح',
    reportStatusReviewed: 'قيد المراجعة',
    reportStatusActionTaken: 'تم اتخاذ الإجراء',
    reportStatusDismissed: 'مرفوض',
    reportAdminNoteLabel: 'ملاحظة المشرف على البلاغ',
    reportAdminNotePlaceholder: 'أضف ملاحظة داخلية حول الإجراء المتخذ...',
    reportHideCardBtn: 'إخفاء البطاقة',
    reportShowCardBtn: 'إعادة إظهار البطاقة',
    reportDeleteCardBtn: 'حذف البطاقة',
    reportConfirmDeleteCardBtn: 'تأكيد حذف البطاقة',
    reportMarkActionBtn: 'تم الإجراء',
    reportDismissBtn: 'رفض البلاغ',
    reportReopenBtn: 'إعادة فتح',
    reportDeleteBtn: 'حذف البلاغ',
    reportCardRemovedBadge: 'البطاقة محذوفة',
    reportReporterContactLabel: 'تواصل المبلّغ',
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
    tabProducts: 'Services & Products',
    freeBadge: 'Free Now',
    enableProductBtn: 'Add & Activate on Card',
    enabledOnCardBadge: 'Active on Your Card',
    disableProductBtn: 'Deactivate',
    productsCatalogTitle: 'Services & Products Catalog',
    productsCatalogDesc:
      'Activate add-on products on your dashboard workspace and main public card — all currently free.',
    activeWorkspacesTitle: 'Configure Your Active Products',
    noProductsEnabledHint:
      'Activate any product above to configure it here and display it on your main card.',
    servicesSectionTitle: 'Services & Products',
    addServiceBtn: 'Add Service / Product',
    serviceTitleLabel: 'Service or Product Name',
    serviceTitleEnLabel: 'English Name (Optional)',
    serviceDescLabel: 'Short Description (Optional)',
    serviceDescEnLabel: 'English Description (Optional)',
    servicePriceLabel: 'Price (Optional)',
    serviceActionTypeLabel: 'Order Method',
    serviceActionWhatsapp: 'Direct WhatsApp Order',
    serviceActionLink: 'External Order / Checkout Link',
    serviceActionValueLabel: 'WhatsApp number or URL (leave blank to use card WhatsApp)',
    noServicesYet: 'No services or products added yet.',
    orderNowBtn: 'Order Now',
    leadCaptureBtn: 'Send Message / Leave Contact',
    leadFormTitle: 'Leave Your Contact Details',
    leadFormSubtitle: 'Send a quick inquiry directly to the card owner.',
    visitorNameLabel: 'Your Name',
    visitorPhoneLabel: 'Phone or WhatsApp Number',
    visitorMessageLabel: 'Your Message',
    sendLeadBtn: 'Send Inquiry',
    leadSentSuccess: 'Your message has been sent! The card owner will contact you soon.',
    leadsInboxTitle: 'Visitor Inquiries Inbox',
    noLeadsYet: 'No visitor inquiries yet.',
    replyWhatsAppBtn: 'Reply on WhatsApp',
    teamSectionTitle: 'Team & Company',
    companyNameLabel: 'Company / Organization Name',
    companyNamePlaceholder: 'e.g. Zadtoo Consulting Group',
    addTeamMemberBtn: 'Add Team Member',
    teamNameLabel: 'Member Name',
    teamRoleLabel: 'Role / Job Title',
    teamContactLabel: 'Card slug or phone number',
    noTeamYet: 'No team members added yet.',
    workHoursLabel: 'Business Hours & Availability',
    workHoursPlaceholder: 'e.g. Sun - Thu | 9:00 AM - 6:00 PM',
    generateWallpaperBtn: 'Generate Lockscreen Wallpaper',
    downloadWallpaperBtn: 'Download QR Wallpaper (PNG)',
    copyNfcLinkBtn: 'Copy Permanent NFC Link',
    nfcGuideText:
      'Write this permanent link onto any NFC tag or smart card — it never needs to be rewritten.',
    referralsCountLabel: 'Verified Referrals',
    referralTargetLabel: 'Next Milestone Target',
    referralLinkLabel: 'Your Invite Link',
    noReferralsYet: 'No referrals recorded yet — share your invite link to get started.',
    adminProductsTitle: 'Member Product Visibility Controls',
    adminProductsSubtitle: 'Enable or hide each catalog product for all platform members.',
    adminProductVisible: 'Visible to Members',
    adminProductHidden: 'Hidden from Members',
    tabInbox: 'Inbox',
    inboxSubtitle: 'All messages received from "Leave a message" — add internal notes or delete any message.',
    messengerTooltip: 'Inbox / Leave a Message',
    leadNoteLabel: 'Note on message',
    leadNotePlaceholder: 'Write a note (e.g., Called back, follow up Sunday...)',
    saveNoteBtn: 'Save Note',
    noteSavedLabel: 'Note saved',
    deleteMessageBtn: 'Delete Message',
    intlCallSectionTitle: 'International Number & Zadtoo Call Bridge',
    intlCallSectionDesc:
      'Claim your free international number on zadtoo.com/call, then save it here to connect your card with the calling app.',
    getFreeNumberBtn: 'Get Free Number (zadtoo.com/call)',
    noPhoneNumberHint: "Don't have a phone number?",
    getFreeNumberNowBtn: 'Get a number now for free',
    intlCallNumberLabel: 'Linked International Number',
    intlCallNumberPlaceholder: 'e.g. +12025550148',
    intlCallNoteLabel: 'Call Button Label / Note (Optional)',
    intlCallNotePlaceholder: 'e.g. Free international call via Zadtoo Call',
    intlCallBridgeLinkLabel: 'Direct Zadtoo Call Bridge URL',
    callViaZadtooBtn: 'Call via Zadtoo Call',
    dialDirectBtn: 'Direct Call',
    copyNumberBtn: 'Copy Number',
    openDialerTestBtn: 'Open Calling App',
    savedQuickLoginsTitle: 'Pinned Quick Logins',
    savedQuickLoginsDesc: 'Tap an account for quick Google sign-in, or remove it anytime.',
    quickSignInBtn: 'Quick Sign-In',
    removeSavedLoginAria: 'Remove saved login',
    signInAnotherGoogle: 'Sign in with another Google account',
    reportCardBtn: 'Report card',
    reportModalTitle: 'Report This Card',
    reportModalSubtitle: 'Your report goes privately to the platform admin for review and appropriate action.',
    reportReasonLabel: 'Reason for reporting',
    reportReasonImpersonation: 'Impersonation or fake identity',
    reportReasonFraud: 'Fraud, scam, or harmful links',
    reportReasonSpam: 'Spam or misleading promotion',
    reportReasonInappropriate: 'Inappropriate or abusive content',
    reportReasonWrongInfo: 'Wrong info or fake phone numbers',
    reportReasonOther: 'Other reason',
    reportDetailsLabel: 'Details (optional)',
    reportDetailsPlaceholder: 'Briefly describe the issue or violation...',
    reportContactLabel: 'Your email or phone (optional)',
    reportContactPlaceholder: 'e.g. email@example.com or +1...',
    submitReportBtn: 'Send Report to Admin',
    reportSentSuccess: 'Your report has been received and sent to the admin for review.',
    reportErrorMsg: 'Could not submit the report. Please try again.',
    reportDemoNotice: 'This is a demo preview card and cannot be reported.',
    adminReportsTitle: 'Card Reports',
    adminReportsSubtitle: 'Review visitor reports and take direct action (hide, delete, or dismiss).',
    adminOpenReports: 'Open Reports',
    adminNoReports: 'No reports in this filter right now.',
    reportFilterAll: 'All',
    reportFilterOpen: 'Open',
    reportFilterActionTaken: 'Action Taken',
    reportFilterDismissed: 'Dismissed',
    reportStatusOpen: 'Open',
    reportStatusReviewed: 'Reviewed',
    reportStatusActionTaken: 'Action Taken',
    reportStatusDismissed: 'Dismissed',
    reportAdminNoteLabel: 'Admin note',
    reportAdminNotePlaceholder: 'Add an internal note about the action taken...',
    reportHideCardBtn: 'Hide Card',
    reportShowCardBtn: 'Restore Card',
    reportDeleteCardBtn: 'Delete Card',
    reportConfirmDeleteCardBtn: 'Confirm Delete',
    reportMarkActionBtn: 'Mark Action Taken',
    reportDismissBtn: 'Dismiss',
    reportReopenBtn: 'Reopen',
    reportDeleteBtn: 'Delete Report',
    reportCardRemovedBadge: 'Card Deleted',
    reportReporterContactLabel: 'Reporter contact',
  },
};
