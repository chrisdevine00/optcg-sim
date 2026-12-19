import type { CardScript } from '../../src/dsl.ts';

/** OP05-021 Revolutionary Army HQ. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_021: CardScript = {
  cardId: 'OP05-021',
  textHash: '1856ad941d894b',
  verified: {
    source: 'cards/overrides/OP05-021.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may trash 1 card from your hand and rest this Stage: look at 3, add up to 1 {Revolutionary Army} card to your hand, rest to the bottom',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }, { restSelf: true }],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 3,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: { type: 'Revolutionary Army' },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
};
