import type { CardScript } from '../../src/dsl.ts';

/** P-013 Gordon. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const P_013: CardScript = {
  cardId: 'P-013',
  textHash: '0a8b73aa9a0764',
  verified: {
    source:
      'cards/overrides/P-013.json (official card list, series 569901, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      label:
        "You may place this Character at the bottom of the owner's deck: give up to 1 of your opponent's Characters -3000 power during this turn",
      cost: [
        {
          move: {
            from: 'self',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
          to: {
            zone: 'deck',
            position: 'bottom',
          },
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -3000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-PROMO Q13: the cost may be paid with no target chosen'],
};
