import type { CardScript } from '../../src/dsl.ts';

/** ST07-015 Soul Pocus. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST07_015: CardScript = {
  cardId: 'ST07-015',
  textHash: '1f14cf97295e7c',
  verified: {
    source:
      'cards/overrides/ST07-015.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "Your opponent chooses one: trash 1 card from the top of your opponent's Life cards; or add 1 card from the top of your deck to the top of your Life cards",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          chooseOne: [
            [
              {
                do: {
                  move: {
                    what: { from: 'lifeTop', owner: 'opponent', pick: { exactly: 1 } },
                    to: { zone: 'trash' },
                  },
                },
              },
            ],
            [
              {
                do: {
                  move: {
                    what: { from: 'deckTop', owner: 'you', pick: { exactly: 1 } },
                    to: { zone: 'life', position: 'top' },
                  },
                },
              },
            ],
          ],
          chooser: 'opponent',
          labels: [
            'Trash 1 card from the top of your Life cards.',
            'Your opponent adds 1 card from the top of their deck to the top of their Life cards.',
          ],
          neutral: [
            "Soul Pocus's player trashes 1 card from the top of their opponent's Life cards.",
            "Soul Pocus's player adds 1 card from the top of their deck to the top of their Life cards.",
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
  rulings: [
    'QA-ST07 Q9 to Q11: as ST07-010 (whose Life, whose deck, the trash mode with 0 Life)',
    'QA-ST07 Q12: the [Trigger] resolves before the second damage of a Double Attack',
  ],
};
