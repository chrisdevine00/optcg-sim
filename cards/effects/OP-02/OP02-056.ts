import type { CardScript } from '../../src/dsl.ts';

/** OP02-056 Donquixote Doflamingo. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_056: CardScript = {
  cardId: 'OP02-056',
  textHash: '1a60b9244a7685',
  verified: {
    source:
      'cards/overrides/OP02-056.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Look at 3 cards from the top of your deck and place them at the top or bottom in any order',
      effect: [{ do: { lookAtTop: { n: 3, take: [], rest: 'topOrBottomAnyOrder' } } }],
    },
    {
      id: 'when-attacking',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      label:
        "[DON!! x1] [When Attacking] You may trash 1 card from your hand: place up to 1 of your opponent's Characters with a cost of 1 or less at the bottom of the owner's deck",
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: { cost: { lte: 1 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
  ],
};
