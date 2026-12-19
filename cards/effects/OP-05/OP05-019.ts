import type { CardScript } from '../../src/dsl.ts';

/** OP05-019 Fire Fist. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_019: CardScript = {
  cardId: 'OP05-019',
  textHash: '02f8d9d4881b26',
  verified: {
    source: 'cards/overrides/OP05-019.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "Give up to 1 of your opponent's Characters -4000 power this turn; then, if you have 2 or less Life, K.O. up to 1 of your opponent's Characters with 0 power or less",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -4000,
              duration: 'thisTurn',
            },
          },
        },
        {
          if: { cmp: [{ life: 'you' }, '<=', 2] },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { power: { lte: 0 } },
                  pick: { upTo: 1 },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
  rulings: [
    'QA-OP05 Q11: the K.O. may take a different Character than the one lowered; "Then, if" is checked whether or not a Character was lowered; the Life check is read when the K.O. step resolves',
  ],
};
