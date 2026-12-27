/** When the ending screen is up: a moment after a game ends here, until it is closed. */
import type { ProjectedView } from '@optcg/engine';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Long enough to see the last hit land. */
const END_AFTER_MS = 1100;

export function useEnding(over: boolean, wanted: boolean): [boolean, () => void] {
  const [up, setUp] = useState(false);
  // (A finished game that is opened again has ended before: it is not shown.)
  const was = useRef(over);
  useEffect(() => {
    const before = was.current;
    was.current = over;
    if (!over || before || !wanted) return;
    const t = setTimeout(() => setUp(true), END_AFTER_MS);
    return () => {
      clearTimeout(t);
      // (Run again before it was shown: it is still to come.)
      was.current = false;
    };
  }, [over, wanted]);
  const close = useCallback(() => setUp(false), []);
  return [up && over, close];
}

/** Why it ended, in a few words. */
export function endReason(r: NonNullable<ProjectedView['result']>): string {
  if (!('winner' in r)) return '';
  if (/^deck out/.test(r.reason)) return 'No cards left in the deck';
  if (r.reason === 'concede') return 'Conceded';
  return r.reason === 'card effect' ? 'Won by a card' : 'Leader hit at 0 Life';
}
