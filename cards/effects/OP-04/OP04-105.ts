import type { CardScript } from '../../src/dsl.ts';

/** OP04-105 Charlotte Amande. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_105: CardScript = {
  cardId: 'OP04-105',
  textHash: '0cd0380b3c069f',
  verified: {
    source: 'cards/overrides/OP04-105.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      label:
        "Trash 1 card with a [Trigger] from your hand: rest up to 1 of your opponent's Characters with cost 2 or less",
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: {
              hasTrigger: true,
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 2,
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
};
