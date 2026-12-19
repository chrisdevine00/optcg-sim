import type { CardScript } from '../../src/dsl.ts';

/** OP03-015 Lim. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_015: CardScript = {
  cardId: 'OP03-015',
  textHash: '1aa094cc7d5639',
  verified: {
    source:
      'cards/overrides/OP03-015.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label:
        "Opponent's Turn: when this Character is K.O.'d, give up to 1 of your opponent's Leader or Character cards -2000 power during this turn",
      kind: 'auto',
      when: ['onKO'],
      conditions: [{ opponentsTurn: true }],
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'opponent', pick: { upTo: 1 } },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "reading (R10, as ST15-003): any cause, battle included, on the opponent's turn; resolves from the trash",
  ],
};
