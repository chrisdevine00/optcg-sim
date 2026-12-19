import type { CardScript } from '../../src/dsl.ts';

/** ST05-001 Shanks. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST05_001: CardScript = {
  cardId: 'ST05-001',
  textHash: '0dad09b37c69f7',
  verified: {
    source:
      'cards/overrides/ST05-001.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label: 'DON!! -3: all of your {FILM} type Characters gain +2000 power during this turn',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ donMinus: 3 }],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'you', filter: { type: 'FILM' } },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
