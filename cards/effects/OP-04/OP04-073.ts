import type { CardScript } from '../../src/dsl.ts';

/** OP04-073 Mr.13 & Ms.Friday. */
export const OP04_073: CardScript = {
  cardId: 'OP04-073',
  textHash: '0aaa628ca4f2c1',
  verified: {
    source: 'cards/overrides/OP04-073.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Trash this Character and 1 of your {Baroque Works} Characters: add up to 1 DON!! card and set it as active',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        { trashSelf: true },
        {
          trash: {
            from: 'characters',
            owner: 'you',
            filter: { all: [{ typeIncludes: 'Baroque Works' }, { isSelf: false }] },
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
    {
      id: 'trigger',
      label: 'Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
  rulings: [
    'Reading R18: the second trash is another Character; both trashes are one cost and neither is a K.O.',
  ],
};
