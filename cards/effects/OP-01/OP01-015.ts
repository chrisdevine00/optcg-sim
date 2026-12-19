import type { CardScript } from '../../src/dsl.ts';

/** OP01-015 Tony Tony.Chopper. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_015: CardScript = {
  cardId: 'OP01-015',
  textHash: '1e6509ded31fd9',
  verified: {
    source: 'cards/overrides/OP01-015.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x1] You may trash 1 card from your hand: add up to 1 {Straw Hat Crew} Character other than [Tony Tony.Chopper] cost 4 or less from trash to hand',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { type: 'Straw Hat Crew' },
                    { cost: { lte: 4 } },
                    { not: { name: 'Tony Tony.Chopper' } },
                  ],
                },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
};
