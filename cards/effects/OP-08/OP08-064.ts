import type { CardScript } from '../../src/dsl.ts';

/** OP08-064 Charlotte Cracker. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_064: CardScript = {
  cardId: 'OP08-064',
  textHash: '19b39ee1de07ee',
  verified: {
    source: 'cards/overrides/OP08-064.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'activate',
      label: '[Once Per Turn] DON!! −1: play up to 1 [Biscuit Warrior] from your hand',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  name: 'Biscuit Warrior',
                },
                pick: {
                  upTo: 1,
                },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'the pick is on public facts only (the name), so it is asked at max 0 when no [Biscuit Warrior] is in hand; the DON!! is returned regardless',
  ],
};
