import type { CardScript } from '../../src/dsl.ts';

/** OP03-108 Charlotte Cracker. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_108: CardScript = {
  cardId: 'OP03-108',
  textHash: '03a4cbdf812195',
  verified: {
    source:
      'cards/overrides/OP03-108.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'double-attack',
      kind: 'permanent',
      label:
        '[DON!! x1] With less Life than your opponent, this Character gains [Double Attack] and +1000 power',
      conditions: [
        {
          donGiven: 1,
        },
        {
          cmp: [
            {
              life: 'you',
            },
            '<',
            {
              life: 'opponent',
            },
          ],
        },
      ],
      apply: [
        {
          grant: {
            target: {
              from: 'self',
              owner: 'you',
            },
            keyword: 'Double Attack',
          },
        },
        {
          power: {
            target: {
              from: 'self',
              owner: 'you',
            },
            amount: 1000,
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'You may trash 1 card from your hand: play this card',
      kind: 'trigger',
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q44: the damage count is fixed at the Damage Step, so the second point is still dealt even if the Life counts become equal after the first',
  ],
};
