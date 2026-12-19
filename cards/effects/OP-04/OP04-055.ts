import type { CardScript } from '../../src/dsl.ts';

/** OP04-055 Plague Rounds. */
export const OP04_055: CardScript = {
  cardId: 'OP04-055',
  textHash: '156b96c4f2f518',
  verified: {
    source: 'cards/overrides/OP04-055.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "You may trash 1 [Ice Oni] from your hand and place 1 Character with a cost of 4 or less at the bottom of the owner's deck: play 1 [Ice Oni] from your trash",
      kind: 'activate',
      when: 'main',
      costOptional: true,
      cost: [
        {
          trash: { from: 'hand', owner: 'you', filter: { name: 'Ice Oni' }, pick: { exactly: 1 } },
        },
        {
          move: {
            from: 'characters',
            owner: 'any',
            filter: { cost: { lte: 4 } },
            pick: { exactly: 1 },
          },
          to: { zone: 'deck', position: 'bottom' },
        },
      ],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: { name: 'Ice Oni' },
                pick: { exactly: 1 },
              },
            },
          },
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
    'QA-OP04 Q36: the [Ice Oni] play is mandatory once both costs are paid',
    'QA-OP04 Q37: your own Character may be the one placed',
    'QA-OP04 Q38: both costs are paid together or the effect is not activated',
  ],
};
