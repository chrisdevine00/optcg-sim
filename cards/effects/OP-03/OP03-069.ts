import type { CardScript } from '../../src/dsl.ts';

/** OP03-069 Minorhinoceros. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_069: CardScript = {
  cardId: 'OP03-069',
  textHash: '023ba66dea471c',
  verified: {
    source:
      'cards/overrides/OP03-069.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-ko',
      label:
        'If your Leader has the {Impel Down} type, draw 2 cards and trash 1 card from your hand',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          if: { leader: { type: 'Impel Down' } },
          then: [
            { do: { draw: 2 } },
            { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
          ],
        },
      ],
    },
  ],
};
