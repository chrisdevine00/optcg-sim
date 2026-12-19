import type { CardScript } from '../../src/dsl.ts';

/** ST13-011 Portgas.D.Ace. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_011: CardScript = {
  cardId: 'ST13-011',
  textHash: '1e6caca1a8b54d',
  verified: {
    source: 'cards/overrides/ST13-011.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'If you have 2 or less Life cards, this Character gains [Rush]',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { cmp: [{ life: 'you' }, '<=', 2] },
          then: [
            {
              do: {
                grant: {
                  target: { from: 'self', owner: 'you' },
                  keyword: 'Rush',
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-ST13 Q10: the condition is read when the [On Play] resolves; [Rush] is kept for the turn even if the Life count rises afterwards',
    'reading (R16): the text gives no duration; [Rush] matters only on the turn the card is played, so it is granted for this turn',
  ],
};
