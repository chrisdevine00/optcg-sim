import type { CardScript } from '../../src/dsl.ts';

/** OP08-016 Dr.Hiriluk. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_016: CardScript = {
  cardId: 'OP08-016',
  textHash: '035c901d5561c3',
  verified: {
    source: 'cards/overrides/OP08-016.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Rest this Character: if your Leader is [Tony Tony.Chopper], your [Tony Tony.Chopper] Characters gain +2000 power this turn',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              name: 'Tony Tony.Chopper',
            },
          },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: 'characters',
                    owner: 'you',
                    filter: {
                      name: 'Tony Tony.Chopper',
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                  amount: 2000,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading R9: Characters only, not the Leader the condition requires; the If follows the colon so it is an effect condition',
  ],
};
