import type { CardScript } from '../../src/dsl.ts';

/** P-096 Girl. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_096: CardScript = {
  cardId: 'P-096',
  textHash: '0502da33c34f5f',
  verified: { source: 'cards/overrides/P-096.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'on-play',
      label: '[On Play] Draw 1 card and trash 1 card from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        { do: { draw: 1 } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
      ],
    },
    {
      id: 'give-don',
      label:
        '[Activate: Main] [Once Per Turn] Give up to 1 rested DON!! card to 1 of your [Nami] cards',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          do: {
            giveDon: {
              n: 1,
              state: 'rested',
              to: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: { name: 'Nami' },
                pick: { exactly: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: "1 of your [Nami] cards" is your Leader or Character named Nami (OP16-094 shape with a name); the DON!! given is a rested cost-area DON!!',
  ],
};
