import type { CardScript } from '../../src/dsl.ts';

/** OP18-117 Buster Call. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP18_117: CardScript = {
  cardId: 'OP18-117',
  textHash: '00c8be779d30e3',
  verified: {
    source: 'cards/overrides/OP18-117.json (official OP-18 card list, card text in cards/data)',
    date: '2026-12-05',
  },
  abilities: [
    {
      id: 'main',
      label:
        'You may trash all of your Life cards: if your Leader is [Spandam], trash all Characters and play up to a total of 5 {Vice Admiral} type Characters with different card names from your deck or trash. Then, shuffle your deck',
      kind: 'activate',
      when: 'main',
      costOptional: true,
      cost: [{ trashLife: 'all' }],
      effect: [
        {
          if: { leader: { name: 'Spandam' } },
          then: [
            {
              do: {
                move: {
                  what: { from: 'characters', owner: 'any' },
                  to: { zone: 'trash' },
                },
              },
            },
            {
              do: {
                play: {
                  what: {
                    from: ['deck', 'trash'],
                    owner: 'you',
                    filter: { all: [{ category: ['Character'] }, { type: 'Vice Admiral' }] },
                    pick: { upTo: 5, distinctNames: true },
                  },
                },
              },
            },
            { do: { shuffleDeck: 'you' } },
          ],
        },
      ],
    },
  ],
  rulings: [
    'OP-18 wave G4: "all of your Life cards" as a cost, payable with one Life card or more (official OP-18 Q&A Q10, Q37; M6b-Q97 had allowed none); not damage, no [Trigger]',
    'OP-18 wave G7 (audit Q8): "trash all Characters" has no "your": both players\' Characters; the 5 are one pick across the deck and the trash with all names different, so a Vice Admiral just trashed can come back; the deck is searched (the cards that match are shown to the controller alone) and is shuffled whenever the effect gets past the Leader check, a card found or not',
    'a colon-less "If" is an effect condition: the Life cards are trashed even when the Leader is not [Spandam], and then nothing else happens (no search, no shuffle)',
    'trashing is not a K.O.: no [On K.O.] (Rob Lucci OP18-113, Jabra OP18-103, Kumadori OP18-101); a replacement for "removed from the field by your opponent\'s effect" applies as its text says',
  ],
};
