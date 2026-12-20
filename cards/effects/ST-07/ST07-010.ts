import type { CardScript } from '../../src/dsl.ts';

/** ST07-010 Charlotte Linlin. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST07_010: CardScript = {
  cardId: 'ST07-010',
  textHash: '0744233c9af134',
  verified: {
    source:
      'cards/overrides/ST07-010.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Your opponent chooses one: trash 1 card from the top of your opponent's Life cards; or add 1 card from the top of your deck to the top of your Life cards",
      kind: 'auto',
      when: ['onPlay'],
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
            "Charlotte Linlin's player trashes 1 card from the top of their opponent's Life cards.",
            "Charlotte Linlin's player adds 1 card from the top of their deck to the top of their Life cards.",
          ],
        },
      ],
    },
  ],
  rulings: [
    "QA-ST07 Q4: the Life card trashed is the top of the opponent of the player who activated it, not the chooser's own",
    "QA-ST07 Q5: the card added to Life is the top card of the activating player's deck, to the top of that player's Life",
    'QA-ST07 Q6: the opponent may choose the trash mode with 0 Life cards; nothing happens',
    'reading: the opponent (the chooser) picks the mode, and either mode may be chosen even when it does nothing (as EB01-052)',
  ],
};
