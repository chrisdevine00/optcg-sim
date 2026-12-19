import type { CardScript } from '../../src/dsl.ts';

/** OP03-001 Portgas.D.Ace. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_001: CardScript = {
  cardId: 'OP03-001',
  textHash: '122d027aa2bf8e',
  verified: {
    source:
      'cards/overrides/OP03-001.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'battle',
      label:
        'When this Leader attacks or is attacked, you may trash any number of Event or Stage cards from your hand: this Leader gains +1000 power during this battle for every card trashed',
      kind: 'auto',
      when: [
        { event: 'attack', attacker: { from: 'leader', owner: 'you' } },
        { event: 'attack', target: { from: 'leader', owner: 'you' } },
      ],
      effect: [
        {
          if: { cmp: [{ hand: 'you' }, '>=', 1] },
          then: [
            {
              do: {
                trashFromHand: {
                  from: 'hand',
                  owner: 'you',
                  filter: { category: ['Event', 'Stage'] },
                  pick: { any: true },
                  bind: 'trashed',
                },
              },
            },
            {
              do: {
                power: {
                  target: { from: 'leader', owner: 'you' },
                  amount: { mul: [{ refCount: 'trashed' }, 1000] },
                  duration: 'battle',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q1, Q2, Q3, Q5, Q6; Q4 is superseded by QA-OP17 (OP17-040): "when attacked" activates with [On Your Opponent\'s Attack], before [Blocker]',
    'reading (as P-051): "any number" is the pick itself (choosing none is the decline); the gate is the public hand size (1 or more), not what the hand holds; +1000 for every card actually trashed',
  ],
};
