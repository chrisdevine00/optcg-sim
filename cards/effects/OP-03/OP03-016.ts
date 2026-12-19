import type { CardScript } from '../../src/dsl.ts';

/** OP03-016 Flame Emperor. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_016: CardScript = {
  cardId: 'OP03-016',
  textHash: '0eed3aafa69e96',
  verified: {
    source:
      'cards/overrides/OP03-016.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "If your Leader is [Portgas.D.Ace], K.O. up to 1 of your opponent's Characters with 8000 power or less, and your Leader gains [Double Attack] and +3000 power during this turn",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: { leader: { name: 'Portgas.D.Ace' } },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { power: { lte: 8000 } },
                  pick: { upTo: 1 },
                },
              },
            },
            {
              do: {
                grant: {
                  target: { from: 'leader', owner: 'you' },
                  keyword: 'Double Attack',
                  duration: 'thisTurn',
                },
              },
            },
            {
              do: {
                power: {
                  target: { from: 'leader', owner: 'you' },
                  amount: 3000,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "K.O. up to 1 of your opponent's Characters with 6000 power or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 6000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q10: the Leader gains [Double Attack] and +3000 even when no Character is K.O.\'d (the K.O. is "up to 1")',
    'reading: with a Leader other than [Portgas.D.Ace] the Event is played and nothing happens (an effect `if`, no colon)',
  ],
};
