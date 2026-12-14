/**
 * Opening one sealed pack (owner's design revisions, slice 17): the wrapper is seen being ripped
 * open, then its cards are turned over one at a time, forward and back, with a way to skip to
 * the full pool. The rip and the turns move only with Effects on Full and motion not reduced;
 * otherwise the torn wrapper and each card are simply there.
 */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { Card } from '@optcg/cards';
import { CardFace } from '../art/index.ts';
import { fxOn } from '../art/effects.ts';
import './pack-opening.css';

/** How long the rip is watched before the first card is shown. */
export const RIP_MS = 1100;

const RARITY: Record<string, string> = {
  C: 'Common',
  UC: 'Uncommon',
  R: 'Rare',
  SR: 'Super Rare',
  SEC: 'Secret Rare',
  L: 'Leader',
};
export const rarityWord = (code: string): string => RARITY[code] ?? code;
/** Rare or better: the cards a pack is opened for. */
const isHit = (c: Card | undefined): boolean => !!c && c.rarity !== 'C' && c.rarity !== 'UC';

/** The drawn wrapper. It is our own drawing: no pack art is shipped. */
export function PackWrap({ set, n, torn }: { set: string; n: number; torn?: boolean }) {
  return (
    <span className={`pk-wrap${torn ? ' torn' : ''}`} aria-hidden="true">
      <span className="pk-top" />
      <span className="pk-body">
        <span className="pk-set">{set}</span>
        <span className="pk-n">Pack {n}</span>
      </span>
    </span>
  );
}

export function PackOpening({
  n,
  total,
  set,
  pack,
  cards,
  onInspect,
  onNextPack,
  onShowPack,
  onSkip,
}: {
  /** Which pack, from 1. */
  n: number;
  total: number;
  set: string;
  pack: readonly string[];
  cards: ReadonlyMap<string, Card>;
  onInspect: (id: string, from: HTMLElement) => void;
  /** After the last card: open the next pack, or go on to the builder after the last pack. */
  onNextPack: () => void;
  /** Leave the cards for the pack laid out whole. */
  onShowPack: () => void;
  /** Open every pack that is left and go to the full pool. */
  onSkip: () => void;
}) {
  const [phase, setPhase] = useState<'rip' | 'cards'>(() => (fxOn() ? 'rip' : 'cards'));
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd');
  const main = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (phase !== 'rip') return;
    const t = window.setTimeout(() => setPhase('cards'), RIP_MS);
    return () => window.clearTimeout(t);
  }, [phase]);
  // The main button keeps the focus through the rip and into the cards.
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
    main.current?.scrollIntoView?.({ block: 'nearest' });
  }, [phase]);

  const last = at >= pack.length - 1;
  const go = (d: 1 | -1) => {
    const next = at + d;
    if (next < 0 || next >= pack.length) return;
    setDir(d === 1 ? 'fwd' : 'back');
    setAt(next);
  };
  const onKey = (ev: KeyboardEvent) => {
    if (phase !== 'cards' || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === 'ArrowRight') go(1);
    else if (ev.key === 'ArrowLeft') go(-1);
    else return;
    ev.preventDefault();
  };

  const id = pack[at] ?? '';
  const card = cards.get(id);
  const left = pack.length - 1 - at;

  if (phase === 'rip')
    return (
      <div className="pk" data-phase="rip" data-testid="pack-opening">
        <div className="pk-stage" onClick={() => setPhase('cards')}>
          <PackWrap set={set} n={n} />
        </div>
        <p className="pk-controls">
          <button
            ref={main}
            type="button"
            className="btn primary"
            onClick={() => setPhase('cards')}
          >
            Show the cards
          </button>{' '}
          <button type="button" className="btn" onClick={onSkip}>
            Skip to the full pool
          </button>
        </p>
      </div>
    );

  return (
    // The arrow keys turn the cards from anywhere inside; every action is also a button.
    <div className="pk" data-phase="cards" data-testid="pack-opening" onKeyDown={onKey}>
      <div className="pk-stage">
        <PackWrap set={set} n={n} torn />
        <button
          key={at}
          type="button"
          className="pk-card"
          data-dir={dir}
          data-first={at === 0 && dir === 'fwd' ? '' : undefined}
          data-hit={isHit(card) ? '' : undefined}
          data-left={Math.min(left, 3)}
          data-card={id}
          disabled={!card}
          onClick={(ev) => onInspect(id, ev.currentTarget)}
        >
          {card ? <CardFace card={card} /> : <span className="sealed-unknown" />}
          <span className="sr-only">Read {card?.name ?? id}</span>
        </button>
        <div className="pk-side">
          <p className="pk-count" data-testid="pack-count">
            Card {at + 1} of {pack.length}
          </p>
          <p className="pk-name" aria-live="polite" data-testid="pack-card">
            <b>{card?.name ?? id}</b>
            {card && (
              <span className={`pk-rarity${isHit(card) ? ' hit' : ''}`}>
                {rarityWord(card.rarity)}
              </span>
            )}
          </p>
          <p className="pk-controls">
            <button type="button" className="btn" disabled={at === 0} onClick={() => go(-1)}>
              <kbd aria-hidden="true">←</kbd> Previous card
            </button>
            <button
              ref={main}
              type="button"
              className="btn primary"
              onClick={last ? onNextPack : () => go(1)}
            >
              {!last ? (
                <>
                  Next card <kbd aria-hidden="true">→</kbd>
                </>
              ) : n < total ? (
                `Open pack ${n + 1}`
              ) : (
                'Build your deck'
              )}
            </button>
          </p>
          <p className="pk-controls pk-leave">
            <button type="button" className="linkbtn" onClick={onShowPack}>
              See the whole pack
            </button>
            {n < total && (
              <button type="button" className="linkbtn" onClick={onSkip}>
                Skip to the full pool
              </button>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
