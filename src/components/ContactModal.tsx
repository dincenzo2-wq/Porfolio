import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, Check, Loader2, X } from 'lucide-react';
import type { InquiryFormErrors, InquiryFormInput } from '../types/portfolio';
import { validateInquiryForm } from '../utils/portfolioLogic';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type FormStatus = 'idle' | 'submitting' | 'success' | 'error';

const INITIAL_FORM: InquiryFormInput = {
  name: '',
  agencyOrBrand: '',
  email: '',
  projectType: 'TVC',
  timeline: 'Trong tuần này (24–48h)',
  brief: '',
};

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const [form, setForm] = useState<InquiryFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<InquiryFormErrors>({});
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [submittedRecord, setSubmittedRecord] = useState<InquiryFormInput | null>(null);

  // Lock background scroll & handle Escape
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && status !== 'submitting') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose, status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateInquiryForm(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setStatus('error');
      setErrorMessage('Vui lòng kiểm tra lại các trường bắt buộc trước khi gửi.');
      return;
    }

    setStatus('submitting');
    setErrorMessage('');

    try {
      await new Promise((resolve) => setTimeout(resolve, 260));
      setSubmittedRecord({ ...form });
      setStatus('success');
    } catch {
      setStatus('error');
      setErrorMessage('Không thể ghi nhận yêu cầu lúc này. Vui lòng thử lại.');
    }
  };

  const handleResetAndClose = () => {
    setSubmittedRecord(null);
    setForm(INITIAL_FORM);
    setErrors({});
    setErrorMessage('');
    setStatus('idle');
    onClose();
  };

  const inputBaseClass =
    'w-full min-h-[44px] px-3.5 py-2.5 rounded-[var(--radius-tag)] bg-[var(--bg-paper)] border-2 border-[var(--border-grid)] text-sm font-medium text-[var(--ink-navy)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none focus:border-[var(--accent-cobalt)] transition-colors';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Gửi brief dự án cho Agency & Brand"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => {
            if (status !== 'submitting') onClose();
          }}
          className="fixed inset-0 z-50 bg-[var(--ink-navy)]/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-[var(--radius-sticker)] bg-[var(--bg-sticker)] border-2 border-[var(--border-ink)] p-6 sm:p-8 space-y-6 shadow-[var(--shadow-sticker-hover)] text-[var(--ink-navy)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-grid)] pb-4">
              <div>
                <p className="dinco-meta text-[var(--accent-cobalt)]">
                  Hợp tác cùng Agency &amp; Brand
                </p>
                <h2
                  className="mt-1 font-display text-[var(--ink-navy)] font-bold tracking-tight"
                  style={{ fontSize: 'var(--text-title)' }}
                >
                  Gửi brief dự án mới
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={status === 'submitting'}
                aria-label="Đóng hộp thoại liên hệ"
                className="w-11 h-11 rounded-full border-2 border-[var(--border-grid)] hover:border-[var(--border-ink)] text-[var(--ink-muted)] hover:text-[var(--ink-navy)] flex items-center justify-center transition-all cursor-pointer disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {status === 'success' && submittedRecord ? (
              <div className="space-y-4 py-4" data-testid="inquiry-confirmation">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-pill)] bg-[var(--accent-washi)] text-[var(--accent-cobalt)] font-bold text-xs">
                  <Check className="w-4 h-4" />
                  <span>Đã ghi nhận brief dự án thành công!</span>
                </div>
                <h3 className="font-display text-2xl text-[var(--ink-navy)] font-bold">
                  Cảm ơn {submittedRecord.name}.
                </h3>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                  Tôi đã nhận được yêu cầu cho dự án{' '}
                  <strong className="text-[var(--ink-navy)]">{submittedRecord.projectType}</strong>.
                  Tôi sẽ xem xét brief và phản hồi qua email{' '}
                  <span className="text-[var(--accent-cobalt)] font-bold underline underline-offset-2">
                    {submittedRecord.email}
                  </span>{' '}
                  trong vòng <strong className="text-[var(--ink-navy)]">2–4 giờ làm việc</strong>.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="px-6 min-h-[44px] rounded-[var(--radius-pill)] text-sm font-bold bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_var(--ink-navy)] transition-all cursor-pointer"
                  >
                    Hoàn tất
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs sm:text-sm">
                {status === 'error' && errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3 rounded-[var(--radius-tag)] bg-[var(--accent-rec)]/10 border border-[var(--accent-rec)]/35 text-xs font-semibold text-[var(--accent-rec)]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="block font-bold text-[var(--ink-navy)]">
                      Tên của bạn *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      disabled={status === 'submitting'}
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: undefined });
                        if (status === 'error') setStatus('idle');
                      }}
                      placeholder="Nguyễn Minh Anh"
                      className={inputBaseClass}
                    />
                    {errors.name && (
                      <p className="text-xs font-semibold text-[var(--accent-rec)]" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-agency" className="block font-bold text-[var(--ink-navy)]">
                      Agency / Thương hiệu
                    </label>
                    <input
                      id="contact-agency"
                      type="text"
                      value={form.agencyOrBrand}
                      disabled={status === 'submitting'}
                      onChange={(e) => setForm({ ...form, agencyOrBrand: e.target.value })}
                      placeholder="Dentsu / Ogilvy / Brand..."
                      className={inputBaseClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="block font-bold text-[var(--ink-navy)]">
                      Email liên hệ *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      disabled={status === 'submitting'}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: undefined });
                        if (status === 'error') setStatus('idle');
                      }}
                      placeholder="producer@agency.vn"
                      className={inputBaseClass}
                    />
                    {errors.email && (
                      <p className="text-xs font-semibold text-[var(--accent-rec)]" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-type" className="block font-bold text-[var(--ink-navy)]">
                      Định dạng dự án
                    </label>
                    <select
                      id="contact-type"
                      value={form.projectType}
                      disabled={status === 'submitting'}
                      onChange={(e) => setForm({ ...form, projectType: e.target.value })}
                      className={inputBaseClass}
                    >
                      <option value="TVC">TVC &amp; Commercial 16:9</option>
                      <option value="Social 9:16">Social Video 9:16 (TikTok/Reels)</option>
                      <option value="Motion">Motion Graphics &amp; Typography động</option>
                      <option value="Event Recap">Event Recap &amp; Aftermovie 24h</option>
                      <option value="Chỉnh màu">Chỉnh màu (Color Grading)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-brief" className="block font-bold text-[var(--ink-navy)]">
                    Mô tả brief dự án &amp; link tham khảo *
                  </label>
                  <textarea
                    id="contact-brief"
                    rows={4}
                    value={form.brief}
                    disabled={status === 'submitting'}
                    onChange={(e) => {
                      setForm({ ...form, brief: e.target.value });
                      if (errors.brief) setErrors({ ...errors, brief: undefined });
                      if (status === 'error') setStatus('idle');
                    }}
                    placeholder="Mô tả ý tưởng, thời lượng dự kiến, link storyboard hoặc deadline bàn giao nháp..."
                    className="w-full min-h-[110px] px-3.5 py-2.5 rounded-[var(--radius-tag)] bg-[var(--bg-paper)] border-2 border-[var(--border-grid)] text-sm font-medium text-[var(--ink-navy)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none focus:border-[var(--accent-cobalt)] transition-colors"
                  />
                  {errors.brief && (
                    <p className="text-xs font-semibold text-[var(--accent-rec)]" role="alert">
                      {errors.brief}
                    </p>
                  )}
                </div>

                <div className="pt-3 flex items-center justify-end gap-3 border-t border-[var(--border-grid)]">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={status === 'submitting'}
                    className="px-4 min-h-[44px] rounded-[var(--radius-pill)] text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink-navy)] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="inline-flex items-center gap-2 px-6 min-h-[44px] rounded-[var(--radius-pill)] text-xs sm:text-sm font-bold bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_var(--ink-navy)] transition-all cursor-pointer disabled:opacity-70"
                  >
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang gửi...</span>
                      </>
                    ) : (
                      <span>Gửi yêu cầu hợp tác</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
