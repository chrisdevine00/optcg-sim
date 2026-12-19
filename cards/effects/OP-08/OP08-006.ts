import type { CardScript } from '../../src/dsl.ts';

/** OP08-006 Chessmarimo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_006: CardScript = {
  cardId: 'OP08-006',
  textHash: '1c764121dd1a78',
  verified: {
    source: 'cards/overrides/OP08-006.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'power',
      label: '[Your Turn] With [Kuromarimo] and [Chess] in your trash, +2000 power',
      kind: 'permanent',
      conditions: [
        { yourTurn: true },
        { exists: { from: 'trash', owner: 'you', filter: { name: 'Kuromarimo' } } },
        { exists: { from: 'trash', owner: 'you', filter: { name: 'Chess' } } },
      ],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 2000 } }],
    },
  ],
  rulings: ['QA-OP08 Q2: by card name, one copy of each is enough'],
};
