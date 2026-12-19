import type { CardScript } from '../../src/dsl.ts';

/** OP02-018 Marco. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_018: CardScript = {
  cardId: 'OP02-018',
  textHash: '1e4155fb37833b',
  verified: {
    source: 'cards/overrides/OP02-018.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label:
        'You may trash 1 "Whitebeard Pirates" card from your hand: if you have 2 or less Life cards, play this Character from your trash rested',
      kind: 'auto',
      when: ['onKO'],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: { typeIncludes: 'Whitebeard Pirates' },
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [
        {
          if: { cmp: [{ life: 'you' }, '<=', 2] },
          then: [{ do: { play: { what: { from: 'self', owner: 'you' }, rested: true } } }],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q12: a card that left and came back is a new card (an earlier -power is gone)',
    'reading (R7): the colon-less "If" is an effect condition (DECISIONS 2026-11-24): with 3 or more Life the cost may be paid for nothing; any cause of K.O., either turn',
  ],
};
