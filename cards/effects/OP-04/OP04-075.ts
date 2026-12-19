import type { CardScript } from '../../src/dsl.ts';

/** OP04-075 Nez-Palm Cannon. */
export const OP04_075: CardScript = {
  cardId: 'OP04-075',
  textHash: '146662b605119d',
  verified: {
    source: 'cards/overrides/OP04-075.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +6000 power during this battle; then with 2 or less Life, add up to 1 DON!! card and rest it',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 6000,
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
      label: 'Add up to 1 DON!! card from your DON!! deck and set it as active',
      kind: 'trigger',
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
};
