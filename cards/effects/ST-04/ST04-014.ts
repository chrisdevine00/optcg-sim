import type { CardScript } from '../../src/dsl.ts';

/** ST04-014 Lead Performer "Disaster". Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST04_014: CardScript = {
  cardId: 'ST04-014',
  textHash: '022949ee009090',
  verified: {
    source:
      'cards/overrides/ST04-014.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label: 'Draw 1 card, then add up to 1 DON!! card and set it as active',
      kind: 'activate',
      when: 'main',
      effect: [{ do: { draw: 1 } }, { do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
};
