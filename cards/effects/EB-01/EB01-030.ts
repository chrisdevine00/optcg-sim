import type { CardScript } from '../../src/dsl.ts';

/** EB01-030 Loguetown. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_030: CardScript = {
  cardId: 'EB01-030',
  textHash: '00558024450f72',
  verified: {
    source: 'cards/overrides/EB01-030.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label: 'Place this Stage and 1 card from your hand at the bottom of your deck: draw 2 cards',
      kind: 'activate',
      when: 'activateMain',
      // Owner (EB-01.18, 2026-12-21): "in any order" is the player's choice: this Stage first (the
      // hand card ends last) or the hand card first (this Stage ends last).
      cost: [
        {
          oneOf: [
            [
              {
                move: { from: 'self', owner: 'you', pick: { exactly: 1 } },
                to: { zone: 'deck', position: 'bottom' },
              },
              {
                move: { from: 'hand', owner: 'you', pick: { exactly: 1 } },
                to: { zone: 'deck', position: 'bottom' },
              },
            ],
            [
              {
                move: { from: 'hand', owner: 'you', pick: { exactly: 1 } },
                to: { zone: 'deck', position: 'bottom' },
              },
              {
                move: { from: 'self', owner: 'you', pick: { exactly: 1 } },
                to: { zone: 'deck', position: 'bottom' },
              },
            ],
          ],
        },
      ],
      effect: [
        {
          do: {
            draw: 2,
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Play this card',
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
    "Owner (EB-01.18, 2026-12-21): \"in any order\" is the player's choice of which card is placed first (M6b-Q73's fixed order fits only two same-name Kin'emon cards)",
  ],
};
