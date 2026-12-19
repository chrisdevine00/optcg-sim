import type { CardScript } from '../../src/dsl.ts';

/** OP03-114 Charlotte Linlin. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_114: CardScript = {
  cardId: 'OP03-114',
  textHash: '15db7817d621be',
  verified: {
    source:
      'cards/overrides/OP03-114.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If your Leader has the {Big Mom Pirates} type, add up to 1 card from the top of your deck to the top of your Life cards; then trash up to 1 card from the top of your opponent's Life cards",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            leader: {
              type: 'Big Mom Pirates',
            },
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'deckTop',
                    owner: 'you',
                    pick: {
                      upTo: 1,
                    },
                  },
                  to: {
                    zone: 'life',
                    position: 'top',
                  },
                },
              },
            },
            {
              do: {
                move: {
                  what: {
                    from: 'lifeTop',
                    owner: 'opponent',
                    pick: {
                      upTo: 1,
                    },
                  },
                  to: {
                    zone: 'trash',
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
    'reading R14: the trash is inside the Leader condition; the opposing Life card is trashed, not damage (no [Trigger])',
  ],
};
