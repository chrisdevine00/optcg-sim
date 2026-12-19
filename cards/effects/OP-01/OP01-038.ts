import type { CardScript } from '../../src/dsl.ts';

/** OP01-038 Kanjuro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_038: CardScript = {
  cardId: 'OP01-038',
  textHash: '03bc8a1c107b2c',
  verified: {
    source: 'cards/overrides/OP01-038.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1][When Attacking] K.O. up to 1 of your opponent's rested Characters with a cost of 2 or less",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 2 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'on-ko',
      label: '[On K.O.] Your opponent chooses 1 card from your hand; trash that card',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'you',
              chooser: 'opponent',
              blind: true,
              pick: { exactly: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q24: the opponent chooses without seeing the hand; the engine picks at random (as OP17-075)',
    'reading R10: any cause of K.O.; mandatory',
  ],
};
