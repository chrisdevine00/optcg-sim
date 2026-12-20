import type { CardScript } from '../../src/dsl.ts';

/** ST02-001 Eustass"Captain"Kid. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST02_001: CardScript = {
  cardId: 'ST02-001',
  textHash: '10e92a8ddb896e',
  verified: {
    source:
      'cards/overrides/ST02-001.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'set-active',
      label: '[Once Per Turn] (3) You may trash 1 card from your hand: set this Leader as active',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ restDon: 3 }, { trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [{ do: { setActive: { from: 'leader', owner: 'you' } } }],
    },
  ],
  rulings: ['QA-ST1-4 Q15: the Leader set active may attack again'],
};
