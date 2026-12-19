import type { CardScript } from '../../src/dsl.ts';

/** OP03-098 Enies Lobby. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_098: CardScript = {
  cardId: 'OP03-098',
  textHash: '1d11cf934107f7',
  verified: {
    source: 'cards/overrides/OP03-098.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        '[Activate: Main] You may rest this Stage: If your Leader\'s type includes "CP", give up to 1 of your opponent\'s Characters -2 cost during this turn',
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
              typeIncludes: 'CP',
            },
          },
          then: [
            {
              do: {
                cost: {
                  target: {
                    from: 'characters',
                    owner: 'opponent',
                    pick: {
                      upTo: 1,
                    },
                  },
                  amount: -2,
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: '[Trigger] Play this card',
      kind: 'trigger',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: the Leader check follows the cost colon, so it is an effect condition (as OP07-074): with a non-"CP" Leader the Stage is rested and nothing happens',
  ],
};
