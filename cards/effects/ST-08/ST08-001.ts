import type { CardScript } from '../../src/dsl.ts';

/** ST08-001 Monkey.D.Luffy. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST08_001: CardScript = {
  cardId: 'ST08-001',
  textHash: '1e78fbc1018c08',
  verified: {
    source:
      'cards/overrides/ST08-001.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'koed',
      label:
        "[Your Turn] When a Character is K.O.'d, give up to 1 rested DON!! card to this Leader",
      kind: 'auto',
      when: [{ event: 'koed', filter: { category: ['Character'] }, owner: 'any' }],
      conditions: [{ yourTurn: true }],
      effect: [
        {
          do: {
            giveDon: { n: 1, state: 'rested', to: { from: 'leader', owner: 'you' } },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-ST08 Q1: two Characters K.O.'d at the same time give two DON!! (one event per Character)",
    'reading (audit R5): any Character of either player, by battle or effect; no [Once Per Turn]',
  ],
};
