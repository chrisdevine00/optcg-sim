import type { CardScript } from '../../src/dsl.ts';

/** OP01-118 Ulti-Mortar. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_118: CardScript = {
  cardId: 'OP01-118',
  textHash: '1e07a3d4a8bd45',
  verified: {
    source: 'cards/overrides/OP01-118.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label: 'DON!! -2: up to 1 of your Leader or Character cards gains +2000 power during this battle; draw 1 card',
      kind: 'activate',
      when: 'counter',
      cost: [{ donMinus: 2 }],
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 2000,
              duration: 'battle',
            },
          },
        },
        { do: { draw: 1 } },
      ],
    },
    {
      id: 'trigger',
      label: 'Add up to 1 DON!! from your DON!! deck and set it as active',
      kind: 'trigger',
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
  rulings: ['QA-OP01 Q97: the draw is mandatory once the cost is paid, even if no card was boosted'],
};
