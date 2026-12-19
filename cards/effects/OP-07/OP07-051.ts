import type { CardScript } from '../../src/dsl.ts';

/** OP07-051 Boa Hancock. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_051: CardScript = {
  cardId: 'OP07-051',
  textHash: '0639f88c249a9f',
  verified: {
    source: 'cards/overrides/OP07-051.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Up to 1 of your opponent's Characters other than [Monkey.D.Luffy] cannot attack until the end of your opponent's next turn; then place up to 1 Character with a cost of 1 or less at the bottom of the owner's deck",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            restrict: {
              target: {
                from: 'characters',
                owner: 'opponent',
                filter: { not: { name: 'Monkey.D.Luffy' } },
                pick: { upTo: 1 },
              },
              what: 'cannotAttack',
              duration: 'untilEndOfOpponentsNextTurn',
            },
          },
        },
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 1 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: the second sentence is independent of the first ("Then" only orders them); a Character of either player, which goes to its owner\'s deck',
  ],
};
