import type { CardScript } from '../../src/dsl.ts';

/** ST06-017 Navy HQ. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST06_017: CardScript = {
  cardId: 'ST06-017',
  textHash: '0f8999c421a130',
  verified: {
    source:
      'cards/overrides/ST06-017.json (official card list, series 569006, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "[On Play] Give up to 1 of your opponent's Characters -1 cost during this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -1,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'activate',
      label:
        "[Activate: Main] You may rest this Stage: if your Leader has the {Navy} type, give up to 1 of your opponent's Characters -1 cost during this turn",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [
        {
          if: { leader: { type: 'Navy' } },
          then: [
            {
              do: {
                cost: {
                  target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
                  amount: -1,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: ['QA-ST06 Q8: the [On Play] and [Activate: Main] may lower different Characters'],
};
