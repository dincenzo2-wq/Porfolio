import type { ReactNode } from 'react';
import { motion } from 'motion/react';

/**
 * Law 2 — GridSlot: Fixed outer container keeping safe breathing room (>= 24px grid gap)
 * so rotating / lifted StickerSurface never collides or gets clipped.
 */
export function GridSlot({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`dinco-grid-slot ${className}`}>{children}</div>;
}

/**
 * Law 2 — StickerSurface: Die-cut tactile surface with 2px ink border & hard offset shadow.
 * When interactive=true, lifts and tilts -1.2deg using --ease-sticker.
 */
export function StickerSurface({
  children,
  interactive = false,
  className = '',
}: {
  children: ReactNode;
  interactive?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`dinco-sticker-surface ${
        interactive ? 'dinco-sticker-surface--interactive' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * 4-point Dinco Sparkle icon (replaces cliché camera/film icons).
 */
export function SparkleMark({
  className = 'w-4 h-4',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d="M12 1.5C13.3 8.1 15.9 10.7 22.5 12C15.9 13.3 13.3 15.9 12 22.5C10.7 15.9 8.1 13.3 1.5 12C8.1 10.7 10.7 8.1 12 1.5Z" />
    </svg>
  );
}

/**
 * Torn Paper Edge SVG section divider (Crumpled Gray Paper & Torn Note theme).
 * Renders a crisp hand-torn paper strip separating major sections.
 */
export function TornPaperDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none select-none pointer-events-none ${className}`}
    >
      <svg
        viewBox="0 0 1200 28"
        fill="none"
        preserveAspectRatio="none"
        className="w-full h-5 sm:h-7"
      >
        <path
          d="M0 14 L24 9 L46 16 L72 8 L98 15 L126 10 L154 17 L184 9 L212 15 L240 8 L272 16 L300 10 L330 15 L360 9 L392 17 L422 10 L452 15 L484 8 L514 16 L544 10 L574 17 L606 9 L636 15 L668 8 L698 16 L728 10 L760 15 L790 9 L822 17 L852 10 L884 15 L916 8 L946 16 L978 10 L1008 17 L1040 9 L1072 15 L1102 8 L1134 16 L1166 10 L1200 14 L1200 28 L0 28 Z"
          fill="var(--bg-paper-sunken)"
          opacity="0.65"
        />
        <path
          d="M0 14 L24 9 L46 16 L72 8 L98 15 L126 10 L154 17 L184 9 L212 15 L240 8 L272 16 L300 10 L330 15 L360 9 L392 17 L422 10 L452 15 L484 8 L514 16 L544 10 L574 17 L606 9 L636 15 L668 8 L698 16 L728 10 L760 15 L790 9 L822 17 L852 10 L884 15 L916 8 L946 16 L978 10 L1008 17 L1040 9 L1072 15 L1102 8 L1134 16 L1166 10 L1200 14"
          stroke="var(--border-ink)"
          strokeOpacity="0.28"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/**
 * TornNote: Hand-torn paper scrap for handwritten notes & Hero/Dossier tags.
 * Separates filter: drop-shadow (outer .dinco-torn-note-wrap) from clip-path
 * (inner .dinco-torn-note) so shadow is never clipped by clip-path.
 */
export function TornNote({
  children,
  tone = 'white',
  className = '',
  innerClassName = '',
}: {
  children: ReactNode;
  tone?: 'white' | 'washi' | 'sunken';
  className?: string;
  innerClassName?: string;
}) {
  const toneClass =
    tone === 'washi'
      ? 'dinco-torn-note--washi'
      : tone === 'sunken'
        ? 'dinco-torn-note--sunken'
        : '';

  return (
    <div className={`dinco-torn-note-wrap ${className}`}>
      <div
        className={`dinco-torn-note ${toneClass} inline-flex items-center gap-1.5 px-3.5 py-1.5 ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Soft wavy SVG section divider (kept for backward compatibility; prefer TornPaperDivider).
 */
export function WaveDivider({ className = '' }: { className?: string }) {
  return <TornPaperDivider className={className} />;
}

export function PaperClip({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_2px_3px_rgba(21,34,56,0.22)] ${className}`}
    >
      <path
        d="M25.5 14V58.5C25.5 64.299 20.799 69 15 69C9.20101 69 4.5 64.299 4.5 58.5V17.5C4.5 9.49187 10.9919 3 19 3C27.0081 3 33.5 9.49187 33.5 17.5V63.5C33.5 73.165 25.665 81 16 81C6.33502 81 1 73.5 1 65.5"
        stroke="var(--ink-muted)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M25.5 14V58.5C25.5 64.299 20.799 69 15 69C9.20101 69 4.5 64.299 4.5 58.5V17.5C4.5 9.49187 10.9919 3 19 3C27.0081 3 33.5 9.49187 33.5 17.5V63.5"
        stroke="var(--accent-washi)"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
}

export function PushPin({
  color = 'cobalt',
  className = '',
}: {
  color?: 'cobalt' | 'azure' | 'navy';
  className?: string;
}) {
  const fillMap = {
    cobalt: 'var(--accent-cobalt)',
    azure: 'var(--accent-cobalt-deep)',
    navy: 'var(--ink-navy)',
  };

  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_3px_3px_rgba(21,34,56,0.28)] ${className}`}
    >
      <circle cx="14" cy="14" r="10.5" fill={fillMap[color]} stroke="var(--border-ink)" strokeWidth="2" />
      <circle cx="11" cy="10.5" r="3" fill="var(--accent-washi)" opacity="0.85" />
      <circle cx="14" cy="14" r="3.5" fill="var(--ink-navy)" opacity="0.2" />
    </svg>
  );
}

export function MaskingTape({
  className = '',
  rotation = '-3deg',
}: {
  className?: string;
  rotation?: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{ transform: `rotate(${rotation})` }}
      className={`pointer-events-none select-none h-6 w-24 bg-[var(--accent-washi)]/90 backdrop-blur-[1px] border-x border-dashed border-[var(--border-ink)]/25 shadow-[0_1px_2px_rgba(21,34,56,0.1)] ${className}`}
    />
  );
}

export function ViewfinderCorners({
  className = '',
  color = 'border-white/85',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-3 ${className}`}>
      <span className={`absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 ${color}`} />
      <span className={`absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 ${color}`} />
      <span className={`absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 ${color}`} />
      <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 ${color}`} />
    </div>
  );
}

export function RecBadge({
  label = 'ARCHIVE',
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--ink-navy)] text-[var(--bg-sticker)] dinco-meta whitespace-nowrap ${className}`}
    >
      <span className="w-2 h-2 rounded-full bg-[var(--accent-rec)] animate-rec-blink" />
      {label}
    </span>
  );
}

