import type { CardScript } from '../../src/dsl.ts';

/** P-102 Nami. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_102: CardScript = {
  cardId: 'P-102',
  textHash: '17cf2cda44b96a',
  verified: {
    source: 'cards/overrides/P-102.json (official English card list, cross-checked 2026-10-28)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your Leader has the {Straw Hat Crew} type, set up to 2 of your DON!! cards as active',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { leader: { type: 'Straw Hat Crew' } },
          then: [{ do: { setActive: { from: 'donCostArea', owner: 'you', pick: { upTo: 2 } } } }],
        },
      ],
    },
  ],
};
