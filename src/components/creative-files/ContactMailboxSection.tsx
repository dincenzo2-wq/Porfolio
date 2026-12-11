import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Mail, MessageCircle, Phone, Send, X } from 'lucide-react';
import type { SiteProfileData } from '../../types/portfolio';
import { BlueStamp, MailboxGraphic, SectionFileHeader } from './TactileProps';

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

  // Close Mailbox letter dialog on Escape key
  useEffect(() => {
    if (!letterOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setLetterOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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

  // Avoid awkward sentence concatenation like "Gửi brief dự án của bạn nhắn ngay."
  const customFooterTitle = (profile.footerTitle || '').trim();
  const useDefaultHeadline =
    !customFooterTitle || /có ý tưởng/i.test(customFooterTitle);

  return (
    <section id="lien-he" className="py-16 sm:py-24 border-b border-[#172542]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Manifesto Quote Banner */}
        <div className="rounded-2xl bg-[#EAF2FE]/75 border border-[#1356C8]/15 p-6 sm:p-10 text-center space-y-3">
          <div className="font-bricolage text-xs font-bold tracking-[0.04em] text-[#1356C8]">
            ✦ Ghi chú cá nhân · Manifesto
          </div>
          <blockquote className="font-serif-accent text-xl sm:text-2xl md:text-3xl text-[#172542] max-w-3xl mx-auto leading-relaxed">
            “{profile.manifestoQuote ||
              'Một video tốt không cần quá cầu kỳ — chỉ cần khung hình rõ ý, nhịp dựng đúng cảm xúc và bàn giao đúng hẹn.'}”
          </blockquote>
          <div className="text-xs font-medium text-[#4B5B78] pt-1">
            — {profile.fullName}
          </div>
        </div>

        <SectionFileHeader
          fileCode="FILE 007"
          tag="LIÊN HỆ & ĐẶT LỊCH"
          title={useDefaultHeadline ? 'CÓ Ý TƯỞNG CẦN QUAY DỰNG?' : customFooterTitle.toUpperCase()}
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
              <BlueStamp topText="PHẢN HỒI NHANH" bottomText="TRONG 2 GIỜ" />
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-3">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 px-5 min-h-[46px] rounded-full bg-[#1356C8] hover:bg-[#0F46A6] text-white text-sm font-semibold transition-colors shadow-xs"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>{profile.email}</span>
                </a>

                {zaloHref ? (
                  <a
                    href={zaloHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 min-h-[46px] rounded-full bg-white hover:bg-[#EAF2FE] border-2 border-[#172542] text-[#172542] text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#0E84F5] shrink-0" />
                    <span>Zalo: {profile.zalo || profile.phone}</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLetterOpen(true)}
                    className="inline-flex items-center gap-2 px-5 min-h-[46px] rounded-full bg-white hover:bg-[#EAF2FE] border-2 border-[#172542] text-[#172542] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Phone className="w-4 h-4 text-[#0E84F5] shrink-0" />
                    <span>SĐT / Zalo: {profile.zalo || profile.phone}</span>
                  </button>
                )}
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={onOpenContactModal}
                  className="inline-flex items-center gap-2 min-h-[44px] text-sm font-semibold text-[#1356C8] hover:underline cursor-pointer"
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
              <span className="mt-2 inline-flex items-center px-5 min-h-[44px] rounded-full bg-white border border-[#172542]/18 text-xs font-semibold text-[#172542] group-hover:bg-[#1356C8] group-hover:text-white group-hover:border-[#1356C8] transition-colors">
                bấm để mở hộp thư ✉
              </span>
            </button>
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
            className="fixed inset-0 z-50 bg-[#172542]/70 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Thông tin liên hệ"
              initial={{ opacity: 0, y: 20, rotate: -1.5 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl bg-white border-2 border-[#172542] shadow-2xl p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-dashed border-[#172542]/15">
                <span className="font-bricolage text-xs font-bold tracking-[0.04em] text-[#1356C8]">
                  Thư liên hệ · dinco Mailbox
                </span>
                <button
                  type="button"
                  onClick={() => setLetterOpen(false)}
                  aria-label="Gấp thư lại"
                  className="w-11 h-11 -mr-2 rounded-full hover:bg-[#EAF2FE] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5 text-[#172542]" />
                </button>
              </div>

              <div className="space-y-1.5">
                <p className="font-serif-accent text-xl text-[#172542]">
                  Chào bạn, cảm ơn đã ghé hộp thư của dinco!
                </p>
                <p className="text-sm text-[#4B5B78]">
                  Bạn có thể nhắn trực tiếp qua các kênh bên dưới để trao đổi nhanh về lịch quay hoặc gửi source dựng:
                </p>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF8F3] border border-[#172542]/10">
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-[#4B5B78]">Email</div>
                    <div className="font-semibold text-[#172542] truncate">{profile.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-lg bg-[#1356C8] text-white font-semibold cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Đã copy' : 'Copy'}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF8F3] border border-[#172542]/10">
                  <div>
                    <div className="text-[11px] font-medium text-[#4B5B78]">SĐT / Zalo</div>
                    <div className="font-semibold text-[#172542] tabular-nums">
                      {profile.zalo || profile.phone}
                    </div>
                  </div>
                  {zaloHref && (
                    <a
                      href={zaloHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center px-3.5 min-h-[44px] rounded-lg bg-[#172542] text-white font-semibold"
                    >
                      Mở Zalo ↗
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-dashed border-[#172542]/15">
                <span className="font-serif-accent text-base text-[#172542]">
                  Thân mến, {profile.shortMark || 'Quốc Vinh'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLetterOpen(false);
                    onOpenContactModal();
                  }}
                  className="inline-flex items-center min-h-[44px] text-xs font-bold text-[#1356C8] hover:underline cursor-pointer"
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
