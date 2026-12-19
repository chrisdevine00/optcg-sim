import type { CardScript } from '../../src/dsl.ts';

/** OP08-023 Carrot. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_023: CardScript = {
  cardId: 'OP08-023',
  textHash: '08168fcd8d7525',
  verified: {
    source: 'cards/overrides/OP08-023.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play-attack',
      label:
        "Up to 1 of your opponent's rested Characters with cost 7 or less will not become active in their next Refresh Phase",
      kind: 'auto',
      when: ['onPlay', 'whenAttacking'],
      effect: [
        {
          do: {
            skipRefresh: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 7 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
