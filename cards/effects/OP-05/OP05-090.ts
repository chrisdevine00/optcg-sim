import type { CardScript } from '../../src/dsl.ts';

/** OP05-090 Riku Doldo III. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_090: CardScript = {
  cardId: 'OP05-090',
  textHash: '0f592f4fd3f576',
  verified: {
    source: 'cards/overrides/OP05-090.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'boost',
      label: 'Up to 1 of your {Dressrosa} Characters gains +2000 power this turn',
      kind: 'auto',
      when: ['onPlay', 'onKO'],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: {
                  type: 'Dressrosa',
                },
                pick: {
                  upTo: 1,
                },
              },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
