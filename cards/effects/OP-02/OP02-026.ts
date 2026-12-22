import type { CardScript } from '../../src/dsl.ts';

/** OP02-026 Sanji. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_026: CardScript = {
  cardId: 'OP02-026',
  textHash: '134a786335f7a0',
  verified: {
    source: 'cards/overrides/OP02-026.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'set-active',
      label:
        'When you play a Character with no base effect from your hand, if you have 3 or less Characters, set up to 2 of your DON!! cards as active',
      kind: 'auto',
      oncePerTurn: true,
      when: [
        {
          event: 'cardPlayed',
          by: 'you',
          from: 'hand',
          filter: { all: [{ category: ['Character'] }, { hasBaseEffect: false }] },
        },
      ],
      effect: [
        {
          if: { cmp: [{ count: { from: 'characters', owner: 'you' } }, '<=', 3] },
          then: [{ do: { setActive: { from: 'donCostArea', owner: 'you', pick: { upTo: 2 } } } }],
        },
      ],
    },
  ],
  rulings: [
    "QA-OP02 Q23 to Q25: the Character just played counts toward the 3; mandatory; also on your opponent's turn (a play from hand by an effect)",
    'reading (R4): any play from hand, by the rules or by an effect; owner (OP-02.6, 2026-12-21): a Character with only keywords ([Blocker], [Rush]) has a base effect, so it does not count (CR 2-8-5)',
  ],
};
