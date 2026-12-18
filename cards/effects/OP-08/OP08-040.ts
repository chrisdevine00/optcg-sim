import type { CardScript } from '../../src/dsl.ts';

/** OP08-040 Atmos. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_040: CardScript = {
  cardId: 'OP08-040',
  textHash: '0bbf89e68af5a9',
  verified: {
    source: 'cards/overrides/OP08-040.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "You may reveal 2 {Whitebeard Pirates}-including cards from hand: if your Leader's type includes it, return up to 1 opposing Character with cost 4 or less to the hand",
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          reveal: {
            from: 'hand',
            owner: 'you',
            filter: { typeIncludes: 'Whitebeard Pirates' },
            pick: { exactly: 2 },
          },
        },
      ],
      effect: [
        {
          if: { leader: { typeIncludes: 'Whitebeard Pirates' } },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: { cost: { lte: 4 } },
                    pick: { upTo: 1 },
                  },
                  to: { zone: 'hand' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP08 Q8: the If is after the colon, so the revealed cards are a cost paid even with another Leader',
  ],
};
