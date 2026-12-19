import type { CardScript } from '../../src/dsl.ts';

/** OP02-021 Seaquake. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_021: CardScript = {
  cardId: 'OP02-021',
  textHash: '045ef9e3a9a6a5',
  verified: {
    source: 'cards/overrides/OP02-021.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'If your Leader\'s type includes "Whitebeard Pirates", K.O. up to 1 of your opponent\'s Characters with 3000 power or less',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: { leader: { typeIncludes: 'Whitebeard Pirates' } },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { power: { lte: 3000 } },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label:
        "Give up to 1 of your opponent's Leader or Character cards -3000 power during this turn",
      kind: 'trigger',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'opponent', pick: { upTo: 1 } },
              amount: -3000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
