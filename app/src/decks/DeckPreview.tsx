/**
 * A deck before it is chosen (owner, 2026-12-04): its name, what it is built for, where it comes
 * from, and every card with its count, as a list or as a grid of cards. A card opens the inspector.
 * Loaded on demand (PreviewButton.tsx), so the routes that offer it do not carry it.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { builtFor, ownCards, type Card } from '@optcg/cards';
import { CardFace, cardLabel } from '../art/index.ts';
import { Inspector } from '../cards/Inspector.tsx';
import {
  archetypeLists,
  DECKS,
  deckCoverage,
  loadCardsReport,
  type DeckOption,
} from '../play/setup/decks.ts';
import { DeckArt } from './DeckArt.tsx';
import { DeckTags } from './DeckTags.tsx';
import { costCurve, curveWords } from './insight.ts';
import { groupByCost } from './model.ts';
import { FavoriteButton } from './FavoriteButton.tsx';
import { deckTitle } from './names.ts';
import { STARTER, type StarterOption } from './starter.ts';
import StarterNote from './StarterNote.tsx';
import './deck-preview.css';

export type DeckView = 'list' | 'grid';
export const VIEW_KEY = 'optcg.deckView.v1';

function readView(): DeckView {
  try {
    return window.localStorage.getItem(VIEW_KEY) === 'grid' ? 'grid' : 'list';
  } catch {
    return 'list';
  }
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** "Character · 6000 power · Counter +1000": a list row's facts, in words. */
function facts(card: Card): string {
  return [
    card.category,
    card.power !== null ? `${card.power} power` : null,
    card.counter ? `Counter +${card.counter}` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function DeckPreview({
  deck,
  onClose,
  onChoose,
  chooseLabel = 'Choose this deck',
}: {
  deck: DeckOption;
  onClose: () => void;
  /** Present where the preview can pick the deck (Setup); absent where it only shows it. */
  onChoose?: (() => void) | undefined;
  chooseLabel?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [view, setView] = useState<DeckView>(readView);
  const [load, setLoad] = useState<{
    id: string;
    cards: Map<string, Card>;
    unavailable: Set<string>;
  } | null>(null);
  const [open, setOpen] = useState<{ index: number; from: HTMLElement | null } | null>(null);

  useEffect(() => {
    const d = ref.current!;
    // No close() on cleanup: StrictMode's second run would fire `close` and unmount the dialog.
    if (!d.open) d.showModal();
    closeBtn.current?.focus();
  }, []);

  useEffect(() => {
    let live = true;
    void loadCardsReport([deck.spec.leader, ...deck.spec.main]).then((r) => {
      if (live) setLoad({ id: deck.id, ...r });
    });
    return () => {
      live = false;
    };
  }, [deck]);

  const cards = load?.id === deck.id ? load.cards : null;
  const groups = useMemo(
    () => (cards ? groupByCost(deck.spec.main, (id) => cards.get(id)) : []),
    [cards, deck],
  );
  // One entry per different card, cheapest first: the grid's order and the inspector's.
  const rows = useMemo(() => groups.flatMap((g) => g.rows), [groups]);
  const leader = cards?.get(deck.spec.leader);
  const curve = useMemo(
    () => (cards ? costCurve(deck.spec.main, (id) => cards.get(id)) : []),
    [cards, deck],
  );
  const tallest = Math.max(1, ...curve.map((b) => b.count));

  const about = useMemo(() => {
    if (deck.about) return deck.about;
    if (!cards || deck.build === undefined) return '';
    const lists = archetypeLists(deck.archetype);
    const index = DECKS.filter((d) => d.archetype === deck.archetype).findIndex(
      (d) => d.id === deck.id,
    );
    const own = ownCards(lists, (id) => cards.get(id))[index];
    return own ? builtFor(own, lists.length) : '';
  }, [cards, deck]);

  const total = deck.spec.main.length;
  const by = (category: Card['category']) =>
    deck.spec.main.filter((id) => cards?.get(id)?.category === category).length;
  const cover = cards ? deckCoverage(deck, cards) : null;

  const pick = (v: DeckView) => {
    setView(v);
    try {
      window.localStorage.setItem(VIEW_KEY, v);
    } catch {
      // Storage blocked: the choice lasts for this page only.
    }
  };

  const inspect = (index: number, from: HTMLElement) => setOpen({ index, from });
  const shown = open ? rows[open.index]?.card : undefined;
  const title = deckTitle(deck);

  return (
    <DeckArt id={deck.id}>
      <dialog
        ref={ref}
        className="pv"
        aria-labelledby="pv-title"
        // The inspector is a dialog inside this one: its own close must not close the preview.
        onClose={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current!.close();
        }}
      >
        <div className="pv-head">
          <div className="pv-heading">
            <h2 id="pv-title">{title}</h2>
            {cards && (
              <DeckTags main={deck.spec.main} lookup={(id) => cards.get(id)} deckId={deck.id} />
            )}
            {about && <p className="pv-about">{about}</p>}
            {cards && deck.archetype === STARTER && (
              <StarterNote deck={deck as StarterOption} cards={cards} />
            )}
            <p className="pv-source subtle small">
              {deck.url ? (
                <a href={deck.url} target="_blank" rel="noreferrer">
                  {deck.source}
                </a>
              ) : (
                deck.source
              )}
            </p>
          </div>
          <button
            ref={closeBtn}
            type="button"
            className="iconbtn"
            aria-label="Close"
            onClick={() => ref.current!.close()}
          >
            ×
          </button>
        </div>

        <div className="pv-bar">
          <p className="pv-facts" data-testid="pv-facts">
            {cards ? (
              <>
                <strong>{plural(total, 'card')}</strong>
                {' · '}
                {plural(by('Character'), 'Character')}
                {' · '}
                {plural(by('Event'), 'Event')}
                {' · '}
                {plural(by('Stage'), 'Stage')}
                {cover && (
                  <>
                    {' · '}
                    {cover.notAutomated === 0
                      ? 'every card plays fully'
                      : `${cover.fully} of ${cover.total} different cards play fully`}
                  </>
                )}
              </>
            ) : (
              'Loading cards…'
            )}
          </p>
          <div className="pv-view" role="group" aria-label="View">
            <button
              type="button"
              className="pv-opt"
              aria-pressed={view === 'list'}
              onClick={() => pick('list')}
            >
              List
            </button>
            <button
              type="button"
              className="pv-opt"
              aria-pressed={view === 'grid'}
              onClick={() => pick('grid')}
            >
              Grid
            </button>
          </div>
        </div>

        <div className="pv-body" data-view={view} tabIndex={-1}>
          {load && load.unavailable.size > 0 && (
            <p className="pv-note" role="status">
              The data for {plural(load.unavailable.size, 'card')} did not load. Check the
              connection and open the preview again.
            </p>
          )}
          {leader && (
            <section className="pv-leader" aria-label="Leader">
              <span className="pv-leader-face">
                <CardFace card={leader} tile />
              </span>
              <p>
                <span className="subtle small">Leader</span>
                <strong>{leader.name}</strong>
                <span className="subtle small">
                  {leader.id} · {leader.colors.join(' and ')} · {leader.life} Life · {leader.power}{' '}
                  power
                </span>
              </p>
            </section>
          )}

          {cards && (
            <figure className="pv-curve" data-testid="pv-curve">
              <figcaption>
                <span className="pv-curve-h">Cost curve</span>
                <span className="subtle small">{curveWords(curve)}</span>
              </figcaption>
              <ol aria-label="Cards by cost">
                {curve.map((b) => (
                  <li key={b.label} data-count={b.count}>
                    <span className="sr-only">
                      Cost {b.label}: {plural(b.count, 'card')}
                    </span>
                    <span className="pv-curve-n" aria-hidden="true">
                      {b.count || ''}
                    </span>
                    <span
                      className="pv-curve-bar"
                      aria-hidden="true"
                      style={{ height: `${(b.count / tallest) * 100}%` }}
                    />
                    <span className="pv-curve-c" aria-hidden="true">
                      {b.label}
                    </span>
                  </li>
                ))}
              </ol>
            </figure>
          )}

          {cards && view === 'list' && (
            <div className="pv-list">
              {groups.map((g) => (
                <section key={g.label} aria-label={g.label}>
                  <h3>
                    {g.label}
                    <span className="subtle">
                      {' · '}
                      {plural(
                        g.rows.reduce((s, r) => s + r.count, 0),
                        'card',
                      )}
                    </span>
                  </h3>
                  <ul>
                    {g.rows.map((r) => {
                      const index = rows.indexOf(r);
                      return (
                        <li key={r.id}>
                          <button
                            type="button"
                            className="pv-row"
                            onClick={(e) => inspect(index, e.currentTarget)}
                            disabled={!r.card}
                          >
                            <span className="pv-n">{r.count} ×</span>
                            <span className="pv-name">{r.card?.name ?? 'Unknown card'}</span>
                            <span className="pv-id subtle">{r.id}</span>
                            <span className="pv-facts-row subtle">
                              {r.card ? facts(r.card) : ''}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}

          {cards && view === 'grid' && (
            <ul className="pv-grid">
              {rows.map((r, index) => (
                <li key={r.id}>
                  {/* The name is the hidden text, not an aria-label: the card face is drawn text. */}
                  <button
                    type="button"
                    className="pv-tile"
                    onClick={(e) => inspect(index, e.currentTarget)}
                    disabled={!r.card}
                  >
                    {r.card ? <CardFace card={r.card} tile /> : <span className="pv-unknown" />}
                    <span className="sr-only">
                      {r.card
                        ? cardLabel(r.card, [plural(r.count, 'copy', 'copies')])
                        : `Unknown card ${r.id}, ${plural(r.count, 'copy', 'copies')}`}
                    </span>
                    <span className="pv-count" aria-hidden="true">
                      ×{r.count}
                    </span>
                  </button>
                  <span className="pv-tile-name" aria-hidden="true">
                    {r.card?.name ?? r.id}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="pv-foot">
          <span className="pv-foot-main">
            <FavoriteButton deckId={deck.id} title={title} words />
          </span>
          {onChoose && (
            <button type="button" className="btn primary" onClick={onChoose}>
              {chooseLabel}
            </button>
          )}
        </div>

        {shown && open && (
          <Inspector
            card={shown}
            position={{ index: open.index, total: rows.length }}
            onPrev={open.index > 0 ? () => setOpen({ ...open, index: open.index - 1 }) : undefined}
            onNext={
              open.index < rows.length - 1
                ? () => setOpen({ ...open, index: open.index + 1 })
                : undefined
            }
            onClose={() => {
              const from = open.from;
              setOpen(null);
              // Back to the row or tile that opened the card, when it is still on the page.
              if (from?.isConnected) from.focus();
              else closeBtn.current?.focus();
            }}
          />
        )}
      </dialog>
    </DeckArt>
  );
}

export default DeckPreview;
