/**
 * Which list is open on the face-off, or on a lesson's stage (learn/). An open list is one entry of the browser's history, so Back
 * closes it and stays on the page; the game options take that entry's place, not one of their own.
 */
import { useEffect, useRef, useState } from 'react';
import { subscribe } from '../../router.tsx';

export type Panel = 'mine' | 'theirs' | 'options';

/** (An entry belongs to one address, so its list is one of that page's.) */
const read = <P extends string>(): P | null =>
  typeof window === 'undefined'
    ? null
    : ((window.history.state as { panel?: P } | null)?.panel ?? null);

/** `before` runs while the page is still as it was; with the event when Back or Forward was pressed. */
export function usePanel<P extends string = Panel>(
  before: (popped?: PopStateEvent) => void,
): {
  panel: P | null;
  open: (p: P) => void;
  close: () => void;
} {
  const [panel, setPanel] = useState<P | null>(read<P>);
  const last = useRef(before);
  useEffect(() => {
    last.current = before;
  });
  useEffect(() => {
    return subscribe((e) => {
      last.current(e);
      setPanel(read<P>());
    });
  }, []);
  return {
    panel,
    open(p) {
      before();
      if (read()) window.history.replaceState({ panel: p }, '');
      else window.history.pushState({ panel: p }, '');
      setPanel(p);
    },
    close() {
      if (read()) window.history.back();
      else {
        before();
        setPanel(null);
      }
    },
  };
}
