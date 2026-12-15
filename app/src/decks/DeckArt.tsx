import type { ReactNode } from 'react';
import { ArtChoiceContext } from '../art/index.ts';
import { savedDeck } from './store.ts';

/** Draws what is inside with the printings this deck chose; a list of ours has none of its own. */
export const DeckArt = ({ id, children }: { id: string; children: ReactNode }) => (
  <ArtChoiceContext.Provider value={savedDeck(id)?.art ?? null}>
    {children}
  </ArtChoiceContext.Provider>
);
