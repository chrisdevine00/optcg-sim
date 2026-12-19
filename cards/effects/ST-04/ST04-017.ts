import type { CardScript } from '../../src/dsl.ts';

/** ST04-017 Onigashima Island. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST04_017: CardScript = {
  cardId: 'ST04-017',
  textHash: '1c88ec84828267',
  verified: {
    source:
      'cards/overrides/ST04-017.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may rest this Stage: if your Leader has the {Animal Kingdom Pirates} type, add up to 1 DON!! card and rest it',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [
        {
          if: { leader: { type: 'Animal Kingdom Pirates' } },
          then: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
        },
      ],
    },
  ],
};
