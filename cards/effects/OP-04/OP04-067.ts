import type { CardScript } from '../../src/dsl.ts';

/** OP04-067 Miss.MerryChristmas(Drophy). */
export const OP04_067: CardScript = {
  cardId: 'OP04-067',
  textHash: '11c20ac619f316',
  verified: {
    source: 'cards/overrides/OP04-067.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'trigger',
      label: 'DON!! \u22121: play this card',
      kind: 'trigger',
      cost: [{ donMinus: 1 }],
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
};
