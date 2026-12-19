import type { CardScript } from '../../src/dsl.ts';

/** OP01-029 Radical Beam!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_029: CardScript = {
  cardId: 'OP01-029',
  textHash: '007ff5ad121491',
  verified: {
    source: 'cards/overrides/OP01-029.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        '[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle; then, with 2 or less Life, that card gains an additional +2000',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: { upTo: 1 },
                bind: 'buffed',
              },
              amount: 2000,
              duration: 'battle',
            },
          },
        },
        {
          if: { cmp: [{ life: 'you' }, '<=', 2] },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: ['leader', 'characters'],
                    owner: 'you',
                    filter: { ref: 'buffed' },
                  },
                  amount: 2000,
                  duration: 'battle',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading R9: the additional +2000 goes only to the card chosen for the first +2000 (none chosen: nothing); Life is read when the effect resolves',
  ],
};
