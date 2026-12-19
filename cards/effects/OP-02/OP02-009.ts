import type { CardScript } from '../../src/dsl.ts';

/** OP02-009 Squard. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_009: CardScript = {
  cardId: 'OP02-009',
  textHash: '0c60664fe6a5e1',
  verified: {
    source: 'cards/overrides/OP02-009.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your Leader\'s type includes "Whitebeard Pirates", give up to 1 of your opponent\'s Characters -4000 power, then add the top Life card to your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { leader: { typeIncludes: 'Whitebeard Pirates' } },
          then: [
            {
              do: {
                power: {
                  target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
                  amount: -4000,
                  duration: 'thisTurn',
                },
              },
            },
            {
              do: {
                move: {
                  what: { from: 'lifeTop', owner: 'you', pick: { exactly: 1 } },
                  to: { zone: 'hand' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q5 to Q7: playable with no Life (nothing is added); the Life card is mandatory, with or without the -4000; as ST15-004',
  ],
};
