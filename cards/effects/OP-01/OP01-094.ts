import type { CardScript } from '../../src/dsl.ts';

/** OP01-094 Kaido. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_094: CardScript = {
  cardId: 'OP01-094',
  textHash: '0d5a91f8b462fb',
  verified: {
    source: 'cards/overrides/OP01-094.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] DON!! -6: if your Leader has the "Animal Kingdom Pirates" type, K.O. all Characters other than this Character',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          donMinus: 6,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'Animal Kingdom Pirates',
            },
          },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'any',
                  filter: {
                    isSelf: false,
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
    'QA-OP01 Q77/Q78: "this Character" is this card alone; with another Leader type the DON!! -6 may be paid and nothing happens; the Leader check follows the colon (effect if)',
  ],
};
