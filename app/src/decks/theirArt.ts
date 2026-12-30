/**
 * The opponent's side has its own art (owner, 2026-12-30). A version picked for their Leader on the
 * face-off is kept here by deck, not with the deck or as your default, so it never changes your cards,
 * and two sides with the same Leader can each wear their own.
 */
import type { Card } from '@optcg/cards';
import { stored } from './stored.ts';
import { savedDeck } from './store.ts';

/** Deck id → the artwork id of its Leader on their side. */
type Picks = Readonly<Record<string, string>>;

export const THEIR_ART_KEY = 'optcg.theirArt.v1';
const picks = stored<Picks>(THEIR_ART_KEY, (raw) =>
  raw && typeof raw === 'object' && !Array.isArray(raw)
    ? (Object.fromEntries(Object.entries(raw).filter(([, a]) => typeof a === 'string')) as Picks)
    : {},
);

export const useTheirArts = picks.use;
export const theirPick = (deckId: string): string | undefined => picks.get()[deckId];
export const pickTheirArt = (deckId: string, artworkId: string) =>
  picks.set({ ...picks.get(), [deckId]: artworkId });

/** What a deck wears on their side: its own choices, and the Leader's version picked there. */
export function theirArt(deckId: string, leader: Card['id']): Record<string, string> {
  const pick = theirPick(deckId);
  return { ...savedDeck(deckId)?.art, ...(pick ? { [leader]: pick } : {}) };
}
