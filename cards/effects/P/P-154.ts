import type { CardScript } from '../../src/dsl.ts';

/** P-154 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_154: CardScript = {
  cardId: 'P-154',
  textHash: '052ba8fbd528c7',
  verified: {
    source: 'cards/overrides/P-154.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'You may rest 3 of your DON!! cards: if your Leader is [Portgas.D.Ace], play up to 1 [Portgas.D.Ace] with 8000 power or less from your hand',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          restDon: 3,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              name: 'Portgas.D.Ace',
            },
          },
          then: [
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
                          name: 'Portgas.D.Ace',
                        },
                        {
                          power: {
                            lte: 8000,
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
    },
  ],
  rulings: [
    'reading: the "If" is after the colon, so it is read once the DON!! are rested (a wrong Leader can pay for nothing)',
  ],
};
