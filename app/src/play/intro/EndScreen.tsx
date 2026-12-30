/**
 * The end of a game, told like its opening (owner's design round, 2026-12-26): the player's own
 * Leader large with the result across it, the other one small below. It stays until "Return to
 * board"; there the bar or the result panel has Review and Rematch. With Effects "Calm" or reduced
 * motion it is the same screen, still.
 */
import { useEffect, useRef } from 'react';
import type { Card } from '@optcg/cards';
import { CardFace } from '../../art/index.ts';
import { fxOn } from '../../art/effects.ts';
import { Confetti } from '../../shell/Confetti.tsx';
import './versus.css';

export interface EndSide {
  leader: Card | undefined;
  name: string;
  /** The seat whose choice of art it wears. */
  side: string;
}

export default function EndScreen({
  tone,
  words,
  why,
  main,
  other,
  onDone,
}: {
  /** `loss`: the large Leader is the one that lost. */
  tone: 'win' | 'loss';
  words: string;
  why: string;
  main: EndSide;
  other: EndSide;
  onDone: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const latest = useRef(onDone);
  useEffect(() => {
    latest.current = onDone;
  });
  useEffect(() => {
    button.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      // The game's own keys wait behind this screen; its one button keeps the focus.
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      e.stopPropagation();
      if (e.key === 'Tab') {
        e.preventDefault();
        button.current?.focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        latest.current();
      }
    };
    const el = box.current;
    el?.addEventListener('keydown', onKey);
    return () => el?.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div
      ref={box}
      className={`ve ${tone}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ve-words"
      aria-describedby="ve-why"
      data-testid="ending"
    >
      <div className="ve-main">
        <p className="ve-name">{main.name}</p>
        <p className="ve-why" id="ve-why">
          {why}
        </p>
        <div className="ve-card">
          <span className="ve-face">
            {main.leader && <CardFace card={main.leader} side={main.side} />}
          </span>
          <h2 className={`ve-words${words.length > 10 ? ' long' : ''}`} id="ve-words">
            {words}
          </h2>
        </div>
      </div>
      <div className="ve-other" aria-hidden="true">
        <span className="ve-small">
          {other.leader && <CardFace card={other.leader} side={other.side} tile />}
        </span>
      </div>
      {tone === 'win' && fxOn() && <Confetti />}
      <button ref={button} type="button" className="ve-back" onClick={onDone}>
        Return to board
      </button>
    </div>
  );
}
