import type { CardScript } from '../../src/dsl.ts';

/** OP06-051 Tsuru. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_051: CardScript = {
  cardId: 'OP06-051',
  textHash: '0c3f7edf6e5a79',
  verified: {
    source: 'cards/overrides/OP06-051.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'You may trash 2 cards from your hand: your opponent returns 1 of their Characters to the hand',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 2 } } }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                chooser: 'opponent',
                pick: { exactly: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP06 Q23: your opponent chooses which of their Characters returns'],
};
