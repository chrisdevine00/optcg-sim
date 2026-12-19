import type { CardScript } from '../../src/dsl.ts';

/** OP05-119 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_119: CardScript = {
  cardId: 'OP05-119',
  textHash: '0a5cc7ad93f2ff',
  verified: {
    source: 'cards/overrides/OP05-119.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'DON!! -10: Place all of your Characters except this Character at the bottom of your deck in any order. Then, take an extra turn after this one',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ donMinus: 10 }],
      effect: [
        {
          do: {
            move: {
              what: { from: 'characters', owner: 'you', filter: { isSelf: false } },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
        { do: { extraTurn: true } },
      ],
    },
    {
      id: 'add-don',
      label:
        '[Once Per Turn] (1): Add up to 1 DON!! card from your DON!! deck and set it as active',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ restDon: 1 }],
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
  rulings: [
    'reading (audit R18, OP-05 wave G6): the extra turn is a normal turn of the controller (Refresh, Draw, DON!! Phase), taken even when no Character was placed; for durations it is "your next turn", and "your opponent\'s next turn" is the turn after it',
  ],
};
