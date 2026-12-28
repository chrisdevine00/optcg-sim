/**
 * Setup's "Find a deck" (follow-up slice E, owner 2026-12-14): the Decks page's filterable list in
 * a dialog, each row with "Use this deck". Fetched on the first press, so the Play page does not
 * carry it.
 */
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { useAllCards } from '../../decks/allCards.ts';
import { DeckFinder, finderRows } from '../../decks/DeckFinder.tsx';
import { useStarters } from '../../decks/starter.ts';
import { savedDecks, subscribeDecks } from '../../decks/store.ts';

export default function FindDeck({
  title,
  name,
  current,
  onChoose,
  onClose,
}: {
  title: string;
  /** The picker's name ("mine", "theirs"), to keep ids apart. */
  name: string;
  current: string;
  onChoose: (id: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const decks = useSyncExternalStore(subscribeDecks, savedDecks, savedDecks);
  const { cards } = useAllCards();
  const starters = useStarters();
  useEffect(() => {
    const d = ref.current!;
    // No close() on cleanup: StrictMode's second run would fire `close` and unmount the dialog.
    if (!d.open) d.showModal();
    // The dialog starts in its filter (showModal alone would focus the Close button).
    d.querySelector<HTMLInputElement>('input[type="search"]')?.focus();
  }, []);
  // A saved deck that cannot be played yet (no Leader) is not offered.
  const rows = finderRows(decks, cards ?? null, { tutorial: true, starters }).filter(
    (r) => r.option,
  );
  return (
    <dialog
      ref={ref}
      className="deck-dialog find-deck"
      aria-labelledby={`${name}-find-title`}
      data-testid="find-deck"
      onClose={onClose}
    >
      <div className="deck-dialog-head">
        <h2 id={`${name}-find-title`}>{title}</h2>
        <button type="button" className="iconbtn" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </div>
      <div className="deck-dialog-body">
        <DeckFinder
          rows={rows}
          cards={cards ?? null}
          current={current}
          idPrefix={`${name}-find`}
          emptyYours={false}
          action={(r) =>
            r.id === current ? (
              <span className="btn small" aria-disabled="true">
                Chosen
              </span>
            ) : (
              <button
                type="button"
                className="btn small"
                aria-label={`Use this deck: ${r.builtFor ? `${r.name} · ${r.builtFor}` : r.name}`}
                onClick={() => onChoose(r.id)}
              >
                Use this deck
              </button>
            )
          }
        />
      </div>
    </dialog>
  );
}
