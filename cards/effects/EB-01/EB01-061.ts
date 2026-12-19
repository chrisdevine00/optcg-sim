import type { CardScript } from '../../src/dsl.ts';

/** EB01-061 Mr.2.Bon.Kurei(Bentham). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_061: CardScript = {
  cardId: 'EB01-061',
  textHash: '1d1b1c1b5f3c01',
  verified: {
    source: 'cards/overrides/EB01-061.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Add up to 1 DON!! from your DON!! deck and set it as active',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            addDon: [
              {
                n: 1,
                state: 'active',
                upTo: true,
              },
            ],
          },
        },
      ],
    },
    {
      id: 'when-attacking',
      label:
        "Select up to 1 of your opponent's Characters: this Character's base power becomes the same as the selected Character's power during this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          do: {
            select: {
              from: 'characters',
              owner: 'opponent',
              pick: {
                upTo: 1,
              },
              bind: 'sel',
            },
          },
        },
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                ref: 'sel',
              },
            },
          },
          then: [
            {
              do: {
                setBasePower: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  value: {
                    refStat: 'sel',
                    stat: 'power',
                  },
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-EB01 Q25: a selected 5000 Character with 1 DON!! given makes this Character 6000 (base power 5000 plus the given DON!!)',
  ],
};
