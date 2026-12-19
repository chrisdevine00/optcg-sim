import type { CardScript } from '../../src/dsl.ts';

/** OP02-096 Kuzan. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_096: CardScript = {
  cardId: 'OP02-096',
  textHash: '1850a12d4cbd27',
  verified: {
    source:
      'cards/overrides/OP02-096.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: 'Draw 1 card',
      effect: [{ do: { draw: 1 } }],
    },
    {
      id: 'when-attacking',
      kind: 'auto',
      when: ['whenAttacking'],
      label: "Give up to 1 of your opponent's Characters -4 cost during this turn",
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -4,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
