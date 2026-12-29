/**
 * The main deck of before 2026-12-28 (owner, 2026-12-04: "I want my main deck to be Franky op18").
 * It is no longer a setting: what was stored is where the home screen's deck (homeDeck.ts) and the
 * favorites (favorites.ts) start from.
 */
export const MAIN_KEY = 'optcg.mainDeck.v1';
export const DEFAULT_MAIN = 'training:franky-base';

export function oldMainDeck(): string {
  try {
    return window.localStorage.getItem(MAIN_KEY) || DEFAULT_MAIN;
  } catch {
    return DEFAULT_MAIN;
  }
}
