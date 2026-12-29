/**
 * Holds a page back until the starter decks are here, when the page will ask for one by its id: the
 * address names one (`/play?p1=starter:st15`, `/watch?a=...`) or the home screen remembers one. Every other
 * page passes straight through, and the lists are not fetched. A page that is up is never taken
 * down again: what it needs is decided once per path.
 */
import { useEffect, useMemo, type ReactNode } from 'react';
import { getHome } from './homeDeck.ts';
import { isStarter, loadStarters, startersProblem, useStartersState } from './starter.ts';

/** What the page at this path is about to read, from the address and the home screen's two decks as they are now. */
function needsOf(_path: string): { named: boolean; needed: boolean } {
  const named = /=starter(:|%3A)/i.test(window.location.search);
  const { deck, opponent } = getHome();
  return { named, needed: named || isStarter(deck) || isStarter(opponent ?? '') };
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
  // A link to a deck we could not fetch must not start a game with another one. A remembered
  // deck that did not arrive is passed over, as a deleted deck is.
  if (named && state === 'failed') throw startersProblem();
  return <>{children}</>;
}
