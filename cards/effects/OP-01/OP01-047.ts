import type { CardScript } from '../../src/dsl.ts';

/** OP01-047 Trafalgar Law. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_047: CardScript = {
  cardId: 'OP01-047',
  textHash: '0196255f07a9f2',
  verified: {
    source: 'cards/overrides/OP01-047.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] You may return 1 Character to your hand: play up to 1 Character card with a cost of 3 or less from your hand',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        { move: { from: 'characters', owner: 'you', pick: { exactly: 1 } }, to: { zone: 'hand' } },
      ],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: { all: [{ category: ['Character'] }, { cost: { lte: 3 } }] },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q32: the Character returned by the cost may be the one played',
    'reading R12: the cost returns 1 of your own Characters, this Law included; the play is asked on public facts (category, cost) even with no card in hand',
  ],
};
