import type { CardScript } from '../../src/dsl.ts';

/** OP07-060 Itomimizu. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_060: CardScript = {
  cardId: 'OP07-060',
  textHash: '175265182c96a6',
  verified: {
    source: 'cards/overrides/OP07-060.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Once per turn: if your Leader has the {Foxy Pirates} type and you have no other [Itomimizu], add up to 1 DON!! card from your DON!! deck and rest it',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          if: {
            all: [
              { leader: { type: 'Foxy Pirates' } },
              {
                none: {
                  from: 'characters',
                  owner: 'you',
                  filter: { all: [{ name: 'Itomimizu' }, { isSelf: false }] },
                },
              },
            ],
          },
          then: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
        },
      ],
    },
  ],
  rulings: [
    'Reading (DECISIONS 2026-11-24, B3A-R1): the leading "If" has no colon, so it is an effect condition: the ability is offered and Once Per Turn is spent even when the condition is false',
  ],
};
