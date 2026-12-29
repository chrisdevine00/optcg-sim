/** A deck's two selects, with "Find a deck" and the preview: Watch's setup (one per side). */
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Card } from '@optcg/cards';
import { Link } from '../../router.tsx';
import {
  ARCHETYPES,
  deckById,
  DECKS,
  loadCards,
  SAVED,
  savedOptions,
  SEALED,
  TRAINING,
  TRAINING_DECKS,
  TUTORIAL,
  TUTORIAL_DECKS,
} from './decks.ts';
import { unavailableText } from './check.ts';
import { STARTER, starterLabel, useStarters, type StarterOption } from '../../decks/starter.ts';
import { deckTitle } from '../../decks/names.ts';
import { PreviewButton } from '../../decks/PreviewButton.tsx';

const FindDeck = lazy(() => import('./FindDeck.tsx'));
// The playstyle tags and their rules load beside the deck's cards, not with the Play page.
const DeckTags = lazy(() =>
  import('../../decks/DeckTags.tsx').then((m) => ({ default: m.DeckTags })),
);
const StarterNote = lazy(() => import('../../decks/StarterNote.tsx'));

/** A deck's check failures and cards that did not load, under its line or its picker. */
function DeckIssues({
  name,
  problems,
  unavailable,
  onRetry,
}: {
  name: string;
  problems: string[];
  unavailable: string[];
  onRetry?: (() => void) | undefined;
}) {
  return (
    <>
      {unavailable.length > 0 && (
        <div className="deck-problems" data-testid={`deck-unavailable-${name}`}>
          <p>The card data for this deck did not load.</p>
          <ul>
            {unavailableText(unavailable).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <button type="button" className="btn small" onClick={onRetry}>
            Retry
          </button>
        </div>
      )}
      {problems.length > 0 && (
        <div className="deck-problems" data-testid={`deck-problems-${name}`}>
          <p>
            {problems.length} problem{problems.length === 1 ? '' : 's'}: fix{' '}
            {problems.length === 1 ? 'it' : 'them'} in the deck builder.
          </p>
          <ul>
            {problems.slice(0, 5).map((p, i) => (
              <li key={i}>{p}</li>
            ))}
            {problems.length > 5 && <li>and {problems.length - 5} more</li>}
          </ul>
        </div>
      )}
    </>
  );
}

export function DeckPicker({
  legend,
  name,
  value,
  onChange,
  problems,
  unavailable = [],
  onRetry,
  compact = false,
}: {
  legend: string;
  name: string;
  value: string;
  onChange: (id: string) => void;
  /** This deck's check failures, shown under the picker (review M6-8). */
  problems: string[];
  /** Cards whose data could not be loaded (a network failure), with a retry. */
  unavailable?: string[];
  onRetry?: () => void;
  compact?: boolean;
}) {
  const saved = savedOptions();
  const starters = useStarters();
  const current = deckById(value) ?? DECKS[0]!;
  // "Find a deck" (follow-up slice E): the Decks page's filterable list, in a dialog.
  const [finding, setFinding] = useState(false);
  const findBtn = useRef<HTMLButtonElement>(null);
  // The chosen deck's playstyle tags (follow-up slice F): its cards, from the cached sets.
  const [deckCards, setDeckCards] = useState<{ id: string; cards: ReadonlyMap<string, Card> }>();
  // Keyed on the list, not the object: a saved deck's option is made anew on every render.
  const listKey = `${current.id}|${current.spec.leader}|${current.spec.main.join(',')}`;
  useEffect(() => {
    let alive = true;
    const [id, leader, main] = listKey.split('|') as [string, string, string];
    void loadCards([leader, ...main.split(',').filter(Boolean)])
      .then((m) => alive && setDeckCards({ id, cards: m }))
      .catch(() => undefined); // no tags, then
    return () => {
      alive = false;
    };
  }, [listKey]);
  const closeFind = () => {
    setFinding(false);
    // After the dialog has gone: the dialog's own close would put focus back on <body>.
    requestAnimationFrame(() => findBtn.current?.focus());
  };
  const inGroup =
    current.archetype === SAVED
      ? saved
      : current.archetype === TUTORIAL
        ? TUTORIAL_DECKS
        : current.archetype === TRAINING
          ? TRAINING_DECKS
          : current.archetype === STARTER
            ? starters
            : current.archetype === SEALED
              ? [current]
              : DECKS.filter((d) => d.archetype === current.archetype);
  return (
    <fieldset className={`setup-col deck-picker ${compact ? 'compact' : ''}`}>
      <legend>{legend}</legend>
      <label className="field">
        <span>Archetype</span>
        <select
          className="input"
          value={current.archetype}
          onChange={(e) =>
            onChange(
              e.target.value === SAVED
                ? saved[0]!.id
                : e.target.value === TUTORIAL
                  ? TUTORIAL_DECKS[name === 'theirs' ? 1 : 0]!.id
                  : e.target.value === TRAINING
                    ? TRAINING_DECKS[0]!.id
                    : e.target.value === STARTER
                      ? starters[0]!.id
                      : DECKS.find((d) => d.archetype === e.target.value)!.id,
            )
          }
          name={`${name}-archetype`}
        >
          {/* A sealed event's deck is chosen on the event's page, and shown here when it is. */}
          {current.archetype === SEALED && <option value={SEALED}>Sealed event</option>}
          {saved.length > 0 && <option value={SAVED}>Your decks ({saved.length})</option>}
          <option value={TRAINING}>Training decks ({TRAINING_DECKS.length})</option>
          <option value={TUTORIAL}>Tutorial decks ({TUTORIAL_DECKS.length})</option>
          {starters.length > 0 && (
            <option value={STARTER}>Starter decks ({starters.length})</option>
          )}
          <optgroup label="Tournament decks">
            {ARCHETYPES.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.leaderId}) · {a.colors.join('/')}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <label className="field">
        <span>List</span>
        <select
          className="input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          name={`${name}-list`}
        >
          {inGroup.map((d, i) => (
            <option key={d.id} value={d.id}>
              {d.archetype === STARTER
                ? starterLabel(d as StarterOption)
                : d.archetype === SEALED
                  ? deckTitle(d)
                  : d.archetype === SAVED || d.archetype === TUTORIAL || d.archetype === TRAINING
                    ? `${d.name} · ${d.leader}`
                    : `${d.build ?? `List ${i + 1}`}: ${d.source}`}
            </option>
          ))}
        </select>
      </label>
      <p className="subtle small">
        {current.spec.main.length} cards · {deckTitle(current)} ·{' '}
        {current.archetype === SAVED ? (
          <Link to={`/decks/${current.id.replace(/^saved:/, '')}`}>edit in the deck builder</Link>
        ) : current.archetype === TRAINING ? (
          <Link to={`/train/${current.id.replace(/^training:/, '')}`}>
            train this deck against the meta
          </Link>
        ) : current.archetype === SEALED ? (
          <Link to="/sealed">back to the sealed event</Link>
        ) : current.archetype === TUTORIAL ? (
          <span>made for the tutorial: the decks as sold are under Starter decks</span>
        ) : (
          <a href={current.url} target="_blank" rel="noreferrer">
            {current.archetype === STARTER ? 'source card list' : 'source decklist'}
          </a>
        )}
      </p>
      {deckCards?.id === current.id && (
        <Suspense fallback={null}>
          {current.archetype === STARTER && (
            <StarterNote deck={current as StarterOption} cards={deckCards.cards} />
          )}
          <DeckTags
            main={current.spec.main}
            lookup={(id) => deckCards.cards.get(id)}
            deckId={current.id}
          />
        </Suspense>
      )}
      <p className="deck-preview-row deck-find-row">
        <button
          ref={findBtn}
          type="button"
          className="btn small"
          aria-haspopup="dialog"
          aria-label={`Find a deck (${legend})`}
          data-testid="find-deck-open"
          onClick={() => setFinding(true)}
        >
          Find a deck
        </button>
        <PreviewButton deck={current} label="Preview this deck" where={legend} />
      </p>
      {finding &&
        createPortal(
          <Suspense fallback={null}>
            <FindDeck
              title={`Find a deck: ${legend}`}
              name={name}
              current={value}
              onChoose={(id) => {
                onChange(id);
                closeFind();
              }}
              onClose={closeFind}
            />
          </Suspense>,
          document.body,
        )}
      <DeckIssues name={name} problems={problems} unavailable={unavailable} onRetry={onRetry} />
    </fieldset>
  );
}
