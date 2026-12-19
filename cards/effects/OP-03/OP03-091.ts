import type { CardScript } from '../../src/dsl.ts';

/** OP03-091 Helmeppo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_091: CardScript = {
  cardId: 'OP03-091',
  textHash: '150c5153c28e49',
  verified: {
    source:
      'cards/overrides/OP03-091.json (cached official card list, series 569103, read 2026-12-19; OP-03 engine wave)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Set the cost of up to 1 of your opponent's Characters with no base effect to 0 during this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            setCost: {
              target: {
                from: 'characters',
                owner: 'opponent',
                filter: { hasBaseEffect: false },
                pick: { upTo: 1 },
              },
              value: 0,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP03 Q37: a base cost 6 Character at 1 under OP02-121 Kuzan's −5, set to 0, stays 0 when Kuzan leaves (OP-03 wave G3: a base-stage set)",
    'reading (audit R21): a base-stage set, so a +cost given afterwards applies over it',
  ],
};
