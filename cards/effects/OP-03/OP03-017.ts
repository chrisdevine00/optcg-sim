import type { CardScript } from '../../src/dsl.ts';

/** OP03-017 Cross Fire. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_017: CardScript = {
  cardId: 'OP03-017',
  textHash: '19828143456e8f',
  verified: {
    source: 'cards/overrides/OP03-017.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "[Main]/[Counter] If your Leader's type includes Whitebeard Pirates, give up to 1 of your opponent's Characters -4000 power during this turn",
      kind: 'activate',
      when: ['main', 'counter'],
      effect: [
        {
          if: { leader: { typeIncludes: 'Whitebeard Pirates' } },
          then: [
            {
              do: {
                power: {
                  target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
                  amount: -4000,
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
      label: "[Trigger] Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
  rulings: [
    'reading: "If your Leader\'s type includes" is a substring of a type ({The Four Emperors}/{Whitebeard Pirates} both qualify); with another Leader the Event is still played and nothing happens',
  ],
};
