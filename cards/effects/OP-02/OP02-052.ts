import type { CardScript } from '../../src/dsl.ts';

/** OP02-052 Cabaji. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_052: CardScript = {
  cardId: 'OP02-052',
  textHash: '0d4b0c28809255',
  verified: {
    source:
      'cards/overrides/OP02-052.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: 'If you have [Mohji], draw 2 cards and trash 1 card from your hand',
      effect: [
        {
          if: { exists: { from: 'characters', owner: 'you', filter: { name: 'Mohji' } } },
          then: [
            { do: { draw: 2 } },
            { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
          ],
        },
      ],
    },
  ],
};
