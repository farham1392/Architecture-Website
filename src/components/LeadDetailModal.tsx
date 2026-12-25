import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Mail, Phone, Trash2, X } from 'lucide-react';
import type { Lang } from '../data/sarengData';
import {
  BUDGET_LABELS,
  LEAD_STATUS_META,
  LEAD_STATUS_ORDER,
  MEETING_MODE_LABELS,
  PROJECT_TYPE_LABELS,
  SERVICE_TYPE_LABELS,
  TIME_WINDOW_LABELS,
  formatLeadDate,
  formatPhoneDisplay,
  type LeadRecord,
  type LeadStatus,
} from '../data/leadLabels';
import { ARCH_EASE } from './MotionPrimitives';
import { useSmoothScroll } from './SmoothScroll';

interface LeadDetailModalProps {
  lead: LeadRecord | null;
  lang: Lang;
  onClose: () => void;
  onUpdateStatus: (leadId: string, status: LeadStatus) => Promise<void>;
  onUpdateNote: (leadId: string, note: string) => Promise<boolean>;
  onDelete: (leadId: string) => Promise<boolean>;
}

export function LeadDetailModal({
  lead,
  lang,
  onClose,
  onUpdateStatus,
  onUpdateNote,
  onDelete,
}: LeadDetailModalProps) {
  const { pause, resume } = useSmoothScroll();
  const [copied, setCopied] = useState(false);
  const [draftNote, setDraftNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!lead) return;
    setDraftNote(lead.adminNote);
    setSavedNotice(false);
    setSaveError(null);
    setConfirmDelete(false);
    setDeleting(false);
    setCopied(false);
    pause();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      resume();
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [lead, onClose, pause, resume]);

  const handleCopyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleSaveNote = async () => {
    if (!lead) return;
    setSavingNote(true);
    setSaveError(null);
    setSavedNotice(false);
    const ok = await onUpdateNote(lead.id, draftNote.trim());
    setSavingNote(false);
    if (ok) {
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 1800);
    } else {
      setSaveError(
        lang === 'fa' ? 'ذخیره یادداشت انجام نشد.' : 'Could not save note.'
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!lead) return;
    setDeleting(true);
    const ok = await onDelete(lead.id);
    setDeleting(false);
    if (ok) {
      onClose();
    } else {
      setSaveError(
        lang === 'fa' ? 'حذف درخواست انجام نشد.' : 'Could not delete lead.'
      );
    }
  };

  return (
    <AnimatePresence>
      {lead && (
        <motion.div
          key="lead-detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: ARCH_EASE }}
          className="fixed inset-0 z-50 bg-dark-canvas/85 backdrop-blur-sm flex items-center justify-center p-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lead-detail-title"
          data-lenis-prevent
          onClick={onClose}
        >
          <motion.div
            key={lead.id}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.38, ease: ARCH_EASE }}
            className="bg-light-canvas border border-light-border rounded-lg shadow-2xl max-w-[42rem] w-full p-lg lg:p-xl flex flex-col gap-lg max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-md border-b border-light-border pb-md">
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm text-bronze tabular-nums">
                  {lead.refCode} · {formatLeadDate(lead.createdAt, lang)}
                </span>
                <h3 id="lead-detail-title" className="font-headline text-headline-md text-light-on-surface">
                  {lead.fullName}
                </h3>
                {lead.location && (
                  <span className="font-body text-label-sm text-light-muted">
                    {lead.location}
                  </span>
                )}
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                aria-label={lang === 'fa' ? 'بستن جزئیات' : 'Close details'}
                className="inline-flex items-center justify-center w-10 h-10 shrink-0 border border-light-border text-light-on-surface hover:border-bronze hover:text-bronze rounded-md transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </motion.button>
            </div>

            {/* Direct contact actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
              <div className="flex items-center justify-between gap-sm bg-light-surface border border-light-border rounded-md px-sm py-3">
                <a
                  href={`tel:${lead.phone}`}
                  className="inline-flex items-center gap-xs font-label text-label-lg text-light-on-surface hover:text-bronze transition-colors tabular-nums"
                  dir="ltr"
                >
                  <Phone className="w-4 h-4 text-bronze shrink-0" aria-hidden="true" />
                  <span>{formatPhoneDisplay(lead.phone)}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyPhone(lead.phone)}
                  aria-label={lang === 'fa' ? 'کپی شماره تماس' : 'Copy phone number'}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-light-border text-light-muted hover:text-bronze hover:border-bronze/60 transition-colors"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-success" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              <a
                href={`mailto:${lead.email}`}
                className="flex items-center gap-xs bg-light-surface border border-light-border hover:border-bronze/60 rounded-md px-sm py-3 font-body text-label-sm text-light-on-surface hover:text-bronze transition-colors truncate"
                dir="ltr"
              >
                <Mail className="w-4 h-4 text-bronze shrink-0" aria-hidden="true" />
                <span className="truncate">{lead.email}</span>
              </a>
            </div>

            {/* Status switcher */}
            <div className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-light-muted">
                {lang === 'fa' ? 'وضعیت پیگیری' : 'Follow-Up Status'}
              </span>
              <div className="flex flex-wrap gap-xs" role="group" aria-label={lang === 'fa' ? 'تغییر وضعیت' : 'Change status'}>
                {LEAD_STATUS_ORDER.map((statusKey) => {
                  const meta = LEAD_STATUS_META[statusKey];
                  const active = lead.status === statusKey;
                  return (
                    <button
                      key={statusKey}
                      type="button"
                      onClick={() => void onUpdateStatus(lead.id, statusKey)}
                      aria-pressed={active}
                      className={`px-md py-2 rounded-md border font-label text-label-sm whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-bronze text-light-on-primary border-bronze'
                          : 'bg-light-canvas text-light-on-surface border-light-border hover:border-bronze/70 hover:text-bronze'
                      }`}
                    >
                      {meta.label[lang]}
                    </button>
                  );
                })}
              </div>
              {lead.lastContactedAt && (
                <p className="font-body text-label-sm text-light-muted tabular-nums pt-1">
                  {lang === 'fa'
                    ? `آخرین به‌روزرسانی تماس: ${formatLeadDate(lead.lastContactedAt, 'fa')}`
                    : `Last contact update: ${formatLeadDate(lead.lastContactedAt, 'en')}`}
                </p>
              )}
            </div>

            {/* Specs summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-md border-t border-b border-light-border py-md">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-muted">
                  {lang === 'fa' ? 'نوع پروژه' : 'Project Type'}
                </span>
                <span className="font-body text-label-lg text-light-on-surface">
                  {PROJECT_TYPE_LABELS[lead.projectType][lang]}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-muted">
                  {lang === 'fa' ? 'خدمت' : 'Service'}
                </span>
                <span className="font-body text-label-lg text-light-on-surface">
                  {SERVICE_TYPE_LABELS[lead.serviceType][lang]}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-muted">
                  {lang === 'fa' ? 'متراژ' : 'Area'}
                </span>
                <span className="font-body text-label-lg text-light-on-surface tabular-nums">
                  {lead.area ? `${lead.area} ${lang === 'fa' ? 'مترمربع' : 'm²'}` : '—'}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-muted">
                  {lang === 'fa' ? 'شیوه جلسه' : 'Meeting Mode'}
                </span>
                <span className="font-body text-label-lg text-light-on-surface">
                  {MEETING_MODE_LABELS[lead.meetingMode][lang]}
                </span>
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-muted">
                  {lang === 'fa' ? 'بودجه اعلام‌شده' : 'Estimated Budget'}
                </span>
                <span className="font-body text-body-md text-light-on-surface tabular-nums">
                  {(BUDGET_LABELS[lead.budget] ?? BUDGET_LABELS[''])[lang]}
                </span>
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-muted">
                  {lang === 'fa' ? 'زمان پیشنهادی' : 'Preferred Window'}
                </span>
                <span className="font-body text-body-md text-light-on-surface tabular-nums">
                  {TIME_WINDOW_LABELS[lead.preferredTime][lang]}
                </span>
              </div>
            </div>

            {/* Client note */}
            {lead.notes && (
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm text-light-muted">
                  {lang === 'fa' ? 'توضیحات متقاضی' : 'Client Brief'}
                </span>
                <p className="font-body text-body-md text-light-on-surface text-pretty bg-light-surface/60 border border-light-border rounded-md p-sm whitespace-pre-wrap">
                  {lead.notes}
                </p>
              </div>
            )}

            {/* Admin note */}
            <div className="flex flex-col gap-xs">
              <label htmlFor="admin-follow-note" className="font-label text-label-sm text-light-muted">
                {lang === 'fa' ? 'یادداشت داخلی پیگیری' : 'Internal Follow-Up Note'}
              </label>
              <textarea
                id="admin-follow-note"
                rows={3}
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                placeholder={
                  lang === 'fa'
                    ? 'خلاصه تماس، مدارک دریافت‌شده یا زمان پیگیری بعدی...'
                    : 'Summary of call, received documents, or next follow-up date...'
                }
                className="w-full bg-light-surface/60 border border-light-border focus:border-bronze focus:outline-none focus:ring-1 focus:ring-bronze rounded-md px-sm py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-muted/70 transition-colors"
              />
              <div className="flex flex-wrap items-center justify-between gap-sm pt-xs">
                <div className="flex items-center gap-xs">
                  {confirmDelete ? (
                    <>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => void handleConfirmDelete()}
                        className="px-sm py-2 rounded-md bg-error text-white font-label text-label-sm hover:opacity-90 transition-opacity disabled:opacity-60"
                      >
                        {deleting
                          ? lang === 'fa'
                            ? 'در حال حذف...'
                            : 'Deleting...'
                          : lang === 'fa'
                          ? 'تایید حذف'
                          : 'Confirm Delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-sm py-2 rounded-md border border-light-border text-light-muted hover:text-light-on-surface font-label text-label-sm"
                      >
                        {lang === 'fa' ? 'انصراف' : 'Cancel'}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex items-center gap-xs font-label text-label-sm text-light-muted hover:text-error transition-colors py-2"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>{lang === 'fa' ? 'حذف درخواست' : 'Delete Lead'}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-sm">
                  {saveError ? (
                    <span className="font-label text-label-sm text-error">{saveError}</span>
                  ) : savedNotice ? (
                    <span className="font-label text-label-sm text-success">
                      {lang === 'fa' ? 'یادداشت ذخیره شد.' : 'Note saved.'}
                    </span>
                  ) : null}
                  <motion.button
                    type="button"
                    disabled={savingNote}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => void handleSaveNote()}
                    className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-bronze-hover disabled:opacity-60 transition-colors px-md py-2 rounded-md font-label text-label-lg whitespace-nowrap"
                  >
                    {savingNote
                      ? lang === 'fa'
                        ? 'در حال ذخیره...'
                        : 'Saving...'
                      : lang === 'fa'
                      ? 'ذخیره یادداشت'
                      : 'Save Note'}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
