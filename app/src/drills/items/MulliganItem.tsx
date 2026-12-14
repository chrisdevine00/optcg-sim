/**
 * The mulligan item (flows F19a): the dealt hand, the seat and their Leader, and two equal buttons,
 * Keep on the left and Redraw on the right, neither pre-focused and neither styled as the answer.
 * Focus starts on the heading, which reads the hand. K and R answer while focus is on the two buttons.
 */
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { Card } from '@optcg/cards';
import { CardFace, cardLabel } from '../../art/index.ts';
import type { MulliganItem as Item } from '../types.ts';
import type { ItemTimer } from '../timer.ts';
import { ItemBar } from '../ItemBar.tsx';
import type { DrillAi } from '../load.ts';

// The inspector opens only when a card is pressed, so the drill does not carry it.
const Inspector = lazy(() =>
  import('../../cards/Inspector.tsx').then((m) => ({ default: m.Inspector })),
);

export const handWords = (item: Item, cards: ReadonlyMap<string, Card>): string =>
  item.hand.map((id) => cards.get(id)?.name ?? id).join(', ');

export function MulliganItemScreen({
  item,
  cards,
  index,
  total,
  note,
  timer,
  factor,
  onFactor,
  onAnswer,
  onShow,
  onSkip,
  onLeave,
}: {
  ai: DrillAi;
  item: Item;
  cards: ReadonlyMap<string, Card>;
  index: number;
  total: number;
  note: string | null;
  timer: ItemTimer;
  factor: number | null;
  onFactor?: ((f: number | null) => void) | undefined;
  onAnswer(redraw: boolean): void;
  onShow(): void;
  onSkip(): void;
  onLeave(): void;
}) {
  const head = useRef<HTMLHeadingElement>(null);
  /** The hand's one Tab stop: the card last focused in this item, the first card at the start. */
  const [stop, setStop] = useState({ item: item.id, index: 0 });
  const at = stop.item === item.id ? stop.index : 0;
  const setAt = (index: number) => setStop({ item: item.id, index });
  useEffect(() => {
    head.current?.focus();
  }, [item.id]);
  /** The card being read (owner's slice 12): its place in the hand, and the button to return to. */
  const [reading, setReading] = useState<{ index: number; from: HTMLElement } | null>(null);
  const known = item.hand.map((id) => cards.get(id));
  const read = reading ? known[reading.index] : undefined;
  const step = (d: number) => {
    if (!reading) return undefined;
    for (let n = reading.index + d; n >= 0 && n < known.length; n += d)
      if (known[n]) return () => setReading({ ...reading, index: n });
    return undefined;
  };
  const mine = cards.get(item.mine);
  const theirs = item.theirs ? cards.get(item.theirs) : undefined;
  const seat = item.first ? 'You go first' : 'You go second';
  return (
    <main className="page page-full drill" id="main" aria-labelledby="page-title">
      <h1 id="page-title" tabIndex={-1} ref={head}>
        Keep or redraw?{' '}
        <span className="sr-only">
          {seat}. Your hand: {handWords(item, cards)}.
        </span>
      </h1>
      <p className="drill-seat">
        <b>{seat}</b> with {mine?.name ?? item.mine}
        {theirs ? `, against ${theirs.name}` : ''}.
      </p>
      <p className="subtle drill-read-hint">
        Press a card to read it. The arrow keys move between cards.
      </p>
      <ul className="drill-hand" aria-label="Your hand">
        {item.hand.map((id, i) => {
          const c = cards.get(id);
          return (
            <li key={`${id}-${i}`} className="drill-card">
              {c ? (
                <button
                  type="button"
                  className="drill-card-btn"
                  aria-haspopup="dialog"
                  // One Tab stop for the hand, so Keep is still two Tabs from the heading; the
                  // arrow keys move between its cards.
                  tabIndex={i === at ? 0 : -1}
                  onFocus={() => setAt(i)}
                  onKeyDown={(e) => {
                    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                    if (!d) return;
                    e.preventDefault();
                    const li = e.currentTarget.parentElement;
                    const next = (d > 0 ? li?.nextElementSibling : li?.previousElementSibling)
                      ?.firstElementChild;
                    if (next instanceof HTMLElement) next.focus();
                  }}
                  onClick={(e) => setReading({ index: i, from: e.currentTarget })}
                >
                  <span className="sr-only">{cardLabel(c)}. Read this card.</span>
                  <CardFace card={c} />
                </button>
              ) : (
                <span>{id}</span>
              )}
            </li>
          );
        })}
      </ul>
      <div
        className="drill-answers"
        role="group"
        aria-label="Your answer"
        onKeyDown={(e) => {
          // K and R answer only while focus is on these two buttons (WCAG 2.1.4: no page-wide key).
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          const k = e.key.toLowerCase();
          if (k === 'k' || k === 'r') {
            e.preventDefault();
            onAnswer(k === 'r');
          }
        }}
      >
        <button type="button" className="btn drill-answer" onClick={() => onAnswer(false)}>
          Keep <kbd>K</kbd>
        </button>
        <button type="button" className="btn drill-answer" onClick={() => onAnswer(true)}>
          Redraw <kbd>R</kbd>
        </button>
      </div>
      {reading && read && (
        <Suspense fallback={null}>
          <Inspector
            card={read}
            position={{ index: reading.index, total: item.hand.length }}
            onPrev={step(-1)}
            onNext={step(1)}
            onClose={() => {
              reading.from.focus();
              setReading(null);
            }}
          />
        </Suspense>
      )}
      <ItemBar
        drill="mulligan"
        index={index}
        total={total}
        note={note}
        timer={timer}
        factor={factor}
        onFactor={onFactor}
        onShow={onShow}
        onSkip={onSkip}
        onLeave={onLeave}
      />
    </main>
  );
}
