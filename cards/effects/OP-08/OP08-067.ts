import type { CardScript } from '../../src/dsl.ts';

/** OP08-067 Charlotte Pudding. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_067: CardScript = {
  cardId: 'OP08-067',
  textHash: '12cb318ca2f758',
  verified: {
    source: 'cards/overrides/OP08-067.json (Limitless page, checked 2026-11-28)',
    date: '2026-11-28',
  },
  abilities: [
    {
      id: 'don-returned',
      label:
        '[Your Turn] [Once Per Turn] When a DON!! card on your field is returned to your DON!! deck, add up to 1 DON!! card from your DON!! deck and rest it',
      kind: 'auto',
      when: [{ event: 'donReturned', owner: 'you' }],
      oncePerTurn: true,
      conditions: [{ yourTurn: true }],
      effect: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
    },
  ],
  rulings: [
    'Reading (as OP09-061 and EB02-035): any return of your DON!! to your DON!! deck on your turn counts (a cost such as a Leader\'s DON!! -N, your effect or the opponent\'s), one trigger per return instruction however many DON!! it returns; the add is "up to 1" and rested; once per turn, and only on your turn',
  ],
};
