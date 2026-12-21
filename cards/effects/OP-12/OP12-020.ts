import type { CardScript } from '../../src/dsl.ts';

/** OP12-020 Roronoa Zoro (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP12_020: CardScript = {
  cardId: 'OP12-020',
  textHash: '1b0148337c7b3a',
  verified: {
    source:
      'cards/overrides/OP12-020.json (cached official card list 569801.json and 569901.json, read 2026-12-21; held audit section 5)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'reset',
      label:
        "If this Leader battled your opponent's Character this turn, set it as active. Then, it cannot attack your opponent's Characters with a base cost of 7 or less this turn",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      conditions: [{ donGiven: 3 }],
      effect: [
        {
          if: { battledThisTurn: { with: 'opponentCharacter' } },
          then: [
            { do: { setActive: { from: 'self', owner: 'you' } } },
            {
              do: {
                restrict: {
                  target: { from: 'self', owner: 'you' },
                  what: {
                    cannotAttackTarget: {
                      all: [{ category: ['Character'] }, { baseCost: { lte: 7 } }],
                    },
                  },
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP12 Q22: attacks the Leader, a [Blocker] Character blocks: that is a battle with a Character (held wave G1, `battledThisTurn`)',
    'QA-OP12 Q23: a [Blocker] Leader blocks an attack on a Character: a Leader battle, not a Character one (RL-19)',
    'QA-OP12 Q24: DON!! may be given after the battle to reach [DON!! x3]',
    'QA-OP12 Q25: a Character removed in the Attack, Block or Counter Step was not battled (a battle counts from the Damage Step)',
    'reading (lead, 2026-12-21, replacing audit R11): the "Then" follows the failed "If" and does not resolve (M4b-5): with no battle the activation does nothing, and [Once Per Turn] is used',
  ],
};
