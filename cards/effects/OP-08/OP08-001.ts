import type { CardScript } from '../../src/dsl.ts';

/** OP08-001 Tony Tony.Chopper. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_001: CardScript = {
  cardId: 'OP08-001',
  textHash: '15306ae58e1bb8',
  verified: {
    source: 'cards/overrides/OP08-001.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label: 'Give up to 3 of your {Animal} or {Drum Kingdom} Characters up to 1 rested DON!! each',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          do: {
            giveDon: {
              n: 1,
              state: 'rested',
              each: true,
              to: {
                from: 'characters',
                owner: 'you',
                filter: { any: [{ type: 'Animal' }, { type: 'Drum Kingdom' }] },
                pick: { upTo: 3 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP08 Q1: each chosen Character is given 1 rested DON!! (not several to one)'],
};
