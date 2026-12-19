import type { CardScript } from '../../src/dsl.ts';

/** OP04-090 Monkey.D.Luffy. */
export const OP04_090: CardScript = {
  cardId: 'OP04-090',
  textHash: '1d0021e62fe016',
  verified: {
    source: 'cards/overrides/OP04-090.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'attack-active',
      label: 'This Character can also attack active Characters',
      kind: 'permanent',
      apply: [{ canAttackActive: { target: { from: 'self', owner: 'you' } } }],
    },
    {
      id: 'reset',
      label:
        'Once per turn, return 7 cards from your trash to the bottom of your deck: set this Character as active; then it will not become active in your next Refresh Phase',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          move: { from: 'trash', owner: 'you', pick: { exactly: 7 } },
          to: { zone: 'deck', position: 'bottom' },
        },
      ],
      effect: [
        { do: { setActive: { from: 'self', owner: 'you' } } },
        { do: { skipRefresh: { from: 'self', owner: 'you' } } },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q61: the 7 cards are shown to the opponent, their order is not (the owner orders them)',
  ],
};
