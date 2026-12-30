import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import type { Artwork, Card } from '@optcg/cards';

/**
 * Which printing of a card is drawn (cosmetic; the rules never look at it). Two choices, the nearer
 * one first:
 * - a deck's own (card number → artwork id, stored with the saved deck). A deck's page, its previews
 *   and a game provide its map, so the board, hand and previews draw the chosen printing (M11);
 * - the player's default for that card everywhere (2026-12-15), in this browser only.
 * With neither, a card shows its first artwork that has a scan.
 */
export const ArtChoiceContext = createContext<Readonly<Record<string, string>> | null>(null);

export type ArtMap = Readonly<Record<string, string>>;

/**
 * In a game each side draws its own cards from its own choices: the two maps by the owner's seat.
 * `ArtChoiceContext` is for a card that belongs to nobody (a name in the log).
 */
const SideArtContext = createContext<Readonly<Record<string, ArtMap>> | null>(null);

export const GameArt = ({
  art,
  children,
}: {
  art: Readonly<Record<string, ArtMap>> | undefined;
  children: ReactNode;
}) => (
  <SideArtContext.Provider value={art ?? null}>
    <ArtChoiceContext.Provider value={art?.any ?? null}>{children}</ArtChoiceContext.Provider>
  </SideArtContext.Provider>
);
export const DEFAULT_ART_KEY = 'optcg.art.v1';
const NONE: ArtMap = {};
let defaults: ArtMap | null = null;
const listeners = new Set<() => void>();

function read(): ArtMap {
  try {
    const v: unknown = JSON.parse(window.localStorage.getItem(DEFAULT_ART_KEY) ?? '{}');
    if (!v || typeof v !== 'object') return NONE;
    return Object.fromEntries(Object.entries(v).filter(([, a]) => typeof a === 'string'));
  } catch {
    return NONE;
  }
}

export function getDefaultArts(): ArtMap {
  defaults ??= typeof window === 'undefined' ? NONE : read();
  return defaults;
}

/** The printing to draw of this card wherever a deck does not say; null for its first one. */
export function setDefaultArt(cardId: string, artworkId: string | null) {
  // Read again first, so another tab's choices are kept.
  const { [cardId]: _was, ...rest } = typeof window === 'undefined' ? getDefaultArts() : read();
  defaults = artworkId === null ? rest : { ...rest, [cardId]: artworkId };
  try {
    window.localStorage.setItem(DEFAULT_ART_KEY, JSON.stringify(defaults));
  } catch {
    // Storage full or blocked: the choice lasts for this page only.
  }
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key !== DEFAULT_ART_KEY) return;
    defaults = null;
    listeners.forEach((l) => l());
  });

export const useDefaultArts = (): ArtMap =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getDefaultArts,
    () => NONE,
  );

/** A card's own face: its first printing, or the first with a scan when that one has none. */
export const firstArt = (card: Card): Artwork | undefined =>
  card.artworks[0]?.imageUrls.full
    ? card.artworks[0]
    : (card.artworks.find((a) => a.imageUrls.full) ?? card.artworks[0]);

export function useChosenArtwork(card: Card, side?: string): Artwork | undefined {
  const any = useContext(ArtChoiceContext);
  const sides = useContext(SideArtContext);
  const deck = ((side && sides?.[side]) || any)?.[card.id];
  const mine = useDefaultArts()[card.id];
  const find = (id: string | undefined) =>
    id ? card.artworks.find((a) => a.artworkId === id) : undefined;
  return find(deck) ?? find(mine) ?? firstArt(card);
}

/** The printings worth choosing: those with a scan, or the first when there is none. */
export const printingsOf = (card: Card): Artwork[] => {
  const seen = card.artworks.filter((a) => !!a.imageUrls.full);
  return seen.length ? seen : card.artworks.slice(0, 1);
};

/** The printing a deck draws of a card: its own choice, else the player's default, else the first. */
export const artworkIn = (card: Card, deck: ArtMap): Artwork | undefined =>
  card.artworks.find((a) => a.artworkId === deck[card.id]) ??
  card.artworks.find((a) => a.artworkId === getDefaultArts()[card.id]) ??
  firstArt(card);
