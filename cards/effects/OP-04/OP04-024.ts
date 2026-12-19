import type { CardScript } from '../../src/dsl.ts';

/** OP04-024 Sugar. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_024: CardScript = {
  cardId: 'OP04-024',
  textHash: '0229e6ab72eee2',
  verified: {
    source:
      'cards/overrides/OP04-024.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'opp-turn-play',
      label:
        "[Opponent's Turn] [Once Per Turn] When your opponent plays a Character, if your Leader has the {Donquixote Pirates} type (effect condition): rest up to 1 of your opponent's Characters, then rest this Character",
      kind: 'auto',
      oncePerTurn: true,
      when: [
        {
          event: 'cardPlayed',
          by: 'opponent',
          filter: {
            category: ['Character'],
          },
        },
      ],
      conditions: [
        {
          opponentsTurn: true,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'Donquixote Pirates',
            },
          },
          then: [
            {
              do: {
                rest: {
                  from: 'characters',
                  owner: 'opponent',
                  pick: {
                    upTo: 1,
                  },
                },
              },
            },
            {
              do: {
                rest: {
                  from: 'self',
                  owner: 'you',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'on-play',
      label: "Rest up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 4,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP04 Q14: the [Opponent's Turn] effect works while this Character is rested (it still rests the chosen Character and this Character stays rested)",
    'QA-OP04 Q15: not optional: the effect applies to the first Character the opponent plays each turn, it cannot be held for a later one',
    'QA-OP04 Q16: the [On Play] needs no Leader type',
    "QA-OP04 Q17: when the played Character's [On Play] K.O.s this Character, the [Opponent's Turn] effect does not resolve",
    'Decision R4 (DECISIONS 2026-11-24, colon-less "If" is an effect condition): the Leader type is checked at resolution, around both rests (with another Leader the ability triggers, its Once Per Turn is spent and nothing happens); any opponent Character may be rested, not only the one just played; this Character rests even when no Character was chosen',
  ],
};
