import type { CardScript } from '../../src/dsl.ts';

/** OP07-002 Ain. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_002: CardScript = {
  cardId: 'OP07-002',
  textHash: '196eb76e3375a0',
  verified: {
    source: 'cards/overrides/OP07-002.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Set the power of up to 1 of your opponent's Characters to 0 during this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: { mul: [{ targetPower: true }, -1] },
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP07 Q4: a power gained after this effect still counts; Q5: a buff that lasts longer than this turn is back on the next turn (the effect lowers by the current power, as EB04-010)',
  ],
};
