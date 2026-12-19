import type { CardScript } from '../../src/dsl.ts';

/** OP06-060 Vinsmoke Ichiji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_060: CardScript = {
  cardId: 'OP06-060',
  textHash: '00ee3212ba0919',
  verified: {
    source: 'cards/overrides/OP06-060.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'swap',
      label:
        'DON!! -1, trash this Character: if your Leader has the {GERMA 66} type, play up to 1 [Vinsmoke Ichiji] with a cost of 7 from your hand or trash',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ donMinus: 1 }, { trashSelf: true }],
      effect: [
        {
          if: { leader: { type: 'GERMA 66' } },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: ['hand', 'trash'],
                    owner: 'you',
                    filter: { all: [{ name: 'Vinsmoke Ichiji' }, { cost: { eq: 7 } }] },
                    pick: { upTo: 1 },
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'The If is after the colon, so it is an effect condition (B3A-R1): with another Leader the ability is still offered, the DON!! are returned and this Character is trashed, nothing is played; this Character (cost 4) in the trash is not a candidate, only a cost-7 [Vinsmoke Ichiji]',
  ],
};
