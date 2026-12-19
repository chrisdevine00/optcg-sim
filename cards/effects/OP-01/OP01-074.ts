import type { CardScript } from '../../src/dsl.ts';

/** OP01-074 Bartholomew Kuma. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_074: CardScript = {
  cardId: 'OP01-074',
  textHash: '16fa3a80a69b73',
  verified: {
    source: 'cards/overrides/OP01-074.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label: '[On K.O.] Play up to 1 [Pacifista] with a cost of 4 or less from your hand',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      name: 'Pacifista',
                    },
                    {
                      cost: {
                        lte: 4,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading R1: [Pacifista] is the exact name; the play is optional (up to 1) and asked even with none in hand',
  ],
};
