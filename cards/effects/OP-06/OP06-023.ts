import type { CardScript } from '../../src/dsl.ts';

/** OP06-023. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_023: CardScript = {
  cardId: 'OP06-023',
  textHash: '050e2a82f3db3d',
  verified: {
    source: 'cards/overrides/OP06-023.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "You may trash 1 card from hand: up to 1 opponent's rested Leader cannot attack until the end of their next turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            restrict: {
              target: {
                from: 'leader',
                owner: 'opponent',
                filter: {
                  state: 'rested',
                },
                pick: {
                  upTo: 1,
                },
              },
              what: 'cannotAttack',
              duration: 'untilEndOfOpponentsNextTurn',
            },
          },
        },
      ],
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
    },
    {
      id: 'trigger',
      label: 'Rest up to 1 opponent Character with cost 4 or less',
      kind: 'trigger',
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 4,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP06 Q9: the Leader still refreshes (becomes active) but cannot attack'],
};
