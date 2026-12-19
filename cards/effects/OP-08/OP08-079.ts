import type { CardScript } from '../../src/dsl.ts';

/** OP08-079 Kaido. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_079: CardScript = {
  cardId: 'OP08-079',
  textHash: '08a01afafd0aa9',
  verified: {
    source: 'cards/overrides/OP08-079.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "[Once Per Turn] You may trash 1 card from your hand: if this Character was played this turn, trash up to 1 of your opponent's Characters with cost 7 or less; then your opponent trashes 1 card from their hand",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          if: {
            self: {
              playedThisTurn: true,
            },
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: {
                      cost: {
                        lte: 7,
                      },
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                  to: {
                    zone: 'trash',
                  },
                },
              },
            },
            {
              do: {
                trashFromHand: {
                  from: 'hand',
                  owner: 'opponent',
                  chooser: 'opponent',
                  pick: {
                    exactly: 1,
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    "QA-OP08 Q19: both the trash and the opponent's discard sit inside the If; a trash (not a K.O.), so no [On K.O.]; the opponent's discard happens whether or not a Character was trashed",
  ],
};
