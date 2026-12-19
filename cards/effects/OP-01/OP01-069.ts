import type { CardScript } from '../../src/dsl.ts';

/** OP01-069 Caesar Clown. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_069: CardScript = {
  cardId: 'OP01-069',
  textHash: '100f20abc97576',
  verified: {
    source: 'cards/overrides/OP01-069.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-ko',
      label: '[On K.O.] Play up to 1 [Smiley] from your deck, then shuffle your deck',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'deck',
                owner: 'you',
                filter: { all: [{ category: ['Character'] }, { name: 'Smiley' }] },
                pick: { upTo: 1 },
              },
            },
          },
        },
        { do: { shuffleDeck: 'you' } },
      ],
    },
  ],
  rulings: [
    'reading: the deck is shuffled whether or not a [Smiley] was played (as OP02-030, QA-OP02 Q29)',
  ],
};
