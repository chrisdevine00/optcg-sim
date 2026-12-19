import type { CardScript } from '../../src/dsl.ts';

/** ST10-006 Monkey.D.Luffy. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_006: CardScript = {
  cardId: 'ST10-006',
  textHash: '14cd49edc5e245',
  verified: {
    source: 'cards/overrides/ST10-006.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Rush'],
  abilities: [
    {
      id: 'blocker-ko',
      label:
        'Once Per Turn, when your opponent activates a [Blocker]: K.O. up to 1 of their Characters with 8000 power or less',
      kind: 'auto',
      when: [
        {
          event: 'blockerActivated',
          by: 'opponent',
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
                power: {
                  lte: 8000,
                },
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
    'QA-ST10 Q6: may K.O. any opponent Character, not only the blocker; Q7: K.O.ing the blocker ends the battle before the Counter Step',
    "R2: it resolves before the blocker's own [On Block] (turn player first)",
  ],
};
