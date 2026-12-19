import type { CardScript } from '../../src/dsl.ts';

/** OP01-001 Roronoa Zoro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_001: CardScript = {
  cardId: 'OP01-001',
  textHash: '04d7cb91e93cf5',
  verified: {
    source: 'cards/overrides/OP01-001.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'aura',
      label: '[DON!! x1][Your Turn] All your Characters gain +1000 power',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }, { yourTurn: true }],
      apply: [{ power: { target: { from: 'characters', owner: 'you' }, amount: 1000 } }],
    },
  ],
  rulings: [
    'QA-OP01 Q1: with 2 or more DON!! given it is still +1000',
    'QA-OP01 Q2: a Character played later gains it',
  ],
};
