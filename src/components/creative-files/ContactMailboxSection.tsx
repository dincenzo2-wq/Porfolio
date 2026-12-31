import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  AtSign,
  Check,
  Copy,
  Mail,
  MessageCircle,
  type LucideIcon,
} from 'lucide-react';
import type { SiteProfileData } from '../../types/portfolio';
import { PHONE_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';

interface ContactMailboxSectionProps {
  profile: SiteProfileData;
  onOpenContactModal: () => void;
}

interface ContactChannel {
  id: string;
  label: string;
  value: string;
  icon: LucideIcon;
  href?: string;
  external?: boolean;
  actionLabel: string;
}

function isUsableValue(value?: string): boolean {
  const v = (value || '').trim();
  return Boolean(v) && !v.includes('[');
}

const TILE_BASE =
  'group flex min-h-[160px] flex-col justify-between rounded-[16px] border border-[var(--app-border)] bg-[#16171a] p-6 text-left transition-colors duration-200';
const TILE_LINK = `${TILE_BASE} cursor-pointer hover:border-white/25 hover:bg-[#1c1d1f]`;

export function ContactMailboxSection({
  profile,
  onOpenContactModal,
}: ContactMailboxSectionProps) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPhone = useMediaQuery(PHONE_QUERY);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    if (!profile.email) return;
    if (resetTimer.current) clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setCopyFailed(false);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
    resetTimer.current = setTimeout(() => {
      setCopied(false);
    }, 2600);
  };

  const zaloRaw = (profile.zalo || profile.phone || '').trim();
  const zaloDigits = zaloRaw.replace(/\D/g, '');
  const zaloHref = zaloDigits.length >= 8 ? `https://zalo.me/${zaloDigits}` : undefined;
  const zaloLabel = isUsableValue(zaloRaw) ? zaloRaw : undefined;
  const telegram = isUsableValue(profile.telegram) ? profile.telegram.trim() : undefined;
  const telegramHref = telegram
    ? `https://t.me/${telegram.replace(/^@/, '')}`
    : undefined;

  const customFooterTitle = (profile.footerTitle || '').trim();
  const headline = customFooterTitle || 'Có ý tưởng cần quay dựng?';
  const headlineDisplay = headline.replace(/dự\s+án/giu, 'dự\u00a0án');

  const channels: ContactChannel[] = [];
  if (profile.email) {
    channels.push({
      id: 'email',
      label: 'Email',
      value: profile.email,
      icon: Mail,
      href: `mailto:${profile.email.replace(/\s+/g, '')}`,
      actionLabel: 'Gửi email',
    });
  }
  if (zaloHref || zaloLabel) {
    channels.push({
      id: 'zalo',
      label: 'Zalo',
      value: zaloLabel || zaloRaw,
      icon: MessageCircle,
      href: zaloHref,
      external: true,
      actionLabel: 'Nhắn Zalo',
    });
  }
  if (telegram && telegramHref) {
    channels.push({
      id: 'telegram',
      label: 'Telegram',
      value: telegram,
      icon: AtSign,
      href: telegramHref,
      external: true,
      actionLabel: 'Nhắn Telegram',
    });
  }

  const availableChannelNames = [
    profile.email ? 'Email' : null,
    zaloHref ? 'Zalo' : null,
    telegramHref ? 'Telegram' : null,
  ].filter(Boolean);
  const fallbackDescription =
    availableChannelNames.length > 0
      ? `Gửi yêu cầu ngắn gọn qua ${availableChannelNames.join(' hoặc ')} để nhận báo giá theo từng hạng mục`
      : 'Gửi yêu cầu ngắn gọn qua form brief để nhận báo giá theo từng hạng mục';

  const gridColsClass =
    channels.length <= 1
      ? 'grid-cols-1'
      : channels.length === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section id="lien-he" className="bg-[var(--app-bg)] px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:pt-24">
      <div className="mx-auto w-full max-w-[1200px]">
        {/* Quiet solid obsidian CTA panel — zero diagonal hue gradient */}
        <div className="rounded-[12px] border border-[var(--app-border)] bg-[var(--app-surface)] p-6 sm:p-10 lg:p-12">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <div className="max-w-[640px]">
              <h2 className="type-section max-w-[16ch] text-white">
                {headlineDisplay}
              </h2>
              <p className="type-body mt-4 max-w-[54ch] text-[var(--app-text-2)]">
                {profile.footerDescription || fallbackDescription}
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-start lg:items-end">
              <button type="button" onClick={onOpenContactModal} className="btn-primary">
                <span>Gửi brief dự án</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Direct channels — inline copy integrated on Email tile instead of duplicating a 4th box */}
        {channels.length > 0 && (
          <div className={`mt-4 grid gap-4 ${gridColsClass}`}>
            {channels.map((channel) => {
              const Icon = channel.icon;

              // Mobile: identity first (icon + channel label → value), actions in a clear row underneath.
              if (isPhone) {
                return (
                  <div
                    key={channel.id}
                    className="flex min-h-[168px] flex-col rounded-[16px] border border-[var(--app-border)] bg-[#16171a] p-5 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[var(--app-border-control)] bg-white/[0.04] text-[var(--app-text-2)]">
                        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <span className="type-small font-medium text-[var(--app-text-2)]">
                        {channel.label}
                      </span>
                    </div>
                    <div className="type-subtitle mt-4 min-w-0 [overflow-wrap:anywhere] text-white">
                      {channel.value}
                    </div>
                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                      {channel.id === 'email' && channel.href && (
                        <a href={channel.href} className="btn-primary !px-4">
                          <span>{channel.actionLabel}</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                      {channel.id === 'email' && (
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          aria-live="polite"
                          className={`btn-secondary !px-4 ${copied ? '!border-white/30 !text-white' : ''}`}
                        >
                          {copied ? (
                            <Check className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Copy className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
                        </button>
                      )}
                      {channel.id !== 'email' && channel.href && (
                        <a
                          href={channel.href}
                          target={channel.external ? '_blank' : undefined}
                          rel={channel.external ? 'noreferrer' : undefined}
                          className="btn-secondary !px-4"
                        >
                          <span>{channel.actionLabel}</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              }

              if (channel.id === 'email' && profile.email) {
                return (
                  <div key={channel.id} className={TILE_BASE}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[var(--app-border-control)] bg-white/[0.04] text-[var(--app-text-2)]">
                        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          aria-live="polite"
                          className={`type-meta inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[9px] px-2.5 font-medium transition-colors hover:bg-white/[0.06] sm:min-h-9 ${
                            copied
                              ? 'text-white'
                              : 'text-[var(--app-text-3)] hover:text-white'
                          }`}
                        >
                          {copied ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
                        </button>
                        {channel.href && (
                          <a
                            href={channel.href}
                            className="type-meta inline-flex min-h-11 items-center gap-1 rounded-[9px] px-2.5 font-medium text-[var(--app-text-2)] transition-colors hover:bg-white/[0.06] hover:text-white sm:min-h-9"
                          >
                            <span>{channel.actionLabel}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="mt-6 min-w-0">
                      <div className="type-meta text-[var(--app-text-3)]">{channel.label}</div>
                      {channel.href ? (
                        <a
                          href={channel.href}
                          className="type-subtitle mt-0.5 flex min-h-11 items-center [overflow-wrap:anywhere] text-white transition-colors hover:text-white sm:mt-1.5 sm:block sm:min-h-0"
                        >
                          {channel.value}
                        </a>
                      ) : (
                        <div className="type-subtitle mt-1.5 [overflow-wrap:anywhere] text-white">
                          {channel.value}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              const content = (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[var(--app-border-control)] bg-white/[0.04] text-[var(--app-text-2)]">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <span className="type-meta inline-flex items-center gap-1 font-medium text-[var(--app-text-3)] transition-colors group-hover:text-white">
                      {channel.actionLabel}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="mt-6 min-w-0">
                    <div className="type-meta text-[var(--app-text-3)]">{channel.label}</div>
                    <div className="type-subtitle mt-1.5 [overflow-wrap:anywhere] text-white">
                      {channel.value}
                    </div>
                  </div>
                </>
              );

              return channel.href ? (
                <a
                  key={channel.id}
                  href={channel.href}
                  target={channel.external ? '_blank' : undefined}
                  rel={channel.external ? 'noreferrer' : undefined}
                  className={TILE_LINK}
                >
                  {content}
                </a>
              ) : (
                <div key={channel.id} className={TILE_BASE}>
                  {content}
                </div>
              );
            })}
          </div>
        )}

        {copyFailed && (
          <p role="alert" className="type-small mt-3 text-[var(--app-danger)]">
            Trình duyệt chưa hỗ trợ sao chép tự động — bạn bôi đen địa chỉ email để sao chép thủ công nhé.
          </p>
        )}
      </div>
    </section>
  );
}
