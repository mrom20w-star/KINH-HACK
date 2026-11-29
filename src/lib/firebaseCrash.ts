import { getApp, getApps, initializeApp } from 'firebase/app';
import { getDatabase, ref, set } from 'firebase/database';

export const FIREBASE_CRASH_DB_URL = 'https://mrwan-dd795-default-rtdb.firebaseio.com';

const firebaseConfig = {
  databaseURL: FIREBASE_CRASH_DB_URL,
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const crashDb = getDatabase(app);

export type CrashPhase = 'waiting' | 'flight' | 'crashed';

export interface CrashCurrentData {
  roundNumber: number;
  phase: CrashPhase;
  crashPoint: number;
  roundStartedAt?: number;
  flightStartedAt?: number;
  updatedAt?: number;
  clientId?: string;
}

export interface CrashHistoryItem {
  roundNumber: number;
  crashPoint: number;
  crashedAt?: number;
}

export interface LockedPrediction {
  roundNumber: number;
  crashPoint: number;
  updatedAt: number;
}

export async function writeCrashOverride(params: {
  targetRound: number;
  crashPoint: number;
  current: CrashCurrentData | null;
}): Promise<{ ok: boolean; error?: string }> {
  const { targetRound, crashPoint, current } = params;

  if (!Number.isInteger(targetRound) || targetRound <= 0) {
    return { ok: false, error: 'رقم الجولة غير صحيح' };
  }
  if (!Number.isFinite(crashPoint) || crashPoint < 1) {
    return { ok: false, error: 'يجب أن تكون القيمة 1.00 أو أكبر' };
  }

  if (current) {
    const isCurrentWaiting =
      targetRound === current.roundNumber && current.phase === 'waiting';
    const isFutureRound = targetRound > current.roundNumber;

    if (!isCurrentWaiting && !isFutureRound) {
      return {
        ok: false,
        error: 'مسموح فقط للجولة القادمة أو الحالية أثناء مرحلة الانتظار (waiting)',
      };
    }
  }

  await set(ref(crashDb, 'crash/override'), {
    roundNumber: targetRound,
    crashPoint: Number(crashPoint.toFixed(2)),
    updatedAt: Date.now(),
  });

  return { ok: true };
}
