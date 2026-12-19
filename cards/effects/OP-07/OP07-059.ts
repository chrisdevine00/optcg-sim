import type { CardScript } from '../../src/dsl.ts';

/** OP07-059 Foxy (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_059: CardScript = {
  cardId: 'OP07-059',
  textHash: '01eaaa250bf88e',
  verified: {
    source: 'cards/overrides/OP07-059.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "DON!! −3: if you have 3 or more [Foxy Pirates] Characters, your opponent's rested Leader and up to 1 Character will not become active in their next Refresh Phase",
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [{ donMinus: 3 }],
      effect: [
        {
          if: {
            cmp: [
              {
                count: { from: 'characters', owner: 'you', filter: { type: 'Foxy Pirates' } },
              },
              '>=',
              3,
            ],
          },
          then: [
            {
              do: {
                skipRefresh: {
                  from: 'leader',
                  owner: 'opponent',
                  filter: { state: 'rested' },
                },
              },
            },
            {
              do: {
                skipRefresh: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { state: 'rested' },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP07 Q17, Q18: the Leader and up to 1 Character may both be chosen; the Character alone when the Leader is active',
    'Reading R9: the count is taken at resolution, after DON!! −3 is paid; Characters only (the Leader does not count)',
  ],
};
