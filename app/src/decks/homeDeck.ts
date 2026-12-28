/**
 * What the home screen opens with (design 2026-12-28): the deck, opponent and AI level last picked
 * *on that screen*. A game started from an address, Train, Meta or a sealed event never changes them.
 * Train, Progress and Watch start from the same deck. A stored id whose deck is gone is ignored where
 * it is read (`deckById` returns nothing).
 */
import type { Tier } from '../train/model.ts';
import { oldMainDeck } from './mainDeck.ts';
import { stored } from './stored.ts';

export interface HomeChoice {
  deck: string;
  /** Null until one is picked: the next matchup then, which moves on as games are played. */
  opponent: string | null;
  tier: Tier;
}

export const HOME_KEY = 'optcg.home.v1';
const TIERS: readonly Tier[] = ['rookie', 'pirate', 'warlord', 'emperor'];

const home = stored<HomeChoice>(HOME_KEY, (raw) => {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<string, unknown>>;
  return {
    deck: typeof r.deck === 'string' && r.deck ? r.deck : oldMainDeck(),
    opponent: typeof r.opponent === 'string' && r.opponent ? r.opponent : null,
    tier: TIERS.find((t) => t === r.tier) ?? 'pirate',
  };
});

export const getHome = home.get;
export const useHome = home.use;
export const pickDeck = (deck: string) => home.set({ ...home.get(), deck });
export const pickOpponent = (opponent: string) => home.set({ ...home.get(), opponent });
export const pickTier = (tier: Tier) => home.set({ ...home.get(), tier });
