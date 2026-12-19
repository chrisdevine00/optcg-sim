import type { CardScript } from '../../src/dsl.ts';

/** OP03-109 Charlotte Chiffon. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_109: CardScript = {
  cardId: 'OP03-109',
  textHash: '0384601f04cc40',
  verified: {
    source:
      'cards/overrides/OP03-109.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'You may trash 1 card from the top or bottom of your Life cards: add up to 1 card from the top of your deck to the top of your Life cards',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          trashLife: {
            n: 1,
            from: 'topOrBottom',
          },
        },
      ],
      effect: [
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
      ],
    },
  ],
  rulings: [
    'reading: the Life card is trashed as a cost, not damage (no [Trigger]); the cost needs at least 1 Life card',
  ],
};
