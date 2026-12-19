import type { CardScript } from '../../src/dsl.ts';

/** OP06-044 Gion. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_044: CardScript = {
  cardId: 'OP06-044',
  textHash: '1ba2ce18418198',
  verified: {
    source: 'cards/overrides/OP06-044.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'bottom',
      label:
        'When your opponent activates an Event, your opponent places 1 card from their hand at the bottom of their deck',
      kind: 'auto',
      when: [{ event: 'eventActivated', by: 'opponent' }],
      conditions: [{ yourTurn: true }],
      oncePerTurn: true,
      effect: [
        {
          do: {
            move: {
              what: { from: 'hand', owner: 'opponent', chooser: 'opponent', pick: { exactly: 1 } },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP06 Q20: an Event's [Trigger] is not an activation (the hook fires on the play path only); the card is placed after the Event's own effect; the opponent chooses the card; own turn only, once per turn",
  ],
};
