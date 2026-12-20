import type { CardScript } from '../../src/dsl.ts';

/** ST05-017 Union Armada. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST05_017: CardScript = {
  cardId: 'ST05-017',
  textHash: '03f179e75049fe',
  verified: {
    source:
      'cards/overrides/ST05-017.json (official card list, series 569005, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "[Counter] Up to 1 of your {FILM} type Leader or Character cards gains +4000 power during this battle. If that card is a Character, it cannot be K.O.'d during this turn",
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: { type: 'FILM' },
                pick: { upTo: 1 },
                bind: 't',
              },
              amount: 4000,
              duration: 'battle',
            },
          },
        },
        {
          if: { ref: 't', matches: { category: ['Character'] } },
          then: [
            {
              do: {
                restrict: {
                  target: { from: 'characters', owner: 'you', filter: { ref: 't' } },
                  what: 'cannotBeKOd',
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
      label: 'Add up to 1 DON!! card from your DON!! deck and set it as active',
      kind: 'trigger',
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
  rulings: [
    "QA-ST05 Q6: the Character cannot be K.O.'d by an effect or in battle this turn; a Leader gets only the +4000",
  ],
};
