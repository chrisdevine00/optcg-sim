import type { CardScript } from '../../src/dsl.ts';

/** OP04-008. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_008: CardScript = {
  cardId: 'OP04-008',
  textHash: '0c07df125841dd',
  verified: {
    source: 'cards/overrides/OP04-008.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x1] [When Attacking] If your Leader is [Nefeltari Vivi], -3000 power to up to 1 opponent Character, then K.O. up to 1 opponent Character with 0 power or less',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          if: { leader: { name: 'Nefeltari Vivi' } },
          then: [
            {
              do: {
                power: {
                  target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
                  amount: -3000,
                  duration: 'thisTurn',
                },
              },
            },
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { power: { lte: 0 } },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q6: the K.O. may take a different Character than the one lowered',
    "R6: the K.O. is inside the Leader condition; 'Then' is sequential, not 'If you do'",
  ],
};
