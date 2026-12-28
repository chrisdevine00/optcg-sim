/**
 * Holds a page back until the starter decks are here, when the page will ask for one by its id: the
 * address names one (`/play?p1=starter:st15`, `/watch?a=...`) or the main deck is one. Every other
 * page passes straight through, and the lists are not fetched. A page that is up is never taken
 * down again: what it needs is decided once per path.
 */
import { useEffect, useMemo, type ReactNode } from 'react';
import { getMainDeck } from './mainDeck.ts';
import { isStarter, loadStarters, startersProblem, useStartersState } from './starter.ts';

/** What the page at this path is about to read, from the address and the stored main deck as they are now. */
function needsOf(_path: string): { named: boolean; needed: boolean } {
  const named = /=starter(:|%3A)/i.test(window.location.search);
  return { named, needed: named || isStarter(getMainDeck()) };
}

export function StarterGate({
  path,
  fallback,
  children,
}: {
  path: string;
  fallback: ReactNode;
  children: ReactNode;
}) {
  const state = useStartersState();
  const { named, needed } = useMemo(() => needsOf(path), [path]);
  const wait = needed && state === 'none';
  useEffect(() => {
    if (wait) void loadStarters();
  }, [wait]);
  if (wait) return <>{fallback}</>;
  // A link to a deck we could not fetch must not start a game with another one. A main deck that did
  // not arrive falls back to the built-in one, as a deleted deck does.
  if (named && state === 'failed') throw startersProblem();
  return <>{children}</>;
}
