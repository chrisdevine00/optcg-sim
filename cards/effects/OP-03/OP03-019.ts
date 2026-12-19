import type { CardScript } from '../../src/dsl.ts';

/** OP03-019 Fiery Doll. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_019: CardScript = {
  cardId: 'OP03-019',
  textHash: '1fdf84a32edb89',
  verified: {
    source: 'cards/overrides/OP03-019.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label: '[Main] Your Leader gains +4000 power during this turn',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            power: { target: { from: 'leader', owner: 'you' }, amount: 4000, duration: 'thisTurn' },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        "[Trigger] Give up to 1 of your opponent's Leader or Character cards -10000 power during this turn",
      kind: 'trigger',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'opponent', pick: { upTo: 1 } },
              amount: -10000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
