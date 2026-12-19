import type { CardScript } from '../../src/dsl.ts';

/** OP02-064 Mr.2.Bon.Kurei(Bentham). Scripted from the verified text in cards/data (OP-02 wave G2). */
export const OP02_064: CardScript = {
  cardId: 'OP02-064',
  textHash: '05614370b9134b',
  verified: {
    source:
      'cards/overrides/OP02-064.json (official OP-02 card list, series 569102, read 2026-12-19)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "You may trash 1 card from your hand: place up to 1 Character with a cost of 2 or less at the bottom of the owner's deck; then, at the end of this battle, place this Character at the bottom of the owner's deck",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 2 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
        {
          delayed: { at: 'endOfThisBattle' },
          do: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'you',
                    filter: { isSelf: true },
                    pick: { exactly: 1 },
                  },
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
    'QA-OP02 Q43: if this Character left the field during the battle it is a new card and is not placed at the bottom',
    'QA-OP02 Q44: your own Character can be chosen',
    'QA-OP02 Q45: if the attack target was the Character placed at the bottom, this Character still goes at the end of the battle',
    'reading (audit R12): "Then, at the end of this battle" is part of the effect: with the cost declined nothing happens; with it paid, this Character goes even when no Character was placed (OP-02 wave G2)',
  ],
};
