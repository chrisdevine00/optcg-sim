import type { CardScript } from '../../src/dsl.ts';

/** OP02-059 Boa Hancock. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_059: CardScript = {
  cardId: 'OP02-059',
  textHash: '16b1c356d29288',
  verified: {
    source:
      'cards/overrides/OP02-059.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      kind: 'auto',
      when: ['whenAttacking'],
      label:
        'Draw 1 card and trash 1 card from your hand. Then, trash up to 3 cards from your hand',
      effect: [
        { do: { draw: 1 } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { upTo: 3 } } } },
      ],
    },
  ],
};
