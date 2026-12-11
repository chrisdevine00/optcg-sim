/**
 * A burst of falling paper for a win (owner, 2026-11-30). Decoration only: hidden from assistive
 * technology, takes no pointer events, plays once, and is not drawn at all unless Effects is Full
 * and motion is not reduced (`.fx`, art/effects.ts). The pieces are fixed per mount.
 */
import { useState } from 'react';

const COLORS = [
  'var(--c-ff6b7a)',
  'var(--c-ffd166)',
  'var(--c-6cc4ff)',
  'var(--c-7be0a3)',
  'var(--c-c79bff)',
  'var(--c-ffffff)',
];

export function Confetti({ pieces = 70 }: { pieces?: number }) {
  const [bits] = useState(() =>
    Array.from({ length: pieces }, (_, i) => ({
      x: `${Math.round(Math.random() * 100)}%`,
      dx: `${Math.round((Math.random() - 0.5) * 220)}px`,
      r: `${Math.round((Math.random() - 0.5) * 1440)}deg`,
      t: `${(1.8 + Math.random() * 1.6).toFixed(2)}s`,
      d: `${(Math.random() * 0.7).toFixed(2)}s`,
      c: COLORS[i % COLORS.length]!,
    })),
  );
  return (
    <div className="fx-confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <i
          key={i}
          style={{
            ['--x' as string]: b.x,
            ['--dx' as string]: b.dx,
            ['--r' as string]: b.r,
            ['--t' as string]: b.t,
            ['--d' as string]: b.d,
            ['--c' as string]: b.c,
          }}
        />
      ))}
    </div>
  );
}
