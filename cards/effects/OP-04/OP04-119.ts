import type { CardScript } from '../../src/dsl.ts';

/** OP04-119 Donquixote Rosinante. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_119: CardScript = {
  cardId: 'OP04-119',
  textHash: '10eb4c1b79b017',
  verified: {
    source:
      'cards/overrides/OP04-119.json (official card list (Limitless page) cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'opp-turn',
      label:
        "[Opponent's Turn] If this Character is rested, your active Characters with a base cost of 5 cannot be K.O.'d by effects",
      kind: 'permanent',
      conditions: [
        {
          opponentsTurn: true,
        },
        {
          self: {
            state: 'rested',
          },
        },
      ],
      apply: [
        {
          restrict: {
            target: {
              from: 'characters',
              owner: 'you',
              filter: {
                all: [
                  {
                    state: 'active',
                  },
                  {
                    baseCost: {
                      eq: 5,
                    },
                  },
                ],
              },
            },
            what: {
              cannotBeKOd: {
                cause: 'effect',
              },
            },
          },
        },
      ],
    },
    {
      id: 'on-play',
      label:
        'You may rest this Character: play up to 1 green Character card with a cost of 5 from your hand',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      color: 'Green',
                    },
                    {
                      cost: {
                        eq: 5,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q60: "base cost" is the cost printed on the card',
    "QA-OP04 Q62: when this rested Character and the protected active Characters would be K.O.'d together by one effect, the protected ones are spared (this Character is K.O.'d)",
    'Reading R11: read continuously on the opponent\'s turn while this Character is rested; a K.O. paid as a cost counts as an effect (RL-16); the On Play\'s "rest this Character" is a cost, so a rested Character cannot pay it',
  ],
};
