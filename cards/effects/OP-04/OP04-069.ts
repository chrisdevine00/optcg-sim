import type { CardScript } from '../../src/dsl.ts';

/** OP04-069 Mr.2.Bon.Kurei(Bentham). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_069: CardScript = {
  cardId: 'OP04-069',
  textHash: '04883212bc9437',
  verified: {
    source:
      'cards/overrides/OP04-069.json (official card list, series 569104, read 2026-12-19; OP-04 engine wave)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'opp-attack',
      label:
        "DON!! −1: this Character's base power becomes the power of your opponent's attacking Leader or Character during this turn",
      kind: 'auto',
      when: ['onOpponentAttack'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          // With the attacker gone (or no battle) there is no power to copy (audit R16).
          if: { attackerIs: { category: ['Leader', 'Character'] } },
          then: [
            {
              do: {
                setBasePower: {
                  target: { from: 'self', owner: 'you' },
                  value: { attackerPower: true },
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'DON!! −1: play this card',
      kind: 'trigger',
      cost: [{ donMinus: 1 }],
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
  rulings: [
    "reading (audit R16): the attacker's power when the effect resolves, fixed for the turn; with the attacker gone nothing changes (OP-04 wave G3)",
    'QA-OP04 Q44: the [Trigger] cannot return DON!! without playing this Character',
  ],
};
