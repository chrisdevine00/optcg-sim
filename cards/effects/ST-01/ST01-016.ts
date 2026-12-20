import type { CardScript } from '../../src/dsl.ts';

/** ST01-016 Diable Jambe. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST01_016: CardScript = {
  cardId: 'ST01-016',
  textHash: '18084d77089686',
  verified: {
    source:
      'cards/overrides/ST01-016.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        '[Main] Select up to 1 of your {Straw Hat Crew} Leader or Character cards: your opponent cannot activate [Blocker] if it attacks during this turn',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            restrict: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: { type: 'Straw Hat Crew' },
                pick: { upTo: 1 },
              },
              what: 'cannotActivateBlockerAgainstIt',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        "[Trigger] K.O. up to 1 of your opponent's [Blocker] Characters with a cost of 3 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ keyword: 'Blocker' }, { cost: { lte: 3 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-ST1-4 Q12: only that card's attacks this turn",
    "QA-ST1-4 Q13, Q67, Q68: the [Blocker] is the Character's current one (a negated printed [Blocker] does not count, a granted one does)",
  ],
};
