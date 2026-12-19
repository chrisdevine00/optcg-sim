import type { CardScript } from '../../src/dsl.ts';

/** ST04-016 Blast Breath. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST04_016: CardScript = {
  cardId: 'ST04-016',
  textHash: '12ce9788399857',
  verified: {
    source:
      'cards/overrides/ST04-016.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'DON!! -1: up to 1 of your Leader or Character cards gains +4000 power during this battle',
      kind: 'activate',
      when: 'counter',
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 4000,
              duration: 'battle',
            },
          },
        },
      ],
    },
  ],
};
