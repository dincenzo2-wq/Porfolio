import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Mail, MessageCircle, Phone, Send, X } from 'lucide-react';
import type { SiteProfileData } from '../../types/portfolio';
import {
  BlueStamp,
  MailboxGraphic,
  SectionFileHeader,
  SparkleMark,
  TornPaperEdge,
} from './TactileProps';

interface ContactMailboxSectionProps {
  profile: SiteProfileData;
  onOpenContactModal: () => void;
}

export function ContactMailboxSection({
  profile,
  onOpenContactModal,
}: ContactMailboxSectionProps) {
  const [letterOpen, setLetterOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Close Mailbox letter dialog on Escape key & lock background scroll
  useEffect(() => {
    if (!letterOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setLetterOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [letterOpen]);

  const handleCopyEmail = async () => {
    if (!profile.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const zaloDigits = (profile.zalo || profile.phone || '').replace(/\D/g, '');
  const zaloHref = zaloDigits ? `https://zalo.me/${zaloDigits}` : undefined;

  const customFooterTitle = (profile.footerTitle || '').trim();
  const useDefaultHeadline =
    !customFooterTitle || /có ý tưởng/i.test(customFooterTitle);

  return (
    <section id="lien-he" className="relative pt-6">
      {/* Top Torn Black Paper Edge with exposed off-white paper fiber */}
      <TornPaperEdge position="top" />

      <div className="bg-[var(--bg-torn-black)] text-white pt-10 sm:pt-14 pb-[var(--space-xl)] sm:pb-[var(--space-2xl)]">
        <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] space-y-12">
          {/* Manifesto Quote Banner — crisp white paper sheet pinned onto the black torn block */}
          <div className="rounded-[var(--radius-sticker)] bg-[var(--bg-sticker)] text-[var(--ink-navy)] border-2 border-[var(--border-ink)] shadow-[4px_4px_0px_rgba(191,219,254,0.35)] p-6 sm:p-10 text-center space-y-3">
            <div className="inline-flex items-center justify-center gap-2 dinco-meta text-[var(--accent-cobalt)]">
              <SparkleMark className="w-3.5 h-3.5" />
              <span>Ghi chú cá nhân · Manifesto</span>
              <SparkleMark className="w-3.5 h-3.5" />
            </div>
            <blockquote className="font-display italic text-xl sm:text-2xl md:text-3xl text-[var(--ink-navy)] max-w-3xl mx-auto leading-relaxed text-balance">
              “{profile.manifestoQuote ||
                'Một video tốt không cần quá cầu kỳ — chỉ cần khung hình rõ ý, nhịp dựng đúng cảm xúc và bàn giao đúng hẹn.'}”
            </blockquote>
            <div className="dinco-handnote pt-1">
              — {profile.fullName}
            </div>
          </div>

          <SectionFileHeader
            dark
            fileCode="06"
            tag="nhắn tin & đặt lịch"
            title={useDefaultHeadline ? 'Có ý tưởng cần quay dựng?' : customFooterTitle}
            accentWord={useDefaultHeadline ? 'nhắn ngay.' : undefined}
            subtitle={
              profile.footerDescription ||
              'Bấm vào hộp thư bên phải để xem thông tin liên hệ nhanh, hoặc gửi yêu cầu trực tiếp để nhận báo giá trong 2 giờ.'
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Direct Contact Pills (min 44px touch height) */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-block">
                <BlueStamp
                  topText="PHẢN HỒI NHANH"
                  bottomText="TRONG 2 GIỜ"
                  className="!bg-white/95 !border-[var(--accent-washi)]"
                />
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-3">
                  {profile.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="inline-flex items-center gap-2 px-5 min-h-[46px] rounded-[var(--radius-pill)] bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] border-2 border-white/25 text-[var(--bg-sticker)] text-sm font-bold transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 max-w-full"
                    >
                      <Mail className="w-4 h-4 shrink-0" />
                      <span className="truncate">{profile.email}</span>
                    </a>
                  )}

                  {zaloHref ? (
                    <a
                      href={zaloHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 min-h-[46px] rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] hover:bg-[var(--accent-washi)] border-2 border-[var(--border-ink)] text-[var(--ink-navy)] text-sm font-bold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[var(--accent-cobalt)] shrink-0" />
                      <span>Zalo: {profile.zalo || profile.phone}</span>
                    </a>
                  ) : (profile.zalo || profile.phone) ? (
                    <button
                      type="button"
                      onClick={() => setLetterOpen(true)}
                      className="inline-flex items-center gap-2 px-5 min-h-[46px] rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] hover:bg-[var(--accent-washi)] border-2 border-[var(--border-ink)] text-[var(--ink-navy)] text-sm font-bold transition-colors cursor-pointer"
                    >
                      <Phone className="w-4 h-4 text-[var(--accent-cobalt)] shrink-0" />
                      <span>SĐT / Zalo: {profile.zalo || profile.phone}</span>
                    </button>
                  ) : null}
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={onOpenContactModal}
                    className="inline-flex items-center gap-2 min-h-[44px] text-sm font-bold text-[var(--accent-washi)] hover:text-white hover:underline cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Hoặc điền form gửi brief nhanh tại đây →</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Interactive Mailbox */}
            <div className="lg:col-span-6 flex flex-col items-center justify-center">
              <button
                type="button"
                onClick={() => setLetterOpen(true)}
                className="group relative flex flex-col items-center cursor-pointer"
              >
                <MailboxGraphic isOpen={letterOpen} />
                <span className="mt-2 inline-flex items-center px-5 min-h-[44px] rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] border-2 border-white/25 text-xs font-bold text-[var(--ink-navy)] group-hover:bg-[var(--accent-cobalt)] group-hover:text-[var(--bg-sticker)] transition-colors">
                  bấm để mở hộp thư ✉
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Opened Letter Dialog */}
      <AnimatePresence>
        {letterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLetterOpen(false)}
            className="fixed inset-0 z-50 bg-[var(--ink-navy)]/80 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Thông tin liên hệ"
              initial={{ opacity: 0, y: 20, rotate: -1.2 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-[var(--radius-sticker)] bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker-hover)] p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-dashed border-[var(--border-grid)]">
                <span className="dinco-meta text-[var(--accent-cobalt)]">
                  Thư liên hệ · dinco Mailbox
                </span>
                <button
                  type="button"
                  onClick={() => setLetterOpen(false)}
                  aria-label="Gấp thư lại"
                  className="w-11 h-11 -mr-2 rounded-full hover:bg-[var(--accent-washi)] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5 text-[var(--ink-navy)]" />
                </button>
              </div>

              <div className="space-y-1.5">
                <p className="font-display italic text-xl text-[var(--ink-navy)]">
                  Chào bạn, cảm ơn đã ghé hộp thư của dinco!
                </p>
                <p className="text-sm text-[var(--ink-muted)]">
                  Bạn có thể nhắn trực tiếp qua các kênh bên dưới để trao đổi nhanh về lịch quay hoặc gửi source dựng:
                </p>
              </div>

              <div className="space-y-2.5 text-xs">
                {profile.email && (
                  <div className="flex items-center justify-between gap-2 p-3 rounded-[var(--radius-tag)] bg-[var(--bg-sticker)] border border-[var(--border-grid)]">
                    <div className="min-w-0">
                      <div className="dinco-meta text-[var(--ink-muted)]">Email</div>
                      <div className="font-bold text-[var(--ink-navy)] truncate mt-0.5">
                        {profile.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="shrink-0 inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-[var(--radius-tag)] bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] text-[var(--bg-sticker)] font-bold cursor-pointer transition-colors"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copied ? 'Đã copy' : 'Copy'}</span>
                    </button>
                  </div>
                )}

                {(profile.zalo || profile.phone) && (
                  <div className="flex items-center justify-between gap-2 p-3 rounded-[var(--radius-tag)] bg-[var(--bg-sticker)] border border-[var(--border-grid)]">
                    <div>
                      <div className="dinco-meta text-[var(--ink-muted)]">SĐT / Zalo</div>
                      <div className="font-bold text-[var(--ink-navy)] tabular-nums mt-0.5">
                        {profile.zalo || profile.phone}
                      </div>
                    </div>
                    {zaloHref && (
                      <a
                        href={zaloHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center px-3.5 min-h-[44px] rounded-[var(--radius-tag)] bg-[var(--ink-navy)] text-[var(--bg-sticker)] font-bold"
                      >
                        Mở Zalo ↗
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-dashed border-[var(--border-grid)]">
                <span className="dinco-handnote">
                  Thân mến, {profile.shortMark || 'Quốc Vinh'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLetterOpen(false);
                    onOpenContactModal();
                  }}
                  className="inline-flex items-center min-h-[44px] text-xs font-bold text-[var(--accent-cobalt)] hover:underline cursor-pointer"
                >
                  Gửi brief form →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
