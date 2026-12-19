import type { CardScript } from '../../src/dsl.ts';

/** OP04-079 Orlumbus. */
export const OP04_079: CardScript = {
  cardId: 'OP04-079',
  textHash: '0ffb04c0fa67ef',
  verified: {
    source: 'cards/overrides/OP04-079.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "Once per turn: give up to 1 of your opponent's Characters -4 cost during this turn and trash 2 cards from the top of your deck; then K.O. 1 of your {Dressrosa} Characters",
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -4,
              duration: 'thisTurn',
            },
          },
        },
        { do: { mill: { player: 'you', n: 2 } } },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'you',
              filter: { type: 'Dressrosa' },
              pick: { exactly: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "Reading R19 (QA-OP04 Q45, Q46, Q47): Orlumbus himself may be the K.O. target; the K.O. is mandatory; a Character that cannot be K.O.'d may be chosen and stays; the mill is mandatory",
  ],
};
