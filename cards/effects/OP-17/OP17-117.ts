import type { CardScript } from '../../src/dsl.ts';

/** OP17-117 Maser Saber. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP17_117: CardScript = {
  cardId: 'OP17-117',
  textHash: '0cc3b46bab3135',
  verified: {
    source: 'cards/overrides/OP17-117.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'counter',
      label: 'Up to 1 of your [Charlotte Linlin] gains +3000 power during this battle',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: { name: 'Charlotte Linlin' },
                pick: { upTo: 1 },
              },
              amount: 3000,
              duration: 'battle',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        "Your opponent may trash 3 cards from their hand; if they do not, K.O. up to 1 of your opponent's Characters with a cost of 6 or less",
      kind: 'trigger',
      effect: [
        {
          if: { cmp: [{ hand: 'opponent' }, '>=', 3] },
          then: [
            {
              chooseOne: [
                [
                  {
                    do: {
                      trashFromHand: {
                        from: 'hand',
                        owner: 'opponent',
                        chooser: 'opponent',
                        pick: { exactly: 3 },
                      },
                    },
                  },
                ],
                [
                  {
                    do: {
                      ko: {
                        from: 'characters',
                        owner: 'opponent',
                        filter: { cost: { lte: 6 } },
                        pick: { upTo: 1 },
                      },
                    },
                  },
                ],
              ],
              chooser: 'opponent',
              labels: [
                'Trash 3 cards from your hand',
                "Do not trash: the Event's player K.O.s up to 1 of your Characters with a cost of 6 or less",
              ],
              neutral: [
                "Maser Saber's opponent trashes 3 cards from their hand.",
                "Maser Saber's opponent does not trash: up to 1 of their Characters with a cost of 6 or less is K.O.'d.",
              ],
            },
          ],
          else: [
            // QA-OP17: with 2 cards or less the opponent may still trash whatever they have, but that
            // is never "3 cards", so the K.O. goes ahead either way.
            {
              if: { cmp: [{ hand: 'opponent' }, '>=', 1] },
              then: [
                {
                  chooseOne: [
                    [
                      // "Whatever cards they have": all of them (1 or 2), never part.
                      {
                        if: { cmp: [{ hand: 'opponent' }, '>=', 2] },
                        then: [
                          {
                            do: {
                              trashFromHand: {
                                from: 'hand',
                                owner: 'opponent',
                                chooser: 'opponent',
                                pick: { exactly: 2 },
                              },
                            },
                          },
                        ],
                        else: [
                          {
                            do: {
                              trashFromHand: {
                                from: 'hand',
                                owner: 'opponent',
                                chooser: 'opponent',
                                pick: { exactly: 1 },
                              },
                            },
                          },
                        ],
                      },
                    ],
                    [],
                  ],
                  chooser: 'opponent',
                  labels: [
                    'Trash the cards in your hand (not 3 cards: the K.O. still happens)',
                    'Do not trash anything',
                  ],
                  neutral: [
                    "Maser Saber's opponent trashes the cards in their hand (fewer than 3).",
                    "Maser Saber's opponent trashes nothing.",
                  ],
                },
              ],
            },
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { cost: { lte: 6 } },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP17 OP17-117: with 3 or more cards in hand the opponent chooses between trashing 3 and the K.O. before the target is picked; with 2 or less they may trash what they have, which is not 3 cards, so the K.O. happens either way',
  ],
};
