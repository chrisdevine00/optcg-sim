import type { CardScript } from '../../src/dsl.ts';

/** OP02-019 Rakuyo. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_019: CardScript = {
  cardId: 'OP02-019',
  textHash: '13b1b569137689',
  verified: {
    source: 'cards/overrides/OP02-019.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'aura',
      label: '[DON!! x1] Your Turn: all your "Whitebeard Pirates" Characters gain +1000 power',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }, { yourTurn: true }],
      apply: [
        {
          power: {
            target: {
              from: 'characters',
              owner: 'you',
              filter: { typeIncludes: 'Whitebeard Pirates' },
            },
            amount: 1000,
          },
        },
      ],
    },
  ],
  rulings: ['reading: Rakuyo counts himself (he is a Whitebeard Pirates Character)'],
};
