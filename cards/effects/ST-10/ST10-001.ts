import type { CardScript } from '../../src/dsl.ts';

/** ST10-001 Trafalgar Law. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_001: CardScript = {
  cardId: 'ST10-001',
  textHash: '007caf07ca8d1f',
  verified: {
    source: 'cards/overrides/ST10-001.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "DON!! -3: place up to 1 opponent Character with 3000 power or less at the bottom of its owner's deck, and play up to 1 Character with cost 4 or less from your hand",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          donMinus: 3,
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  power: {
                    lte: 3000,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'deck',
                position: 'bottom',
              },
            },
          },
        },
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      cost: {
                        lte: 4,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST10 Q1, Q2: the move and the play are each "up to 1" and independent; Q14: OP05-100 Enel may answer the move with its own replacement',
  ],
};
