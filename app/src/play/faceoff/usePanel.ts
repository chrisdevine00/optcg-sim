/**
 * Which list is open on the face-off. An open list is one entry of the browser's history, so Back
 * closes it and stays on the page; the game options take that entry's place, not one of their own.
 */
import { useEffect, useRef, useState } from 'react';

export type Panel = 'mine' | 'theirs' | 'options';

function read(): Panel | null {
  const p = (window.history.state as { panel?: unknown } | null)?.panel;
  return p === 'mine' || p === 'theirs' || p === 'options' ? p : null;
}

/** `before` runs while the page is still as it was. */
export function usePanel(before: () => void): {
  panel: Panel | null;
  open: (p: Panel) => void;
  close: () => void;
} {
  const [panel, setPanel] = useState<Panel | null>(read);
  const last = useRef(before);
  useEffect(() => {
    last.current = before;
  });
  useEffect(() => {
    const on = () => {
      last.current();
      setPanel(read());
    };
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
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
