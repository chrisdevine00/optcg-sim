import type { CardScript } from '../../src/dsl.ts';

/** ST37-007 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_007: CardScript = {
  cardId: 'ST37-007',
  textHash: '095026b99e865a',
  verified: {
    source: 'cards/overrides/ST37-007.json (card text in cards/data)',
    date: '2026-12-15',
  },
  keywords: ['Rush'],
  abilities: [
    {
      id: 'activate',
      label:
        "You may trash 1 card from your hand: negate the effect of up to 1 of your opponent's Characters with 10000 power or less during this turn",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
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
            negate: {
              target: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  power: {
                    lte: 10000,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['reading: "10000 power or less" is current power, read when the Character is chosen'],
};
