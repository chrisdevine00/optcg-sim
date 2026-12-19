import type { CardScript } from '../../src/dsl.ts';

/** OP07-096 Tempest Kick. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_096: CardScript = {
  cardId: 'OP07-096',
  textHash: '1d2b8294e94fc2',
  verified: {
    source: 'cards/overrides/OP07-096.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'main',
      label:
        "Draw 1 card; then, with 10 or more cards in your trash, give up to 1 of your opponent's Characters −3 cost during this turn",
      kind: 'activate',
      when: 'main',
      effect: [
        { do: { draw: 1 } },
        {
          if: { cmp: [{ trash: 'you' }, '>=', 10] },
          then: [
            {
              do: {
                cost: {
                  target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
                  amount: -3,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "K.O. up to 1 of your opponent's Characters with a cost of 3 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 3 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP07 Q27: the Event is already in the trash when its effect resolves, so it counts toward the 10',
  ],
};
