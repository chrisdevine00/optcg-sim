/** What a saved deck is called until its player names it, and its address. */
import { shortName } from '../play/faceoff/model.ts';
import { NEW_DECK, savedDecks, type SavedDeck } from './store.ts';

/** `/decks/abc` opens the deck `saved:abc` in the builder. */
export const deckPath = (id: string) => `/decks/${id.replace(/^saved:/, '')}`;

/** No one has named this deck yet. (Decks from before 2027-01-01 have only the name to go by.) */
export const isUnnamed = (d: Pick<SavedDeck, 'name' | 'autoName'>): boolean =>
  d.autoName === true || d.name === NEW_DECK;

type Named = readonly { name: string }[];

/** This name, or "... 2" when one of the player's decks has it. */
export function freeName(name: string, others: Named = savedDecks()): string {
  const taken = new Set(others.map((d) => d.name.toLowerCase()));
  let free = name;
  for (let n = 2; taken.has(free.toLowerCase()); n++) free = `${name} ${n}`;
  return free;
}

/** "Zoro deck", or "Zoro deck 2" when there is one. */
export const suggestName = (leader: string, others?: Named): string =>
  freeName(`${shortName(leader)} deck`, others);
