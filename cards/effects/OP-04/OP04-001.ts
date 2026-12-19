import type { CardScript } from '../../src/dsl.ts';

/** OP04-001. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_001: CardScript = {
  cardId: 'OP04-001',
  textHash: '1b51d4486137a0',
  verified: {
    source: 'cards/overrides/OP04-001.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'no-attack',
      label: 'This Leader cannot attack',
      kind: 'permanent',
      apply: [{ restrict: { target: { from: 'self', owner: 'you' }, what: 'cannotAttack' } }],
    },
    {
      id: 'activate',
      label:
        'Once per turn, rest 2 DON!!: draw 1 card and up to 1 of your Characters gains [Rush] this turn',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ restDon: 2 }],
      effect: [
        { do: { draw: 1 } },
        {
          do: {
            grant: {
              target: { from: 'characters', owner: 'you', pick: { upTo: 1 } },
              keyword: 'Rush',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "R1: 'This Leader cannot attack' is a permanent of the Leader (as OP07-097)",
    "reading: the draw and the Rush are one sequence; the Rush pick is 'up to 1' on your Characters only (a Leader is not a Character)",
  ],
};
