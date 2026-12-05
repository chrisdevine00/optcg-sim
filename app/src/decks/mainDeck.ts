import { useSyncExternalStore } from 'react';

/**
 * The main deck (owner, 2026-12-04: "I want my main deck to be Franky op18"): the deck Setup opens
 * with, Home points at and `/train` lists first. A deck id (`training:franky-base`, a meta list,
 * `saved:...`); stored in this browser only. A stored id whose deck is gone (a meta list that
 * rotated out, a deleted saved deck) is ignored where it is read (`deckById` returns nothing).
 */
export const MAIN_KEY = 'optcg.mainDeck.v1';
export const DEFAULT_MAIN = 'training:franky-base';

function read(): string {
  try {
    return window.localStorage.getItem(MAIN_KEY) || DEFAULT_MAIN;
  } catch {
    return DEFAULT_MAIN;
  }
}

let current: string | null = null;
const listeners = new Set<() => void>();

export function getMainDeck(): string {
  if (current === null) current = typeof window === 'undefined' ? DEFAULT_MAIN : read();
  return current;
}

export function setMainDeck(id: string) {
  current = id;
  try {
    window.localStorage.setItem(MAIN_KEY, id);
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key !== MAIN_KEY) return;
    current = e.newValue || DEFAULT_MAIN;
    listeners.forEach((l) => l());
  });

export function useMainDeck(): string {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getMainDeck,
    () => DEFAULT_MAIN,
  );
}
