import type { CardScript } from '../../src/dsl.ts';

/** OP06-083 Oars. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_083: CardScript = {
  cardId: 'OP06-083',
  textHash: '1e47fd89a02ce1',
  verified: {
    source:
      'cards/overrides/OP06-083.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'no-attack',
      label: 'This Character cannot attack',
      kind: 'permanent',
      apply: [
        {
          restrict: {
            target: {
              from: 'self',
              owner: 'you',
            },
            what: 'cannotAttack',
          },
        },
      ],
    },
    {
      id: 'negate-self',
      label:
        "You may K.O. 1 of your {Thriller Bark Pirates} Characters: this Character's effect is negated this turn",
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          ko: {
            from: 'characters',
            owner: 'you',
            filter: {
              type: 'Thriller Bark Pirates',
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            negate: {
              target: {
                from: 'self',
                owner: 'you',
              },
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP06 Q40: negation does not reset its power; Q41: a [Banish] it was given stays (a damaged Life card goes to the trash with no [Trigger]); Q42, Q43 (labelled Oars in the PDF, worded as Zephyr\'s): a negated Character can still be targeted by another effect and is not a Character with no base effect; Q56: it still cannot attack the turn it is played, as negating only removes "cannot attack" for later turns',
    'reading R10: Oars may pay the K.O. cost with itself (it is a {Thriller Bark Pirates} Character), leaving nothing to negate',
  ],
};
