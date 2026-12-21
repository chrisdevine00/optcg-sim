import type { CardScript } from '../../src/dsl.ts';

/** P-105 Sabo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_105: CardScript = {
  cardId: 'P-105',
  textHash: '0a2334e9ee2bdb',
  verified: { source: 'cards/overrides/P-105.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'blocker',
      label:
        'If your Leader has the {Revolutionary Army} type, this Character gains [Blocker] and +4 cost',
      kind: 'permanent',
      conditions: [{ leader: { type: 'Revolutionary Army' } }],
      apply: [
        { grant: { target: { from: 'self', owner: 'you' }, keyword: 'Blocker' } },
        { cost: { target: { from: 'self', owner: 'you' }, amount: 4 } },
      ],
    },
    {
      id: 'on-play',
      label:
        '[On Play] You may add 1 card from the top or bottom of your Life cards to your hand: give up to 1 rested DON!! card to your Leader or 1 of your Characters',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ lifeToHand: { from: 'topOrBottom', n: 1 } }],
      effect: [
        {
          do: {
            giveDon: {
              n: 1,
              state: 'rested',
              to: { from: ['leader', 'characters'], owner: 'you', pick: { exactly: 1 } },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: as OP13-081 (exact type Revolutionary Army) and P-073 (the Life cost: payable with 1 or more Life cards)',
  ],
};
