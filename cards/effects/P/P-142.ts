import type { CardScript } from '../../src/dsl.ts';

/** P-142 Merry Go. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_142: CardScript = {
  cardId: 'P-142',
  textHash: '1c3d78831e1702',
  verified: {
    source: 'cards/overrides/P-142.json (official Japanese card list, read by hand 2026-12-21)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'shield',
      label:
        "If your {Straw Hat Crew} Character with 8000 base power or less would be K.O.'d, you may trash this Stage instead",
      kind: 'replacement',
      replaces: {
        ko: {
          from: 'characters',
          owner: 'you',
          filter: { all: [{ type: 'Straw Hat Crew' }, { basePower: { lte: 8000 } }] },
        },
      },
      optional: true,
      instead: [{ trashSelf: true }],
    },
  ],
  rulings: [
    'reading (R10, source): text rebuilt from the official Japanese list (original power 8000 or less); any cause (battle and effects), no Once Per Turn, the Stage is trashed (placed in the trash)',
  ],
};
