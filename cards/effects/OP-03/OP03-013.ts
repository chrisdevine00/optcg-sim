import type { CardScript } from '../../src/dsl.ts';

/** OP03-013 Marco. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_013: CardScript = {
  cardId: 'OP03-013',
  textHash: '1c71ac86c068ea',
  verified: {
    source:
      'cards/overrides/OP03-013.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Your turn: K.O. up to 1 of your opponent's Characters with 3000 power or less",
      kind: 'auto',
      when: ['onPlay'],
      conditions: [{ yourTurn: true }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 3000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'on-ko',
      label:
        'You may trash 1 Event from your hand: you may play this Character card from your trash rested',
      kind: 'auto',
      when: ['onKO'],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: { category: ['Event'] },
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [
        {
          do: {
            play: {
              what: { from: 'self', owner: 'you', pick: { upTo: 1 } },
              rested: true,
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP04 Q17: [Your Turn] qualifies the [On Play]; played on its owner's turn, its [On Play] K.O.s a Character with a [Opponent's Turn] watcher (Sugar) before that watcher resolves",
    'reading (R9): the [On K.O.] fires for any cause on either turn; after the cost the play is still optional (the text repeats "you may"); `from: \'self\'` names the card in the trash (OP09-052)',
  ],
};
