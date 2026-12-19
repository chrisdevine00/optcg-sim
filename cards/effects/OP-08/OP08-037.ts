import type { CardScript } from '../../src/dsl.ts';

/** OP08-037 Garchu. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_037: CardScript = {
  cardId: 'OP08-037',
  textHash: '09567982b0ed1a',
  verified: {
    source: 'cards/overrides/OP08-037.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: 'You may rest 1 of your {Minks} Characters: rest up to 1 opponent Character',
      kind: 'activate',
      when: 'main',
      cost: [
        {
          rest: {
            from: 'characters',
            owner: 'you',
            filter: {
              type: 'Minks',
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      costOptional: true,
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Draw 1 card',
      kind: 'trigger',
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
};
