import type { CardScript } from '../../src/dsl.ts';

/** P-071 Marco. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_071: CardScript = {
  cardId: 'P-071',
  textHash: '144c515f9c0912',
  verified: { source: 'cards/overrides/P-071.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'on-ko',
      label: 'You may add this Character card to your hand',
      kind: 'auto',
      when: ['onKO'],
      optional: true,
      effect: [
        {
          do: {
            move: {
              what: { from: 'trash', owner: 'you', filter: { isSelf: true } },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
  rulings: ['reading: as OP15-042 [On K.O.] but optional ("you may"); works from the trash only'],
};
