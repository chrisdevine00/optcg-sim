import type { CardScript } from '../../src/dsl.ts';

/** OP04-042 Ipponmatsu. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_042: CardScript = {
  cardId: 'OP04-042',
  textHash: '08029be9f8d1a7',
  verified: {
    source:
      'cards/overrides/OP04-042.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Up to 1 of your <Slash> attribute Characters gains +3000 power during this turn; then trash 1 card from the top of your deck',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: {
                  attribute: 'Slash',
                },
                pick: {
                  upTo: 1,
                },
              },
              amount: 3000,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            mill: {
              player: 'you',
              n: 1,
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'Reading R12: "Then, trash 1 card from the top of your deck" is mandatory, even when no Character was chosen (as QA-OP04 Q47 and Q48 rule for the same "Then, trash" on other cards)',
  ],
};
