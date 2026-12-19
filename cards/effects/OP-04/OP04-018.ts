import type { CardScript } from '../../src/dsl.ts';

/** OP04-018. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_018: CardScript = {
  cardId: 'OP04-018',
  textHash: '184afa740496ff',
  verified: {
    source: 'cards/overrides/OP04-018.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "[Main] If your Leader has the {Alabasta} type, give up to 2 of your opponent's Characters -2000 power during this turn",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: { leader: { type: 'Alabasta' } },
          then: [
            {
              do: {
                power: {
                  target: { from: 'characters', owner: 'opponent', pick: { upTo: 2 } },
                  amount: -2000,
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
      label: "[Trigger] Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
  rulings: ['QA-OP04 Q11: two different Characters, not -4000 on one'],
};
