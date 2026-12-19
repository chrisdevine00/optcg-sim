import type { CardScript } from '../../src/dsl.ts';

/** OP05-111 Hotori. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_111: CardScript = {
  cardId: 'OP05-111',
  textHash: '00eb3983d01b7b',
  verified: {
    source: 'cards/overrides/OP05-111.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'You may play 1 {Kotori} from your hand: add up to 1 opposing Character cost 3 or less to the top or bottom of their Life face-up',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          may: [
            {
              do: {
                play: {
                  what: {
                    from: 'hand',
                    owner: 'you',
                    filter: {
                      name: 'Kotori',
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                },
              },
              label: 'played',
            },
          ],
          label: 'kotori',
        },
        {
          ifDid: 'played',
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: {
                      cost: {
                        lte: 3,
                      },
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                  to: {
                    zone: 'life',
                    position: 'topOrBottom',
                    faceUp: true,
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
