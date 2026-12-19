import type { CardScript } from '../../src/dsl.ts';

/** OP01-112 Page One. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_112: CardScript = {
  cardId: 'OP01-112',
  textHash: '0f6f83fdfcdcea',
  verified: {
    source: 'cards/overrides/OP01-112.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate-main',
      label: "DON!! -1: this Character can also attack your opponent's active Characters during this turn",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            canAttackActive: {
              target: { from: 'self', owner: 'you' },
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q90: this is not Rush; it does not let the Character attack the turn it is played, and does not remove the need to rest to attack',
  ],
};
