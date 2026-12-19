import type { CardScript } from '../../src/dsl.ts';

/** OP07-071 Foxy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_071: CardScript = {
  cardId: 'OP07-071',
  textHash: '1528167c7c965d',
  verified: {
    source: 'cards/overrides/OP07-071.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'opp-turn',
      label:
        "[Opponent's Turn] If your Leader has the {Foxy Pirates} type, give all of your opponent's Characters −1000 power",
      kind: 'permanent',
      conditions: [{ opponentsTurn: true }, { leader: { type: 'Foxy Pirates' } }],
      apply: [{ power: { target: { from: 'characters', owner: 'opponent' }, amount: -1000 } }],
    },
    {
      id: 'activate',
      label: 'Once per turn: add up to 1 DON!! card from your DON!! deck and rest it',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
    },
  ],
};
