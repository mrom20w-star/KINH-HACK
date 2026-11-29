import { useCallback, useEffect, useRef, useState } from 'react';
import { GameSelection } from './components/GameSelection';
import { LoginAndScan } from './components/LoginAndScan';
import { ParticleCanvas } from './components/ParticleCanvas';
import { PlatformSelection } from './components/PlatformSelection';
import { PredictorDashboard } from './components/PredictorDashboard';
import { Preloader } from './components/Preloader';
import { AppStep, GameId, PlatformKey } from './types/venom';

export default function App() {
  const [step, setStep] = useState<AppStep>('platforms');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformKey>('WOW');
  const [selectedGame, setSelectedGame] = useState<GameId>('crash');
  const [playerId, setPlayerId] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [preloaderLabel, setPreloaderLabel] = useState<string>('جاري التهيئة');

  // Toast state
  const [toastMsg, setToastMsg] = useState<string>('');
  const [toastVisible, setToastVisible] = useState<boolean>(false);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const navigateStep = (nextStep: AppStep, label: string) => {
    setPreloaderLabel(label);
    setStep(nextStep);
  };

  return (
    <div dir="rtl" className="min-h-[100dvh] bg-[#030f0e] font-arabic text-[#e6edf3]">
      <ParticleCanvas />
      <Preloader label={preloaderLabel} durationMs={650} />

      <main className="relative z-10 flex min-h-[100dvh] items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
        {step === 'platforms' && (
          <PlatformSelection
            selectedPlatform={selectedPlatform}
            onSelectPlatform={setSelectedPlatform}
            onContinue={() => navigateStep('games', 'جاري تجهيز السكربت')}
            onNotify={notify}
            soundEnabled={soundEnabled}
          />
        )}

        {step === 'games' && (
          <GameSelection
            platformKey={selectedPlatform}
            selectedGame={selectedGame}
            onSelectGame={(gameId) => {
              setSelectedGame(gameId);
              navigateStep('login', 'جاري الاتصال بالسيرفر');
            }}
            onBackToPlatforms={() => navigateStep('platforms', 'جاري التهيئة')}
            soundEnabled={soundEnabled}
          />
        )}

        {step === 'login' && (
          <LoginAndScan
            platformKey={selectedPlatform}
            playerId={playerId}
            onChangePlayerId={setPlayerId}
            onChangePlatform={() => navigateStep('platforms', 'جاري التهيئة')}
            onBackToGames={() => navigateStep('games', 'جاري تجهيز السكربت')}
            onLoginSuccess={() =>
              navigateStep('predictor', 'جاري تشغيل سكربت الطيارة')
            }
            onNotify={notify}
            soundEnabled={soundEnabled}
          />
        )}

        {step === 'predictor' && (
          <PredictorDashboard
            platformKey={selectedPlatform}
            playerId={playerId}
            onBackToPlatforms={() => navigateStep('platforms', 'جاري التهيئة')}
            onNotify={notify}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((s) => !s)}
          />
        )}
      </main>

      <div
        className={`kc-toast ${toastVisible ? 'active' : ''}`}
        role="status"
        aria-live="polite"
      >
        {toastMsg}
      </div>
    </div>
  );
}
