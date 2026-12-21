import type { CardScript } from '../../src/dsl.ts';

/** P-083 Shanks. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_083: CardScript = {
  cardId: 'P-083',
  textHash: '18be8d4047da16',
  verified: { source: 'cards/overrides/P-083.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1] [When Attacking] You may trash 1 Character card from your hand: give up to 1 of your opponent's Characters -1000 power this turn; then draw 1 card",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: { category: ['Character'] },
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -1000,
              duration: 'thisTurn',
            },
          },
        },
        { do: { draw: 1 } },
      ],
    },
  ],
  rulings: ['reading: "Then, draw 1" is not conditioned on a target being chosen (OP06-001 form)'],
};
