import { useState } from 'react';
import { Shield } from 'lucide-react';
import { VENOM_EMBLEM_SRC } from '../data/platforms';

interface VenomEmblemProps {
  compact?: boolean;
}

export function VenomEmblem({ compact = false }: VenomEmblemProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="kc-profile-box">
      <div
        className="kc-profile-hex"
        style={compact ? { width: 'min(100%, 168px)' } : undefined}
      >
        {!imgError ? (
          <img
            src={VENOM_EMBLEM_SRC}
            alt="KINH HACK Logo"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#061c17] via-[#040d0c] to-[#1f0707] text-[#00ff88]">
            <Shield className="h-12 w-12" />
            <span className="mt-2 font-cyber text-xs font-bold tracking-widest text-white">
              KINH HACK
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
