import type { CardScript } from '../../src/dsl.ts';

/** OP03-076 Rob Lucci. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_076: CardScript = {
  cardId: 'OP03-076',
  textHash: '13c33ac0fd6d33',
  verified: {
    source:
      'cards/overrides/OP03-076.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'ko-set-active',
      label:
        "Your turn, once per turn: you may trash 2 cards from your hand when your opponent's Character is K.O.'d: set this Leader as active",
      kind: 'auto',
      when: [{ event: 'koed', owner: 'opponent', filter: { category: ['Character'] } }],
      oncePerTurn: true,
      conditions: [{ yourTurn: true }],
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 2 } } }],
      effect: [{ do: { setActive: { from: 'leader', owner: 'you' } } }],
    },
  ],
  rulings: [
    "QA-OP03 Q31: declining the cost does not spend the Once Per Turn (it is spent when the effect resolves); Q32: the 2 cards are trashed when the opponent's Character is K.O.'d (the K.O. is the trigger, the trash its cost)",
    'reading (R4): any cause, battle or effect, by either player; one activation per K.O. event, so a batch K.O. of 2 offers it once',
  ],
};
