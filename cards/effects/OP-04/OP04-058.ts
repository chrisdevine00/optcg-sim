import type { CardScript } from '../../src/dsl.ts';

/** OP04-058. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_058: CardScript = {
  cardId: 'OP04-058',
  textHash: '13a79bd057703d',
  verified: {
    source: 'cards/overrides/OP04-058.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'don-returned',
      label:
        "[Opponent's Turn] [Once Per Turn] When a DON!! card on your field is returned to your DON!! deck by your effect, add up to 1 DON!! card and set it as active",
      kind: 'auto',
      when: [{ event: 'donReturned', owner: 'you', cause: 'yourEffect' }],
      oncePerTurn: true,
      conditions: [{ opponentsTurn: true }],
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
  rulings: [
    "QA-OP04 Q39: the order against a [Trigger]-played Character's [On Play] is the controller's choice",
    'R4: a DON!! -N cost counts as your effect (RL-16)',
  ],
};
