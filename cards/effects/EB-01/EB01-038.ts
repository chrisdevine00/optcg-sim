import type { CardScript } from '../../src/dsl.ts';

/** EB01-038 Oh Come My Way. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_038: CardScript = {
  cardId: 'EB01-038',
  textHash: '070878aec5b801',
  verified: {
    source: 'cards/overrides/EB01-038.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "DON!! -1: if your Leader's type includes Baroque Works, change the attack target to 1 of your Characters",
      kind: 'activate',
      when: 'counter',
      costOptional: true,
      cost: [{ donMinus: 1 }],
      effect: [
        {
          if: { leader: { typeIncludes: 'Baroque Works' } },
          then: [
            {
              // EB-01 wave G4: from a [Counter]; any state (Q13), and it cannot block (Q14).
              do: {
                redirectAttack: { to: { from: 'characters', owner: 'you', pick: { exactly: 1 } } },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'DON!! -1: draw 2 cards',
      kind: 'trigger',
      cost: [{ donMinus: 1 }],
      effect: [{ do: { draw: 2 } }],
    },
  ],
  rulings: [
    'QA-EB01 EB01-038 Q13: an active Character may be the new target',
    'QA-EB01 EB01-038 Q14: a [Blocker] made the new target cannot block',
    'Owner (EB-01.12, 2026-12-21): played after a block, the target still changes to the chosen Character (active or rested); the blocker stays rested; the new target cannot block',
  ],
};
