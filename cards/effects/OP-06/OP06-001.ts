import type { CardScript } from '../../src/dsl.ts';

/** OP06-001. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_001: CardScript = {
  cardId: 'OP06-001',
  textHash: '0463d621f51044',
  verified: {
    source: 'cards/overrides/OP06-001.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'You may trash 1 {FILM} card from your hand: give up to 1 opponent Character -2000 power this turn, then add up to 1 DON!! from your DON!! deck, rested',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            addDon: [
              {
                n: 1,
                state: 'rested',
                upTo: true,
              },
            ],
          },
        },
      ],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: {
              type: 'FILM',
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
    },
  ],
};
