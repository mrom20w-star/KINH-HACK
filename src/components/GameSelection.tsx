import { ChevronRight, Plane } from 'lucide-react';
import { GAMES_LIST, PLATFORMS, playCyberTone } from '../data/platforms';
import { GameId, PlatformKey } from '../types/venom';
import { PlatformLogo } from './PlatformLogo';
import { VenomEmblem } from './VenomEmblem';

interface GameSelectionProps {
  platformKey: PlatformKey;
  selectedGame: GameId | null;
  onSelectGame: (gameId: GameId) => void;
  onBackToPlatforms: () => void;
  soundEnabled: boolean;
}

export function GameSelection({
  platformKey,
  selectedGame,
  onSelectGame,
  onBackToPlatforms,
  soundEnabled,
}: GameSelectionProps) {
  const platform = PLATFORMS[platformKey];

  const handleChoose = (gameId: GameId) => {
    playCyberTone('success', soundEnabled);
    onSelectGame(gameId);
  };

  return (
    <div className="kc-app-shell">
      <div className="kc-master-card overflow-visible">
        <button
          type="button"
          className="kc-game-next"
          onClick={onBackToPlatforms}
          aria-label="العودة لاختيار المنصة"
          title="العودة لاختيار المنصة"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <VenomEmblem />

        <div className="mt-2 flex items-center justify-center gap-2 text-xs text-[var(--text-secondary)]">
          <PlatformLogo platformKey={platformKey} size="sm" />
          <span className="font-cyber font-bold text-[var(--neon-blue)]">
            {platform.name} · {platform.arabicName}
          </span>
        </div>

        <h1 className="kc-brand-title">KINH HACK</h1>
        <p className="kc-brand-sub">
          اختر السكربت لتشغيله على سيرفر منصة {platform.arabicName}
        </p>

        <div className="kc-section-label">السكربت المتاح</div>

        <div className="mx-auto max-w-[230px]">
          {GAMES_LIST.map((game) => {
            const isSelected = selectedGame === game.id;
            return (
              <button
                key={game.id}
                type="button"
                className={`kc-platform-card w-full ${isSelected ? 'selected' : ''}`}
                onClick={() => handleChoose(game.id)}
              >
                <span className="kc-game-icon" data-game={game.id}>
                  <Plane className="h-8 w-8" strokeWidth={1.75} />
                </span>
                <span className="kc-platform-name">{game.label}</span>
                <span className="text-[10.5px] tracking-wide text-[var(--text-secondary)]">
                  {game.hint}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="mx-auto mt-6 block cursor-pointer text-[12px] font-semibold text-[var(--text-secondary)] underline-offset-4 transition-colors hover:text-[var(--neon-blue)] hover:underline"
          onClick={() => {
            playCyberTone('click', soundEnabled);
            onBackToPlatforms();
          }}
        >
          رجوع للمنصة
        </button>
      </div>
    </div>
  );
}
