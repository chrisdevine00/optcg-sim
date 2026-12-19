import type { CardScript } from '../../src/dsl.ts';

/** OP05-030 Donquixote Rosinante. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_030: CardScript = {
  cardId: 'OP05-030',
  textHash: '00e396c518be63',
  verified: {
    source: 'cards/overrides/OP05-030.json (card text in cards/data)',
    date: '2026-11-24',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'shield',
      label:
        "Opponent's turn: if your rested Character would be K.O.'d, you may trash this Character instead",
      kind: 'replacement',
      conditions: [
        {
          opponentsTurn: true,
        },
      ],
      replaces: {
        ko: {
          from: 'characters',
          owner: 'you',
          filter: {
            state: 'rested',
          },
        },
      },
      optional: true,
      instead: [
        {
          trashSelf: true,
        },
      ],
    },
  ],
  rulings: [
    'QA-OP05 Q13-Q15: a trash is not a K.O. (no [On K.O.], no "when your opponent\'s Character is K.O.\'d" watcher), one use covers every rested Character of one K.O. effect, and a battle between this Character and another still resolves its watchers',
    'reading R1 (audit): Rosinante, when rested, is one of "your rested Characters" and may be trashed instead of K.O.\'d; no Once Per Turn on the text',
  ],
};
