import type { CardScript } from '../../src/dsl.ts';

/** OP03-005 Thatch. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_005: CardScript = {
  cardId: 'OP03-005',
  textHash: '1904324981c766',
  verified: {
    source:
      'cards/overrides/OP03-005.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Once per turn: this Character gains +2000 power during this turn; then trash this Character at the end of this turn',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          do: {
            power: {
              target: { from: 'self', owner: 'you' },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
        {
          delayed: { at: 'endOfThisTurn' },
          do: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'you',
                    filter: { isSelf: true },
                    pick: { exactly: 1 },
                  },
                  to: { zone: 'trash' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q7: a card that left the field and came back is a new card, so it is not trashed at the end of the turn',
    'reading (R7, as OP04-009): a trash, not a K.O. (no [On K.O.]); after the [End of Your Turn] effects',
  ],
};
