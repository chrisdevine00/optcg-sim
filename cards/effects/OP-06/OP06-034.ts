import type { CardScript } from '../../src/dsl.ts';

/** OP06-034 Hyouzou. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_034: CardScript = {
  cardId: 'OP06-034',
  textHash: '16e203d957dc28',
  verified: {
    source: 'cards/overrides/OP06-034.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "Rest up to 1 of your opponent's Characters with a cost of 4 or less and this Character gains +1000 power; then add 1 Life card to your hand",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 4 } },
              pick: { upTo: 1 },
            },
          },
        },
        {
          do: {
            power: { target: { from: 'self', owner: 'you' }, amount: 1000, duration: 'thisTurn' },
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
  rulings: [
    'Reading: the +1000 does not depend on a Character having been rested ("and this Character gains"); the Life add is the top card, mandatory, and happens whatever the first part did',
  ],
};
