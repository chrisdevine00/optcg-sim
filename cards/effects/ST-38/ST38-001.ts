import type { CardScript } from '../../src/dsl.ts';

/** ST38-001 Mr.0(Crocodile). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_001: CardScript = {
  cardId: 'ST38-001',
  textHash: '119da762fe45fb',
  verified: {
    source: 'cards/overrides/ST38-001.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: 'You may trash 1 card from your hand: draw 1 card',
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
    {
      id: 'activate',
      label:
        'You may K.O. 1 of your Characters with a type including "Baroque Works" and a base cost of 3 or more: draw 1 card',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          ko: {
            from: 'characters',
            owner: 'you',
            filter: {
              all: [
                {
                  typeIncludes: 'Baroque Works',
                },
                {
                  baseCost: {
                    gte: 3,
                  },
                },
              ],
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST38 ST38-001: with no cards in hand the cost cannot be paid, so nothing is drawn',
    "QA-ST38 ST38-001: the K.O.'d Character's [On K.O.] activates after the Leader's draw",
  ],
};
