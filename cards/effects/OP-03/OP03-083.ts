import type { CardScript } from '../../src/dsl.ts';

/** OP03-083 Corgy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_083: CardScript = {
  cardId: 'OP03-083',
  textHash: '1b11ceac6685fe',
  verified: {
    source:
      'cards/overrides/OP03-083.json (cached official card list, series 569103, read 2026-12-19; OP-03 engine wave)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5 cards from the top of your deck and trash up to 2 cards. Then, place the rest at the bottom of your deck in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [{ pick: { upTo: 2 }, to: 'trash' }],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (audit R20): the chosen cards go face-up to the trash (public, OP-03 wave G4 `take` `to: trash`); the rest go to the bottom in an order the player picks, unseen by the opponent',
  ],
};
