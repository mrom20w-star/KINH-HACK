import { GameId, PlatformInfo, PlatformKey } from '../types/venom';

export const VENOM_EMBLEM_SRC = '/src/assets/images/kinh_hack_logo_1795959450188.jpg';

export const DEFAULT_PROMO_CODE = 'AM99';
export const MIN_DEPOSIT_TEXT = '300 جنيه أو أكثر';

export const PLATFORMS: Record<PlatformKey, PlatformInfo> = {
  WOW: {
    key: 'WOW',
    name: 'WowBet',
    arabicName: 'واو بيت',
    promoCode: DEFAULT_PROMO_CODE,
  },
};

export const PLATFORM_LIST: PlatformInfo[] = [PLATFORMS.WOW];

export interface GameOption {
  id: GameId;
  label: string;
  hint: string;
}

export const GAMES_LIST: GameOption[] = [
  {
    id: 'crash',
    label: 'الطيارة',
    hint: 'Crash / Aviator Live',
  },
];

export function playCyberTone(type: 'click' | 'success' | 'signal' | 'error', enabled = true) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.06);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === 'success') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.setValueAtTime(810, now + 0.08);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'signal') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.14);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.16);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.15);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.16);
    }
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 300);
  } catch {
    // Ignore audio context blocks
  }
}
