import type { CardScript } from '../../src/dsl.ts';

/** OP08-056 Moby Dick. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_056: CardScript = {
  cardId: 'OP08-056',
  textHash: '0e21771dc44b76',
  verified: {
    source: 'cards/overrides/OP08-056.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'removed',
      label:
        '[Your Turn] [Once Per Turn] When your Whitebeard Pirates Character is removed from the field by an effect, draw 1 and place 1 card from your hand at the top or bottom of your deck',
      kind: 'auto',
      oncePerTurn: true,
      when: [
        {
          event: 'removed',
          owner: 'you',
          cause: 'effect',
          filter: {
            all: [
              {
                category: ['Character'],
              },
              {
                typeIncludes: 'Whitebeard Pirates',
              },
            ],
          },
        },
      ],
      conditions: [
        {
          yourTurn: true,
        },
      ],
      effect: [
        {
          do: {
            draw: 1,
          },
        },
        {
          do: {
            move: {
              what: {
                from: 'hand',
                owner: 'you',
                pick: {
                  exactly: 1,
                },
              },
              to: {
                zone: 'deck',
                position: 'topOrBottom',
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Play this card',
      kind: 'trigger',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'R14: an effect of either player removing your Whitebeard Pirates Character on your turn (owner, 2026-12-21: a removal paid as a cost is not by an effect and does not count; a K.O. paid as a cost is a K.O. by effects and does); the Trigger plays the Stage over an existing Stage (the old one is trashed)',
    'the card placed is exactly 1 and may be the one just drawn; the player chooses the end',
  ],
};
