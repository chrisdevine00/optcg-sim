import type { CardScript } from '../../src/dsl.ts';

/** ST10-007 Killer. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_007: CardScript = {
  cardId: 'ST10-007',
  textHash: '154c186e1d1683',
  verified: {
    source: 'cards/overrides/ST10-007.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'don-ko',
      label:
        "Your Turn, Once Per Turn, when a DON!! is returned to your DON!! deck: K.O. up to 1 of your opponent's rested Characters with cost 3 or less",
      kind: 'auto',
      when: [
        {
          event: 'donReturned',
          owner: 'you',
        },
      ],
      conditions: [
        {
          yourTurn: true,
        },
      ],
      oncePerTurn: true,
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                all: [
                  {
                    state: 'rested',
                  },
                  {
                    cost: {
                      lte: 3,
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
      ],
    },
  ],
  rulings: [
    "QA-ST10 Q8: a DON!! returned by an opponent's effect counts",
    'R3: one event per return instruction, your own DON!! -N costs included',
  ],
};
