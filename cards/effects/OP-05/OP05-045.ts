import type { CardScript } from '../../src/dsl.ts';

/** OP05-045 Stainless. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_045: CardScript = {
  cardId: 'OP05-045',
  textHash: '0c9e990ac2a500',
  verified: {
    source: 'cards/overrides/OP05-045.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'main',
      label:
        "You may trash 1 card from your hand and rest this Character: place up to 1 Character with a cost of 2 or less at the bottom of its owner's deck",
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: {
                  cost: {
                    lte: 2,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'deck',
                position: 'bottom',
              },
            },
          },
        },
      ],
    },
  ],
};
