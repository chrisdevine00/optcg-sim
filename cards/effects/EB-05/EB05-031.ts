import type { CardScript } from '../../src/dsl.ts';

/** EB05-031 Vinsmoke Reiju. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB05_031: CardScript = {
  cardId: 'EB05-031',
  textHash: '019b64ff87a7d9',
  verified: {
    source:
      'cards/overrides/EB05-031.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'DON!! -1: if your Leader has the {The Vinsmoke Family} type, trash 10 cards from the top of your deck',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          if: { leader: { type: 'The Vinsmoke Family' } },
          then: [{ do: { mill: { player: 'you', n: 10 } } }],
        },
      ],
    },
    {
      id: 'activate',
      label:
        'You may trash this Character: if your opponent has a Character with 8000 base power or more, add up to 4 DON!! cards as active',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ trashSelf: true }],
      effect: [
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'opponent',
              filter: { basePower: { gte: 8000 } },
            },
          },
          then: [{ do: { addDon: [{ n: 4, state: 'active', upTo: true }] } }],
        },
      ],
    },
  ],
  rulings: [
    'reading R1 (as OP17-069): the DON!! -1 is paid whatever the Leader (the colon-less If is inside the effect); the trash is as many as the deck holds; "8000 base power" is base power',
    'reading: the activate\'s "If" is after the cost colon, so an effect condition: the Character is trashed and nothing is added when the opponent has no such Character (as EB03-028)',
  ],
};
