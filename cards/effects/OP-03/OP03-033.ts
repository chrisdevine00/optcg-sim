import type { CardScript } from '../../src/dsl.ts';

/** OP03-033 Hatchan. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_033: CardScript = {
  cardId: 'OP03-033',
  textHash: '01d62d310d4ad3',
  verified: {
    source: 'cards/overrides/OP03-033.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'trigger',
      label: '[Trigger] If your Leader has the {East Blue} type, play this card',
      kind: 'trigger',
      effect: [
        {
          if: { leader: { type: 'East Blue' } },
          then: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
        },
      ],
    },
  ],
  rulings: [
    "QA-OP03 Q14: with a Leader that does not have the {East Blue} type the [Trigger] can still be activated; the card is then trashed without being played (the engine's destination for an activated [Trigger], DECISIONS 2026-11-24)",
  ],
};
