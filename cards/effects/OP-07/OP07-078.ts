import type { CardScript } from '../../src/dsl.ts';

/** OP07-078 Megaton Nine-Tails Rush. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_078: CardScript = {
  cardId: 'OP07-078',
  textHash: '1343b6f0e62202',
  verified: {
    source: 'cards/overrides/OP07-078.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'main',
      label:
        "If your DON!! on the field is equal to or less than your opponent's, set up to 1 of your [Foxy] cards as active",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: { cmp: [{ donOnField: 'you' }, '<=', { donOnField: 'opponent' }] },
          then: [
            {
              do: {
                setActive: {
                  from: ['leader', 'characters'],
                  owner: 'you',
                  filter: { name: 'Foxy' },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Add up to 1 DON!! card from your DON!! deck and set it as active',
      kind: 'trigger',
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
  rulings: [
    'Reading R13: "DON!! cards on your field" counts the cost area and the DON!! given to cards (donOnField)',
    'reading: "[Foxy] cards" is the name [Foxy] on your Leader or a Character (the Leader OP07-059 and Characters OP07-071 are named [Foxy])',
  ],
};
