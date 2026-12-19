import type { CardScript } from '../../src/dsl.ts';

/** OP02-004 Edward.Newgate. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_004: CardScript = {
  cardId: 'OP02-004',
  textHash: '08f25a54989877',
  verified: {
    source: 'cards/overrides/OP02-004.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Up to 1 of your Leader gains +2000 power until the start of your next turn; then you cannot add Life cards to your hand using your own effects this turn',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            power: {
              target: { from: 'leader', owner: 'you', pick: { upTo: 1 } },
              amount: 2000,
              duration: 'untilStartOfYourNextTurn',
            },
          },
        },
        {
          do: {
            restrict: {
              target: 'you',
              what: 'cannotAddLifeToHandByOwnEffects',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'when-attacking',
      label: "[DON!! x2] K.O. up to 1 of your opponent's Characters with 3000 power or less",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 2 }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 3000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (R1): "Then" applies even when the +2000 is not given (up to 1); G60 stops your own effects and costs taking Life to hand, damage still does (QA-OP02 Q4)',
  ],
};
