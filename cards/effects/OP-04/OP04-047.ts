import type { CardScript } from '../../src/dsl.ts';

/** OP04-047 Ice Oni. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_047: CardScript = {
  cardId: 'OP04-047',
  textHash: '17e0048df5655f',
  verified: {
    source:
      'cards/overrides/OP04-047.json (official card list, series 569104, read 2026-12-19; OP-04 engine wave)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'battle-end',
      label:
        "[Your Turn] At the end of a battle with your opponent's Character with a cost of 5 or less, place that Character at the bottom of the owner's deck",
      kind: 'auto',
      when: [{ event: 'battleEnded', battledWith: { cost: { lte: 5 } } }],
      conditions: [{ yourTurn: true }],
      effect: [
        {
          do: {
            move: {
              what: { from: 'characters', owner: 'opponent', lki: 'subject' },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP04 Q34: a Character this Character K.O.'d in the battle is already in the trash and stays there",
    'reading (audit R14): this Character is the attacker or the attack target (a blocker too); the cost is read at the end of the battle; nothing happens if the Character has left the field (OP-04 wave G1)',
  ],
};
