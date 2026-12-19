import type { CardScript } from '../../src/dsl.ts';

/** OP05-053 Mozambia. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_053: CardScript = {
  cardId: 'OP05-053',
  textHash: '028046a3c30f38',
  verified: {
    source:
      'cards/overrides/OP05-053.json (Limitless page, cross-checked; official list read 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'drawn',
      label:
        '[Your Turn][Once Per Turn] When you draw a card outside of your Draw Phase, this Character gains +2000 power during this turn',
      kind: 'auto',
      when: [{ event: 'drawn', owner: 'you', outsideDrawPhase: true }],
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
    "reading (audit R19): any draw on your turn outside your Draw Phase counts, by your effect or your opponent's; one event per draw instruction (OP-05 wave G3)",
  ],
};
