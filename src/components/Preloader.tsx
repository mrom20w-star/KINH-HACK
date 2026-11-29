import { useEffect, useState } from 'react';

interface PreloaderProps {
  label?: string;
  durationMs?: number;
}

export function Preloader({ label = 'جاري التهيئة', durationMs = 750 }: PreloaderProps) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setHidden(false);
    const timer = setTimeout(() => setHidden(true), durationMs);
    return () => clearTimeout(timer);
  }, [label, durationMs]);

  if (hidden) return null;

  return (
    <div className="kc-preloader" aria-hidden="true">
      <div className="kc-loader-ring" />
      <div className="kc-loader-label">{label}</div>
    </div>
  );
}
