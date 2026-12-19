import type { CardScript } from '../../src/dsl.ts';

/** OP03-058 Iceburg. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_058: CardScript = {
  cardId: 'OP03-058',
  textHash: '013c0695618528',
  verified: {
    source:
      'cards/overrides/OP03-058.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'no-attack',
      label: 'This Leader cannot attack',
      kind: 'permanent',
      apply: [{ restrict: { target: { from: 'self', owner: 'you' }, what: 'cannotAttack' } }],
    },
    {
      id: 'activate',
      label:
        'DON!! -1, rest this Leader: play up to 1 {Galley-La Company} Character with a cost of 5 or less from your hand',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ donMinus: 1 }, { restSelf: true }],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    { category: ['Character'] },
                    { type: 'Galley-La Company' },
                    { cost: { lte: 5 } },
                  ],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (OP-04 R1, as OP15-039): "cannot attack" is a permanent of the Leader; resting the Leader for the [Activate: Main] cost is not an attack and stays possible',
  ],
};
