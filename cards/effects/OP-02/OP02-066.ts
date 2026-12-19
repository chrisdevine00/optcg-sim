import type { CardScript } from '../../src/dsl.ts';

/** OP02-066 Impel Down All Stars. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_066: CardScript = {
  cardId: 'OP02-066',
  textHash: '010c6633d014f1',
  verified: {
    source:
      'cards/overrides/OP02-066.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      kind: 'activate',
      when: 'main',
      costOptional: true,
      label:
        'You may trash 2 cards from your hand: if your Leader has the {Impel Down} type, draw up to 2 cards',
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 2 } } }],
      effect: [
        {
          if: { leader: { type: 'Impel Down' } },
          then: [
            { do: { chooseNumber: { min: 0, max: 2, bind: 'n' } } },
            { do: { draw: { chosen: 'n' } } },
          ],
        },
      ],
    },
    { id: 'trigger', kind: 'trigger', label: 'Draw 2 cards', effect: [{ do: { draw: 2 } }] },
  ],
};
