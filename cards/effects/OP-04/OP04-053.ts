import type { CardScript } from '../../src/dsl.ts';

/** OP04-053 Page One. */
export const OP04_053: CardScript = {
  cardId: 'OP04-053',
  textHash: '082c8eb0eab519',
  verified: {
    source: 'cards/overrides/OP04-053.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'event',
      label:
        '[DON!! x1] [Once Per Turn] When you activate an Event: draw 1, then place 1 card from your hand at the bottom of your deck',
      kind: 'auto',
      when: [{ event: 'eventActivated', by: 'you' }],
      conditions: [{ donGiven: 1 }],
      oncePerTurn: true,
      effect: [
        { do: { draw: 1 } },
        {
          do: {
            move: {
              what: { from: 'hand', owner: 'you', pick: { exactly: 1 } },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP04 Q35: a [Trigger] is not an Event activation, so it does not fire; either player's turn (your Event only)",
  ],
};
