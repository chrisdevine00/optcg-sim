import type { CardScript } from '../../src/dsl.ts';

/** ST08-013 Mr.2.Bon.Kurei(Bentham). Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST08_013: CardScript = {
  cardId: 'ST08-013',
  textHash: '1246b1037415b9',
  verified: {
    source:
      'cards/overrides/ST08-013.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'battle-end',
      label:
        "[DON!! x1] At the end of a battle in which this Character battles your opponent's Character, you may K.O. the opponent's Character you battled with. If you do, K.O. this Character",
      kind: 'auto',
      when: [{ event: 'battleEnded', battledWith: { category: ['Character'] } }],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          may: [
            {
              do: {
                ko: { from: 'characters', owner: 'opponent', lki: 'subject' },
              },
              label: 'koed',
            },
          ],
          label: 'ko',
        },
        {
          ifDid: 'koed',
          then: [{ do: { ko: { from: 'characters', owner: 'you', filter: { isSelf: true } } } }],
        },
      ],
    },
  ],
  rulings: [
    'QA-ST08 Q3: not when this Character lost the battle and is in the trash (it is no longer on the field)',
    'reading (audit R6): the K.O.s are by your effect and it fires on either turn; "if you do" follows the engine\'s `acted` flag, set once a Character was chosen to be K.O.\'d (a protected Character stops its own K.O. but still counts as done: suspected engine gap, see the scripting doc)',
  ],
};
