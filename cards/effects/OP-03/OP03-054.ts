import type { CardScript } from '../../src/dsl.ts';

/** OP03-054 Usopp's Rubber Band of Doom!!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_054: CardScript = {
  cardId: 'OP03-054',
  textHash: '14a062971911dd',
  verified: {
    source:
      'cards/overrides/OP03-054.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +2000 power during this battle; you may trash 1 card from the top of your deck',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 2000,
              duration: 'battle',
            },
          },
        },
        { may: [{ do: { mill: { player: 'you', n: 1 } } }], label: 'mill' },
      ],
    },
    {
      id: 'trigger',
      label: 'Draw 1 card and you may trash 1 card from the top of your deck',
      kind: 'trigger',
      effect: [
        { do: { draw: 1 } },
        { may: [{ do: { mill: { player: 'you', n: 1 } } }], label: 'mill' },
      ],
    },
  ],
};
