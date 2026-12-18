import type { CardScript } from '../../src/dsl.ts';

/** OP08-010 Hiking Bear. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_010: CardScript = {
  cardId: 'OP08-010',
  textHash: '1562359bced8e1',
  verified: {
    source: 'cards/overrides/OP08-010.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'boost',
      label: 'Up to 1 of your other {Animal} Characters gains +1000 power',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: { all: [{ type: 'Animal' }, { isSelf: false }] },
                pick: { upTo: 1 },
              },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
