import type { CardScript } from '../../src/dsl.ts';

/** ST05-010 Zephyr. Scripted from the verified text in cards/data (ST-01-09 engine wave G1). */
export const ST05_010: CardScript = {
  cardId: 'ST05-010',
  textHash: '02eb9fc379c74e',
  verified: {
    source:
      'cards/overrides/ST05-010.json (official card list, series 569005, read 2026-12-19; ST-01-09 engine wave)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'battles-strike',
      label:
        'When this Character battles <Strike> attribute Characters, this Character gains +3000 power during this turn',
      kind: 'auto',
      when: [{ event: 'battling', with: { attribute: 'Strike' } }],
      effect: [
        {
          do: {
            power: { target: { from: 'self', owner: 'you' }, amount: 3000, duration: 'thisTurn' },
          },
        },
      ],
    },
    {
      id: 'activate-power',
      label:
        '[Activate: Main] [Once Per Turn] DON!! -1: this Character gains +2000 power during this turn',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            power: { target: { from: 'self', owner: 'you' }, amount: 2000, duration: 'thisTurn' },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST05 Q4: attacked twice by <Strike> Characters in a turn, it gains +6000',
    'Owner (ST-05.1, 2026-12-21): attacking a <Strike> Character, the +3000 comes at the [When Attacking] timing from the declared target (kept if a non-<Strike> blocker blocks; none if a <Strike> blocker blocks another attack); attacked by a <Strike> Character, it comes after the Block Step, before Counters, only if Zephyr is still the target (also when Zephyr blocks); it lasts the turn and stacks',
    'reading (audit R4): only Characters, current attributes (ST-01-09 wave G1)',
  ],
};
