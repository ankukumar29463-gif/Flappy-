import { MedalTier } from '../game/types';

interface MedalBadgeProps {
  tier: MedalTier;
}

const MEDAL_CONFIG: Record<
  Exclude<MedalTier, 'NONE'>,
  { label: string; fill: string; highlight: string; rim: string; ribbon: string }
> = {
  BRONZE: {
    label: 'Bronze',
    fill: '#d97742',
    highlight: '#f3a678',
    rim: '#8c441e',
    ribbon: '#b91c1c',
  },
  SILVER: {
    label: 'Silver',
    fill: '#cbd5e1',
    highlight: '#f8fafc',
    rim: '#64748b',
    ribbon: '#2563eb',
  },
  GOLD: {
    label: 'Gold',
    fill: '#facc15',
    highlight: '#fef08a',
    rim: '#b45309',
    ribbon: '#dc2626',
  },
  PLATINUM: {
    label: 'Platinum',
    fill: '#e0f2fe',
    highlight: '#ffffff',
    rim: '#0284c7',
    ribbon: '#0f766e',
  },
  DIAMOND: {
    label: 'Diamond',
    fill: '#67e8f9',
    highlight: '#ecfeff',
    rim: '#0e7490',
    ribbon: '#4338ca',
  },
  CROWN: {
    label: 'Crown',
    fill: '#fbbf24',
    highlight: '#fef9c3',
    rim: '#92400e',
    ribbon: '#991b1b',
  },
};

export function MedalBadge({ tier }: MedalBadgeProps) {
  if (tier === 'NONE') {
    return (
      <div className="flex flex-col items-center justify-center gap-1.5">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-[#9c8c4e] bg-[#bfb063]/60"
          aria-hidden="true"
        >
          <span className="font-display text-lg font-bold text-[#7c6e3b]">—</span>
        </div>
        <span className="text-xs font-semibold text-[#6b5344]">10 for Bronze</span>
      </div>
    );
  }

  const cfg = MEDAL_CONFIG[tier];

  return (
    <div className="flex flex-col items-center justify-center gap-1.5">
      <svg
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`${cfg.label} medal`}
      >
        {/* Ribbon */}
        <path d="M22 4L30 22H20L14 4H22Z" fill={cfg.ribbon} stroke="#543847" strokeWidth="2" />
        <path d="M42 4L34 22H44L50 4H42Z" fill={cfg.ribbon} stroke="#543847" strokeWidth="2" />

        {/* Outer coin */}
        <circle cx="32" cy="36" r="22" fill={cfg.fill} stroke="#543847" strokeWidth="2.5" />
        <circle cx="32" cy="36" r="17" fill={cfg.fill} stroke={cfg.rim} strokeWidth="2" />

        {/* Rim shine */}
        <path
          d="M20 28C22.5 23 27 20 32 20"
          stroke={cfg.highlight}
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Center Emblem */}
        {tier === 'DIAMOND' ? (
          <g>
            {/* Faceted Diamond Gem */}
            <path
              d="M24 28H40L44 34L32 47L20 34L24 28Z"
              fill="#cffafe"
              stroke="#0e7490"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M20 34H44"
              stroke="#0e7490"
              strokeWidth="1.5"
            />
            <path
              d="M27 28L25 34L32 47L39 34L37 28"
              stroke="#0891b2"
              strokeWidth="1.4"
              strokeLinejoin="round"
              fill="none"
            />
            <path d="M24 28H40L37 34H27L24 28Z" fill="#ffffff" fillOpacity="0.7" />
          </g>
        ) : tier === 'CROWN' ? (
          <g>
            {/* Regal 3-Peak Crown */}
            <path
              d="M20 42L18 29L26 35L32 26L38 35L46 29L44 42H20Z"
              fill="#fef08a"
              stroke="#78350f"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <rect
              x="20"
              y="40"
              width="24"
              height="3.5"
              rx="1"
              fill="#d97706"
              stroke="#78350f"
              strokeWidth="1.4"
            />
            <circle cx="18" cy="28" r="2" fill="#ef4444" stroke="#78350f" strokeWidth="1.2" />
            <circle cx="32" cy="25" r="2.2" fill="#3b82f6" stroke="#78350f" strokeWidth="1.2" />
            <circle cx="46" cy="28" r="2" fill="#ef4444" stroke="#78350f" strokeWidth="1.2" />
          </g>
        ) : (
          <path
            d="M32 25L34.9 31.1L41.6 32L36.7 36.7L37.9 43.3L32 40.1L26.1 43.3L27.3 36.7L22.4 32L29.1 31.1L32 25Z"
            fill={cfg.highlight}
            stroke={cfg.rim}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        )}
      </svg>
      <span className="text-xs font-bold text-[#543847]">{cfg.label}</span>
    </div>
  );
}
