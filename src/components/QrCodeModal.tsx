import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, ShieldCheck, X } from 'lucide-react';
import { LangCode } from '../types/card';
import { UI_TEXT } from '../lib/i18n';
import { getCustomSlugUrl, getPermanentCardUrl } from '../lib/cardUtils';

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  cardId: string;
  slug: string;
  fullName: string;
  lang: LangCode;
  accentHex: string;
}

export const QrCodeModal: React.FC<QrCodeModalProps> = ({
  isOpen,
  onClose,
  cardId,
  slug,
  fullName,
  lang,
  accentHex,
}) => {
  const [pngUrl, setPngUrl] = useState<string>('');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const t = UI_TEXT[lang];
  const permanentUrl = getPermanentCardUrl(cardId);
  const customUrl = getCustomSlugUrl(slug);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    QRCode.toDataURL(permanentUrl, {
      width: 640,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setPngUrl(url);
      })
      .catch(() => {});

    QRCode.toString(permanentUrl, {
      type: 'svg',
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((svg) => {
        if (active) setSvgMarkup(svg);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [isOpen, permanentUrl]);

  if (!isOpen) return null;

  const handleDownloadPng = () => {
    if (!pngUrl) return;
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `qr-zadtoo-${slug || cardId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `qr-zadtoo-${slug || cardId}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(customUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 mb-4">
          <h3 id="qr-modal-title" className="text-lg font-bold text-slate-900">
            {t.scanQrTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-600 mb-5">{t.scanQrDesc}</p>

        <div className="flex flex-col items-center bg-slate-50 border border-slate-200 rounded-2xl p-6 mb-4">
          {pngUrl ? (
            <div
              className="p-3 bg-white rounded-2xl border-2 shadow-sm"
              style={{ borderColor: accentHex }}
            >
              <img
                src={pngUrl}
                alt={`QR Code for ${fullName}`}
                className="w-52 h-52 object-contain"
              />
            </div>
          ) : (
            <div className="w-56 h-56 rounded-2xl bg-slate-200 animate-pulse" />
          )}
          <div className="mt-4 text-center">
            <div className="text-sm font-bold text-slate-900">{fullName}</div>
            <div className="text-xs text-slate-500 font-mono-tabular mt-0.5" dir="ltr">
              QR.Zadtoo.com/{slug}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2.5 text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl p-3 mb-5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>{t.staticQrNotice}</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{t.downloadPng}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>{t.downloadSvg}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? t.copied : t.copyLink}</span>
        </button>
      </div>
    </div>
  );
};
