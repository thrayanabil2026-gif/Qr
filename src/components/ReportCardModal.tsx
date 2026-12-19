import React, { useState } from 'react';
import { Check, Flag, ShieldAlert, X } from 'lucide-react';
import {
  BusinessCard,
  LangCode,
  ReportReason,
  VALIDATION_LIMITS,
} from '../types/card';
import { UI_TEXT } from '../lib/i18n';
import { submitCardReport } from '../lib/cardService';

interface ReportCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: BusinessCard;
  lang: LangCode;
  isDark?: boolean;
  isDemo?: boolean;
}

const REPORT_REASONS: ReportReason[] = [
  'impersonation',
  'fraud',
  'spam',
  'inappropriate',
  'wrong_info',
  'other',
];

export function getReportReasonLabel(reason: ReportReason, lang: LangCode): string {
  const t = UI_TEXT[lang];
  switch (reason) {
    case 'impersonation':
      return t.reportReasonImpersonation;
    case 'fraud':
      return t.reportReasonFraud;
    case 'spam':
      return t.reportReasonSpam;
    case 'inappropriate':
      return t.reportReasonInappropriate;
    case 'wrong_info':
      return t.reportReasonWrongInfo;
    case 'other':
      return t.reportReasonOther;
  }
}

export const ReportCardModal: React.FC<ReportCardModalProps> = ({
  isOpen,
  onClose,
  card,
  lang,
  isDark = false,
  isDemo = false,
}) => {
  const t = UI_TEXT[lang];
  const [reason, setReason] = useState<ReportReason>('impersonation');
  const [details, setDetails] = useState('');
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const displayName =
    lang === 'en' && card.fullNameEn?.trim() ? card.fullNameEn : card.fullName;

  const handleClose = () => {
    setError('');
    if (sent) {
      setSent(false);
      setDetails('');
      setContact('');
      setReason('impersonation');
    }
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      setError(t.reportDemoNotice);
      return;
    }
    setBusy(true);
    setError('');
    try {
      await submitCardReport({
        cardId: card.id,
        cardSlug: card.slug,
        cardName: card.fullName || card.slug,
        reason,
        details: details.trim() || undefined,
        reporterContact: contact.trim() || undefined,
      });
      setSent(true);
    } catch {
      setError(t.reportErrorMsg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm sm:p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-card-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border p-5 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto ${
          isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'
        }`}
      >
        <div
          className={`sm:hidden w-10 h-1.5 rounded-full mx-auto mb-4 ${
            isDark ? 'bg-zinc-700' : 'bg-slate-300'
          }`}
        />

        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
              <Flag className="w-4 h-4" />
            </span>
            <h3
              id="report-card-title"
              className={`text-base font-bold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}
            >
              {t.reportModalTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.close}
            className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl cursor-pointer ${
              isDark ? 'text-zinc-400 hover:bg-zinc-800' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className={`text-xs leading-relaxed mb-3.5 ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
          {t.reportModalSubtitle}
        </p>

        {/* Target card summary */}
        <div
          className={`mb-4 px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 text-xs ${
            isDark ? 'border-zinc-800 bg-zinc-950/70' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <span className={`font-bold truncate ${isDark ? 'text-zinc-100' : 'text-slate-900'}`}>
            {displayName}
          </span>
          <span className={`font-mono-tabular shrink-0 ${isDark ? 'text-zinc-400' : 'text-slate-500'}`} dir="ltr">
            /{card.slug}
          </span>
        </div>

        {sent ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-semibold flex items-start gap-2.5 leading-relaxed">
              <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{t.reportSentSuccess}</span>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-start">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <fieldset className="space-y-2">
              <legend
                className={`block text-xs font-bold mb-1.5 ${
                  isDark ? 'text-zinc-200' : 'text-slate-800'
                }`}
              >
                {t.reportReasonLabel}
              </legend>
              <div className="space-y-1.5">
                {REPORT_REASONS.map((item) => {
                  const selected = reason === item;
                  return (
                    <label
                      key={item}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
                        selected
                          ? isDark
                            ? 'border-rose-500 bg-rose-950/35 text-rose-200'
                            : 'border-rose-500 bg-rose-50 text-rose-950'
                          : isDark
                            ? 'border-zinc-800 bg-zinc-950/40 text-zinc-200 hover:border-zinc-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="report-reason"
                        value={item}
                        checked={selected}
                        onChange={() => setReason(item)}
                        className="accent-rose-600 shrink-0"
                      />
                      <span>{getReportReasonLabel(item, lang)}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="report-details"
                  className={`text-xs font-semibold ${isDark ? 'text-zinc-200' : 'text-slate-800'}`}
                >
                  {t.reportDetailsLabel}
                </label>
                <span className={`text-[11px] tabular-nums ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
                  {details.length}/{VALIDATION_LIMITS.REPORT_DETAILS_MAX}
                </span>
              </div>
              <textarea
                id="report-details"
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                maxLength={VALIDATION_LIMITS.REPORT_DETAILS_MAX}
                placeholder={t.reportDetailsPlaceholder}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none resize-none ${
                  isDark
                    ? 'bg-zinc-950 border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:border-rose-500'
                    : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-rose-500'
                }`}
              />
            </div>

            <div>
              <label
                htmlFor="report-contact"
                className={`block text-xs font-semibold mb-1 ${
                  isDark ? 'text-zinc-200' : 'text-slate-800'
                }`}
              >
                {t.reportContactLabel}
              </label>
              <input
                id="report-contact"
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                maxLength={VALIDATION_LIMITS.REPORT_CONTACT_MAX}
                placeholder={t.reportContactPlaceholder}
                dir="ltr"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono-tabular outline-none ${
                  isDark
                    ? 'bg-zinc-950 border-zinc-700 text-zinc-100 placeholder:text-zinc-500 focus:border-rose-500'
                    : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-rose-500'
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Flag className="w-4 h-4 shrink-0" />
              <span>{busy ? t.saving : t.submitReportBtn}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
