import type { CardScript } from '../../src/dsl.ts';

/** OP13-079 Imu. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP13_079: CardScript = {
  cardId: 'OP13-079',
  textHash: '07633409b31feb',
  verified: {
    source:
      'cards/overrides/OP13-079.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-21',
  },
  rules: [{ deckRestriction: { all: [{ category: ['Event'] }, { cost: { gte: 2 } }] } }],
  abilities: [
    {
      id: 'start-of-game',
      label: 'At the start of the game, play up to 1 {Mary Geoise} type Stage card from your deck',
      kind: 'auto',
      when: ['startOfGame'],
      // Owner 2026-12-21 (OP-13 FAQ as reported): after turn order is decided the player chooses
      // whether to search. Declined: the deck is not looked at and not shuffled. Searched: "up to 1"
      // may play none, and the deck is shuffled either way.
      effect: [
        {
          may: [
            {
              do: {
                play: {
                  what: {
                    from: 'deck',
                    owner: 'you',
                    filter: { all: [{ category: ['Stage'] }, { type: 'Mary Geoise' }] },
                    pick: { upTo: 1 },
                  },
                },
              },
            },
            { do: { shuffleDeck: 'you' } },
          ],
          label: 'search',
          prompt: 'search your deck for a {Mary Geoise} type Stage card?',
        },
      ],
    },
    {
      id: 'draw',
      label: 'You may trash 1 {Celestial Dragons} Character or 1 card from your hand: draw 1 card',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          oneOf: [
            [
              {
                trash: {
                  from: 'characters',
                  owner: 'you',
                  filter: { type: 'Celestial Dragons' },
                  pick: { exactly: 1 },
                },
              },
            ],
            [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
          ],
        },
      ],
      effect: [{ do: { draw: 1 } }],
    },
  ],
  rulings: [
    'QA-OP13 Q25: the Stage is played after choosing who goes first and before the opening hand, then the deck is shuffled (the engine runs the startOfGame frame before the draw); owner 2026-12-21 (walk-through OP-13.1, OP-13 FAQ): the player first chooses whether to search; declining leaves the deck unshuffled, searching shuffles whether or not a Stage is played; Q26 and RL-30: the CR order (the chooser first)',
    'QA-OP13 Q28: the card trashed from the hand may be any card',
    'reading: the deck rule reads printed cost (Events with a printed cost of 2 or more); engine/src/defs.ts DECK_RULES needs the same entry',
  ],
};
