import type { CardScript } from '../../src/dsl.ts';

/**
 * OP07-031 Bartolomeo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). A rest
 * paid as a cost of your ability counts as "rested by your effect" (QA-OP07 Q13), the OP-07 wave G4
 * `includeCosts`; an attack or a block does not.
 */
export const OP07_031: CardScript = {
  cardId: 'OP07-031',
  textHash: '0a0ff9b2ccad57',
  verified: {
    source: 'cards/overrides/OP07-031.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'rested',
      label:
        'Your turn, once per turn: when a Character is rested by your effect, draw 1 card and trash 1 card from your hand',
      kind: 'auto',
      oncePerTurn: true,
      when: [
        {
          event: 'rested',
          owner: 'any',
          filter: { category: ['Character'] },
          by: 'yourEffect',
          includeCosts: true,
        },
      ],
      conditions: [{ yourTurn: true }],
      effect: [
        { do: { draw: 1 } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
      ],
    },
  ],
  rulings: [
    'QA-OP07 Q13: resting your own Character to pay an [Activate: Main] cost counts as a rest by your effect',
    'Reading R4 (OP-07 audit): a Character of either player; your effects and your costs; an attack or a block is not an effect',
  ],
};
