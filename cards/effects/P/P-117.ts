import type { CardScript } from '../../src/dsl.ts';

/** P-117 Nami (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_117: CardScript = {
  cardId: 'P-117',
  textHash: '19fb7ceb84abae',
  verified: { source: 'cards/overrides/P-117.json (card text in cards/data)', date: '2026-12-21' },
  rules: [{ deckRestriction: { not: { type: 'East Blue' } } }, { deckOutWins: true }],
  abilities: [
    {
      id: 'damage-dealt',
      label:
        "[DON!! x1] When this Leader's attack deals damage to your opponent's Life, you may trash 1 card from the top of your deck",
      kind: 'auto',
      when: [{ event: 'damageDealt', attacker: 'self' }],
      conditions: [{ donGiven: 1 }],
      optional: true,
      effect: [{ do: { mill: { player: 'you', n: 1 } } }],
    },
  ],
  rulings: [
    'As OP03-040 (OP-03 audit R15, R23; QA-OP03 Q16 and the OP09 negation rulings): the deck-out win is read at every rule processing and only while the Leader is not negated',
    "reading (audit R12): the deck rule reads printed types (`cardMatchesDeckFilter`); a card with {East Blue} among other types is allowed (QA-ST37 ST37-001 wording); needs `DECK_RULES['P-117']` in engine/src/defs.ts",
  ],
};
