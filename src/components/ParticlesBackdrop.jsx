import React, { useMemo } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

export default function ParticlesBackdrop({ contained = false, count = 16 }) {
  const reducedMotion = useReducedMotion();

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, idx) => ({
        id: idx,
        left: `${(idx * 37 + 11) % 96}%`,
        top: `${(idx * 53 + 7) % 92}%`,
        size: (idx % 3) + 2,
        duration: `${8 + (idx % 5) * 2}s`,
        delay: `${(idx % 5) * -1.4}s`,
        accent: idx % 4 === 0,
      })),
    [count]
  );

  if (reducedMotion) return null;

  return (
    <div
      className={`pointer-events-none ${contained ? 'absolute inset-0 z-0' : 'fixed inset-0 z-0'} overflow-hidden`}
      aria-hidden="true"
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className="animate-particle absolute rounded-full"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.accent ? 'rgba(200, 16, 46, 0.22)' : 'rgba(21, 23, 28, 0.12)',
            '--duration': p.duration,
            '--delay': p.delay,
          }}
        />
      ))}
    </div>
  );
}