export function BlueStamp({
  topText = 'QUAY PHIM',
  bottomText = 'DỰNG PHIM',
  className = '',
}: {
  topText?: string;
  bottomText?: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex flex-col items-center justify-center px-3 py-1.5 border-2 border-[var(--accent-cobalt)] text-[var(--accent-cobalt)] rounded-[var(--radius-tag)] dinco-meta leading-tight -rotate-6 bg-[var(--bg-sticker)]/95 whitespace-nowrap ${className}`}
    >
      <span>{topText}</span>
      <span className="w-full h-[1px] bg-[var(--accent-cobalt)]/35 my-0.5" />
      <span>{bottomText}</span>
    </div>
  );
}

export function SectionFileHeader({
  fileCode,
  tag,
  title,
  accentWord,
  subtitle,
  rightSlot,
}: {
  fileCode: string;
  tag: string;
  title: string;
  accentWord?: string;
  subtitle?: string;
  rightSlot?: ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-[var(--space-md)] pb-[var(--space-lg)] border-b border-[var(--border-grid)]">
      <div className="space-y-2.5 max-w-[65ch]">
        <div className="inline-flex flex-wrap items-center gap-2.5">
          <span className="dinco-meta text-[var(--accent-cobalt)] whitespace-nowrap shrink-0">
            {fileCode}
          </span>
          <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
          <span className="dinco-handnote">{tag}</span>
        </div>
        <h2
          className="font-display font-bold tracking-tight text-[var(--ink-navy)] leading-[1.12]"
          style={{ fontSize: 'clamp(1.65rem, 3.2vw, 2.5rem)' }}
        >
          {title}{' '}
          {accentWord && (
            <span className="italic font-semibold text-[var(--accent-cobalt)] lowercase">
              {accentWord}
            </span>
          )}
        </h2>
        {subtitle && (
          <p className="text-[var(--text-body)] text-[var(--ink-muted)] leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}

export function MailboxGraphic({ isOpen }: { isOpen: boolean }) {
  return (
    <div className="relative w-56 h-48 sm:w-64 sm:h-52 mx-auto select-none">
      {/* Ground shadow */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-44 h-5 rounded-full bg-[var(--ink-navy)]/12 blur-md" />

      {/* Cobalt flag on side of mailbox */}
      <motion.div
        animate={{ rotate: isOpen ? 0 : -72 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        style={{ originX: 0.5, originY: 1 }}
        className="absolute right-8 top-6 z-20 flex flex-col items-center"
      >
        <div className="w-7 h-4 rounded-r-sm bg-[var(--accent-washi)] border-2 border-[var(--border-ink)] flex items-center justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cobalt)]" />
        </div>
        <div className="w-1.5 h-10 bg-[var(--ink-navy)] rounded-b-full -mt-0.5" />
      </motion.div>

      {/* Main Mailbox Body */}
      <div className="absolute inset-x-6 bottom-6 h-32 rounded-t-[48px] rounded-b-[var(--radius-sticker)] bg-[var(--accent-cobalt)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] overflow-hidden">
        <div className="absolute top-3 left-4 right-4 h-3 rounded-full bg-white/15" />
        <div className="absolute bottom-4 right-5 dinco-meta text-white/90">
          DINCO · MAIL
        </div>
      </div>

      {/* Mailbox Door / Opening */}
      <div className="absolute left-6 bottom-6 w-20 h-32 rounded-t-[44px] rounded-b-[var(--radius-sticker)] bg-[var(--ink-navy)] border-2 border-[var(--border-ink)] overflow-visible flex items-end justify-center">
        {/* Letter peeking out when open */}
        <motion.div
          initial={false}
          animate={{
            y: isOpen ? -24 : 4,
            rotate: isOpen ? -6 : 0,
            opacity: isOpen ? 1 : 0.4,
          }}
          transition={{ type: 'spring', stiffness: 240, damping: 20 }}
          className="relative z-10 w-14 h-20 mb-4 rounded-[var(--radius-tag)] bg-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-md flex flex-col items-center justify-center p-1.5"
        >
          <div className="w-full h-1 bg-[var(--accent-cobalt)]/40 rounded mb-1" />
          <div className="w-3/4 h-1 bg-[var(--ink-navy)]/20 rounded mb-1" />
          <div className="w-2/3 h-1 bg-[var(--ink-navy)]/20 rounded" />
          <SparkleMark className="mt-2 w-3 h-3 text-[var(--accent-cobalt)]" />
        </motion.div>

        {/* Hinged flap */}
        <motion.div
          initial={false}
          animate={{ rotateX: isOpen ? 115 : 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          style={{ originY: 1 }}
          className="absolute inset-0 rounded-t-[42px] rounded-b-[var(--radius-sticker)] bg-[var(--accent-cobalt-deep)] border-2 border-[var(--border-ink)] flex items-center justify-center"
        >
          <span className="w-7 h-1.5 rounded-full bg-white/85" />
        </motion.div>
      </div>
    </div>
  );
}
