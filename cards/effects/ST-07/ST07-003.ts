import type { CardScript } from '../../src/dsl.ts';

/** ST07-003 Charlotte Katakuri. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST07_003: CardScript = {
  cardId: 'ST07-003',
  textHash: '19d35c4056aa13',
  verified: {
    source:
      'cards/overrides/ST07-003.json (official card list, series 569007, read 2026-12-19; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] Look at up to 1 card from the top of your or your opponent's Life cards, and place it at the top or bottom. Then, if you have less Life cards than your opponent, this Character gains [Rush] during this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        { do: { lookAtLife: { owner: 'any', n: 1, place: 'topOrBottom' } } },
        {
          if: { cmp: [{ life: 'you' }, '<', { life: 'opponent' }] },
          then: [
            {
              do: {
                grant: {
                  target: { from: 'self', owner: 'you' },
                  keyword: 'Rush',
                  duration: 'thisTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: ['reading: the Life counts are compared after the look (the look does not change them)'],
};
