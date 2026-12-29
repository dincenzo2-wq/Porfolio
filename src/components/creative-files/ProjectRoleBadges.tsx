import { useMemo } from 'react';
import { Camera, Film, Layers, Palette, Scissors } from 'lucide-react';
import { parseDeliverableRoles } from '../../utils/portfolioLogic';

interface ProjectRoleBadgesProps {
  roles?: string | string[];
  tone?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

interface RoleRule {
  pattern: RegExp;
  icon: typeof Camera;
  fullLabel: string;
  compactLabel: string;
}

const ROLE_RULES: RoleRule[] = [
  {
    pattern: /quay|shoot|\bdp\b|\bdop\b|cam|cinematograph/i,
    icon: Camera,
    fullLabel: 'Quay phim',
    compactLabel: 'Quay',
  },
  {
    pattern: /dựng|edit|cut|recap|reel/i,
    icon: Scissors,
    fullLabel: 'Dựng phim',
    compactLabel: 'Dựng',
  },
  {
    pattern: /color|chỉnh màu|grad/i,
    icon: Palette,
    fullLabel: 'Color',
    compactLabel: 'Color',
  },
  {
    pattern: /motion|vfx|\b2d\b|\b3d\b|typo|graphic|animat/i,
    icon: Layers,
    fullLabel: 'Motion',
    compactLabel: 'Motion',
  },
];

interface ResolvedRole {
  key: string;
  label: string;
  Icon: typeof Camera;
}

function resolveRoles(roles: string | string[] | undefined, compact: boolean): ResolvedRole[] {
  const parsed = parseDeliverableRoles(roles);
  if (parsed.length === 0) return [];

  const result: ResolvedRole[] = [];
  const seen = new Set<string>();

  for (const raw of parsed) {
    const cleaned = raw.trim();
    if (!cleaned) continue;

    const matches = ROLE_RULES.filter((rule) => rule.pattern.test(cleaned));
    const Icon = matches[0]?.icon ?? Film;
    // Keep the original label when one entry combines roles (e.g. "Quay & Dựng").
    const label =
      matches.length === 1
        ? compact
          ? matches[0].compactLabel
          : matches[0].fullLabel
        : cleaned;

    const key = label.toLocaleLowerCase('vi');
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ key, label, Icon });
  }

  return result;
}

/**
 * Role credits for a project card or player header. These read as quiet
 * metadata (icon + text), never as coloured pills that compete with the film.
 */
export function ProjectRoleBadges({
  roles,
  tone = 'light',
  compact = false,
  className = '',
}: ProjectRoleBadgesProps) {
  const badges = useMemo(() => resolveRoles(roles, compact), [roles, compact]);
  if (badges.length === 0) return null;

  const isDark = tone === 'dark';

  return (
    <span
      aria-label={`Vai trò thực hiện: ${badges.map((badge) => badge.label).join(', ')}`}
      className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${className}`.trim()}
    >
      {badges.map(({ key, label, Icon }) => (
        <span
          key={key}
          className={`type-meta inline-flex items-center gap-1.5 font-medium leading-tight ${
            isDark ? 'text-[var(--app-text-2)]' : 'text-[var(--app-text-2)]'
          }`}
        >
          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">{label}</span>
        </span>
      ))}
    </span>
  );
}
