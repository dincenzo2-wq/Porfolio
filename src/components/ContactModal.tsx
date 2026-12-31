import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, Check, Copy, Mail, MessageCircle, RotateCcw, Send, X } from 'lucide-react';
import type {
  ContactPrefill,
  InquiryFormErrors,
  InquiryFormInput,
  SiteProfileData,
} from '../types/portfolio';
import { validateInquiryForm } from '../utils/portfolioLogic';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: SiteProfileData;
  prefill?: ContactPrefill | null;
}

type FormStatus = 'idle' | 'ready' | 'error';
type CopyState = 'idle' | 'copied' | 'chat-copied' | 'error';

const DRAFT_STORAGE_KEY = 'dinco_brief_draft_v1';

const INITIAL_FORM: InquiryFormInput = {
  name: '',
  agencyOrBrand: '',
  email: '',
  projectType: 'TVC',
  timeline: '',
  brief: '',
};

function isUsableValue(value?: string): boolean {
  const v = (value || '').trim();
  return Boolean(v) && !v.includes('[');
}

function loadSavedDraft(): InquiryFormInput {
  if (typeof window === 'undefined') return INITIAL_FORM;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return INITIAL_FORM;
    const parsed = JSON.parse(raw) as Partial<InquiryFormInput>;
    return { ...INITIAL_FORM, ...parsed };
  } catch {
    return INITIAL_FORM;
  }
}

function buildBriefBody(form: InquiryFormInput): string {
  const lines = [
    `Tên: ${form.name.trim()}`,
    form.agencyOrBrand.trim() ? `Agency / Thương hiệu: ${form.agencyOrBrand.trim()}` : null,
    `Email: ${form.email.trim()}`,
    `Định dạng dự án: ${form.projectType}`,
    form.timeline.trim() ? `Timeline dự kiến: ${form.timeline.trim()}` : null,
    '',
    'Brief:',
    form.brief.trim(),
  ].filter((line): line is string => line !== null);
  return lines.join('\n');
}

