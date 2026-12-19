import type { CardScript } from '../../src/dsl.ts';

/** OP01-063 Arlong. Scripted from the verified text in cards/data (OP-01 wave G2, G3). */
export const OP01_063: CardScript = {
  cardId: 'OP01-063',
  textHash: '1649b8df6f700e',
  verified: {
    source:
      'cards/overrides/OP01-063.json (official OP-01 card list, series 569101, Errata Card text, read 2026-12-19)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'reveal',
      label:
        "[DON!! x1] You may rest this Character: choose 1 card from your opponent's hand, which they reveal; if it is an Event, place up to 1 of their Life cards at the bottom of their deck",
      kind: 'activate',
      when: 'activateMain',
      conditions: [{ donGiven: 1 }],
      cost: [{ restSelf: true }],
      effect: [
        {
          do: {
            select: {
              from: 'hand',
              owner: 'opponent',
              chooser: 'you',
              blind: true,
              reveal: true,
              pick: { exactly: 1 },
              bind: 'revealed',
            },
          },
        },
        {
          if: { ref: 'revealed', matches: { category: ['Event'] } },
          then: [
            {
              do: {
                move: {
                  what: { from: 'lifeTop', owner: 'opponent', pick: { upTo: 1 } },
                  to: { zone: 'deck', position: 'bottom' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q49: it can be activated the turn Arlong is played (resting it is a cost, not an attack)',
    "QA-OP01 Q50: the card is chosen without seeing the opponent's hand (here: at random, seeded)",
    'QA-OP01 Q51: the opponent may reorder their hand first (the same information as a random pick)',
    "QA-OP01 Q52: with an empty opponent's hand it can be activated, and nothing happens",
    'reading (audit R19): the top Life card, face-down and not revealed; not damage, so no [Trigger] (OP-01 wave G3)',
  ],
};
