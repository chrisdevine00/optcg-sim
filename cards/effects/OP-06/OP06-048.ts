import type { CardScript } from '../../src/dsl.ts';

/** OP06-048 Zeff. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_048: CardScript = {
  cardId: 'OP06-048',
  textHash: '08bef8398aa182',
  verified: {
    source: 'cards/overrides/OP06-048.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'mill',
      label:
        'When your opponent activates [Blocker] or an Event, if your Leader has the {East Blue} type, you may trash 4 cards from the top of your deck',
      kind: 'auto',
      optional: true,
      when: [
        { event: 'blockerActivated', by: 'opponent' },
        { event: 'eventActivated', by: 'opponent' },
      ],
      conditions: [{ yourTurn: true }, { leader: { type: 'East Blue' } }],
      effect: [{ do: { mill: { player: 'you', n: 4 } } }],
    },
  ],
  rulings: [
    "QA-OP06 Q21: an Event's [Trigger] is not an activation; Q22: the K.O./placing of Zeff by an [On Block] effect does not stop the optional mill (the ability still resolves); one ability for both timings; no Once Per Turn on the text, so it can fire each time",
  ],
};
