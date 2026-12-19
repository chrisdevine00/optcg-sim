import type { CardScript } from '../../src/dsl.ts';

/** OP03-047 Zeff. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_047: CardScript = {
  cardId: 'OP03-047',
  textHash: '07f34fa66365d4',
  verified: {
    source:
      'cards/overrides/OP03-047.json (cached official card list, series 569103, read 2026-12-19; OP-03 engine wave)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'damage-dealt',
      label:
        "[DON!! x1] When this Character's attack deals damage to your opponent's Life, you may trash 7 cards from the top of your deck",
      kind: 'auto',
      when: [{ event: 'damageDealt', attacker: 'self' }],
      conditions: [{ donGiven: 1 }],
      optional: true,
      effect: [{ do: { mill: { player: 'you', n: 7 } } }],
    },
    {
      id: 'on-play',
      label:
        "Return up to 1 Character with a cost of 3 or less to the owner's hand, and you may trash 2 cards from the top of your deck",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 3 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
        { may: [{ do: { mill: { player: 'you', n: 2 } } }], label: 'mill' },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q22: the return and the deck trash are independent; the return may be taken and the trash declined',
    'QA-OP03 Q23: the opponent checks the Life card, then the damage effect activates and resolves, then the [Trigger] may be activated (OP-03 wave G1)',
    "reading (audit R17): either player's Character (OP04-044 practice)",
  ],
};
