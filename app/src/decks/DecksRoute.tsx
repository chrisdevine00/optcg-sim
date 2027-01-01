/**
 * Decks (flows F17): `/decks` lists every deck; `/decks/<id>` is the builder (builder/Editor.tsx).
 */
import { useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { deckTitle } from './names.ts';
import { Link, navigate, replace, usePath } from '../router.tsx';
import { useAllCards } from './allCards.ts';
import { Editor } from './builder/Editor.tsx';
import { finderRows, type FinderRow } from './DeckFinder.tsx';
import { DeckGrid } from './DeckGrid.tsx';
import { ImportDialog } from './ImportDialog.tsx';
import { EMPTY, type Draft } from './importing.ts';
import { LibraryTabs } from './LibraryTabs.tsx';
import { copyOf } from './legality.ts';
import { deckPath } from './naming.ts';
import { useStarters } from './starter.ts';
import { createDeck, savedDecks, subscribeDecks, type SavedDeck } from './store.ts';
import './decks.css';

/** `/decks/import#d=<code>` opens a shared deck to look at. (No saved deck's id is a word like this.) */
const IMPORT = '/decks/import';

const onHash = (fn: () => void) => {
  window.addEventListener('hashchange', fn);
  return () => window.removeEventListener('hashchange', fn);
};
/** What a link carries. Another link opened in the same tab changes only this. */
const useLinked = () =>
  useSyncExternalStore(
    onHash,
    () => /^#d=(.+)$/s.exec(window.location.hash)?.[1],
    () => undefined,
  );

function useDecks(): readonly SavedDeck[] {
  return useSyncExternalStore(subscribeDecks, savedDecks, savedDecks);
}

export default function DecksRoute() {
  const path = usePath();
  if (path === IMPORT) return <DeckList linked />;
  const m = /^\/decks\/(.+)$/.exec(path);
  if (m) return <Builder key={m[1]} id={`saved:${m[1]}`} />;
  return <DeckList />;
}

// ------------------------------------------------------------------------------------------------
// The list of saved decks
// ------------------------------------------------------------------------------------------------

/** Every deck the app holds: the Leaders' cards (DeckGrid.tsx), and New deck. */
function DeckList({ linked = false }: { linked?: boolean }) {
  const decks = useDecks();
  const { cards } = useAllCards();
  const starters = useStarters();
  const newDeck = (init?: Partial<SavedDeck>) => navigate(deckPath(createDeck(init).id));
  const code = useLinked();
  const [importing, setImporting] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const importBtn = useRef<HTMLButtonElement>(null);
  const closeImport = () => {
    if (linked) replace('/decks');
    setImporting(false);
    requestAnimationFrame(() => importBtn.current?.focus());
  };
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
          <>
            <button
              ref={importBtn}
              type="button"
              className="btn"
              onClick={() => setImporting(true)}
            >
              Import
            </button>
            <button type="button" className="btn primary" onClick={() => newDeck()}>
              New deck
            </button>
          </>
        }
      />
      {(linked || importing) && (
        <ImportDialog
          // Another link is another deck.
          key={linked ? code : ''}
          cards={cards}
          draft={draft}
          onDraft={setDraft}
          link={linked ? code : undefined}
          onClose={closeImport}
          onSave={(d) => {
            const to = deckPath(createDeck(d).id);
            // Back does not open the link again.
            if (linked) replace(to);
            else navigate(to);
          }}
        />
      )}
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
