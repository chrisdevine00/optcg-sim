/**
 * Favorite decks (design 2026-12-28): the star on Decks and on a deck's preview. Any number, newest
 * last, in this browser. Until the first change the list is the main deck of before, so a deck chosen
 * there is the first favorite.
 */
import { oldMainDeck } from './mainDeck.ts';
import { stored } from './stored.ts';

export const FAVORITES_KEY = 'optcg.favorites.v1';

const favorites = stored<readonly string[]>(FAVORITES_KEY, (raw) =>
  Array.isArray(raw)
    ? [...new Set(raw.filter((x): x is string => typeof x === 'string' && x !== ''))]
    : [oldMainDeck()],
);

export const getFavorites = favorites.get;
export const useFavorites = favorites.use;
export function toggleFavorite(id: string): void {
  const now = favorites.get();
  favorites.set(now.includes(id) ? now.filter((x) => x !== id) : [...now, id]);
}
