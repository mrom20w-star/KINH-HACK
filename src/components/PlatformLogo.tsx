import { PlatformKey } from '../types/venom';

interface PlatformLogoProps {
  platformKey: PlatformKey;
  size?: 'sm' | 'md' | 'lg';
}

export function PlatformLogo({ size = 'lg' }: PlatformLogoProps) {
  const dimClass =
    size === 'sm'
      ? 'w-6 h-6 rounded-md text-[10px]'
      : size === 'md'
      ? 'w-9 h-9 rounded-[10px] text-xs'
      : 'w-full h-full text-xl';

  return (
    <div
      className={`${dimClass} flex items-center justify-center bg-gradient-to-br from-[#07261c] via-[#0d3b2c] to-[#04140e] border border-[#00ff88]/40`}
    >
      <svg viewBox="0 0 48 48" className="w-[74%] h-[74%]" aria-hidden="true">
        <defs>
          <linearGradient id="wow-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00ff88" />
            <stop offset="100%" stopColor="#00d2ff" />
          </linearGradient>
        </defs>
        <path
          d="M7 14L13.5 34H19L24 20.5L29 34H34.5L41 14H35.5L31.5 27.5L26.8 14H21.2L16.5 27.5L12.5 14H7Z"
          fill="url(#wow-g)"
        />
      </svg>
    </div>
  );
}
