import { useEffect, useRef, useState } from 'react';
import { limitToLast, onValue, query, ref } from 'firebase/database';
import {
  AlertTriangle,
  Clock,
  Lock,
  Plane,
  Radio,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import { playCyberTone } from '../data/platforms';
import {
  CrashCurrentData,
  CrashHistoryItem,
  LockedPrediction,
  crashDb,
  writeCrashOverride,
} from '../lib/firebaseCrash';

interface CrashPredictorProps {
  soundEnabled: boolean;
  onNotify: (msg: string) => void;
}

export function CrashPredictor({ soundEnabled, onNotify }: CrashPredictorProps) {
  const lastShownRound = useRef<number | null>(null);

  const [dbClosed, setDbClosed] = useState<boolean>(false);
  const [closedReason, setClosedReason] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState<boolean>(true);
  const [currentState, setCurrentState] = useState<CrashCurrentData | null>(null);
  const [lockedPrediction, setLockedPrediction] = useState<LockedPrediction | null>(null);
  const [history, setHistory] = useState<CrashHistoryItem[]>([]);
  const [displayedMult, setDisplayedMult] = useState<number>(1.0);

  // Optional Override form state
  const [showOverride, setShowOverride] = useState<boolean>(false);
  const [overrideRound, setOverrideRound] = useState<string>('');
  const [overridePoint, setOverridePoint] = useState<string>('');
  const [isSendingOverride, setIsSendingOverride] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  const onNotifyRef = useRef(onNotify);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    onNotifyRef.current = onNotify;
  }, [onNotify]);

  // Subscribe strictly to Firebase RTDB crash/enabled, crash/current, and recent crash/history
  useEffect(() => {
    const enabledRef = ref(crashDb, 'crash/enabled');
    const currentRef = ref(crashDb, 'crash/current');
    const historyQuery = query(ref(crashDb, 'crash/history'), limitToLast(6));

    const handleClosed = (reason: string) => {
      lastShownRound.current = null;
      setLockedPrediction(null);
      setCurrentState(null);
      setDbClosed(true);
      setClosedReason(reason);
      setIsSyncing(false);
    };

    const unsubEnabled = onValue(
      enabledRef,
      (snap) => {
        const val = snap.val();
        if (val === false) {
          handleClosed('قاعدة البيانات مغلقة حالياً (crash/enabled === false)');
        } else {
          setDbClosed(false);
          setClosedReason('');
        }
      },
      (err) => {
        const msg = err?.message ?? '';
        if (msg.toUpperCase().includes('PERMISSION_DENIED')) {
          handleClosed('قاعدة البيانات مغلقة (PERMISSION_DENIED)');
        } else {
          handleClosed('تعذر الاتصال بقاعدة البيانات');
        }
      }
    );

    const unsubCurrent = onValue(
      currentRef,
      (snap) => {
        setIsSyncing(false);
        const raw = snap.val();

        if (raw === false || raw === null) {
          handleClosed('قاعدة البيانات مغلقة أو لا توجد جولة متاحة حالياً');
          return;
        }

        if (typeof raw !== 'object') {
          handleClosed('بيانات الجولة غير صالحة');
          return;
        }

        const data = raw as CrashCurrentData;
        setDbClosed(false);
        setClosedReason('');
        setCurrentState(data);

        // STRICT LOCKING CONDITIONS:
        // Show/update prediction ONLY when:
        // 1) data.phase === "waiting"
        // 2) data.roundNumber !== lastShownRound.current
        // 3) data.crashPoint >= 1
        if (
          data.phase === 'waiting' &&
          typeof data.roundNumber === 'number' &&
          Number.isInteger(data.roundNumber) &&
          data.roundNumber !== lastShownRound.current &&
          typeof data.crashPoint === 'number' &&
          data.crashPoint >= 1
        ) {
          lastShownRound.current = data.roundNumber;
          const nextPrediction: LockedPrediction = {
            roundNumber: data.roundNumber,
            crashPoint: data.crashPoint,
            updatedAt: data.updatedAt ?? Date.now(),
          };
          setLockedPrediction(nextPrediction);
          playCyberTone('signal', soundEnabledRef.current);
          onNotifyRef.current(
            `توقع الجولة #${data.roundNumber}: ${data.crashPoint.toFixed(2)}x`
          );
        }
        // During "flight" and "crashed", lockedPrediction & lastShownRound stay strictly frozen.
      },
      (err) => {
        const msg = err?.message ?? '';
        if (msg.toUpperCase().includes('PERMISSION_DENIED')) {
          handleClosed('قاعدة البيانات مغلقة (PERMISSION_DENIED)');
        } else {
          handleClosed('تم إغلاق الاتصال بقاعدة البيانات');
        }
      }
    );

    const unsubHistory = onValue(
      historyQuery,
      (snap) => {
        const val = snap.val();
        if (!val || typeof val !== 'object') {
          setHistory([]);
          return;
        }
        const items = Object.values(val as Record<string, CrashHistoryItem>)
          .filter(
            (item) =>
              item &&
              typeof item.roundNumber === 'number' &&
              typeof item.crashPoint === 'number'
          )
          .sort((a, b) => b.roundNumber - a.roundNumber)
          .slice(0, 6);
        setHistory(items);
      },
      () => {
        // Ignore history read errors independently
      }
    );

    return () => {
      unsubEnabled();
      unsubCurrent();
      unsubHistory();
    };
  }, []);

  // Animate the airplane trajectory curve smoothly whenever a new lockedPrediction arrives
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawGrid = (w: number, h: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(0, 255, 136, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < w; gx += 55) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 30; gy < h; gy += 36) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
    };

    if (dbClosed || !lockedPrediction) {
      drawGrid(canvas.width, canvas.height);
      setDisplayedMult(1.0);
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = lockedPrediction.crashPoint;
    const duration = prefersReduced ? 0 : 900;
    const start = performance.now();
    let frameId = 0;

    const renderFrame = (now: number) => {
      const progress = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentVal = 1 + (target - 1) * eased;
      setDisplayedMult(currentVal);

      const w = canvas.width;
      const h = canvas.height;
      drawGrid(w, h);

      const startX = 24;
      const startY = h - 22;
      const endX = startX + (w - 58) * eased;
      const heightRatio = Math.min(0.82, Math.log2(target + 0.5) / 4.2);
      const endY = startY - (h - 46) * heightRatio * eased;

      // Area gradient under curve
      const grad = ctx.createLinearGradient(0, endY, 0, startY);
      grad.addColorStop(0, 'rgba(0, 255, 136, 0.28)');
      grad.addColorStop(1, 'rgba(0, 255, 136, 0.01)');

      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(
        startX + (endX - startX) * 0.58,
        startY - (startY - endY) * 0.18,
        endX,
        endY
      );
      ctx.lineTo(endX, startY);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Glowing flight stroke
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(
        startX + (endX - startX) * 0.58,
        startY - (startY - endY) * 0.18,
        endX,
        endY
      );
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(0, 255, 136, 0.7)';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Leading aircraft target dot
      ctx.beginPath();
      ctx.arc(endX, endY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#00d2ff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(endX, endY, 10, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 210, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (progress < 1) {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    frameId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(frameId);
  }, [dbClosed, lockedPrediction]);

  const handleSendOverride = async () => {
    const parsedRound = Number.parseInt(overrideRound, 10);
    const parsedPoint = Number.parseFloat(overridePoint);

    setIsSendingOverride(true);
    try {
      const res = await writeCrashOverride({
        targetRound: parsedRound,
        crashPoint: parsedPoint,
        current: currentState,
      });

      if (!res.ok) {
        playCyberTone('error', soundEnabled);
        onNotify(res.error ?? 'تعذر إرسال التوقع المخصص');
      } else {
        playCyberTone('success', soundEnabled);
        onNotify(`تم إرسال توقع مخصص للجولة #${parsedRound}`);
        setOverrideRound('');
        setOverridePoint('');
      }
    } catch {
      playCyberTone('error', soundEnabled);
      onNotify('فشل الكتابة في قاعدة البيانات — تحقق من الصلاحيات');
    } finally {
      setIsSendingOverride(false);
    }
  };

  const phaseLabel =
    currentState?.phase === 'waiting'
      ? 'مرحلة الانتظار (قبل الإقلاع)'
      : currentState?.phase === 'flight'
      ? 'الطيارة في الجو (التوقع مقفل)'
      : currentState?.phase === 'crashed'
      ? 'انفجرت الجولة (بانتظار الجولة الجديدة)'
      : 'جاري المزامنة...';

  const phaseStyle =
    currentState?.phase === 'waiting'
      ? 'text-[#00ff88] border-[#00ff88]/30 bg-[#00ff88]/10'
      : currentState?.phase === 'flight'
      ? 'text-[#00d2ff] border-[#00d2ff]/30 bg-[#00d2ff]/10'
      : 'text-amber-400 border-amber-400/30 bg-amber-400/10';

  if (dbClosed) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-[22px] border border-red-500/35 bg-red-950/20 p-7 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500/15 text-red-400 shadow-[0_0_24px_rgba(239,68,68,0.28)]">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-extrabold text-red-400">
          قاعدة البيانات مغلقة
        </h2>
        <p className="max-w-sm text-xs leading-relaxed text-white/80">
          {closedReason || 'تم إيقاف عرض التوقعات لأن قاعدة البيانات غير متاحة أو مغلقة حالياً.'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Live Trajectory Viewport (Preserved Airplane Visual Design) */}
      <div className="relative overflow-hidden rounded-[22px] border border-[var(--border-light)] bg-[#020a09] p-4 shadow-[inset_0_0_30px_rgba(0,255,136,0.06)]">
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-1.5">
            <Plane className="h-4 w-4 text-[var(--neon-blue)]" />
            <span>نقطة الانفجار المتوقعة</span>
          </div>
          <span className="font-mono-cyber text-[11px] text-white/85">
            {lockedPrediction
              ? `جولة #${lockedPrediction.roundNumber}`
              : currentState
              ? `جولة #${currentState.roundNumber}`
              : 'مزامنة...'}
          </span>
        </div>

        <div className="my-3 text-center">
          {lockedPrediction ? (
            <div className="font-cyber text-4xl font-black tracking-wider text-[var(--neon-blue)] drop-shadow-[0_0_18px_rgba(0,255,136,0.4)] font-mono-cyber sm:text-5xl">
              {displayedMult.toFixed(2)}x
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-1.5 py-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#00d2ff]">
                <Clock className="h-4 w-4 animate-pulse" />
                <span>
                  {isSyncing
                    ? 'جاري الاتصال بالسيرفر التلقائي...'
                    : 'بانتظار بدء الجولة الجديدة (waiting)...'}
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)]">
                سيظهر التوقع المضمون تلقائياً قبل الإقلاع مباشرة
              </p>
            </div>
          )}
        </div>

        <canvas
          ref={canvasRef}
          width={420}
          height={148}
          className="h-[148px] w-full rounded-xl bg-black/40"
        />

        {/* Sync Status & Phase Row */}
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs">
            <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--neon-blue)]" />
              <span>المزامنة التلقائية</span>
            </div>
            <span className="flex items-center gap-1.5 font-bold text-[var(--neon-blue)]">
              <Radio className="h-3.5 w-3.5" />
              <span>متصل مباشر</span>
            </span>
          </div>

          <div
            className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-bold ${phaseStyle}`}
          >
            <div className="flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" />
              <span>الحالة</span>
            </div>
            <span className="truncate">{phaseLabel}</span>
          </div>
        </div>
      </div>

      {/* Live History from Firebase RTDB crash/history */}
      <div className="rounded-[16px] border border-white/10 bg-white/[0.025] p-3.5">
        <div className="mb-2.5 flex items-center justify-between text-xs font-bold text-[var(--text-secondary)]">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-[var(--neon-blue)]" />
            <span>آخر الجولات المسجلة</span>
          </div>
          {currentState && (
            <span className="font-mono-cyber text-[11px]">
              الحالية #{currentState.roundNumber}
            </span>
          )}
        </div>

        {history.length > 0 ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {history.map((item) => (
              <div
                key={item.roundNumber}
                className="flex flex-col items-center rounded-xl border border-white/10 bg-black/45 px-2 py-2 text-center"
              >
                <span className="font-mono-cyber text-[10px] text-[var(--text-secondary)]">
                  #{item.roundNumber}
                </span>
                <span className="font-mono-cyber text-xs font-bold text-white/95">
                  {item.crashPoint.toFixed(2)}x
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-xs text-[var(--text-secondary)]">
            جاري تحميل سجل الجولات...
          </p>
        )}
      </div>

      {/* Optional Override Control */}
      <div className="rounded-[16px] border border-white/10 bg-white/[0.02] p-3">
        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--neon-blue)]"
          onClick={() => {
            playCyberTone('click', soundEnabled);
            setShowOverride((v) => !v);
            if (!overrideRound && currentState) {
              const suggested =
                currentState.phase === 'waiting'
                  ? currentState.roundNumber
                  : currentState.roundNumber + 1;
              setOverrideRound(String(suggested));
            }
          }}
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--neon-blue)]" />
            <span>توقع مخصص (Override)</span>
          </span>
          <span>{showOverride ? 'إخفاء' : 'فتح'}</span>
        </button>

        {showOverride && (
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_1fr_auto]">
            <input
              type="number"
              inputMode="numeric"
              className="rounded-xl border border-white/10 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-[var(--neon-blue)] font-mono-cyber"
              placeholder="رقم الجولة المستهدفة"
              value={overrideRound}
              onChange={(e) => setOverrideRound(e.target.value)}
            />
            <input
              type="number"
              step="0.01"
              min="1"
              inputMode="decimal"
              className="rounded-xl border border-white/10 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-[var(--neon-blue)] font-mono-cyber"
              placeholder="القيمة (مثلاً 2.33)"
              value={overridePoint}
              onChange={(e) => setOverridePoint(e.target.value)}
            />
            <button
              type="button"
              disabled={isSendingOverride}
              onClick={handleSendOverride}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-l from-[var(--neon-blue)] to-[var(--neon-purple)] px-4 py-2.5 text-xs font-extrabold text-black disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{isSendingOverride ? 'جاري الإرسال...' : 'إرسال'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
