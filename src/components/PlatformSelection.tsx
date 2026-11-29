import { ArrowLeft, Check } from 'lucide-react';
import { PLATFORM_LIST, PLATFORMS, playCyberTone } from '../data/platforms';
import { PlatformKey } from '../types/venom';
import { PlatformLogo } from './PlatformLogo';
import { VenomEmblem } from './VenomEmblem';

interface PlatformSelectionProps {
  selectedPlatform: PlatformKey | null;
  onSelectPlatform: (key: PlatformKey) => void;
  onContinue: () => void;
  onNotify: (msg: string) => void;
  soundEnabled: boolean;
}

export function PlatformSelection({
  selectedPlatform,
  onSelectPlatform,
  onContinue,
  onNotify,
  soundEnabled,
}: PlatformSelectionProps) {
  const activePlatform = selectedPlatform ? PLATFORMS[selectedPlatform] : null;

  const handleSelect = (key: PlatformKey) => {
    playCyberTone('click', soundEnabled);
    onSelectPlatform(key);
  };

  const handleContinue = () => {
    if (!activePlatform) {
      playCyberTone('error', soundEnabled);
      onNotify('اختر المنصة أولاً');
      return;
    }
    playCyberTone('success', soundEnabled);
    onContinue();
  };

  return (
    <div className="kc-app-shell">
      <div className="kc-master-card">
        <VenomEmblem />

        <h1 className="kc-brand-title">KINH HACK</h1>
        <p className="kc-brand-sub">
          اختر المنصة لتشغيل المؤشر على سيرفرها الخاص
        </p>

        <div className="kc-section-label">المنصة المتاحة</div>

        <div className="mx-auto max-w-[230px]">
          {PLATFORM_LIST.map((platform) => {
            const isSelected = selectedPlatform === platform.key;
            return (
              <button
                key={platform.key}
                type="button"
                className={`kc-platform-card w-full ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelect(platform.key)}
                aria-pressed={isSelected}
              >
                <span className="kc-platform-check" aria-hidden="true">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                <span className="kc-platform-img-wrap">
                  <PlatformLogo platformKey={platform.key} size="lg" />
                </span>
                <span className="kc-platform-name">{platform.name}</span>
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  منصة {platform.arabicName}
                </span>
              </button>
            );
          })}
        </div>

        {activePlatform && (
          <div className="mt-6 flex flex-col gap-3">
            <div className="kc-chosen-strip">
              <PlatformLogo platformKey={activePlatform.key} size="md" />
              <div className="flex-1 text-right">
                <div className="text-[11px] text-[var(--text-secondary)]">
                  المنصة المختارة
                </div>
                <div className="font-cyber text-[13px] font-extrabold tracking-wide text-[var(--neon-blue)]">
                  {activePlatform.name} · {activePlatform.arabicName}
                </div>
              </div>
            </div>

            <button
              type="button"
              className="kc-btn-main whitespace-nowrap"
              onClick={handleContinue}
            >
              <span>متابعة</span>
              <ArrowLeft className="h-4 w-4" />
            </button>

            <p className="text-center text-[11px] leading-relaxed text-[var(--text-secondary)]">
              اضغط «متابعة» للانتقال إلى تشغيل سكربت الطيارة على منصة {activePlatform.arabicName}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
