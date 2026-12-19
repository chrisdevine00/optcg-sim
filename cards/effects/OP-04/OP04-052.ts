import type { CardScript } from '../../src/dsl.ts';

/** OP04-052 Black Maria. */
export const OP04_052: CardScript = {
  cardId: 'OP04-052',
  textHash: '175e764376ced6',
  verified: {
    source: 'cards/overrides/OP04-052.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label: '(2) You may rest this Character: draw 1 card',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restDon: 2 }, { restSelf: true }],
      effect: [{ do: { draw: 1 } }],
    },
    {
      id: 'trigger',
      label: 'Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
};
