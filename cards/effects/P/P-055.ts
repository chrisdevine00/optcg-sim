import type { CardScript } from '../../src/dsl.ts';

/** P-055 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_055: CardScript = {
  cardId: 'P-055',
  textHash: '0ef9524988596d',
  verified: {
    source: 'cards/overrides/P-055.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "You may trash 2 cards from your hand: your opponent places 1 of their Characters at the bottom of the owner's deck",
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 2 } } }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                chooser: 'opponent',
                pick: { exactly: 1 },
              },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-PROMO P-055 Q25: the opponent chooses which of their Characters is placed',
    'QA-PROMO P-055 Q26: the cost may be paid when the opponent has no Character; nothing is placed then',
    "reading: mandatory for the opponent when they have a Character; the card goes to the bottom of its owner's deck",
  ],
};
