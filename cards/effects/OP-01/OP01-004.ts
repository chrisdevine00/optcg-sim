import type { CardScript } from '../../src/dsl.ts';

/** OP01-004 Usopp. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_004: CardScript = {
  cardId: 'OP01-004',
  textHash: '0ce85f3ec2512f',
  verified: {
    source: 'cards/overrides/OP01-004.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'draw',
      label:
        '[DON!! x1][Your Turn][Once Per Turn] When your opponent activates an Event, draw 1 card',
      kind: 'auto',
      when: [{ event: 'eventActivated', by: 'opponent' }],
      conditions: [{ donGiven: 1 }, { yourTurn: true }],
      oncePerTurn: true,
      effect: [{ do: { draw: 1 } }],
    },
  ],
  rulings: [
    'QA-OP01 Q4: not after Usopp left the field',
    'QA-OP01 Q5: a [Trigger] is not an activation',
    'QA-OP01 Q6: mandatory',
    'QA-OP01 Q7: after the Event resolved',
  ],
};
