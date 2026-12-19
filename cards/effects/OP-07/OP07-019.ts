import type { CardScript } from '../../src/dsl.ts';

/** OP07-019 Jewelry Bonney (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_019: CardScript = {
  cardId: 'OP07-019',
  textHash: '18ba43a4972bbb',
  verified: {
    source: 'cards/overrides/OP07-019.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'opp-attack',
      label:
        "Once per turn, rest 1 DON!!: rest up to 1 of your opponent's Leader or Character cards",
      kind: 'auto',
      when: ['onOpponentAttack'],
      oncePerTurn: true,
      cost: [{ restDon: 1 }],
      effect: [
        {
          do: {
            rest: { from: ['leader', 'characters'], owner: 'opponent', pick: { upTo: 1 } },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP07 Q8: the effect may be kept for a later attack of the turn (Once Per Turn is spent only when it is used)',
    'QA-OP07 Q32: a Character an [On Play] plays during the attack is queued for the next wave, so it is not a candidate here',
  ],
};
