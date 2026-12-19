import type { CardScript } from '../../src/dsl.ts';

/** OP02-015 Makino. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_015: CardScript = {
  cardId: 'OP02-015',
  textHash: '14fbc876cba938',
  verified: {
    source: 'cards/overrides/OP02-015.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'You may rest this Character: up to 1 of your red Characters with a cost of 1 gains +3000 power during this turn',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: {
                  all: [{ category: ['Character'] }, { color: 'Red' }, { cost: { eq: 1 } }],
                },
                pick: { upTo: 1 },
              },
              amount: 3000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: Makino is cost 1 but not red? she is Red; she is rested as the cost so a rested Makino may be the target (the text does not need active); cost is the current cost',
  ],
};
