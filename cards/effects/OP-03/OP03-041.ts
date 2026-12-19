import type { CardScript } from '../../src/dsl.ts';

/** OP03-041 Usopp. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_041: CardScript = {
  cardId: 'OP03-041',
  textHash: '07e6bbcad05e89',
  verified: {
    source:
      'cards/overrides/OP03-041.json (cached official card list, series 569103, read 2026-12-19; OP-03 engine wave)',
    date: '2026-12-19',
  },
  keywords: ['Rush'],
  abilities: [
    {
      id: 'damage-dealt',
      label:
        "[DON!! x1] When this Character's attack deals damage to your opponent's Life, you may trash 7 cards from the top of your deck",
      kind: 'auto',
      when: [{ event: 'damageDealt', attacker: 'self' }],
      conditions: [{ donGiven: 1 }],
      optional: true,
      effect: [{ do: { mill: { player: 'you', n: 7 } } }],
    },
  ],
  rulings: [
    'QA-OP03 Q17: the opponent checks the Life card, then this effect activates and resolves, then the [Trigger] may be activated (OP-03 wave G1)',
    "reading (audit R15): once per damage, a [Double Attack] included; only battle damage of this Character's attack; [DON!! x1] read when it fires",
  ],
};
