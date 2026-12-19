import type { CardScript } from '../../src/dsl.ts';

/** OP01-057 Paradise Waterfall. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_057: CardScript = {
  cardId: 'OP01-057',
  textHash: '1c2f3f2b91bda4',
  verified: {
    source: 'cards/overrides/OP01-057.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        '[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle. Then, set up to 1 of your Characters as active',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 2000,
              duration: 'battle',
            },
          },
        },
        { do: { setActive: { from: 'characters', owner: 'you', pick: { upTo: 1 } } } },
      ],
    },
    {
      id: 'trigger',
      label: "[Trigger] K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 4 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q40: setting the attacked Character active does not invalidate the attack (the target is already set)',
    'QA-OP01 Q41: a Character set active this way cannot [Blocker] (the Block Step is over)',
    'reading: "Then" is independent of the power step (EB04-020)',
  ],
};
