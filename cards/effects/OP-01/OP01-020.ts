import type { CardScript } from '../../src/dsl.ts';

/** OP01-020 Hyogoro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_020: CardScript = {
  cardId: 'OP01-020',
  textHash: '09246524b2e796',
  verified: {
    source: 'cards/overrides/OP01-020.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may rest this Character: up to 1 of your Leader or Character cards gains +2000 power during this turn',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q15: the rest cost may be paid the turn it is played',
    'reading: the +2000 may go to Hyogoro himself (a Character of yours, already rested by the cost)',
  ],
};
