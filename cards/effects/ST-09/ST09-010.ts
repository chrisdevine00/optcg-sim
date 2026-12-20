import type { CardScript } from '../../src/dsl.ts';

/** ST09-010 Portgas.D.Ace. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const ST09_010: CardScript = {
  cardId: 'ST09-010',
  textHash: '0fe52992bf778a',
  verified: {
    source:
      'cards/overrides/ST09-010.json (official card list, series 569009, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'ko-shield',
      kind: 'replacement',
      oncePerTurn: true,
      optional: true,
      label:
        "[Once Per Turn] If this Character would be K.O.'d, you may trash 1 card from the top or bottom of your Life cards instead",
      replaces: {
        ko: {
          from: 'characters',
          owner: 'you',
          filter: {
            isSelf: true,
          },
        },
      },
      instead: [
        {
          trashLife: {
            n: 1,
            from: 'topOrBottom',
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: any cause (battle or effect); the Life card is trashed as a payload, not damage (no [Trigger]); QA-ST09 Q5: with 0 Life the replacement is not offered and the K.O. happens',
  ],
};
