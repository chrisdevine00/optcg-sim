import type { CardScript } from '../../src/dsl.ts';

/** OP02-071 Magellan (Leader). Scripted from the verified text in cards/data (OP-02 wave G3). */
export const OP02_071: CardScript = {
  cardId: 'OP02-071',
  textHash: '0bf17b323a41db',
  verified: {
    source:
      'cards/overrides/OP02-071.json (official OP-02 card list, series 569102, Errata Card text and power, read 2026-12-19)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'don-returned',
      label:
        'When a DON!! card on the field is returned to your DON!! deck, this Leader gains +1000 power during this turn',
      kind: 'auto',
      when: [{ event: 'donReturned', owner: 'any' }],
      oncePerTurn: true,
      conditions: [{ yourTurn: true }],
      effect: [
        {
          do: {
            power: {
              target: { from: 'leader', owner: 'you' },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP02 Q57: the opponent's DON!! returned to the opponent's DON!! deck counts",
    'QA-OP02 Q58: DON!! -2 returns 2 at once, one event: +1000',
    'reading (audit R5): the errata "on the field" with Q57, so either player\'s DON!! returned counts; [Your Turn] [Once Per Turn] (OP-02 wave G3)',
  ],
};
