import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface MobileBriefBarProps {
  /** Compact layouts only; also switched off while a dialog is open. */
  enabled: boolean;
  availability?: string;
  onOpenContact: () => void;
}

/**
 * Thumb-reach contact shortcut for phones/tablets: appears once the visitor has scrolled
 * past the hero, leaves the footer clear, respects reduced motion and safe-area insets.
 */
export function MobileBriefBar({ enabled, availability, onOpenContact }: MobileBriefBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      return;
    }
    let frame = 0;
    let lastY = window.scrollY;
    let lastDirection: 'up' | 'down' = 'up';
    const update = () => {
      frame = 0;
      const hero = document.getElementById('top');
      const footer = document.querySelector('footer');
      const contact = document.getElementById('lien-he');
      const vh = window.innerHeight;
      const y = window.scrollY;
      const delta = y - lastY;
      if (Math.abs(delta) > 4) {
        lastDirection = delta > 0 ? 'down' : 'up';
        lastY = y;
      }
      const pastHero = hero ? y > hero.offsetHeight - 96 : y > vh * 0.8;
      const footerTop = footer ? footer.getBoundingClientRect().top : Number.POSITIVE_INFINITY;
      const nearFooter = footerTop < vh - 16;
      // Hide while the visitor is inside the contact area (the same CTA is right there),
      // and tuck the bar away while scrolling down so it never rides over fresh content.
      const contactTop = contact ? contact.getBoundingClientRect().top : Number.POSITIVE_INFINITY;
      const inContactSection = contactTop < vh * 0.78;
      setVisible(pastHero && !nearFooter && !inContactSection && lastDirection === 'up');
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, [enabled]);

  if (!enabled || !visible) return null;

  const status = (availability || '').trim() || 'Đang nhận lịch quay dựng';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-[calc(12px+var(--safe-bottom))] lg:hidden">
      <div
        role="region"
        aria-label="Liên hệ nhanh"
        className="mobile-brief-bar pointer-events-auto mx-auto flex max-w-[460px] items-center justify-between gap-3 rounded-[12px] border border-[var(--app-border-control)] bg-[var(--app-surface)] py-2 pl-4 pr-2 shadow-[0_18px_44px_rgba(0,0,0,0.65)]"
      >
        <span className="type-meta flex min-w-0 items-center gap-2 font-medium text-white">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--app-accent-bright)]"
          />
          <span className="truncate" title={status}>
            {status}
          </span>
        </span>
        <button type="button" onClick={onOpenContact} className="btn-primary shrink-0 !px-4">
          <span>Gửi brief</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
