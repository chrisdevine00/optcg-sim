import type { CardScript } from '../../src/dsl.ts';

/** OP04-050 Hanger. */
export const OP04_050: CardScript = {
  cardId: 'OP04-050',
  textHash: '0aada0f824aff8',
  verified: {
    source: 'cards/overrides/OP04-050.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label: 'You may trash 1 card from your hand and rest this Character: draw 1 card',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }, { restSelf: true }],
      effect: [{ do: { draw: 1 } }],
    },
  ],
};
