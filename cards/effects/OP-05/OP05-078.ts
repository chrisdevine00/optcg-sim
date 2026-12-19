import type { CardScript } from '../../src/dsl.ts';

/** OP05-078 Punk Rotten. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_078: CardScript = {
  cardId: 'OP05-078',
  textHash: '189c835f01f2ec',
  verified: {
    source: 'cards/overrides/OP05-078.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'DON!! -1: up to 1 of your {Kid Pirates} Leader or Character cards gains +5000 power during this turn',
      kind: 'activate',
      when: 'main',
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: { type: 'Kid Pirates' },
                pick: { upTo: 1 },
              },
              amount: 5000,
              duration: 'thisTurn',
            },
          },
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
};
