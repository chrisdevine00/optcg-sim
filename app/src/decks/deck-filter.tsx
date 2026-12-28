/**
 * Searching and grouping a list of decks, for every place that shows one: the words that match, the
 * kinds of deck with a button each, and what is said of starter decks that are not there. The rows
 * are the caller's own; they need a `group` and the `text` the search reads.
 */
import { useState } from 'react';
import { missingStarters, useStartersState } from './starter.ts';

export type FinderGroup = 'yours' | 'training' | 'tutorial' | 'starter' | 'meta';

/** The groups' names, in the order they are shown. */
export const GROUP_TITLES: Record<FinderGroup, string> = {
  yours: 'Your decks',
  training: 'Training decks',
  tutorial: 'Tutorial decks',
  starter: 'Starter decks',
  meta: 'Tournament decks',
};

interface Grouped {
  group: FinderGroup;
  text: string;
}

/** Does a text have every word of the search? */
export const hasWords = (text: string, find: string): boolean => {
  const t = text.toLowerCase();
  return find
    .toLowerCase()
    .split(/\s+/)
    .every((w) => t.includes(w));
};

export function useDeckFilter<R extends Grouped>(rows: readonly R[]) {
  const [find, setFind] = useState('');
  /** The one group on show, or all of them. */
  const [only, setOnly] = useState<FinderGroup | null>(null);
  const found = rows.filter((r) => hasWords(r.text, find));
  return {
    find,
    setFind,
    only,
    setOnly,
    /** What the search matches, in every group. */
    found,
    /** What is on show. */
    shown: only ? found.filter((r) => r.group === only) : found,
    /** The groups that have a deck. */
    groups: (Object.keys(GROUP_TITLES) as FinderGroup[]).filter((g) =>
      rows.some((r) => r.group === g),
    ),
  };
}

/** A button for each kind of deck, with how many the search matches; one press shows one kind. */
export function DeckKinds({
  groups,
  only,
  found,
  onPick,
}: {
  groups: readonly FinderGroup[];
  only: FinderGroup | null;
  found: readonly Grouped[];
  onPick: (g: FinderGroup | null) => void;
}) {
  const failed = useStartersState() === 'failed';
  return (
    <>
      {groups.length > 1 && (
        <div className="deck-groups" role="group" aria-label="Kind of deck">
          {[null, ...groups].map((g) => (
            <button
              key={g ?? 'all'}
              type="button"
              className="opt"
              aria-pressed={only === g}
              onClick={() => onPick(g)}
            >
              {g ? GROUP_TITLES[g] : 'All decks'}{' '}
              <span className="num">
                {g ? found.filter((r) => r.group === g).length : found.length}
              </span>
            </button>
          ))}
        </div>
      )}
      {failed && (
        <p className="muted" role="status">
          The starter decks didn’t load. Check your connection, then reload the page.
        </p>
      )}
    </>
  );
}

/** A starter deck we do not have is named, so nobody searches for it in vain. */
export function StartersMissing({ find }: { find: string }) {
  const absent = missingStarters().filter((m) =>
    hasWords(`${m.set} ${m.set.replace('-', '')} ${m.product}`, find),
  );
  if (absent.length === 0) return null;
  return (
    <p className="muted small" data-testid="starters-missing">
      Not here yet: {absent.map((m) => `${m.set}, ${m.product}`).join('; ')}. We could not confirm
      how many of each card it holds.
    </p>
  );
}
