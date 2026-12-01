interface CoinIconProps {
  size?: number;
  className?: string;
}

export function CoinIcon({ size = 20, className = '' }: CoinIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" fill="#facc15" stroke="#543847" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="6.5" fill="#fef08a" />
      <rect x="10.75" y="7.5" width="2.5" height="9" rx="1" fill="#ca8a04" />
    </svg>
  );
}
