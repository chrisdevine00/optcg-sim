import type { CardScript } from '../../src/dsl.ts';

/** OP08-046 Shakuyaku. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_046: CardScript = {
  cardId: 'OP08-046',
  textHash: '148cb3e1bb71bf',
  verified: {
    source: 'cards/overrides/OP08-046.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'removed',
      label:
        '[Your Turn][Once Per Turn] When a Character is removed from the field by your effect, if your opponent has 5 or more cards in hand, they place 1 card from their hand at the bottom of their deck; then rest this Character',
      kind: 'auto',
      oncePerTurn: true,
      when: [
        {
          event: 'removed',
          owner: 'you',
          filter: {
            category: ['Character'],
          },
          cause: 'yourEffect',
        },
        {
          event: 'removed',
          owner: 'opponent',
          filter: {
            category: ['Character'],
          },
          cause: 'yourEffect',
        },
      ],
      // The hand size is a condition of the ability (owner, 2026-12-21): with 4 or fewer cards
      // nothing happens, she does not rest and Once Per Turn is not used.
      conditions: [{ yourTurn: true }, { cmp: [{ hand: 'opponent' }, '>=', 5] }],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'hand',
                owner: 'opponent',
                chooser: 'opponent',
                pick: {
                  exactly: 1,
                },
              },
              to: {
                zone: 'deck',
                position: 'bottom',
              },
            },
          },
        },
        {
          do: {
            rest: {
              from: 'self',
              owner: 'you',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "owner (2026-12-21): either player's Character; removal paid as a cost is not by an effect (a K.O. paid as a cost is a K.O. by effects); the hand size is a condition of the ability, so with 4 or fewer cards she does not rest and Once Per Turn is not used; with 5 or more it is mandatory and she rests, also when already rested (QA-OP08 Q13)",
  ],
};
