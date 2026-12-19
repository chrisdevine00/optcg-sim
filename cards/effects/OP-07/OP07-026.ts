import type { CardScript } from '../../src/dsl.ts';

/** OP07-026 Jewelry Bonney. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_026: CardScript = {
  cardId: 'OP07-026',
  textHash: '176a25c5ca7c51',
  verified: {
    source: 'cards/overrides/OP07-026.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Up to 1 of your opponent's rested Characters or rested DON!! cards will not become active in your opponent's next Refresh Phase",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          chooseOne: [
            [
              {
                do: {
                  skipRefresh: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: { state: 'rested' },
                    pick: { upTo: 1 },
                  },
                },
              },
            ],
            [
              {
                do: {
                  skipRefresh: {
                    from: 'donCostArea',
                    owner: 'opponent',
                    filter: { state: 'rested' },
                    pick: { upTo: 1 },
                  },
                },
              },
            ],
          ],
          labels: ['A rested Character', 'A rested DON!! card'],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP07 Q10, Q11: only a rested DON!! of the cost area can be chosen (G48); one card in all, a Character or a DON!!',
  ],
};
