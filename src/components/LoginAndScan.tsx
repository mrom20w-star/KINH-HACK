import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Copy,
  KeyRound,
  ScanLine,
  Upload,
  UserCheck,
} from 'lucide-react';
import {
  DEFAULT_PROMO_CODE,
  MIN_DEPOSIT_TEXT,
  PLATFORMS,
  playCyberTone,
} from '../data/platforms';
import { LoginSubView, PlatformKey } from '../types/venom';
import { PlatformLogo } from './PlatformLogo';
import { VenomEmblem } from './VenomEmblem';

interface LoginAndScanProps {
  platformKey: PlatformKey;
  playerId: string;
  onChangePlayerId: (id: string) => void;
  onChangePlatform: () => void;
  onBackToGames: () => void;
  onLoginSuccess: () => void;
  onNotify: (msg: string) => void;
  soundEnabled: boolean;
}

export function LoginAndScan({
  platformKey,
  playerId,
  onChangePlayerId,
  onChangePlatform,
  onBackToGames,
  onLoginSuccess,
  onNotify,
  soundEnabled,
}: LoginAndScanProps) {
  const platform = PLATFORMS[platformKey];
  const [subView, setSubView] = useState<LoginSubView>('form');
  const [activationCode, setActivationCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [codeExpiresAt, setCodeExpiresAt] = useState<number>(0);
  const [resultMeta, setResultMeta] = useState('');

  // Screenshot scan state
  const [promoImg, setPromoImg] = useState<string | null>(null);
  const [depositImg, setDepositImg] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [showGuidePopup, setShowGuidePopup] = useState(false);

  const promoInputRef = useRef<HTMLInputElement | null>(null);
  const depositInputRef = useRef<HTMLInputElement | null>(null);

  const openSubView = (view: LoginSubView) => {
    playCyberTone('click', soundEnabled);
    setSubView(view);
    if (view === 'scan') {
      setShowGuidePopup(true);
    }
  };

  const handleFilePick = (file: File | undefined, slot: 1 | 2) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = typeof e.target?.result === 'string' ? e.target.result : '';
      if (slot === 1) setPromoImg(dataUrl);
      else setDepositImg(dataUrl);
      playCyberTone('click', soundEnabled);
    };
    reader.readAsDataURL(file);
  };

  const handleStartScan = () => {
    if (!promoImg || !depositImg) {
      playCyberTone('error', soundEnabled);
      onNotify('يجب رفع الصورتين أولاً');
      return;
    }

    setIsScanning(true);
    playCyberTone('click', soundEnabled);

    setTimeout(() => {
      const randNum = Math.floor(Math.random() * 90000 + 10000);
      const code = `${DEFAULT_PROMO_CODE}-${randNum}`;
      const validityMinutes = Math.floor(Math.random() * 10) + 30;
      setGeneratedCode(code);
      setCodeExpiresAt(Date.now() + validityMinutes * 60 * 1000);
      setResultMeta(
        `منصة: ${platform.arabicName} · صلاحية: ${validityMinutes} دقيقة · تم الاستخراج بنجاح`
      );
      setIsScanning(false);
      playCyberTone('success', soundEnabled);
      setSubView('result');
    }, 1500);
  };

  const handleCopyCode = () => {
    if (!generatedCode) return;
    navigator.clipboard?.writeText(generatedCode).catch(() => {});
    setActivationCode(generatedCode);
    playCyberTone('success', soundEnabled);
    onNotify('تم نسخ الكود وتعبئته تلقائياً');

    setTimeout(() => {
      if (playerId.trim()) {
        onLoginSuccess();
      } else {
        setSubView('form');
      }
    }, 600);
  };

  const handleSubmitLogin = () => {
    if (!playerId.trim() || !activationCode.trim()) {
      playCyberTone('error', soundEnabled);
      onNotify('أكمل رقم المعرف وكود التفعيل');
      return;
    }

    const trimmed = activationCode.trim().toUpperCase();
    const isGeneratedValid =
      generatedCode !== null &&
      trimmed === generatedCode.toUpperCase() &&
      codeExpiresAt > Date.now();
    const isPatternValid = trimmed.startsWith(`${DEFAULT_PROMO_CODE}-`) && trimmed.length >= 8;

    if (isGeneratedValid || isPatternValid) {
      playCyberTone('success', soundEnabled);
      onNotify('تم تسجيل الدخول وتفعيل المؤشر بنجاح');
      setTimeout(() => onLoginSuccess(), 450);
    } else {
      playCyberTone('error', soundEnabled);
      onNotify('كود التفعيل غير صالح — اضغط الحصول على كود التفعيل');
    }
  };

  return (
    <>
      <div className="kc-app-shell">
        <div className="kc-master-card">
          <button
            type="button"
            className="kc-back-nav"
            onClick={() => {
              playCyberTone('click', soundEnabled);
              if (subView !== 'form') {
                setSubView('form');
              } else {
                onBackToGames();
              }
            }}
            aria-label="رجوع"
            title="رجوع"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <VenomEmblem compact />

          {subView === 'form' && (
            <>
              <button
                type="button"
                className="kc-platform-badge"
                onClick={onChangePlatform}
              >
                <PlatformLogo platformKey={platformKey} size="sm" />
                <span className="font-cyber text-[11px] font-extrabold tracking-wider text-[var(--neon-blue)]">
                  {platform.name}
                </span>
                <span className="border-r border-white/10 pr-2 text-[10px] text-[var(--text-secondary)]">
                  {platform.arabicName}
                </span>
              </button>

              <h1 className="kc-brand-title !text-[25px]">KINH HACK</h1>
              <p className="mb-4 text-center text-[11.5px] text-[var(--text-secondary)]">
                سكربت الطيارة · منصة {platform.arabicName}
              </p>

              <div className="kc-input-group">
                <span className="kc-input-icon">
                  <UserCheck className="h-4 w-4" />
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  className="kc-cyber-input font-mono-cyber"
                  placeholder="رقم المعرف (ID)"
                  value={playerId}
                  onChange={(e) => onChangePlayerId(e.target.value)}
                />
              </div>

              <div className="kc-input-group">
                <span className="kc-input-icon">
                  <KeyRound className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  className="kc-cyber-input font-mono-cyber"
                  placeholder="كود التفعيل"
                  value={activationCode}
                  onChange={(e) => setActivationCode(e.target.value)}
                />
              </div>

              <button
                type="button"
                className="kc-btn-main mt-2"
                onClick={handleSubmitLogin}
              >
                <span>دخول</span>
                <ArrowLeft className="h-4 w-4" />
              </button>

              <div className="mt-5 text-center">
                <button
                  type="button"
                  className="cursor-pointer text-[13px] font-extrabold text-[var(--neon-blue)] underline-offset-4 hover:underline"
                  onClick={() => openSubView('scan')}
                >
                  الحصول على كود التفعيل
                </button>
              </div>
            </>
          )}

          {subView === 'scan' && (
            <>
              <h2 className="kc-brand-title !text-[24px]">تحليل</h2>
              <p className="mb-5 text-center text-[11.5px] text-[var(--text-secondary)]">
                ارفع لقطتي الشاشة (بروموكود {DEFAULT_PROMO_CODE} + الإيداع {MIN_DEPOSIT_TEXT})
              </p>

              <div
                className="kc-scan-zone"
                role="button"
                tabIndex={0}
                onClick={() => promoInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    promoInputRef.current?.click();
                  }
                }}
              >
                {isScanning && <div className="kc-laser" />}
                <div className="kc-scan-label">البروموكود</div>
                {promoImg ? (
                  <img
                    src={promoImg}
                    alt="صورة البروموكود"
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <div className="flex flex-col items-center">
                    <Upload className="h-7 w-7 text-[var(--neon-blue)] opacity-50" />
                    <p className="mt-2.5 text-[12px] text-[var(--text-secondary)]">
                      صورة البرومو ({DEFAULT_PROMO_CODE})
                    </p>
                  </div>
                )}
              </div>
              <input
                ref={promoInputRef}
                type="file"
                hidden
                accept="image/*"
                onChange={(e) => handleFilePick(e.target.files?.[0], 1)}
              />

              <div
                className="kc-scan-zone"
                role="button"
                tabIndex={0}
                onClick={() => depositInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    depositInputRef.current?.click();
                  }
                }}
              >
                {isScanning && <div className="kc-laser" />}
                <div className="kc-scan-label">الإيداع</div>
                {depositImg ? (
                  <img
                    src={depositImg}
                    alt="صورة الإيداع"
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <div className="flex flex-col items-center">
                    <Upload className="h-7 w-7 text-[var(--neon-blue)] opacity-50" />
                    <p className="mt-2.5 text-[12px] text-[var(--text-secondary)]">
                      صورة الإيداع ({MIN_DEPOSIT_TEXT})
                    </p>
                  </div>
                )}
              </div>
              <input
                ref={depositInputRef}
                type="file"
                hidden
                accept="image/*"
                onChange={(e) => handleFilePick(e.target.files?.[0], 2)}
              />

              <button
                type="button"
                className="kc-btn-main mt-3"
                disabled={!promoImg || !depositImg || isScanning}
                onClick={handleStartScan}
              >
                <span>{isScanning ? 'جاري التحليل...' : 'بدء الفحص'}</span>
                <ScanLine className="h-4 w-4" />
              </button>
            </>
          )}

          {subView === 'result' && (
            <>
              <h2 className="kc-brand-title !text-[22px]">تم استخراج كود التفعيل</h2>
              <div className="my-4 rounded-[20px] border border-[var(--neon-blue)] bg-[rgba(0,255,136,0.06)] p-6 text-center">
                <span className="font-cyber text-[24px] font-black tracking-wider text-[var(--neon-blue)] font-mono-cyber">
                  {generatedCode ?? '-----'}
                </span>
              </div>
              <p className="mb-5 text-center text-[12px] text-[var(--text-secondary)]">
                {resultMeta}
              </p>
              <button
                type="button"
                className="kc-btn-main"
                onClick={handleCopyCode}
              >
                <span>نسخ الكود والمتابعة</span>
                <Copy className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Activation Guide Popup */}
      {showGuidePopup && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-title"
        >
          <div className="w-full max-w-[390px] rounded-[24px] border border-[var(--border-light)] bg-[#061412] p-6 shadow-2xl">
            <h2
              id="guide-title"
              className="mb-1 text-center font-cyber text-[20px] font-extrabold text-[var(--neon-blue)]"
            >
              تعليمات التفعيل
            </h2>
            <p className="mb-4 text-center text-[12px] text-[var(--text-secondary)]">
              على منصة {platform.arabicName} ({platform.name})
            </p>

            <div className="my-3 flex items-start gap-3">
              <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--neon-blue)] to-[var(--neon-purple)] font-bold text-black">
                1
              </span>
              <p className="text-[13px] leading-relaxed text-white/90">
                يجب أن يكون أقل مبلغ للإيداع <b>{MIN_DEPOSIT_TEXT}</b>
              </p>
            </div>

            <div className="my-3 flex items-start gap-3">
              <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--neon-blue)] to-[var(--neon-purple)] font-bold text-black">
                2
              </span>
              <p className="text-[13px] leading-relaxed text-white/90">
                تأكد من استخدام بروموكود{' '}
                <span className="font-cyber font-bold text-[var(--neon-blue)]">
                  {DEFAULT_PROMO_CODE}
                </span>
              </p>
            </div>

            <p className="mt-2 text-center text-[11px] leading-relaxed text-[var(--text-secondary)]">
              ارفع لقطة شاشة البروموكود ولقطة شاشة الإيداع للحصول على كود التفعيل فوراً.
            </p>

            <button
              type="button"
              className="kc-btn-main mt-5"
              onClick={() => {
                playCyberTone('click', soundEnabled);
                setShowGuidePopup(false);
              }}
            >
              فهمت، متابعة
            </button>
          </div>
        </div>
      )}
    </>
  );
}
