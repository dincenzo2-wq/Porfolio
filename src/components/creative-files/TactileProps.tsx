import { motion } from 'motion/react';

export function PaperClip({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_2px_3px_rgba(23,37,66,0.22)] ${className}`}
    >
      <path
        d="M25.5 14V58.5C25.5 64.299 20.799 69 15 69C9.20101 69 4.5 64.299 4.5 58.5V17.5C4.5 9.49187 10.9919 3 19 3C27.0081 3 33.5 9.49187 33.5 17.5V63.5C33.5 73.165 25.665 81 16 81C6.33502 81 1 73.5 1 65.5"
        stroke="#4B5B78"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M25.5 14V58.5C25.5 64.299 20.799 69 15 69C9.20101 69 4.5 64.299 4.5 58.5V17.5C4.5 9.49187 10.9919 3 19 3C27.0081 3 33.5 9.49187 33.5 17.5V63.5"
        stroke="#DCEBFF"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.75"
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
    cobalt: '#1356C8',
    azure: '#0E84F5',
    navy: '#172542',
  };
  const highlightMap = {
    cobalt: '#93C5FD',
    azure: '#BAE6FD',
    navy: '#6E7E9B',
  };

  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_4px_4px_rgba(23,37,66,0.26)] ${className}`}
    >
      <circle cx="14" cy="14" r="10.5" fill={fillMap[color]} stroke="#172542" strokeWidth="1.5" />
      <circle cx="11" cy="10.5" r="3" fill={highlightMap[color]} opacity="0.8" />
      <circle cx="14" cy="14" r="3.5" fill="#172542" opacity="0.2" />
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
      className={`pointer-events-none select-none h-6 w-24 bg-[#DCEBFF]/85 backdrop-blur-[1px] border-x border-dashed border-[#172542]/20 shadow-[0_1px_2px_rgba(23,37,66,0.08)] ${className}`}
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
  label = 'REC',
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#172542] text-white font-bricolage text-[11px] font-bold tracking-[0.04em] uppercase whitespace-nowrap tabular-nums ${className}`}
    >
      <span className="w-2 h-2 rounded-full bg-[#DC2626] animate-rec-blink" />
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
      className={`pointer-events-none select-none inline-flex flex-col items-center justify-center px-3 py-1.5 border-2 border-[#1356C8]/85 text-[#1356C8] rounded-sm font-bricolage text-[11px] font-extrabold tracking-[0.06em] uppercase leading-tight -rotate-6 bg-white/85 whitespace-nowrap ${className}`}
    >
      <span>{topText}</span>
      <span className="w-full h-[1px] bg-[#1356C8]/35 my-0.5" />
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
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#172542]/12">
      <div className="space-y-2.5 max-w-2xl">
        <div className="inline-flex flex-wrap items-center gap-2 text-xs text-[#4B5B78]">
          <span className="px-2.5 py-0.5 rounded bg-[#EAF2FE] text-[#1356C8] border border-[#1356C8]/15 font-bricolage font-bold tracking-[0.03em] tabular-nums whitespace-nowrap shrink-0">
            {fileCode}
          </span>
          <span aria-hidden="true" className="text-[#172542]/25">/</span>
          <span className="text-[#1356C8] font-semibold">{tag}</span>
        </div>
        <h2 className="font-bricolage text-3xl sm:text-4xl md:text-[42px] font-extrabold tracking-tight text-[#172542] leading-[1.1]">
          {title}{' '}
          {accentWord && (
            <span className="font-serif-accent font-normal text-[#1356C8] lowercase">
              {accentWord}
            </span>
          )}
        </h2>
        {subtitle && (
          <p className="text-sm sm:text-base text-[#4B5B78] leading-relaxed">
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
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-44 h-5 rounded-full bg-[#172542]/12 blur-md" />

      {/* Azure flag on side of mailbox */}
      <motion.div
        animate={{ rotate: isOpen ? 0 : -72 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        style={{ originX: 0.5, originY: 1 }}
        className="absolute right-8 top-6 z-20 flex flex-col items-center"
      >
        <div className="w-7 h-4 rounded-r-sm bg-[#0E84F5] border border-[#172542] shadow-xs flex items-center justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-white" />
        </div>
        <div className="w-1.5 h-10 bg-[#172542] rounded-b-full -mt-0.5" />
      </motion.div>

      {/* Main Mailbox Body */}
      <div className="absolute inset-x-6 bottom-6 h-32 rounded-t-[48px] rounded-b-xl bg-[#1356C8] border-2 border-[#172542] folder-shadow overflow-hidden">
        <div className="absolute top-3 left-4 right-4 h-3 rounded-full bg-white/15" />
        <div className="absolute bottom-4 right-5 font-bricolage text-[11px] tracking-[0.08em] text-white/90 uppercase font-bold">
          DINCO · MAIL
        </div>
      </div>

      {/* Mailbox Door / Opening */}
      <div className="absolute left-6 bottom-6 w-20 h-32 rounded-t-[44px] rounded-b-xl bg-[#172542] border-2 border-[#172542] overflow-visible flex items-end justify-center">
        {/* Letter peeking out when open */}
        <motion.div
          initial={false}
          animate={{
            y: isOpen ? -24 : 4,
            rotate: isOpen ? -6 : 0,
            opacity: isOpen ? 1 : 0.4,
          }}
          transition={{ type: 'spring', stiffness: 240, damping: 20 }}
          className="relative z-10 w-14 h-20 mb-4 rounded-sm bg-white border border-[#172542] shadow-md flex flex-col items-center justify-center p-1.5"
        >
          <div className="w-full h-1 bg-[#1356C8]/35 rounded mb-1" />
          <div className="w-3/4 h-1 bg-[#172542]/15 rounded mb-1" />
          <div className="w-2/3 h-1 bg-[#172542]/15 rounded" />
          <span className="mt-2 w-2.5 h-2.5 rounded-full bg-[#0E84F5]" />
        </motion.div>

        {/* Hinged flap */}
        <motion.div
          initial={false}
          animate={{ rotateX: isOpen ? 115 : 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          style={{ originY: 1 }}
          className="absolute inset-0 rounded-t-[42px] rounded-b-lg bg-[#0F46A6] border-2 border-[#172542] flex items-center justify-center"
        >
          <span className="w-7 h-1.5 rounded-full bg-white/85" />
        </motion.div>
      </div>
    </div>
  );
}
