import type { CardScript } from '../../src/dsl.ts';

/** ST05-005 Carina. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST05_005: CardScript = {
  cardId: 'ST05-005',
  textHash: '0ee8b153344ce3',
  verified: {
    source:
      'cards/overrides/ST05-005.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may rest this Character and trash 1 {FILM} type card from your hand: if your opponent has more DON!! cards on their field than you, add 2 DON!! cards and rest them',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        { restSelf: true },
        { trash: { from: 'hand', owner: 'you', filter: { type: 'FILM' }, pick: { exactly: 1 } } },
      ],
      effect: [
        {
          if: { cmp: [{ donOnField: 'opponent' }, '>', { donOnField: 'you' }] },
          then: [{ do: { addDon: [{ n: 2, state: 'rested' }] } }],
        },
      ],
    },
  ],
};
