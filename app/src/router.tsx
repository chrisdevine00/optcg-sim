import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react';

/** Path routes under the Vite base (`/optcg-sim/`); GitHub Pages serves index.html as 404.html. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

type Heard = (e?: PopStateEvent) => void;
const listeners = new Set<Heard>();
/** Told of every change of the address; with the event when the browser's Back or Forward made it. */
export const subscribe = (fn: Heard) => {
  listeners.add(fn);
  window.addEventListener('popstate', fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('popstate', fn);
  };
};
const current = () => {
  const p = window.location.pathname;
  const rel = p.startsWith(BASE) ? p.slice(BASE.length) : p;
  return rel.replace(/\/+$/, '') || '/';
};

export function usePath(): string {
  return useSyncExternalStore(subscribe, current, () => '/');
}

const search = () => window.location.search;

/** The query string (`?mode=delete`): a page that reads it re-renders when only the query changes. */
export function useSearch(): string {
  return useSyncExternalStore(subscribe, search, () => '');
}

export function navigate(to: string) {
  window.history.pushState(null, '', BASE + to);
  for (const fn of listeners) fn();
  window.scrollTo(0, 0);
}

/** Another address for the entry of the history the page is on. It stays where it is scrolled to. */
export function replace(to: string, state: unknown = window.history.state) {
  window.history.replaceState(state, '', BASE + to);
  for (const fn of listeners) fn();
}

type Go = () => void;
let guard: ((go: Go) => void) | null = null;

/** A running game asks before a link leaves it, wherever on the page the link is. */
export function guardLinks(ask: (go: Go) => void): () => void {
  guard = ask;
  return () => {
    guard = null;
  };
}

export function Link({
  to,
  onClick,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
    const go = () => navigate(to);
    if (guard) guard(go);
    else go();
  };
  return <a href={BASE + to} onClick={handle} {...rest} />;
}
