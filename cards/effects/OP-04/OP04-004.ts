import type { CardScript } from '../../src/dsl.ts';

/** OP04-004. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_004: CardScript = {
  cardId: 'OP04-004',
  textHash: '0ab3df6141a3ab',
  verified: {
    source: 'cards/overrides/OP04-004.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Rest this Character: give up to 1 rested DON!! card to each of your {Alabasta} Characters',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [
        {
          do: {
            giveDon: {
              n: 1,
              state: 'rested',
              each: true,
              upTo: true,
              to: { from: 'characters', owner: 'you', filter: { type: 'Alabasta' } },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q3: with fewer rested DON!! than targets the player picks which Characters get one',
    'QA-OP04 Q4: only rested DON!! in the cost area, never one already given',
    'R5: Characters only (a Leader gets none); Karoo itself is an {Alabasta} Character',
  ],
};
