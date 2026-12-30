/**
 * Decks (flows F17): `/decks` lists every deck; `/decks/<id>` is the builder (builder/Editor.tsx).
 */
import { useSyncExternalStore, type ReactNode } from 'react';
import { deckTitle } from './names.ts';
import { Link, navigate, usePath } from '../router.tsx';
import { useAllCards } from './allCards.ts';
import { Editor } from './builder/Editor.tsx';
import { finderRows, type FinderRow } from './DeckFinder.tsx';
import { DeckGrid } from './DeckGrid.tsx';
import { LibraryTabs } from './LibraryTabs.tsx';
import { copyOf } from './legality.ts';
import { useStarters } from './starter.ts';
import { createDeck, savedDecks, subscribeDecks, type SavedDeck } from './store.ts';
import './decks.css';

export const deckPath = (id: string) => `/decks/${id.replace(/^saved:/, '')}`;

function useDecks(): readonly SavedDeck[] {
  return useSyncExternalStore(subscribeDecks, savedDecks, savedDecks);
}

export default function DecksRoute() {
  const path = usePath();
  const m = /^\/decks\/(.+)$/.exec(path);
  if (m) return <Builder key={m[1]} id={`saved:${m[1]}`} />;
  return <DeckList />;
}

// ------------------------------------------------------------------------------------------------
// The list of saved decks
// ------------------------------------------------------------------------------------------------

/** Every deck the app holds: the Leaders' cards (DeckGrid.tsx), and New deck. */
function DeckList() {
  const decks = useDecks();
  const { cards } = useAllCards();
  const starters = useStarters();
  const newDeck = (init?: Partial<SavedDeck>) => navigate(deckPath(createDeck(init).id));
  const edit = (r: FinderRow): ReactNode => {
    if (r.group === 'yours')
      return (
        <Link to={deckPath(r.id)} className="btn" aria-label={`Edit: ${r.name}`}>
          Edit
        </Link>
      );
    const d = r.option!;
    return (
      <button
        type="button"
        className="btn"
        aria-label={`Edit a copy: ${deckTitle(d)}`}
        title="Opens a copy of your own"
        onClick={() => void copyOf(d).then(newDeck)}
      >
        Edit
      </button>
    );
  };

  return (
    <main className="page lib" id="main">
      <h1 className="sr-only">Decks</h1>
      <LibraryTabs current="decks" />
      <DeckGrid
        rows={finderRows(decks, cards ?? null, { starters })}
        cards={cards ?? null}
        edit={edit}
        head={
          <button type="button" className="btn primary" onClick={() => newDeck()}>
            New deck
          </button>
        }
      />
    </main>
  );
}

// ------------------------------------------------------------------------------------------------
// The builder
// ------------------------------------------------------------------------------------------------

function Builder({ id }: { id: string }) {
  const decks = useDecks();
  const deck = decks.find((d) => d.id === id) ?? null;
  const { cards, error } = useAllCards();
  if (!deck)
    return (
      <main className="page" id="main">
        <h1>Deck not found</h1>
        <p>
          It may have been deleted. <Link to="/decks">Back to your decks</Link>
        </p>
      </main>
    );
  if (!cards)
    return (
      <main className="page" id="main" aria-busy={!error}>
        <p>{error ? `The card data could not load: ${error}` : 'Loading cards…'}</p>
      </main>
    );
  return <Editor deck={deck} cards={cards} />;
}
