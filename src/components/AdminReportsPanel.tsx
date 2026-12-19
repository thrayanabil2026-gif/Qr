import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Flag,
  RefreshCw,
  StickyNote,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  BusinessCard,
  CardReport,
  LangCode,
  ReportStatus,
  VALIDATION_LIMITS,
} from '../types/card';
import { UI_TEXT } from '../lib/i18n';
import { getReportReasonLabel } from './ReportCardModal';

type ReportFilter = 'all' | 'open' | 'action_taken' | 'dismissed';

interface AdminReportsPanelProps {
  reports: CardReport[];
  adminCards: BusinessCard[];
  loading: boolean;
  lang: LangCode;
  onRefresh: () => void;
  onUpdateStatus: (
    reportId: string,
    status: ReportStatus,
    adminNote?: string
  ) => Promise<void>;
  onDeleteReport: (reportId: string) => Promise<void>;
  onHideOrShowCard: (card: BusinessCard, report: CardReport) => Promise<void>;
  onDeleteReportedCard: (card: BusinessCard, report: CardReport) => Promise<void>;
  onViewCard: (slug: string) => void;
}

function formatReportDate(value: unknown, lang: LangCode): string {
  try {
    let ms: number | null = null;
    if (value && typeof value === 'object') {
      const obj = value as { toMillis?: () => number; seconds?: number };
      if (typeof obj.toMillis === 'function') ms = obj.toMillis();
      else if (typeof obj.seconds === 'number') ms = obj.seconds * 1000;
    } else if (typeof value === 'number') {
      ms = value;
    } else if (typeof value === 'string') {
      const parsed = Date.parse(value);
      if (!Number.isNaN(parsed)) ms = parsed;
    }
    if (ms === null) return '';
    return new Date(ms).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return '';
  }
}

