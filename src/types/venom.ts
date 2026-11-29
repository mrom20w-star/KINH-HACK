export type PlatformKey = 'WOW';

export type GameId = 'crash';

export type AppStep = 'platforms' | 'games' | 'login' | 'predictor';

export type LoginSubView = 'form' | 'scan' | 'result';

export interface PlatformInfo {
  key: PlatformKey;
  name: string;
  arabicName: string;
  promoCode: string;
}

export interface CrashSignal {
  id: string;
  multiplier: number;
  confidence: number;
  risk: 'منخفض' | 'متوسط' | 'مرتفع';
  timestamp: string;
}
