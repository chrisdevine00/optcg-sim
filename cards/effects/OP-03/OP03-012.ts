import type { CardScript } from '../../src/dsl.ts';

/** OP03-012 Marshall.D.Teach. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_012: CardScript = {
  cardId: 'OP03-012',
  textHash: '1c5bc5bd31eee0',
  verified: {
    source:
      'cards/overrides/OP03-012.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'You may trash 1 of your red Characters with 4000 power or more: draw 1 card; this Character gains +1000 power during this battle',
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [
        {
          trash: {
            from: 'characters',
            owner: 'you',
            filter: { all: [{ color: 'Red' }, { power: { gte: 4000 } }] },
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [
        { do: { draw: 1 } },
        {
          do: {
            power: {
              target: { from: 'self', owner: 'you' },
              amount: 1000,
              duration: 'battle',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP03 Q8: a trash, so the trashed Character's [On K.O.] does not activate; Q9: the 4000 is current power (a base 3000 Character with given DON!! qualifies)",
    'reading (R8): Teach himself (red, 6000) may be the trashed Character; the draw still happens and the +1000 then has no target',
  ],
};
