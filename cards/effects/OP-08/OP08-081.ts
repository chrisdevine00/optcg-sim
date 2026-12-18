import type { CardScript } from '../../src/dsl.ts';

/** OP08-081 Guernica. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_081: CardScript = {
  cardId: 'OP08-081',
  textHash: '1abf74d3930fd6',
  verified: {
    source: 'cards/overrides/OP08-081.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "You may place 3 CP cards from your trash at the bottom of your deck in any order: K.O. up to 1 of your opponent's Characters with cost 0",
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [
        {
          move: {
            from: 'trash',
            owner: 'you',
            filter: {
              typeIncludes: 'CP',
            },
            pick: {
              exactly: 3,
            },
          },
          to: {
            zone: 'deck',
            position: 'bottom',
          },
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  eq: 0,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'as OP10-118: exactly 3 qualifying cards are needed to pay; their order at the bottom is yours; "type including CP" is a substring of a type element',
  ],
};
