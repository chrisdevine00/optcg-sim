import type { CardScript } from '../../src/dsl.ts';

/** OP05-075 Mr.1(Daz.Bonez). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_075: CardScript = {
  cardId: 'OP05-075',
  textHash: '040f1b25d31164',
  verified: {
    source: 'cards/overrides/OP05-075.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'opp-attack',
      label: 'DON!! -1: play up to 1 {Baroque Works} Character with cost 3 or less from your hand',
      kind: 'auto',
      when: ['onOpponentAttack'],
      oncePerTurn: true,
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { type: 'Baroque Works' },
                    { cost: { lte: 3 } },
                  ],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP05 Q27: a Mr.1 played by this effect cannot use its own [On Your Opponent's Attack] against the same attack (the event fires once, at the declaration; Once Per Turn also stops a second use)",
  ],
};
