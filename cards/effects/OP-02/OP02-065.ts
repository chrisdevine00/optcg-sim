import type { CardScript } from '../../src/dsl.ts';

/** OP02-065 Mr.3(Galdino). Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_065: CardScript = {
  cardId: 'OP02-065',
  textHash: '13a58d547515f0',
  verified: {
    source:
      'cards/overrides/OP02-065.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'end-of-turn',
      kind: 'auto',
      when: ['endOfYourTurn'],
      label: '[End of Your Turn] You may trash 1 card from your hand: set this Character as active',
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [{ do: { setActive: { from: 'self', owner: 'you' } } }],
    },
  ],
};
