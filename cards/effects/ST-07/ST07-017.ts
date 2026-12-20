import type { CardScript } from '../../src/dsl.ts';

/** ST07-017 Queen Mama Chanter. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST07_017: CardScript = {
  cardId: 'ST07-017',
  textHash: '14bd9571a68e92',
  verified: {
    source:
      'cards/overrides/ST07-017.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may rest this Stage and add 1 card from the top or bottom of your Life cards to your hand: add up to 1 of your Characters with a cost of 3 to the top of the owner's Life cards face-up",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }, { lifeToHand: { from: 'topOrBottom', n: 1 } }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'you',
                filter: { cost: { eq: 3 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'life', position: 'top', faceUp: true },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST07 Q13: the Character may be left unchosen (the cost is still paid)',
    'QA-ST07 Q14: current cost exactly 3',
    'QA-ST07 Q15: only a Character on the field, not from the hand',
    'reading (audit R11): the Character leaves the field (a removal by your effect) and goes face-up to the top of your Life',
  ],
};
