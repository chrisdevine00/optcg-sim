import type { CardScript } from '../../src/dsl.ts';

/** OP07-097 Vegapunk (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_097: CardScript = {
  cardId: 'OP07-097',
  textHash: '0776028e2e177b',
  verified: {
    source: 'cards/overrides/OP07-097.json (card text in cards/data)',
    date: '2026-11-24',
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
        'Once per turn, rest 1 DON!!: play up to 1 [Egghead] card (cost 5 or less) from your hand or add it to the top of your Life cards face-up',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ restDon: 1 }],
      effect: [
        {
          chooseOne: [
            [
              {
                do: {
                  play: {
                    what: {
                      from: 'hand',
                      owner: 'you',
                      filter: {
                        all: [
                          { type: 'Egghead' },
                          { cost: { lte: 5 } },
                          { category: ['Character', 'Stage'] },
                        ],
                      },
                      pick: { upTo: 1 },
                    },
                  },
                },
              },
            ],
            [
              {
                do: {
                  move: {
                    what: {
                      from: 'hand',
                      owner: 'you',
                      filter: { all: [{ type: 'Egghead' }, { cost: { lte: 5 } }] },
                      pick: { upTo: 1 },
                    },
                    to: { zone: 'life', position: 'top', faceUp: true },
                  },
                },
              },
            ],
          ],
          labels: ['Play it', 'Add it to the top of your Life cards face-up'],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP07 Q28: an Event is never played or activated by this effect',
    'Reading R5: the player chooses play or Life first, so no pick depends on the hand (hidden-gate rule); an Egghead Event may still go to the top of Life face-up, only playing it is barred (the play branch filters Character or Stage)',
  ],
};
