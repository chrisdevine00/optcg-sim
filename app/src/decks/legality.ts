/**
 * What the lists say of a starter deck and Standard, and the copy "Copy to edit" makes of a deck.
 * The answers are the engine's (`deckIssues`); this file puts them in words.
 */
import { todayUtc, type Card } from '@optcg/cards';
import { deckErrors } from '@optcg/engine';
import { loadCards, type DeckOption } from '../play/setup/decks.ts';
import { deckTitle } from './names.ts';
import { isStarter } from './starter.ts';
import type { SavedDeck } from './store.ts';

type Cards = ReadonlyMap<string, Card>;

const standardErrors = (d: DeckOption, cards: Cards) =>
  deckErrors(d.spec, (id) => cards.get(id), 'standard', undefined, todayUtc());

/** Can the deck be played in a Standard event today? */
export const inStandard = (d: DeckOption, cards: Cards): boolean =>
  standardErrors(d, cards).length === 0;

/** "Not Standard-legal: 12 of its 17 different cards have rotated out. You can still play it here." */
export function standardWords(d: DeckOption, cards: Cards): string {
  const errors = standardErrors(d, cards);
  if (errors.length === 0) return 'Standard-legal.';
  const of = (code: string) => [
    ...new Set(errors.filter((e) => e.code === code).flatMap((e) => e.cards)),
  ];
  const rotated = of('rotated').length;
  const banned = of('banned').map((id) =>
    id === d.leader
      ? `its Leader, ${cards.get(id)?.name ?? id}, is banned`
      : `${cards.get(id)?.name ?? id} is banned`,
  );
  const total = new Set([d.spec.leader, ...d.spec.main]).size;
  const why = [
    ...banned,
    ...(rotated
      ? [`${rotated} of its ${total} different cards ${rotated === 1 ? 'has' : 'have'} rotated out`]
      : []),
  ];
  return `Not Standard-legal${why.length ? `: ${why.join(', and ')}` : ''}. You can still play it here.`;
}

/**
 * A deck of yours with the same cards. A starter deck that has left Standard is copied as Extra
 * Regulation, where rotated cards stay legal.
 */
export async function copyOf(d: DeckOption): Promise<Partial<SavedDeck>> {
  const copy = { name: `${deckTitle(d)} (copy)`, leader: d.spec.leader, main: d.spec.main };
  if (!isStarter(d.id)) return copy;
  const cards = await loadCards([d.spec.leader, ...d.spec.main]);
  return inStandard(d, cards) ? copy : { ...copy, format: 'extra' };
}
