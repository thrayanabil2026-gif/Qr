import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Monitor,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { LangCode } from '../types/card';
import { usePWAInstall } from '../hooks/usePWAInstall';

export type InstallPlatformTarget = 'android' | 'apple';

interface PWAInstallModalProps {
  isOpen: boolean;
  initialPlatform: InstallPlatformTarget;
  onClose: () => void;
  lang: LangCode;
  isDark?: boolean;
  accentHex?: string;
}

export const AndroidBadgeIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.6 9.48l1.84-3.18a.45.45 0 00-.16-.61.45.45 0 00-.61.16l-1.86 3.22A11.43 11.43 0 0012 8c-1.76 0-3.42.4-4.81 1.07L5.33 5.85a.45.45 0 00-.61-.16.45.45 0 00-.16.61l1.84 3.18C3.83 11.02 2.13 13.73 2 16.9h20c-.13-3.17-1.83-5.88-4.4-7.42zM8.5 14a1 1 0 110-2 1 1 0 010 2zm7 0a1 1 0 110-2 1 1 0 010 2z" />
  </svg>
);

export const AppleBadgeIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
  </svg>
);

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  isOpen,
  initialPlatform,
  onClose,
  lang,
  isDark = false,
  accentHex = '#2563EB',
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [platform, setPlatform] = useState<InstallPlatformTarget>(initialPlatform);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<'none' | 'accepted' | 'manual'>('none');
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPlatform(initialPlatform);
      setFeedback('none');
    }
  }, [isOpen, initialPlatform]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isAr = lang === 'ar';

  const handleDirectInstall = async () => {
    if (isInstalled) return;
    setBusy(true);
    try {
      const result = await install();
      if (result === 'accepted') {
        setFeedback('accepted');
      } else if (result === 'unavailable') {
        setFeedback('manual');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCopyInstallUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // ignore
    }
  };

  const surfaceCls = isDark
    ? 'bg-zinc-900 border-zinc-800 text-zinc-100'
    : 'bg-white border-slate-200 text-slate-900';
  const mutedCls = isDark ? 'text-zinc-400' : 'text-slate-600';
  const boxCls = isDark
    ? 'bg-zinc-950/70 border-zinc-800'
    : 'bg-slate-50 border-slate-200/80';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border p-5 sm:p-6 shadow-xl ${surfaceCls}`}
      >
        <div
          className={`sm:hidden w-10 h-1.5 rounded-full mx-auto mb-4 ${
            isDark ? 'bg-zinc-700' : 'bg-slate-300'
          }`}
        />

        {/* Header with Resized Brand Logo */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="QR.Zadtoo"
              className="w-12 h-12 rounded-2xl border border-amber-400/50 bg-white object-contain p-0.5 shrink-0 shadow-sm"
            />
            <div className="min-w-0">
              <h3 className="text-base font-bold truncate">
                {isAr ? 'تثبيت تطبيق البطاقة الذكية' : 'Install QR.Zadtoo App'}
              </h3>
              <p className={`text-xs truncate ${mutedCls}`}>
                {isAr
                  ? 'للموبايل وسطح المكتب بضغطة واحدة'
                  : 'For mobile & desktop home screens'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl cursor-pointer ${
              isDark
                ? 'text-zinc-400 hover:bg-zinc-800'
                : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Platform Switcher Tabs */}
        <div
          className={`grid grid-cols-2 gap-1.5 p-1 rounded-2xl border mb-4 ${
            isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-100 border-slate-200'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setPlatform('android');
              setFeedback('none');
            }}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              platform === 'android'
                ? 'bg-emerald-600 text-white shadow-sm'
                : isDark
                  ? 'text-zinc-300 hover:bg-zinc-800'
                  : 'text-slate-700 hover:bg-white/80'
            }`}
          >
            <AndroidBadgeIcon className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'أندرويد والكمبيوتر' : 'Android & Desktop'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPlatform('apple');
              setFeedback('none');
            }}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              platform === 'apple'
                ? isDark
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'bg-slate-900 text-white shadow-sm'
                : isDark
                  ? 'text-zinc-300 hover:bg-zinc-800'
                  : 'text-slate-700 hover:bg-white/80'
            }`}
          >
            <AppleBadgeIcon className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'آيفون وآيباد وماك' : 'Apple (iOS / Mac)'}</span>
          </button>
        </div>

        {/* Platform Instructions */}
        {platform === 'android' ? (
          <div className={`rounded-2xl border p-4 space-y-3 mb-4 ${boxCls}`}>
            <div className="flex items-center gap-2 text-xs font-bold">
              <Smartphone className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                {isAr
                  ? 'تعليمات التثبيت لأندرويد وسطح المكتب (Chrome / Edge)'
                  : 'Install instructions for Android & Desktop (Chrome / Edge)'}
              </span>
            </div>

            <ol className={`space-y-2.5 text-xs leading-relaxed ${mutedCls}`}>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  {isAr
                    ? 'اضغط على زر «تثبيت مباشر الآن» بالأسفل ليظهر طلب التثبيت التلقائي على هاتفك أو الكمبيوتر.'
                    : 'Click the "Install Directly Now" button below to launch the instant install prompt.'}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span className="flex-1">
                  {isAr ? (
                    <>
                      على الهاتف: إذا لم يظهر تلقائياً، افتح قائمة المتصفح{' '}
                      <MoreVertical className="w-3.5 h-3.5 inline align-text-bottom" />{' '}
                      ثم اختر <strong>«تثبيت التطبيق»</strong> أو{' '}
                      <strong>«إضافة إلى الشاشة الرئيسية»</strong>.
                    </>
                  ) : (
                    <>
                      On Android Chrome: open browser menu{' '}
                      <MoreVertical className="w-3.5 h-3.5 inline align-text-bottom" />{' '}
                      and tap <strong>Install app</strong> or{' '}
                      <strong>Add to Home screen</strong>.
                    </>
                  )}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  {isAr ? (
                    <>
                      على الكمبيوتر:{' '}
                      <Monitor className="w-3.5 h-3.5 inline align-text-bottom me-1" />
                      اضغط أيقونة التثبيت في شريط العنوان بالأعلى لتشغيل الموقع كتطبيق على سطح المكتب.
                    </>
                  ) : (
                    <>
                      On Desktop:{' '}
                      <Monitor className="w-3.5 h-3.5 inline align-text-bottom me-1" />
                      click the Install icon in the address bar to pin it to your desktop.
                    </>
                  )}
                </span>
              </li>
            </ol>
          </div>
        ) : (
          <div className={`rounded-2xl border p-4 space-y-3 mb-4 ${boxCls}`}>
            <div className="flex items-center gap-2 text-xs font-bold">
              <AppleBadgeIcon className="w-4 h-4 shrink-0" />
              <span>
                {isAr
                  ? 'تعليمات التثبيت لأجهزة أبل (Safari على آيفون / آيباد / ماك)'
                  : 'Install instructions for Apple (Safari on iPhone / iPad / Mac)'}
              </span>
            </div>

            <ol className={`space-y-2.5 text-xs leading-relaxed ${mutedCls}`}>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  {isAr
                    ? 'تأكد من فتح الرابط في متصفح Safari الأساسي (أو اضغط زر التثبيت/نسخ الرابط بالأسفل).'
                    : 'Open this page in Safari on your iPhone, iPad, or Mac.'}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  {isAr ? (
                    <>
                      اضغط على أيقونة <strong>المشاركة</strong>{' '}
                      <Share className="w-3.5 h-3.5 inline align-text-bottom text-blue-500" />{' '}
                      أسفل شاشة الآيفون (أو قائمة <strong>ملف</strong> في Mac Safari).
                    </>
                  ) : (
                    <>
                      Tap the <strong>Share</strong> icon{' '}
                      <Share className="w-3.5 h-3.5 inline align-text-bottom text-blue-500" />{' '}
                      at the bottom of Safari (or <strong>File</strong> menu on Mac).
                    </>
                  )}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  {isAr ? (
                    <>
                      اختر{' '}
                      <PlusSquare className="w-3.5 h-3.5 inline align-text-bottom me-1" />
                      <strong>«إضافة إلى الشاشة الرئيسية»</strong> (أو{' '}
                      <strong>إضافة إلى Dock</strong> على ماك) ثم اضغط{' '}
                      <strong>إضافة</strong>.
                    </>
                  ) : (
                    <>
                      Tap{' '}
                      <PlusSquare className="w-3.5 h-3.5 inline align-text-bottom me-1" />
                      <strong>Add to Home Screen</strong> (or{' '}
                      <strong>Add to Dock</strong> on Mac) and confirm <strong>Add</strong>.
                    </>
                  )}
                </span>
              </li>
            </ol>
          </div>
        )}

        {/* Direct Install Status Feedback */}
        {isInstalled || feedback === 'accepted' ? (
          <div className="mb-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isAr
                ? 'التطبيق مثبّت وجاهز على جهازك بنجاح!'
                : 'The app is already installed on your device!'}
            </span>
          </div>
        ) : feedback === 'manual' ? (
          <div className="mb-3 p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs leading-relaxed">
            {platform === 'apple'
              ? isAr
                ? 'متصفح Apple يعتمد التثبيت عبر زر المشاركة ⬆︎ ← «إضافة إلى الشاشة الرئيسية» الموضح أعلاه.'
                : 'On Apple devices, use the Safari Share button ⬆︎ → Add to Home Screen shown above.'
              : isAr
                ? 'إذا لم يفتح مربع التثبيت التلقائي في هذا التبويب، افتح قائمة المتصفح (⋮) ← «تثبيت التطبيق»، أو انسخ الرابط وافتحه مباشرة في Chrome.'
                : 'If the browser prompt did not open automatically, open the browser menu (⋮) → Install app, or copy the link to open directly in Chrome.'}
          </div>
        ) : null}

        {/* Direct Install & Copy Link Actions */}
        <div className="space-y-2">
          {!isInstalled && feedback !== 'accepted' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleDirectInstall()}
              style={platform === 'android' ? { backgroundColor: accentHex } : undefined}
              className={`w-full min-h-[46px] px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer text-white ${
                platform === 'apple' ? 'bg-slate-900 hover:bg-slate-800' : 'hover:opacity-95'
              }`}
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {busy
                  ? isAr
                    ? 'جاري التحضير للتثبيت...'
                    : 'Preparing install...'
                  : isInstallable
                    ? isAr
                      ? 'تثبيت مباشر الآن'
                      : 'Install App Directly'
                    : platform === 'apple'
                      ? isAr
                        ? 'تثبيت على أجهزة أبل (اتبع الخطوات)'
                        : 'Install on Apple (Follow Steps)'
                      : isAr
                        ? 'تثبيت مباشر الآن'
                        : 'Install Directly Now'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleCopyInstallUrl()}
            className={`w-full min-h-[42px] px-4 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              isDark
                ? 'border-zinc-700 bg-zinc-800/80 text-zinc-200 hover:bg-zinc-800'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {copiedUrl ? (
              <Check className="w-4 h-4 text-emerald-500" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>
              {copiedUrl
                ? isAr
                  ? 'تم نسخ رابط التثبيت'
                  : 'Install link copied'
                : isAr
                  ? 'نسخ رابط الصفحة للفتح والتثبيت'
                  : 'Copy page URL to install'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
