import type { CardScript } from '../../src/dsl.ts';

/** ST13-003 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_003: CardScript = {
  cardId: 'ST13-003',
  textHash: '1406dd61827e80',
  verified: {
    source: 'cards/overrides/ST13-003.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'rule',
      label:
        'Your face-up Life cards are placed at the bottom of your deck instead of being added to your hand, according to the rules',
      kind: 'permanent',
      apply: [{ faceUpLifeToDeckBottom: true }],
    },
    {
      id: 'activate',
      label:
        '[DON!! x2] [Once Per Turn] You may trash 1 card from your hand: if you have 0 Life cards, add up to 2 Character cards with a cost of 5 from your hand or trash to the top of your Life cards face-up',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      conditions: [{ donGiven: 2 }],
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          if: { cmp: [{ life: 'you' }, '=', 0] },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: ['hand', 'trash'],
                    owner: 'you',
                    filter: { all: [{ category: ['Character'] }, { cost: { eq: 5 } }] },
                    pick: { upTo: 2 },
                  },
                  to: { zone: 'life', position: 'top', faceUp: true },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-ST13 Q3: the [Trigger] of a face-up Life card is not offered; the card goes to the deck bottom (ST-10-14 wave G1)',
    'QA-ST13 Q4: a cost "add a Life card to your hand" paid with a face-up card puts it at the deck bottom; the cost is not paid and nothing happens (ST13-012 Makino)',
    "QA-ST13 Q5: an effect's Life-to-hand (OP06-116 Reject) sends a face-up card to the deck bottom too",
    'QA-ST13 Q6: one card from the hand and one from the trash may be added together',
    'reading (R9): "according to the rules" is a continuous effect of this Leader; a negated Leader loses it; the damage is still damage taken',
    'reading (R10): the 0-Life condition is read when the effect resolves, after the hand trash; the cards are placed in the order picked (the last picked ends on top)',
  ],
};
