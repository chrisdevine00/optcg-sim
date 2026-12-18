import type { CardScript } from '../../src/dsl.ts';

/** OP08-084 Jack. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_084: CardScript = {
  cardId: 'OP08-084',
  textHash: '0e248540e38bf6',
  verified: {
    source: 'cards/overrides/OP08-084.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'cost-up',
      label: 'This Character gains +4 cost',
      kind: 'permanent',
      apply: [
        {
          cost: {
            target: {
              from: 'self',
              owner: 'you',
            },
            amount: 4,
          },
        },
      ],
    },
    {
      id: 'activate',
      label:
        "You may rest this Character: draw 1 and trash 1 from your hand; then K.O. up to 1 of your opponent's Characters with cost 3 or less",
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          do: {
            draw: 1,
          },
        },
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'you',
              pick: {
                exactly: 1,
              },
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 3,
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
    'QA-OP08 Q21: the +4 cost applies on the field only (in hand Jack costs 7); the trash may be the drawn card; the K.O. follows whatever was trashed',
  ],
};
