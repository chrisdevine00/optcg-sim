import type { CardScript } from '../../src/dsl.ts';

/** ST13-009 Shanks. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_009: CardScript = {
  cardId: 'ST13-009',
  textHash: '05251180f71fe8',
  verified: {
    source: 'cards/overrides/ST13-009.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "You may turn 1 of your face-up Life cards face-down: if your opponent has 7 or more cards in their hand, trash up to 1 card from the top of your opponent's Life cards",
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ turnLifeFaceDown: { n: 1, from: 'any' } }],
      effect: [
        {
          if: { cmp: [{ hand: 'opponent' }, '>=', 7] },
          then: [
            {
              do: {
                move: {
                  what: { from: 'lifeTop', owner: 'opponent', pick: { upTo: 1 } },
                  to: { zone: 'trash' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-ST13 Q9: any face-up Life card may be turned, whatever its position (ST-10-14 wave G4)',
    'reading (R15): the trash is not damage, no [Trigger]; "up to" lets you decline; the hand count is read when the effect resolves',
  ],
};
