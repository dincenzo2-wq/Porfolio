import { formatRoleSentence } from '../../utils/portfolioLogic';

interface HeroRolesProps {
  roles: string[];
  variant?: 'inline' | 'pills';
  align?: 'start' | 'center';
  className?: string;
}

/**
 * Renders the profile's role list in the Hero byline.
 * Defaults to a quiet credit line in sentence case; `pills` remains available
 * for surfaces that genuinely need separate tags.
 */
export function HeroRoles({
  roles,
  variant = 'inline',
  align = 'center',
  className = '',
}: HeroRolesProps) {
  const items = (roles || [])
    .map(formatRoleSentence)
    .filter((role) => role.length > 0);
  const justifyClass = align === 'start' ? 'justify-start' : 'justify-center';

  if (items.length === 0) return null;

  if (variant === 'pills') {
    return (
      <span className={`inline-flex flex-wrap items-center ${justifyClass} gap-2 ${className}`}>
        {items.map((role, index) => (
          <span
            key={`${role}-${index}`}
            className="type-meta inline-flex items-center rounded-full border border-[var(--app-border)] bg-[var(--app-surface)] px-3 py-1 font-medium leading-none text-[var(--app-text-2)]"
          >
            {role}
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className={`inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 ${justifyClass} ${className}`}>
      {items.map((role, index) => (
        <span
          key={`${role}-${index}`}
          className="inline-flex items-center gap-x-2.5"
        >
          <span className="type-small whitespace-nowrap font-medium leading-snug text-[var(--app-text-2)]">
            {role}
          </span>
          {index < items.length - 1 && (
            <span
              aria-hidden="true"
              className="text-[var(--app-text-3)]"
            >
              ·
            </span>
          )}
        </span>
      ))}
    </span>
  );
}
