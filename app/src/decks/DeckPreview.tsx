/**
 * A whole deck, in the window a card's details have (owner, 2026-12-30): its Leader and versions, its
 * name, what can be done with it here, how many of each kind, and every card, which opens its own
 * details. What it is built for and where it comes from follow the list.
 * Loaded on demand (PreviewButton.tsx), so the routes that offer it do not carry it.
 */
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { builtFor, ownCards, type Card } from '@optcg/cards';
import { ArtChoiceContext, artworkIn, CardFace, useDefaultArts } from '../art/index.ts';
import { Numbers } from '../cards/CardWords.tsx';
import { DetailsWindow, FullScan, InDeck, Inspector } from '../cards/Inspector.tsx';
import { Printings } from '../cards/Printings.tsx';
import {
  archetypeLists,
  DECKS,
  deckCoverage,
  loadCardsReport,
  type DeckOption,
} from '../play/setup/decks.ts';
import { DeckTags } from './DeckTags.tsx';
import { costCurve, curveWords } from './insight.ts';
import { groupByCost } from './model.ts';
import { FavoriteButton } from './FavoriteButton.tsx';
import { deckWords } from '../play/faceoff/model.ts';
import { deckTitle } from './names.ts';
import { STARTER, type StarterOption } from './starter.ts';
import StarterNote from './StarterNote.tsx';
import { saveDeckArt, savedDecks, subscribeDecks } from './store.ts';
import './deck-preview.css';

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export interface DeckPreviewProps {
  deck: DeckOption;
  onClose: () => void;
  /** Present where the preview can pick the deck (Setup); absent where it only shows it. */
  onChoose?: (() => void) | undefined;
  chooseLabel?: string;
  /** The decks beside it, for Previous and Next (the Decks page). */
  among?: readonly DeckOption[] | undefined;
  /** "Standard · 7 won, 4 lost", under the name. */
  words?: ((deck: DeckOption) => string) | undefined;
  /** What can be done with it here: Play and Edit. */
  actions?: ((deck: DeckOption) => ReactNode) | undefined;
}

