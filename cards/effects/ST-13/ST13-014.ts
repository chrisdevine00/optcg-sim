import type { CardScript } from '../../src/dsl.ts';

/** ST13-014 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST13_014: CardScript = {
  cardId: 'ST13-014',
  textHash: '0d7fa5566f9fb2',
  verified: {
    source: 'cards/overrides/ST13-014.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may trash this Character: reveal 1 card from the top of your Life cards; if it is a [Monkey.D.Luffy] with a cost of 5, you may play it; if you do, up to 1 of your Leader gains +2000 power until the end of your opponent's next turn",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ trashSelf: true }],
      effect: [
        { do: { reveal: { from: 'lifeTop', n: 1, bind: 'revealed' } } },
        {
          if: {
            ref: 'revealed',
            matches: { all: [{ name: 'Monkey.D.Luffy' }, { cost: { eq: 5 } }] },
          },
          then: [
            {
              may: [
                {
                  do: {
                    play: {
                      what: {
                        from: 'lifeTop',
                        owner: 'you',
                        filter: { ref: 'revealed' },
                        pick: { exactly: 1 },
                      },
                    },
                  },
                },
              ],
              label: 'play',
            },
            {
              ifDid: 'play',
              then: [
                {
                  do: {
                    power: {
                      target: { from: 'leader', owner: 'you', pick: { upTo: 1 } },
                      amount: 2000,
                      duration: 'untilEndOfOpponentsNextTurn',
                    },
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading (R14, as OP10-022): "Reveal 1 card from the top of your Life cards" shows it to both players; "If that card" has no colon, so it is an effect condition on the revealed card (name and cost exactly 5); a card not played stays on top of Life face-down; the Leader gets +2000 only when the card is played',
    'reading: trashing this Character is a cost paid whatever the Life holds; with an empty Life area nothing is revealed and nothing happens',
  ],
};
