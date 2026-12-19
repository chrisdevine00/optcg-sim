import type { CardScript } from '../../src/dsl.ts';

/** OP08-070 Baron Tamago. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_070: CardScript = {
  cardId: 'OP08-070',
  textHash: '0ced20c36c7f6d',
  verified: {
    source: 'cards/overrides/OP08-070.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label: 'DON!! −1: play up to 1 [Viscount Hiyoko] with cost 5 or less from your hand',
      kind: 'auto',
      when: ['onKO'],
      cost: [
        {
          donMinus: 1,
        },
      ],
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
                      name: 'Viscount Hiyoko',
                    },
                    {
                      cost: {
                        lte: 5,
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
};
