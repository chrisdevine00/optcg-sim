import type { CardScript } from '../../src/dsl.ts';

/** OP03-123 Charlotte Katakuri. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_123: CardScript = {
  cardId: 'OP03-123',
  textHash: '0902624a101f12',
  verified: {
    source:
      'cards/overrides/OP03-123.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Add up to 1 Character with a cost of 8 or less to the top or bottom of the owner's Life cards face-up",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: {
                  cost: {
                    lte: 8,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'life',
                position: 'topOrBottom',
                faceUp: true,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q50 / reading (G61): either player\'s Character, your own included; it goes to its owner\'s Life, top or bottom as you choose, face-up; "up to 1" may pick none',
  ],
};