export const AdminReportsPanel: React.FC<AdminReportsPanelProps> = ({
  reports,
  adminCards,
  loading,
  lang,
  onRefresh,
  onUpdateStatus,
  onDeleteReport,
  onHideOrShowCard,
  onDeleteReportedCard,
  onViewCard,
}) => {
  const t = UI_TEXT[lang];
  const [filter, setFilter] = useState<ReportFilter>('open');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteCardReportId, setConfirmDeleteCardReportId] = useState<string | null>(null);

  const openCount = reports.filter((r) => r.status === 'open').length;
  const actionCount = reports.filter((r) => r.status === 'action_taken').length;
  const dismissedCount = reports.filter((r) => r.status === 'dismissed').length;

  const filteredReports = reports.filter((r) => {
    if (filter === 'all') return true;
    return r.status === filter;
  });

  const cardsById = new Map<string, BusinessCard>();
  adminCards.forEach((c) => cardsById.set(c.id, c));

  const getNoteValue = (report: CardReport) =>
    noteDrafts[report.id] !== undefined ? noteDrafts[report.id] : report.adminNote || '';

  const handleSaveNote = async (report: CardReport) => {
    setSavingNoteId(report.id);
    try {
      await onUpdateStatus(report.id, report.status, getNoteValue(report));
      setSavedNoteId(report.id);
      setTimeout(() => {
        setSavedNoteId((prev) => (prev === report.id ? null : prev));
      }, 2000);
    } finally {
      setSavingNoteId(null);
    }
  };

  const handleStatusChange = async (report: CardReport, nextStatus: ReportStatus) => {
    setBusyId(report.id);
    try {
      const draft = noteDrafts[report.id];
      await onUpdateStatus(report.id, nextStatus, draft !== undefined ? draft : undefined);
    } finally {
      setBusyId(null);
    }
  };

  const renderStatusBadge = (status: ReportStatus) => {
    switch (status) {
      case 'open':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold">
            <Flag className="w-3 h-3" />
            <span>{t.reportStatusOpen}</span>
          </span>
        );
      case 'reviewed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
            <span>{t.reportStatusReviewed}</span>
          </span>
        );
      case 'action_taken':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
            <CheckCircle2 className="w-3 h-3" />
            <span>{t.reportStatusActionTaken}</span>
          </span>
        );
      case 'dismissed':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-bold">
            <XCircle className="w-3 h-3" />
            <span>{t.reportStatusDismissed}</span>
          </span>
        );
    }
  };

  const tabs: { id: ReportFilter; label: string; count: number }[] = [
    { id: 'open', label: t.reportFilterOpen, count: openCount },
    { id: 'all', label: t.reportFilterAll, count: reports.length },
    { id: 'action_taken', label: t.reportFilterActionTaken, count: actionCount },
    { id: 'dismissed', label: t.reportFilterDismissed, count: dismissedCount },
  ];

  return (
    <div id="admin-reports-section" className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <span
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              openCount > 0 ? 'bg-rose-500 text-white' : 'bg-slate-900 text-white'
            }`}
          >
            <Flag className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 flex-wrap">
              <span>{t.adminReportsTitle}</span>
              {openCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-rose-600 text-white text-xs font-extrabold tabular-nums">
                  {openCount}
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.adminReportsSubtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="min-h-[38px] px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{lang === 'ar' ? 'تحديث' : 'Refresh'}</span>
        </button>
      </div>

      {/* Filter Segmented Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mb-4 border-b border-slate-100">
        {tabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                active
                  ? tab.id === 'open' && tab.count > 0
                    ? 'border-rose-600 text-rose-700'
                    : 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              <span className="tabular-nums opacity-75">({tab.count})</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-3">
          <div className="h-24 rounded-2xl bg-slate-100 animate-pulse" />
          <div className="h-24 rounded-2xl bg-slate-100 animate-pulse" />
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="py-8 text-center text-sm text-slate-500">{t.adminNoReports}</div>
      ) : (
        <div className="space-y-3.5">
          {filteredReports.map((report) => {
            const targetCard = cardsById.get(report.cardId);
            const isBusy = busyId === report.id;
            const dateStr = formatReportDate(report.createdAt, lang);
            const isConfirmingCardDelete = confirmDeleteCardReportId === report.id;

            return (
              <div
                key={report.id}
                className={`rounded-2xl border p-4 space-y-3 ${
                  report.status === 'open'
                    ? 'border-rose-200 bg-rose-50/25'
                    : 'border-slate-200 bg-slate-50/40'
                }`}
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {renderStatusBadge(report.status)}
                      <span className="text-xs font-bold text-slate-800">
                        {getReportReasonLabel(report.reason, lang)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="font-bold text-slate-900">{report.cardName}</span>
                      <span className="font-mono-tabular text-slate-500" dir="ltr">
                        /{report.cardSlug}
                      </span>
                      {!targetCard && (
                        <span className="px-2 py-0.5 rounded-md bg-slate-200 text-slate-700 text-[11px] font-semibold">
                          {t.reportCardRemovedBadge}
                        </span>
                      )}
                      {targetCard && !targetCard.isPublished && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-semibold">
                          {t.statusHidden}
                        </span>
                      )}
                      {dateStr && <span className="text-slate-400">· {dateStr}</span>}
                    </div>
                  </div>

                  {targetCard && (
                    <button
                      type="button"
                      onClick={() => onViewCard(targetCard.slug)}
                      className="min-h-[36px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{t.viewCard}</span>
                    </button>
                  )}
                </div>

                {/* Reporter details */}
                {report.details && (
                  <p className="text-xs sm:text-sm text-slate-800 leading-relaxed bg-white border border-slate-200/80 rounded-xl p-3 whitespace-pre-wrap">
                    {report.details}
                  </p>
                )}

                {report.reporterContact && (
                  <div className="text-xs text-slate-600 flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold">{t.reportReporterContactLabel}:</span>
                    <span className="font-mono-tabular text-slate-900 select-all" dir="ltr">
                      {report.reporterContact}
                    </span>
                  </div>
                )}

                {/* Admin Note Editor */}
                <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center pt-1">
                  <div className="relative flex-1">
                    <StickyNote className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
                    <input
                      type="text"
                      value={getNoteValue(report)}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [report.id]: e.target.value }))
                      }
                      maxLength={VALIDATION_LIMITS.REPORT_ADMIN_NOTE_MAX}
                      placeholder={t.reportAdminNotePlaceholder}
                      aria-label={t.reportAdminNoteLabel}
                      className="w-full ps-8 pe-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 outline-none focus:border-slate-900"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={savingNoteId === report.id}
                    onClick={() => void handleSaveNote(report)}
                    className="min-h-[36px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    {savedNoteId === report.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{t.noteSavedLabel}</span>
                      </>
                    ) : (
                      <span>{savingNoteId === report.id ? t.saving : t.saveNoteBtn}</span>
                    )}
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70">
                  {targetCard && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={async () => {
                        setBusyId(report.id);
                        try {
                          await onHideOrShowCard(targetCard, report);
                        } finally {
                          setBusyId(null);
                        }
                      }}
                      className={`min-h-[36px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                        targetCard.isPublished
                          ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      {targetCard.isPublished ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>{t.reportHideCardBtn}</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t.reportShowCardBtn}</span>
                        </>
                      )}
                    </button>
                  )}

                  {targetCard && !isConfirmingCardDelete && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmDeleteCardReportId(report.id)}
                      className="min-h-[36px] px-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t.reportDeleteCardBtn}</span>
                    </button>
                  )}

                  {targetCard && isConfirmingCardDelete && (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={async () => {
                          setBusyId(report.id);
                          try {
                            await onDeleteReportedCard(targetCard, report);
                            setConfirmDeleteCardReportId(null);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="min-h-[36px] px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.reportConfirmDeleteCardBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteCardReportId(null)}
                        className="min-h-[36px] px-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        {t.cancel}
                      </button>
                    </>
                  )}

                  {report.status !== 'action_taken' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleStatusChange(report, 'action_taken')}
                      className="min-h-[36px] px-3 rounded-xl border border-emerald-200 bg-white hover:bg-emerald-50 text-emerald-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t.reportMarkActionBtn}</span>
                    </button>
                  )}

                  {report.status !== 'dismissed' ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleStatusChange(report, 'dismissed')}
                      className="min-h-[36px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{t.reportDismissBtn}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleStatusChange(report, 'open')}
                      className="min-h-[36px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>{t.reportReopenBtn}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={async () => {
                      setBusyId(report.id);
                      try {
                        await onDeleteReport(report.id);
                      } finally {
                        setBusyId(null);
                      }
                    }}
                    title={t.reportDeleteBtn}
                    aria-label={t.reportDeleteBtn}
                    className="min-h-[36px] min-w-[36px] ms-auto flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 cursor-pointer disabled:opacity-60"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
