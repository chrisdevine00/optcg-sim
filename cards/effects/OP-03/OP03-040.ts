import type { CardScript } from '../../src/dsl.ts';

/** OP03-040 Nami (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_040: CardScript = {
  cardId: 'OP03-040',
  textHash: '067c39db77a55b',
  verified: {
    source:
      'cards/overrides/OP03-040.json (cached official card list, series 569103, read 2026-12-19; OP-03 engine wave)',
    date: '2026-12-19',
  },
  rules: [{ deckOutWins: true }],
  abilities: [
    {
      id: 'damage-dealt',
      label:
        "[DON!! x1] When this Leader's attack deals damage to your opponent's Life, you may trash 1 card from the top of your deck",
      kind: 'auto',
      when: [{ event: 'damageDealt', attacker: 'self' }],
      conditions: [{ donGiven: 1 }],
      optional: true,
      effect: [{ do: { mill: { player: 'you', n: 1 } } }],
    },
  ],
  rulings: [
    'QA-OP03 Q16: the opponent checks the Life card, then this effect activates and resolves, then the [Trigger] may be activated (OP-03 wave G1, `damageDealt` `attacker: self`)',
    "reading (audit R15): once per damage, a [Double Attack] included; only battle damage of this Leader's attack, a [Banish] trash included; [DON!! x1] read when it fires",
    'QA-OP09 Q28, Q33, Q37: a negated Nami whose deck reaches 0 loses (`rules.deckOutWins` is read only while the Leader is not negated, OP-03 wave G2)',
    'reading (audit R23): "you win instead of losing" is read at every rule processing (her own mill, her Draw Phase); if both players lose at one check, she wins; damage at 0 Life still defeats her',
  ],
};
