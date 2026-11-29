import { useState } from 'react';
import {
  ChevronRight,
  Copy,
  Info,
  Plane,
  Plug,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DEFAULT_PROMO_CODE,
  MIN_DEPOSIT_TEXT,
  PLATFORMS,
  playCyberTone,
} from '../data/platforms';
import { PlatformKey } from '../types/venom';
import { CrashPredictor } from './CrashPredictor';
import { PlatformLogo } from './PlatformLogo';
import { VenomEmblem } from './VenomEmblem';

interface PredictorDashboardProps {
  platformKey: PlatformKey;
  playerId: string;
  onBackToPlatforms: () => void;
  onNotify: (msg: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function PredictorDashboard({
  platformKey,
  playerId,
  onBackToPlatforms,
  onNotify,
  soundEnabled,
  onToggleSound,
}: PredictorDashboardProps) {
  const platform = PLATFORMS[platformKey];
  const [showInspectModal, setShowInspectModal] = useState(false);

  const handleCopyPromo = () => {
    navigator.clipboard?.writeText(DEFAULT_PROMO_CODE).catch(() => {});
    playCyberTone('success', soundEnabled);
    onNotify(`تم نسخ البروموكود ${DEFAULT_PROMO_CODE}`);
  };

  return (
    <>
      <div className="kc-app-shell-wide">
        <div className="kc-master-card">
          {/* Top action controls */}
          <div className="mb-4 flex items-center justify-between gap-3">
            <button
              type="button"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-light)] bg-white/5 text-[var(--neon-blue)] transition-colors hover:border-[var(--neon-blue)] hover:bg-[#00ff88]/10"
              onClick={() => {
                playCyberTone('click', soundEnabled);
                onBackToPlatforms();
              }}
              aria-label="العودة للرئيسية"
              title="العودة للرئيسية"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-bold text-[var(--text-secondary)] transition-colors hover:border-[var(--neon-blue)] hover:text-[var(--neon-blue)] whitespace-nowrap"
                onClick={() => {
                  playCyberTone('click', soundEnabled);
                  setShowInspectModal(true);
                }}
              >
                <Info className="h-3.5 w-3.5" />
                <span>تعليمات التفعيل</span>
              </button>

              <button
                type="button"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[var(--text-secondary)] transition-colors hover:border-[var(--neon-blue)] hover:text-[var(--neon-blue)]"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'كتم الصوت' : 'تفعيل الصوت'}
                title={soundEnabled ? 'كتم الصوت' : 'تفعيل الصوت'}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[330px_1fr] lg:items-start">
            {/* Left / Top Control & HUD Column */}
            <div className="flex flex-col items-center gap-4">
              <VenomEmblem compact />

              <div className="text-center">
                <h1 className="kc-brand-title !my-1 !text-[24px]">
                  KINH HACK
                </h1>
                <p className="font-cyber text-[11px] tracking-[2px] text-[var(--text-secondary)]">
                  CRASH / AVIATOR ENGINE
                </p>
              </div>

              {/* HUD Badges */}
              <div className="grid w-full grid-cols-2 gap-2.5">
                <div className="kc-badge">
                  <div className="icon">ID</div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    ID
                  </div>
                  <div className="mr-auto font-mono-cyber text-[12px] font-extrabold text-[var(--neon-blue)] truncate">
                    {playerId || '------'}
                  </div>
                </div>

                <div className="kc-badge">
                  <div className="icon">
                    <Plug className="h-3.5 w-3.5" />
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    Server
                  </div>
                  <span className="kc-dot live mr-auto" title="متصل" />
                </div>
              </div>

              <div className="kc-badge w-full justify-between">
                <div className="flex items-center gap-2.5">
                  <PlatformLogo platformKey={platformKey} size="sm" />
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    المنصة
                  </span>
                </div>
                <span className="font-cyber text-[12px] font-extrabold text-[var(--neon-blue)]">
                  {platform.name} · {platform.arabicName}
                </span>
              </div>

              {/* Active Game Indicator */}
              <div className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--border-light)] bg-[#00ff88]/10 px-4 py-3 text-sm font-extrabold text-[var(--neon-blue)]">
                <Plane className="h-4 w-4" />
                <span>سكربت الطيارة (Crash / Aviator)</span>
              </div>
            </div>

            {/* Right / Main Predictor Stage */}
            <div className="w-full">
              <CrashPredictor
                soundEnabled={soundEnabled}
                onNotify={onNotify}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Activation / Promo Modal */}
      {showInspectModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[420px] rounded-[24px] border border-[var(--border-light)] bg-[#061412] p-6 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-cyber text-[18px] font-extrabold text-[var(--neon-blue)]">
                تعليمات التفعيل والربط
              </h2>
              <button
                type="button"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 text-white/70 hover:text-white"
                onClick={() => setShowInspectModal(false)}
                aria-label="إغلاق"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-[13px] leading-relaxed text-white/90">
              <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--neon-blue)] text-xs font-black text-black">
                  1
                </span>
                <p>
                  أقل مبلغ للإيداع على منصة <b>{platform.arabicName}</b> هو{' '}
                  <b>{MIN_DEPOSIT_TEXT}</b> لضمان استقرار المزامنة.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--neon-blue)] text-xs font-black text-black">
                  2
                </span>
                <p>
                  استخدم بروموكود{' '}
                  <span className="font-cyber font-bold text-[var(--neon-blue)]">
                    {DEFAULT_PROMO_CODE}
                  </span>{' '}
                  على منصة {platform.arabicName}.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                className="kc-btn-main"
                onClick={handleCopyPromo}
              >
                <Copy className="h-4 w-4" />
                <span>نسخ البروموكود {DEFAULT_PROMO_CODE}</span>
              </button>

              <button
                type="button"
                className="kc-btn-ghost"
                onClick={() => setShowInspectModal(false)}
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
