import type { CardScript } from '../../src/dsl.ts';

/** ST02-010 Basil Hawkins. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST02_010: CardScript = {
  cardId: 'ST02-010',
  textHash: '13a8376fa311bf',
  verified: {
    source:
      'cards/overrides/ST02-010.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'battle-reset',
      label:
        "[DON!! x1] [Once Per Turn] [Your Turn] If this Character battles your opponent's Character, set this card as active",
      kind: 'auto',
      // Owner (ST-02.1, 2026-12-21): a Character K.O.'d in the battle sets Hawkins active at the
      // end of the battle too, not at the K.O. (QA-ST01-04 Q27).
      when: [{ event: 'battleEnded', battledWith: { category: ['Character'] }, orKOd: true }],
      conditions: [{ donGiven: 1 }, { yourTurn: true }],
      oncePerTurn: true,
      effect: [{ do: { setActive: { from: 'self', owner: 'you' } } }],
    },
  ],
  rulings: [
    'QA-ST1-4 Q26 to Q30: fires at the end of the battle, only when the Damage Step resolved against a Character',
    "Owner (ST-02.1, 2026-12-21): when the opponent's Character is K.O.'d in the battle, Hawkins is set active at the end of the battle, not at the K.O. (QA-ST01-04 Q27)",
  ],
};
