import type { CardScript } from '../../src/dsl.ts';

/** OP04-035 Spiderweb. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_035: CardScript = {
  cardId: 'OP04-035',
  textHash: '1f4a1f73ef32f4',
  verified: {
    source:
      'cards/overrides/OP04-035.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +4000 power during this battle; then set up to 1 of your Characters as active',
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
            setActive: {
              from: 'characters',
              owner: 'you',
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Up to 1 of your Leader gains +2000 power during this turn',
      kind: 'trigger',
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'leader',
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q26: a Character being attacked that is set active by this [Counter] does not nullify the attack (the target is already set)',
    'QA-OP04 Q27: a Character set active cannot activate its [Blocker] in this battle (the Block Step is over)',
  ],
};
