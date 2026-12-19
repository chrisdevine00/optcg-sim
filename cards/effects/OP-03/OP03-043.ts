import type { CardScript } from '../../src/dsl.ts';

/** OP03-043 Gaimon. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_043: CardScript = {
  cardId: 'OP03-043',
  textHash: '1817c48a4c94ff',
  verified: {
    source:
      'cards/overrides/OP03-043.json (cached official card list, series 569103, read 2026-12-19; OP-03 engine wave)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'damage-dealt',
      label:
        "When you deal damage to your opponent's Life, you may trash 3 cards from the top of your deck. If you do, trash this Character",
      kind: 'auto',
      when: [{ event: 'damageDealt' }],
      effect: [
        // "If you do": at least 1 card was trashed (R16), so the label is on the mill itself.
        { may: [{ do: { mill: { player: 'you', n: 3 } }, label: 'milled' }], label: 'mill' },
        {
          ifDid: 'milled',
          then: [
            {
              do: {
                move: {
                  what: { from: 'characters', owner: 'you', filter: { isSelf: true } },
                  to: { zone: 'trash' },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    "QA-OP03 Q18: any attack of yours that deals damage, not only this card's",
    'QA-OP03 Q19: not when a Life card is moved to the hand or trashed by an effect (OP-03 wave G1: battle damage only)',
    "QA-OP03 Q20: a [Double Attack]'s 2 damage fire it once",
    'QA-OP03 Q21: the opponent checks the Life card, then this effect activates and resolves, then the [Trigger] may be activated',
    'reading (audit R16): with fewer than 3 cards the trash takes what is there and "If you do" holds when at least 1 was trashed; trashing this Character is not a K.O.',
  ],
};
