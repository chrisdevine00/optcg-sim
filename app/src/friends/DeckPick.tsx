/**
 * The deck for a friend game, before it starts: this device's decks that are legal in the agreed format,
 * the player's own first, then the built-in lists. What is legal is the engine's answer alone, asked the
 * way the server asks it.
 */
import { useMemo, useState, useSyncExternalStore } from 'react';
import { todayUtc, type Card } from '@optcg/cards';
import { deckIssues, SEALED_LEADER } from '@optcg/engine';
import type { ChallengeFormat } from '../../../server/src/protocol.ts';
import { useAllCards } from '../decks/allCards.ts';
import { DeckFinder, finderRows, type FinderRow } from '../decks/DeckFinder.tsx';
import { useStarters, type StarterOption } from '../decks/starter.ts';
import { savedDecks, subscribeDecks, type SavedDeck } from '../decks/store.ts';
import { Link } from '../router.tsx';
import { poolOf } from '../sealed/model.ts';
import { sealedEvents, subscribeSealed, type SealedEvent } from '../sealed/store.ts';
import { FormatChoice } from './FormatChoice.tsx';
import { FORMATS } from './lobby.ts';
import type { SentDeck } from './membership.ts';

export interface DeckChoice {
  row: FinderRow;
  send: SentDeck;
}
export interface DeckChoices {
  legal: DeckChoice[];
  /** How many were left out. */
  yours: number;
  builtIn: number;
}

/** In Sealed only sealed decks count, and a sealed deck counts nowhere else. */
export function deckChoices(
  format: ChallengeFormat,
  cards: ReadonlyMap<string, Card>,
  saved: readonly SavedDeck[],
  events: readonly SealedEvent[],
  starters: readonly StarterOption[] = [],
): DeckChoices {
  const all = format === 'sealed' ? sealedChoices(events) : builtChoices(saved, cards, starters);
  const out: DeckChoices = { legal: [], yours: 0, builtIn: 0 };
  for (const { row, send } of all) {
    const legal =
      send !== null &&
      deckIssues(send.deck, (id) => cards.get(id), format, undefined, send.pool, todayUtc())
        .length === 0;
    if (legal) out.legal.push({ row, send });
    else if (row.group === 'yours') out.yours++;
    else out.builtIn++;
  }
  return out;
}

type Candidate = { row: FinderRow; send: SentDeck | null };

function builtChoices(
  saved: readonly SavedDeck[],
  cards: ReadonlyMap<string, Card>,
  starters: readonly StarterOption[],
): Candidate[] {
  const own = new Map(saved.map((d) => [d.id, d]));
  return finderRows(saved, cards, { starters }).map((full) => {
    // What it says of a saved deck is about the deck's own format, not about this game's.
    const { status: _status, ...row } = full;
    const mine = own.get(row.id);
    const spec = mine ?? row.option?.spec;
    const name = row.builtFor ? `${row.name} · ${row.builtFor}` : row.name;
    return {
      row,
      send: spec?.leader
        ? {
            name,
            deck: {
              leader: spec.leader,
              main: [...spec.main],
              ...(spec.allowPreview ? { allowPreview: true } : {}),
            },
          }
        : null,
    };
  });
}

function sealedChoices(events: readonly SealedEvent[]): Candidate[] {
  return events.map((e) => {
    const day = new Date(e.createdAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const name = `Sealed deck · ${e.set}`;
    return {
      row: {
        id: `sealed:${e.id}`,
        group: 'yours',
        name,
        sub: `Packs opened ${day}`,
        leader: SEALED_LEADER,
        main: e.deck,
        text: `${name} ${day}`,
        facts: (
          <p>
            {e.deck.length} cards, from {e.packs.length} packs
          </p>
        ),
      },
      send: { name, deck: { leader: SEALED_LEADER, main: e.deck }, pool: poolOf(e) },
    };
  });
}

/** "Left out: 2 of your decks and 1 built-in list. They aren't legal in Standard." */
export function leftOut({ yours, builtIn }: DeckChoices, format: ChallengeFormat): string | null {
  const parts = [
    ...(yours ? [`${yours} of your ${format === 'sealed' ? 'sealed ' : ''}decks`] : []),
    ...(builtIn ? [`${builtIn} built-in list${builtIn === 1 ? '' : 's'}`] : []),
  ];
  if (parts.length === 0) return null;
  return `Left out: ${parts.join(' and ')}. ${yours + builtIn === 1 ? "It isn't" : "They aren't"} legal in ${FORMATS[format]}.`;
}

export function DeckPick({
  format: agreed,
  rival,
  refused,
  onPick,
}: {
  /** What the two agreed on, if this device knows. */
  format: ChallengeFormat | undefined;
  rival: string;
  /** Why the server did not take the last one. */
  refused: string | null;
  onPick: (deck: SentDeck) => void;
}) {
  const [guess, setGuess] = useState<ChallengeFormat | null>(null);
  const saved = useSyncExternalStore(subscribeDecks, savedDecks, savedDecks);
  const events = useSyncExternalStore(subscribeSealed, sealedEvents, sealedEvents);
  const { cards, error } = useAllCards();
  const format = agreed ?? guess;
  return (
    <div className="friends-pick">
      <p className="friends-error" role="alert">
        {refused}
      </p>
      {agreed === undefined && (
        <>
          <p>
            This device doesn't know which format you and {rival} agreed on. Pick that format, or
            your deck is refused.
          </p>
          <FormatChoice legend="The format you agreed on" value={guess} onChange={setGuess} />
        </>
      )}
      {format !== null &&
        (cards ? (
          <Decks format={format} cards={cards} saved={saved} events={events} onPick={onPick} />
        ) : (
          <p role="status">
            {error
              ? "The cards didn't load. Check your connection, then reload the page."
              : 'Loading your decks…'}
          </p>
        ))}
    </div>
  );
}

export function Decks({
  format,
  cards,
  saved,
  events,
  onPick,
}: {
  format: ChallengeFormat;
  cards: ReadonlyMap<string, Card>;
  saved: readonly SavedDeck[];
  events: readonly SealedEvent[];
  onPick: (deck: SentDeck) => void;
}) {
  const starters = useStarters();
  const choices = useMemo(
    () => deckChoices(format, cards, saved, events, starters),
    [format, cards, saved, events, starters],
  );
  const out = leftOut(choices, format);
  const byId = new Map(choices.legal.map((c) => [c.row.id, c.send]));
  return (
    <>
      <p>Pick your deck for this {FORMATS[format]} game.</p>
      {out && <p className="muted">{out}</p>}
      {choices.legal.length === 0 ? (
        <p>
          You have no {format === 'sealed' ? 'sealed deck' : 'deck'} to play yet.{' '}
          {format === 'sealed' ? (
            <Link to="/sealed">Open packs and build one</Link>
          ) : (
            <Link to="/decks">Build one in Decks</Link>
          )}
          , then come back to this game from Friends.
        </p>
      ) : (
        <DeckFinder
          rows={choices.legal.map((c) => c.row)}
          cards={cards}
          idPrefix="friend"
          emptyYours={false}
          action={(row) => {
            const send = byId.get(row.id)!;
            return (
              <button
                type="button"
                className="btn small"
                aria-label={`Play this deck: ${send.name}`}
                onClick={() => onPick(send)}
              >
                Play this deck
              </button>
            );
          }}
        />
      )}
    </>
  );
}
