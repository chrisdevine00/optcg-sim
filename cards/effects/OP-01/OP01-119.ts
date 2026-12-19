import type { CardScript } from '../../src/dsl.ts';

/** OP01-119 Thunder Bagua. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_119: CardScript = {
  cardId: 'OP01-119',
  textHash: '0a0ed409119f57',
  verified: {
    source:
      'cards/overrides/OP01-119.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +4000 power during this battle; then with 2 or less Life, add up to 1 DON!! and rest it',
      kind: 'activate',
      when: 'counter',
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
        {
          if: { cmp: [{ life: 'you' }, '<=', 2] },
          then: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Add up to 1 DON!! from your DON!! deck and set it as active',
      kind: 'trigger',
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
  rulings: [
    'QA-OP01 Q98: the [Counter] can be activated with an empty DON!! deck; the Life check is made after the boost',
  ],
};
