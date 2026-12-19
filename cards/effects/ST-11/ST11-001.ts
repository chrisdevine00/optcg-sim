import type { CardScript } from '../../src/dsl.ts';

/** ST11-001 Uta. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST11_001: CardScript = {
  cardId: 'ST11-001',
  textHash: '1c9154e8d6bcd6',
  verified: {
    source: 'cards/overrides/ST11-001.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x1] Once Per Turn: reveal the top card of your deck and add up to 1 {FILM} card to your hand; place the rest at the bottom',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      oncePerTurn: true,
      effect: [
        {
          do: {
            reveal: {
              from: 'deckTop',
              n: 1,
              bind: 'revealed',
            },
          },
        },
        {
          do: {
            lookAtTop: {
              n: 1,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    type: 'FILM',
                  },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST11 Q1: nothing goes to the bottom when the FILM card is taken',
    'R5: the top card is revealed to both players; a FILM card may be left, and then goes to the bottom',
  ],
};
