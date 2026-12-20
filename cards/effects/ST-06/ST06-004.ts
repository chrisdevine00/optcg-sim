import type { CardScript } from '../../src/dsl.ts';

/** ST06-004 Smoker. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST06_004: CardScript = {
  cardId: 'ST06-004',
  textHash: '0cf20351dd703c',
  verified: {
    source:
      'cards/overrides/ST06-004.json (official card list, series 569006, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'ko-guard',
      label: "This Character cannot be K.O.'d by effects",
      kind: 'permanent',
      apply: [
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: { cannotBeKOd: { cause: 'effect' } },
          },
        },
      ],
    },
    {
      id: 'double-attack',
      label:
        '[DON!! x1] If there is a Character with a cost of 0, this Character gains [Double Attack]',
      kind: 'permanent',
      conditions: [
        { donGiven: 1 },
        { exists: { from: 'characters', owner: 'any', filter: { cost: { eq: 0 } } } },
      ],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Double Attack' } }],
    },
  ],
  rulings: [
    'QA-ST06 Q2: the condition is read continuously, so Double Attack is lost when the last cost 0 Character leaves before the Damage Step (1 damage)',
    'QA-ST06 Q3: [OP01-094 Kaido]\'s "K.O. all" [On Play] does not K.O. it (cannot be K.O.\'d by effects)',
    "reading (audit R9): the Character with a cost of 0 may be either player's, current cost",
  ],
};
