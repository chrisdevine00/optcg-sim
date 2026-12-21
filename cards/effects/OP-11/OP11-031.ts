import type { CardScript } from '../../src/dsl.ts';

/** OP11-031 Jinbe. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP11_031: CardScript = {
  cardId: 'OP11-031',
  textHash: '09be3d71d51509',
  verified: {
    source:
      'cards/overrides/OP11-031.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If your Leader has the {Fish-Man} or {Merfolk} type, rest up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { leader: { any: [{ type: 'Fish-Man' }, { type: 'Merfolk' }] } },
          then: [
            {
              do: {
                rest: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { cost: { lte: 5 } },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'rush-character',
      label:
        'Up to 1 of your {Fish-Man} or {Merfolk} Characters can attack Characters on the turn in which it is played',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          do: {
            grant: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: { any: [{ type: 'Fish-Man' }, { type: 'Merfolk' }] },
                pick: { upTo: 1 },
              },
              keyword: 'Rush: Character',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading R6 (as ST04-003 timed grants): a [Rush: Character] for this turn on a Character on the field when it resolves; one played later in the turn is not covered',
    'reading: the quoted types are the exact types (as OP07-032)',
  ],
};