export function DeckPreview({
  deck: first,
  onClose,
  onChoose,
  chooseLabel = 'Choose this deck',
  among,
  words,
  actions,
}: DeckPreviewProps) {
  const [deck, setDeck] = useState(first);
  const at = among ? among.findIndex((d) => d.id === deck.id) : -1;
  const to = (d: DeckOption | undefined) => (at >= 0 && d ? () => setDeck(d) : undefined);
  const saved = useSyncExternalStore(subscribeDecks, savedDecks, savedDecks);
  const own = saved.find((d) => d.id === deck.id);
  useDefaultArts();
  const [load, setLoad] = useState<{
    id: string;
    cards: Map<string, Card>;
    unavailable: Set<string>;
  } | null>(null);
  const [open, setOpen] = useState<{ index: number; from: HTMLElement } | null>(null);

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
  // One entry per different card, cheapest first: the list's order and its details'.
  const rows = useMemo(
    () => (cards ? groupByCost(deck.spec.main, (id) => cards.get(id)).flatMap((g) => g.rows) : []),
    [cards, deck],
  );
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
    const mine = ownCards(lists, (id) => cards.get(id))[index];
    return mine ? builtFor(mine, lists.length) : '';
  }, [cards, deck]);

  const by = (category: Card['category']) =>
    deck.spec.main.filter((id) => cards?.get(id)?.category === category).length;
  const cover = cards ? deckCoverage(deck, cards) : null;
  const counts = (['Character', 'Event', 'Stage'] as const)
    .map((k) => ({ label: by(k) === 1 ? k : `${k}s`, value: String(by(k)) }))
    .filter((k) => k.value !== '0');
  const shown = open ? rows[open.index] : undefined;
  const title = deckTitle(deck);
  const sealed = deck.id.startsWith('sealed:');
  const { name, build } = deckWords(deck, cards ?? undefined);
  const line = words?.(deck) ?? build;

  return (
    <ArtChoiceContext.Provider value={own?.art ?? null}>
      <DetailsWindow
        label="pv-title"
        className="acts pv"
        top={deck.id}
        steps={!!among && among.length > 1}
        onPrev={to(among?.[at - 1])}
        onNext={to(among?.[at + 1])}
        at={among && at >= 0 ? `${title}, ${at + 1} of ${among.length}` : undefined}
        onClose={onClose}
      >
        {(nav) => (
          <>
            <header className="cd-head">
              <h2 id="pv-title" className="card-name">
                {name}
              </h2>
              {nav}
            </header>
            {line && <p className="cd-types">{line}</p>}
            <div className="cd-art">
              {leader && (
                <>
                  <FullScan card={leader} art={artworkIn(leader, own?.art ?? {})} />
                  {!sealed && (
                    <Printings
                      card={leader}
                      shown={artworkIn(leader, own?.art ?? {})!}
                      deck={
                        own && {
                          chosen: own.art[leader.id],
                          onChoose: (a) => saveDeckArt(own.id, leader.id, a),
                        }
                      }
                    />
                  )}
                </>
              )}
            </div>
            <div className="cd-slot">
              {onChoose && (
                <button type="button" className="btn primary" onClick={onChoose}>
                  {chooseLabel}
                </button>
              )}
              {actions?.(deck)}
              <FavoriteButton deckId={deck.id} title={title} />
            </div>
            <div className="cd-nums" data-testid="pv-facts">
              {cards ? <Numbers of={counts} /> : <p>Loading cards…</p>}
            </div>
            <section className="cd-text" aria-label="Cards">
              {load && load.unavailable.size > 0 && (
                <p className="cd-warn" role="status">
                  The data for {plural(load.unavailable.size, 'card')} did not load. Check the
                  connection and open the preview again.
                </p>
              )}
              <ul className="pv-rows">
                {rows.map((r, index) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      className="pv-row"
                      disabled={!r.card}
                      onClick={(e) => setOpen({ index, from: e.currentTarget })}
                    >
                      <b className="pv-cost">
                        <span className="sr-only">Cost </span>
                        {r.card?.cost ?? ''}
                      </b>
                      <span className="pv-thumb" aria-hidden="true">
                        {r.card && <CardFace card={r.card} tile plates={false} />}
                      </span>
                      <span className="pv-name">{r.card?.name ?? `Unknown card ${r.id}`}</span>
                      <b className="pv-n">
                        {r.count}
                        <span className="sr-only"> {r.count === 1 ? 'copy' : 'copies'}</span>
                      </b>
                    </button>
                  </li>
                ))}
              </ul>
              {cards && (
                <div className="pv-more">
                  <DeckTags main={deck.spec.main} lookup={(id) => cards.get(id)} deckId={deck.id} />
                  {about && <p>{about}</p>}
                  {deck.archetype === STARTER && (
                    <StarterNote deck={deck as StarterOption} cards={cards} />
                  )}
                  {cover && cover.notAutomated > 0 && (
                    <p>
                      {cover.fully} of {cover.total} different cards play fully.
                    </p>
                  )}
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
                  <p className="pv-source small">
                    {deck.url ? (
                      <a href={deck.url} target="_blank" rel="noreferrer">
                        {deck.source}
                      </a>
                    ) : (
                      deck.source
                    )}
                  </p>
                </div>
              )}
            </section>
            {shown?.card && open && (
              <Inspector
                card={shown.card}
                slot={<InDeck n={shown.count} />}
                versions={!sealed}
                deckArt={
                  own && {
                    chosen: own.art[shown.id],
                    onChoose: (a) => saveDeckArt(own.id, shown.id, a),
                  }
                }
                position={{ index: open.index, total: rows.length }}
                onPrev={
                  open.index > 0 ? () => setOpen({ ...open, index: open.index - 1 }) : undefined
                }
                onNext={
                  open.index < rows.length - 1
                    ? () => setOpen({ ...open, index: open.index + 1 })
                    : undefined
                }
                onClose={() => {
                  setOpen(null);
                  open.from.focus();
                }}
              />
            )}
          </>
        )}
      </DetailsWindow>
    </ArtChoiceContext.Provider>
  );
}

export default DeckPreview;
