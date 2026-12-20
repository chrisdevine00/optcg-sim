import type { CardScript } from '../../src/dsl.ts';

/** P-005 Kaido. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const P_005: CardScript = {
  cardId: 'P-005',
  textHash: '04598c1ed149ed',
  verified: {
    source:
      'cards/overrides/P-005.json (official card list, series 569901, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      label: 'DON!! -2: this Character gains [Banish] during this turn',
      cost: [
        {
          donMinus: 2,
        },
      ],
      effect: [
        {
          do: {
            grant: {
              target: {
                from: 'self',
                owner: 'you',
              },
              keyword: 'Banish',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-PROMO Q4: may be activated repeatedly in a turn (no [Once Per Turn]); the extra [Banish] does nothing',
  ],
};
