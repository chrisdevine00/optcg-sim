import type { CardScript } from '../../src/dsl.ts';

/** OP08-008 Dalton. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_008: CardScript = {
  cardId: 'OP08-008',
  textHash: '0c9cf913d50fab',
  verified: {
    source: 'cards/overrides/OP08-008.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Give up to 1 opposing Character -1000 power',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'rush',
      label: 'You may add 1 Life card to your hand: this Character gains [Rush] this turn',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      conditions: [{ donGiven: 1 }],
      cost: [{ lifeToHand: { from: 'top', n: 1 } }],
      effect: [
        {
          do: {
            grant: {
              target: { from: 'self', owner: 'you' },
              keyword: 'Rush',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
