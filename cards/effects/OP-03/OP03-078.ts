import type { CardScript } from '../../src/dsl.ts';

/** OP03-078 Issho. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_078: CardScript = {
  cardId: 'OP03-078',
  textHash: '0e637c3b1a851d',
  verified: {
    source: 'cards/overrides/OP03-078.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'cost-down',
      label: "[DON!! x1] [Your Turn] Give all of your opponent's Characters -3 cost",
      kind: 'permanent',
      conditions: [
        {
          donGiven: 1,
        },
        {
          yourTurn: true,
        },
      ],
      apply: [
        {
          cost: {
            target: {
              from: 'characters',
              owner: 'opponent',
            },
            amount: -3,
          },
        },
      ],
    },
    {
      id: 'on-play',
      label:
        "[On Play] If your opponent has 6 or more cards in their hand, trash 2 cards from your opponent's hand",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            cmp: [
              {
                hand: 'opponent',
              },
              '>=',
              6,
            ],
          },
          then: [
            {
              do: {
                trashFromHand: {
                  from: 'hand',
                  owner: 'opponent',
                  chooser: 'you',
                  blind: true,
                  pick: {
                    exactly: 2,
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q33: the player who activated the [On Play] chooses the 2 cards face-down (the engine picks at random, as ST10-010); the opponent is not asked',
    'QA-OP03 Q34: the opponent may rearrange their hand while it is chosen, so the uniform random pick stands for it (as ST10-010)',
    'reading (audit R19): the 6-card check is read when the effect resolves',
    'reading: [DON!! x1] and [Your Turn] cover the first sentence only; the [On Play] has no DON!! condition',
  ],
};
