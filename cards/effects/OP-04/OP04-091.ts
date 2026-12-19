import type { CardScript } from '../../src/dsl.ts';

/** OP04-091 Leo. */
export const OP04_091: CardScript = {
  cardId: 'OP04-091',
  textHash: '107e1c264b7262',
  verified: {
    source: 'cards/overrides/OP04-091.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "You may rest your Leader: if your Leader has the {Dressrosa} type, K.O. up to 1 of your opponent's Characters with a cost of 1 or less; then trash 2 cards from the top of your deck",
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ rest: { from: 'leader', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          if: { leader: { type: 'Dressrosa' } },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { cost: { lte: 1 } },
                  pick: { upTo: 1 },
                },
              },
            },
            { do: { mill: { player: 'you', n: 2 } } },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q52: the mill is mandatory once the condition holds; the "If" follows the colon, so the Leader is rested even without a Dressrosa Leader',
  ],
};
