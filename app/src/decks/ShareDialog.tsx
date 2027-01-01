/**
 * Share a deck (design 2027-01-01): a link that opens it here, text for OPTCGSim, a link to Limitless's
 * builder, or one of the other lists. Copy, and Download for what is a file.
 */
import { useEffect, useRef, useState } from 'react';
import { exportDeckJson, exportDeckText, type Card } from '@optcg/cards';
import { encodeDeckCode, limitlessLink } from '@optcg/cards/deckcode';
import type { SavedDeck } from './store.ts';

type Kind = 'link' | 'compact' | 'limitless-link' | 'limitless' | 'count' | 'json';
const KINDS: { id: Kind; label: string; gives: string; other?: true }[] = [
  { id: 'link', label: 'Link to this app', gives: 'Cards, name and art' },
  { id: 'compact', label: 'OPTCGSim', gives: 'Text for its clipboard import' },
  { id: 'limitless-link', label: 'Limitless link', gives: 'Cards only' },
  { id: 'limitless', label: 'List with names', gives: '4 Nami OP01-016', other: true },
  { id: 'count', label: 'List of numbers', gives: '4 OP01-016', other: true },
  { id: 'json', label: 'JSON', gives: 'A file for this app', other: true },
];

/** The address that opens the deck here. What is after `#` stays in the browser. */
export const deckLink = (d: SavedDeck & { leader: string }): string =>
  `${window.location.origin}${import.meta.env.BASE_URL}decks/import#d=${encodeDeckCode(d)}`;

export function ShareDialog({
  deck,
  cards,
  onClose,
}: {
  deck: SavedDeck & { leader: string };
  cards: ReadonlyMap<string, Card>;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const out = useRef<HTMLTextAreaElement>(null);
  const [kind, setKind] = useState<Kind>('link');
  const [said, setSaid] = useState('');
  useEffect(() => {
    const d = ref.current!;
    // No close() on cleanup: StrictMode's second run would fire `close` and unmount the dialog.
    if (!d.open) d.showModal();
  }, []);
  const text =
    kind === 'link'
      ? deckLink(deck)
      : kind === 'limitless-link'
        ? limitlessLink(deck)
        : kind === 'json'
          ? exportDeckJson(deck, deck.name)
          : exportDeckText(deck, kind, (id) => cards.get(id)?.name ?? '');
  const isLink = kind === 'link' || kind === 'limitless-link';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setSaid('Copied.');
    } catch {
      // (No clipboard here, or the browser said no: one key away all the same.)
      out.current?.focus();
      out.current?.select();
      setSaid('Copying did not work. The text is selected: copy it from there.');
    }
  };
  const download = () => {
    const blob = new Blob([text], { type: kind === 'json' ? 'application/json' : 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${deck.name.replace(/[^\w.-]+/g, '_') || 'deck'}.${kind === 'json' ? 'json' : 'txt'}`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const choice = (k: (typeof KINDS)[number]) => (
    <label key={k.id} className="check share-kind">
      <input
        type="radio"
        name="share-kind"
        checked={kind === k.id}
        onChange={() => {
          setKind(k.id);
          setSaid('');
        }}
      />
      <span>
        {k.label} <span className="muted small">{k.gives}</span>
      </span>
    </label>
  );

  return (
    <dialog
      ref={ref}
      className="deck-dialog deck-io narrow"
      aria-labelledby="share-title"
      onClose={onClose}
    >
      <div className="deck-dialog-head">
        <h2 id="share-title">Share “{deck.name}”</h2>
        <button type="button" className="iconbtn" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </div>
      <div className="deck-dialog-body">
        <fieldset className="field">
          <legend className="sr-only">What to share</legend>
          <div className="share-kinds">
            {KINDS.filter((k) => !k.other).map(choice)}
            <p className="share-other">Other formats</p>
            {KINDS.filter((k) => k.other).map(choice)}
          </div>
        </fieldset>
        <label className="sr-only" htmlFor="share-text">
          {isLink ? 'Link' : 'Deck list'}
        </label>
        <textarea
          ref={out}
          id="share-text"
          className={`input import-text share-text${isLink ? ' wrap' : ''}`}
          readOnly
          value={text}
        />
      </div>
      <div className="deck-dialog-foot">
        <span className="small" role="status">
          {said}
        </span>
        <span className="spacer" />
        {!isLink && (
          <button type="button" className="btn" onClick={download}>
            Download
          </button>
        )}
        <button type="button" className="btn primary" onClick={() => void copy()}>
          Copy
        </button>
      </div>
    </dialog>
  );
}
