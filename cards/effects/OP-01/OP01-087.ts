import type { CardScript } from '../../src/dsl.ts';

/** OP01-087 Officer Agents. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_087: CardScript = {
  cardId: 'OP01-087',
  textHash: '0557e89e85c166',
  verified: {
    source: 'cards/overrides/OP01-087.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        '[Counter] Play up to 1 "Baroque Works" type Character card with a cost of 3 or less from your hand',
      kind: 'activate',
      when: 'counter',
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
                      type: 'Baroque Works',
                    },
                    {
                      cost: {
                        lte: 3,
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
    {
      id: 'trigger',
      label: "[Trigger] Activate this card's [Counter] effect",
      kind: 'trigger',
      effect: [
        {
          do: {
            activate: {
              ability: 'counter',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q69: a Character played from the [Counter] cannot block that battle',
    'official list: "{Baroque Works} type Character card", so only a Character can be played (review m6b-OP-01 R1)',
  ],
};
