import type { CardScript } from '../../src/dsl.ts';

/** OP07-040 Crocodile. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_040: CardScript = {
  cardId: 'OP07-040',
  textHash: '1246997ac67d2a',
  verified: {
    source: 'cards/overrides/OP07-040.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "You may rest 1 DON!! card: return up to 1 Character with a cost of 2 or less to the owner's hand",
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ restDon: 1 }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 2 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "reading: a Character of either player, Crocodile himself and your own included (cost 4, so Crocodile is not a candidate); it goes to its owner's hand",
  ],
};
