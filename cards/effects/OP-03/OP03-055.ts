import type { CardScript } from '../../src/dsl.ts';

/** OP03-055 Gum-Gum Giant Gavel. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_055: CardScript = {
  cardId: 'OP03-055',
  textHash: '09935cbe0c3647',
  verified: {
    source:
      'cards/overrides/OP03-055.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'You may trash 1 card from your hand: your Leader gains +4000 power during this battle; you may trash 2 cards from the top of your deck',
      kind: 'activate',
      when: 'counter',
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      costOptional: true,
      effect: [
        {
          do: {
            power: {
              target: { from: 'leader', owner: 'you', pick: { upTo: 1 } },
              amount: 4000,
              duration: 'battle',
            },
          },
        },
        { may: [{ do: { mill: { player: 'you', n: 2 } } }], label: 'mill' },
      ],
    },
    {
      id: 'trigger',
      label: "Return up to 1 Character with a cost of 4 or less to the owner's hand",
      kind: 'trigger',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 4 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
};
