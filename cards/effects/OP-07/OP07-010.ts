import type { CardScript } from '../../src/dsl.ts';

/** OP07-010 Baccarat. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_010: CardScript = {
  cardId: 'OP07-010',
  textHash: '00d2a43a0d4411',
  verified: {
    source: 'cards/overrides/OP07-010.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'opp-attack',
      label:
        'Once per turn, trash 1 card from your hand: up to 1 of your Leader or Character cards gains +2000 power during this battle',
      kind: 'auto',
      when: ['onOpponentAttack'],
      oncePerTurn: true,
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 2000,
              duration: 'battle',
            },
          },
        },
      ],
    },
  ],
};
