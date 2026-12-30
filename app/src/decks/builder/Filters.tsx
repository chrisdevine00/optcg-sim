/** The builder's filters (owner, 2026-12-30): a panel under its button, or a phone's whole screen. */
import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import type { Card } from '@optcg/cards';
import { Icon } from '../../art/Icon.tsx';
import type { SavedDeck } from '../store.ts';
import {
  changes,
  colorWords,
  COSTS,
  FORMATS,
  KINDS,
  START,
  type BuilderFilters,
} from './filters.ts';

const flip = <T,>(all: readonly T[], x: T): T[] =>
  all.includes(x) ? all.filter((y) => y !== x) : [...all, x];

export function Filters({
  f,
  deck,
  leader,
  found,
  under,
  onChange,
  onClose,
}: {
  f: BuilderFilters;
  deck: SavedDeck;
  leader: Card | undefined;
  /** How many cards they leave. */
  found: number;
  /** The button it stands under. */
  under: RefObject<HTMLElement | null>;
  onChange: (f: BuilderFilters) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    const place = () => {
      const r = under.current!.getBoundingClientRect();
      d.style.setProperty('--right', `${Math.max(16, window.innerWidth - r.right)}px`);
      d.style.setProperty('--top', `${r.bottom + 8}px`);
    };
    place();
    if (!d.open) d.showModal();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [under]);
  const close = () => ref.current!.close();
  const changed = changes(f, deck, !!leader).length > 0;
  return (
    <dialog
      ref={ref}
      className="filters-panel"
      aria-labelledby="filters-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="filters-in">
        <header>
          <h2 id="filters-title">Filters</h2>
          {changed && (
            <button
              type="button"
              className="filters-clear"
              onClick={() => onChange({ ...START, query: f.query })}
            >
              Clear
            </button>
          )}
          <button type="button" className="cd-btn" aria-label="Close" onClick={close}>
            <Icon name="close" size={22} />
          </button>
        </header>
        {leader && (
          <>
            <Chips label="Kind">
              {KINDS.map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={f.kinds.includes(k)}
                  onClick={() => onChange({ ...f, kinds: flip(f.kinds, k) })}
                >
                  {k}
                </button>
              ))}
            </Chips>
            <Chips label="Cost">
              {COSTS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className="n"
                  aria-pressed={f.costs.includes(c)}
                  onClick={() => onChange({ ...f, costs: flip(f.costs, c) })}
                >
                  {c}
                </button>
              ))}
            </Chips>
          </>
        )}
        <fieldset className="filters-only">
          <legend>Show only</legend>
          {leader && (
            <Switch
              label="Your Leader’s colors"
              note={`${colorWords(leader)}. Others can’t go in this deck.`}
              on={f.fit}
              onChange={(fit) => onChange({ ...f, fit })}
            />
          )}
          <Switch
            label={`Legal in ${FORMATS[deck.format]}`}
            note={
              deck.format === 'standard' ? 'Hides banned and rotated cards.' : 'Hides banned cards.'
            }
            on={f.legal}
            onChange={(legal) => onChange({ ...f, legal })}
          />
          <Switch
            label="In meta lists"
            note="Cards the top decks play."
            on={f.meta}
            onChange={(meta) => onChange({ ...f, meta })}
          />
          <Switch
            label="Fully automated"
            note="The game plays every effect for you."
            on={f.automated}
            onChange={(automated) => onChange({ ...f, automated })}
          />
        </fieldset>
      </div>
      <div className="filters-show">
        <button type="button" className="btn primary" onClick={close}>
          Show {found.toLocaleString('en')} {found === 1 ? 'card' : 'cards'}
        </button>
      </div>
    </dialog>
  );
}

const Chips = ({ label, children }: { label: string; children: ReactNode }) => (
  <fieldset className="filters-chips">
    <legend>{label}</legend>
    <div>{children}</div>
  </fieldset>
);

function Switch({
  label,
  note,
  on,
  onChange,
}: {
  label: string;
  note: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className="filters-switch"
      onClick={() => onChange(!on)}
    >
      <span>
        <b>{label}</b>
        <span>{note}</span>
      </span>
      <i aria-hidden="true" />
    </button>
  );
}
