import React, { useEffect, useState } from 'react';

export default function LoadingScreen({ ready }) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDismissed(true), 4200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => setDismissed(true), 320);
    return () => clearTimeout(t);
  }, [ready]);

  if (dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading BMW Autoverse 3D Showroom"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#121110] px-6 transition-opacity duration-500 ${
        ready ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-6 max-w-xs w-full text-center">
        <div className="w-12 h-12 rounded-full border border-[#F5F1EA]/15 bg-[#1E1B19] flex items-center justify-center shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
          <span className="w-4 h-4 rounded-full bg-[#D7192F] ring-4 ring-[#FF8A3D]/25" />
        </div>

        <div className="space-y-2">
          <p className="font-display text-base sm:text-lg font-bold tracking-[0.24em] text-[#F5F1EA]">
            BMW AUTOVERSE
          </p>
          <p className="text-xs tracking-[0.2em] uppercase text-[#B8B0A4]">
            Initializing 3D Night Garage
          </p>
        </div>

        <div className="w-full h-1 rounded-full bg-[#F5F1EA]/10 overflow-hidden">
          <div className="h-full w-1/2 rounded-full bg-[#D7192F] animate-loading-bar" />
        </div>
      </div>
    </div>
  );
}
