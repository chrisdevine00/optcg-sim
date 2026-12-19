import type { CardScript } from '../../src/dsl.ts';

/** OP01-086 Overheat. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_086: CardScript = {
  cardId: 'OP01-086',
  textHash: '199a7deadedb3c',
  verified: {
    source: 'cards/overrides/OP01-086.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle; then return up to 1 active Character with a cost of 3 or less to the owner's hand",
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 4000,
              duration: 'battle',
            },
          },
        },
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: {
                  all: [
                    {
                      state: 'active',
                    },
                    {
                      cost: {
                        lte: 3,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'hand',
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "[Trigger] Return up to 1 Character with a cost of 4 or less to the owner's hand",
      kind: 'trigger',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: {
                  cost: {
                    lte: 4,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'hand',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q67: the returned Character may be your own; Q68: a battle whose attacker or target left the field ends before the Damage Step',
    'reading R4: the return is not conditional on the +4000 pick; "active" is read when the effect resolves (the booster may be returned)',
  ],
};
