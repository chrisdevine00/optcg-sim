import type { CardScript } from '../../src/dsl.ts';

/** ST01-017 Thousand Sunny. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST01_017: CardScript = {
  cardId: 'ST01-017',
  textHash: '122d42020b8253',
  verified: {
    source:
      'cards/overrides/ST01-017.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'boost',
      label:
        '[Activate: Main] You may rest this Stage: up to 1 {Straw Hat Crew} Leader or Character gains +1000 power during this turn',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: { type: 'Straw Hat Crew' },
                pick: { upTo: 1 },
              },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST1-4 Q14: usable the turn it is played'],
};