export function ContactModal({ isOpen, onClose, profile, prefill }: ContactModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const firstInputRef = useRef<HTMLInputElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const [form, setForm] = useState<InquiryFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<InquiryFormErrors>({});
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [readyRecord, setReadyRecord] = useState<InquiryFormInput | null>(null);
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [confirmClear, setConfirmClear] = useState(false);

  const recipientEmail = (profile?.email || '').trim();

  const zaloRaw = (profile?.zalo || profile?.phone || '').trim();
  const zaloDigits = zaloRaw.replace(/\D/g, '');
  const zaloHref = zaloDigits.length >= 8 ? `https://zalo.me/${zaloDigits}` : undefined;

  const telegram = isUsableValue(profile?.telegram) ? (profile?.telegram || '').trim() : undefined;
  const telegramHref = telegram
    ? `https://t.me/${telegram.replace(/^@/, '')}`
    : undefined;

  // Hydrate saved draft on open (never silently wipe work on accidental close).
  useEffect(() => {
    if (!isOpen) return;
    setStatus('idle');
    setErrors({});
    setErrorMessage('');
    setReadyRecord(null);
    setCopyState('idle');
    setConfirmClear(false);

    const saved = loadSavedDraft();
    let mergedBrief = saved.brief;
    if (prefill?.brief?.trim()) {
      const incoming = prefill.brief.trim();
      const existing = saved.brief.trim();
      if (!existing) {
        mergedBrief = prefill.brief;
      } else if (!existing.includes(incoming)) {
        mergedBrief = `${incoming}\n\n${existing}`;
      }
    }
    setForm({
      ...saved,
      ...(prefill?.projectType ? { projectType: prefill.projectType } : {}),
      ...(prefill?.agencyOrBrand ? { agencyOrBrand: prefill.agencyOrBrand } : {}),
      brief: mergedBrief,
    });
  }, [isOpen, prefill]);

  // Persist draft edits to localStorage so backgrounded mobile tabs keep the draft.
  useEffect(() => {
    if (!isOpen) return;
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(form));
    } catch {
      // ignore storage quota errors
    }
  }, [form, isOpen]);

  // Scroll lock, focus trap, Escape close, and trigger focus restoration.
  useEffect(() => {
    if (!isOpen) return;
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      firstInputRef.current?.focus();
    }, 0);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
      prevFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  const briefText = useMemo(
    () => (readyRecord ? buildBriefBody(readyRecord) : ''),
    [readyRecord]
  );
  const subject = readyRecord
    ? `Brief dự án ${readyRecord.projectType} — ${readyRecord.name.trim()}`
    : '';
  const safeRecipient = recipientEmail.replace(/\s+/g, '');
  const mailtoHref = `mailto:${safeRecipient}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(briefText)}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateInquiryForm(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setStatus('error');
      setErrorMessage('Vui lòng kiểm tra lại các trường bắt buộc trước khi tiếp tục.');
      // Focus the first invalid field so mobile users see the error immediately.
      const order: Array<[keyof InquiryFormErrors, string]> = [
        ['name', 'contact-name'],
        ['email', 'contact-email'],
        ['brief', 'contact-brief'],
      ];
      const firstInvalid = order.find(([key]) => Boolean(validationErrors[key]));
      if (firstInvalid) {
        window.requestAnimationFrame(() => {
          document.getElementById(firstInvalid[1])?.focus();
        });
      }
      return;
    }

    setErrorMessage('');
    setReadyRecord({ ...form });
    setCopyState('idle');
    setConfirmClear(false);
    setStatus('ready');
  };

  const handleCopyBrief = async (mode: 'manual' | 'chat' = 'manual'): Promise<boolean> => {
    if (!briefText) return false;
    try {
      await navigator.clipboard.writeText(briefText);
      setCopyState(mode === 'chat' ? 'chat-copied' : 'copied');
      return true;
    } catch {
      setCopyState('error');
      return false;
    }
  };

  const handleChatHandoff = (href: string) => async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const ok = await handleCopyBrief('chat');
    if (ok) {
      window.open(href, '_blank', 'noopener,noreferrer');
    }
  };

  const handleClearDraft = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setForm(INITIAL_FORM);
    setErrors({});
    setErrorMessage('');
    setReadyRecord(null);
    setCopyState('idle');
    setConfirmClear(false);
    setStatus('idle');
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const hasDraftContent = Boolean(
    form.name.trim() || form.agencyOrBrand.trim() || form.email.trim() || form.timeline.trim() || form.brief.trim()
  );

  const fieldClass = 'field';

  const labelClass = 'type-small block font-medium text-[var(--app-text-2)]';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="contact-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[var(--app-bg)]/75 px-4 pb-[calc(16px+var(--safe-bottom))] pt-[calc(16px+var(--safe-top))] backdrop-blur-md sm:items-center sm:p-6"
        >
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, y: 8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="my-auto w-full max-w-xl space-y-6 rounded-[12px] border border-[var(--app-border)] bg-[var(--app-surface)] p-5 text-[var(--app-text)] shadow-[0_28px_80px_rgba(0,0,0,0.65)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--app-border)] pb-4">
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="type-title text-[var(--app-text)]"
                >
                  Gửi brief dự án
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng hộp thoại liên hệ"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--app-border)] text-[var(--app-text-2)] transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-[18px] w-[18px]" />
              </button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {status === 'ready' && readyRecord ? (
                <motion.div
                  key="contact-ready"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-4 py-1"
                  data-testid="inquiry-confirmation"
                >
                <h3 className="type-subtitle text-[var(--app-text)]">
                  Chọn kênh để gửi brief
                </h3>

                <p className="type-body text-[var(--app-text-2)]">
                  Brief chưa tự động gửi đi. Bạn hãy bấm sao chép hoặc mở trực tiếp{' '}
                  {[
                    zaloHref ? 'Zalo' : null,
                    telegramHref ? 'Telegram' : null,
                    recipientEmail ? `email (${recipientEmail})` : null,
                  ]
                    .filter(Boolean)
                    .join(', ') || 'kênh liên hệ phù hợp'}{' '}
                  để gửi.
                </p>

                <pre className="type-small max-h-44 overflow-y-auto whitespace-pre-wrap rounded-[14px] border border-[var(--app-border)] bg-[var(--app-bg)]/45 p-4 text-[var(--app-text-2)]">
                  {briefText}
                </pre>

                <div aria-live="polite" className="type-small min-h-[1.25rem]">
                  {copyState === 'copied' && (
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--app-success)]">
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Đã sao chép nội dung brief
                    </span>
                  )}
                  {copyState === 'chat-copied' && (
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--app-success)]">
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Đã sao chép brief — dán vào khung chat để gửi
                    </span>
                  )}
                  {copyState === 'error' && (
                    <span className="font-medium text-[var(--app-danger)]">
                      Trình duyệt không cho sao chép tự động — hãy bôi đen khung brief để sao chép thủ công
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleCopyBrief('manual')}
                    className="btn-primary"
                  >
                    <span>{copyState === 'copied' ? 'Đã sao chép' : 'Sao chép brief'}</span>
                    {copyState === 'copied' ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>

                  {zaloHref && (
                    <a
                      href={zaloHref}
                      target="_blank"
                      rel="noreferrer"
                      onClick={handleChatHandoff(zaloHref)}
                      className="btn-secondary"
                    >
                      <span>Nhắn Zalo</span>
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}

                  {telegramHref && (
                    <a
                      href={telegramHref}
                      target="_blank"
                      rel="noreferrer"
                      onClick={handleChatHandoff(telegramHref)}
                      className="btn-secondary"
                    >
                      <span>Telegram</span>
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}

                  {recipientEmail && (
                    <a href={mailtoHref} className="btn-secondary">
                      <span>Mở Email</span>
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[var(--app-border)] pt-4">
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="type-small inline-flex min-h-[44px] cursor-pointer items-center font-medium text-[var(--app-text-2)] transition-colors hover:text-[var(--app-text)]"
                  >
                    Chỉnh sửa lại
                  </button>
                  <button
                    type="button"
                    onClick={handleClearDraft}
                    className="type-small inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-[var(--app-text-3)] transition-colors hover:text-[var(--app-text)]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Xóa nháp
                  </button>
                </div>
                </motion.div>
              ) : (
                <motion.form
                  key="contact-form"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-4"
                >
                {Object.values(errors).some(Boolean) && errorMessage && (
                  <div
                    role="alert"
                    className="type-small flex items-start gap-2.5 rounded-lg border border-[rgba(200,30,30,0.35)] bg-[rgba(200,30,30,0.08)] p-3 text-[var(--app-danger)]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className={labelClass}>
                      Tên của bạn *
                    </label>
                    <input
                      ref={firstInputRef}
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      value={form.name}
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: undefined });
                        if (status === 'error') setStatus('idle');
                      }}
                      placeholder="Nguyễn Minh Anh"
                      className={fieldClass}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        className="type-small text-[var(--app-danger)]"
                        role="alert"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-agency" className={labelClass}>
                      Agency / Thương hiệu
                    </label>
                    <input
                      id="contact-agency"
                      type="text"
                      autoComplete="organization"
                      value={form.agencyOrBrand}
                      onChange={(e) => setForm({ ...form, agencyOrBrand: e.target.value })}
                      placeholder="Công ty hoặc nhãn hàng"
                      className={fieldClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className={labelClass}>
                      Email liên hệ *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      value={form.email}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: undefined });
                        if (status === 'error') setStatus('idle');
                      }}
                      placeholder="producer@agency.vn"
                      className={fieldClass}
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        className="type-small text-[var(--app-danger)]"
                        role="alert"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-type" className={labelClass}>
                      Định dạng dự án
                    </label>
                    <select
                      id="contact-type"
                      value={form.projectType}
                      onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                      className={fieldClass}
                    >
                      <option value="TVC">TVC / Quảng cáo</option>
                      <option value="Social 9:16">Video ngắn 9:16</option>
                      <option value="Event Recap">Recap sự kiện</option>
                      <option value="Wedding">Phim cưới</option>
                      <option value="Motion">Motion graphics</option>
                      <option value="Cá Nhân">Dự án cá nhân</option>
                      <option value="Chỉnh màu">Chỉnh màu</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-timeline" className={labelClass}>
                    Thời gian / Deadline mong muốn
                  </label>
                  <input
                    id="contact-timeline"
                    type="text"
                    value={form.timeline}
                    onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                    placeholder="VD: Quay 15/01, bản nháp 48h"
                    className={fieldClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-brief" className={labelClass}>
                    Mô tả brief dự án &amp; link tham khảo *
                  </label>
                  <textarea
                    id="contact-brief"
                    rows={4}
                    aria-invalid={Boolean(errors.brief)}
                    aria-describedby={errors.brief ? 'contact-brief-error' : undefined}
                    value={form.brief}
                    onChange={(e) => {
                      setForm({ ...form, brief: e.target.value });
                      if (errors.brief) setErrors({ ...errors, brief: undefined });
                      if (status === 'error') setStatus('idle');
                    }}
                    placeholder="Ý tưởng, thời lượng, link tham khảo"
                    className="field"
                  />
                  {errors.brief && (
                    <p
                      id="contact-brief-error"
                      className="type-small text-[var(--app-danger)]"
                      role="alert"
                    >
                      {errors.brief}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--app-border)] pt-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="type-small inline-flex min-h-[44px] cursor-pointer items-center rounded-full px-4 text-[var(--app-text-2)] transition-colors hover:text-[var(--app-text)]"
                    >
                      Đóng
                    </button>
                    {hasDraftContent && (
                      confirmClear ? (
                        <span className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleClearDraft}
                            className="type-small inline-flex min-h-[44px] cursor-pointer items-center px-2 font-medium text-[var(--app-danger)]"
                          >
                            Xác nhận xóa
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmClear(false)}
                            className="type-small inline-flex min-h-[44px] cursor-pointer items-center px-2 text-[var(--app-text-3)]"
                          >
                            Hủy
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleClearDraft}
                          className="type-small inline-flex min-h-[44px] cursor-pointer items-center px-2 text-[var(--app-text-3)] transition-colors hover:text-[var(--app-text)]"
                        >
                          Xóa nháp
                        </button>
                      )
                    )}
                  </div>

                  <button type="submit" className="btn-primary">
                    <span>Tạo brief để gửi</span>
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
