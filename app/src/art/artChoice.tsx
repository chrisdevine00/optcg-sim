import { createContext, useContext } from 'react';
import type { Artwork, Card } from '@optcg/cards';

/**
 * The artwork a deck's owner chose per card (card number → artwork id; cosmetic, stored with the saved
 * deck). A game provides its map, so the board, hand and previews draw the chosen printing (M11);
 * everywhere else a card shows its first artwork.
 */
export const ArtChoiceContext = createContext<Readonly<Record<string, string>> | null>(null);

export function useChosenArtwork(card: Card): Artwork | undefined {
  const want = useContext(ArtChoiceContext)?.[card.id];
  return (want ? card.artworks.find((a) => a.artworkId === want) : undefined) ?? card.artworks[0];
}
