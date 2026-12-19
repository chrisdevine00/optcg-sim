import type { CardScript } from '../../src/dsl.ts';

/** OP04-065 Miss.Goldenweek(Marianne). */
export const OP04_065: CardScript = {
  cardId: 'OP04-065',
  textHash: '0cde27351770d2',
  verified: {
    source: 'cards/overrides/OP04-065.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your Leader\'s type includes "Baroque Works", up to 1 of your opponent\'s Characters with a cost of 5 or less cannot attack until the start of your next turn',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { leader: { typeIncludes: 'Baroque Works' } },
          then: [
            {
              do: {
                restrict: {
                  target: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: { cost: { lte: 5 } },
                    pick: { upTo: 1 },
                  },
                  what: 'cannotAttack',
                  duration: 'untilStartOfYourNextTurn',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'DON!! \u22121: play this card',
      kind: 'trigger',
      cost: [{ donMinus: 1 }],
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
};
