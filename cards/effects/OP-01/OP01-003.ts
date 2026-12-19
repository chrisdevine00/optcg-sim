import type { CardScript } from '../../src/dsl.ts';

/** OP01-003 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_003: CardScript = {
  cardId: 'OP01-003',
  textHash: '1e0255198b34c0',
  verified: {
    source: 'cards/overrides/OP01-003.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        '(4): set up to 1 {Supernovas} or {Straw Hat Crew} Character cost 5 or less as active; it gains +1000 power',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ restDon: 4 }],
      effect: [
        {
          do: {
            setActive: {
              from: 'characters',
              owner: 'you',
              filter: {
                all: [
                  { any: [{ type: 'Supernovas' }, { type: 'Straw Hat Crew' }] },
                  { cost: { lte: 5 } },
                ],
              },
              pick: { upTo: 1 },
              bind: 'T',
            },
          },
        },
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'you', filter: { ref: 'T' } },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q3: the Character may attack again',
    'reading (audit R2): the chosen Character gains +1000 even if it was already active',
  ],
};
