import type { CardScript } from '../../src/dsl.ts';

/** OP04-085 Suleiman. */
export const OP04_085: CardScript = {
  cardId: 'OP04-085',
  textHash: '0fc80733accb80',
  verified: {
    source: 'cards/overrides/OP04-085.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play-attack',
      label:
        "If your Leader has the {Dressrosa} type, give up to 1 of your opponent's Characters -2 cost during this turn; then trash 1 card from the top of your deck",
      kind: 'auto',
      when: ['onPlay', 'whenAttacking'],
      effect: [
        {
          if: { leader: { type: 'Dressrosa' } },
          then: [
            {
              do: {
                cost: {
                  target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
                  amount: -2,
                  duration: 'thisTurn',
                },
              },
            },
            { do: { mill: { player: 'you', n: 1 } } },
          ],
        },
      ],
    },
  ],
  rulings: ['Reading R21 (QA-OP04 Q51): the mill is inside the Leader condition and mandatory'],
};
