import type { CardScript } from '../../src/dsl.ts';

/** OP05-107 Lieutenant Spacey. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_107: CardScript = {
  cardId: 'OP05-107',
  textHash: '05c21ea55401fc',
  verified: {
    source: 'cards/overrides/OP05-107.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'life-to-hand',
      label:
        '[Your Turn][Once Per Turn] When a card is added to your hand from your Life, this Character gains +2000 power during this turn',
      kind: 'auto',
      when: [{ event: 'lifeRemoved', owner: 'you', to: 'hand' }],
      conditions: [{ yourTurn: true }],
      oncePerTurn: true,
      effect: [
        {
          do: {
            power: { target: { from: 'self', owner: 'you' }, amount: 2000, duration: 'thisTurn' },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP05 Q45: a [Trigger] card that adds itself to your hand does not count (OP-05 wave G4)',
    "reading (audit R20): any cause counts (damage, your effect or cost, your opponent's effect), on your turn",
  ],
};
