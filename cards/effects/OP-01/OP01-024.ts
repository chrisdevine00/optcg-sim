import type { CardScript } from '../../src/dsl.ts';

/** OP01-024 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_024: CardScript = {
  cardId: 'OP01-024',
  textHash: '03d76936dec076',
  verified: {
    source: 'cards/overrides/OP01-024.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'guard',
      label:
        "[DON!! x2] This Character cannot be K.O.'d in battle by <Strike> attribute Characters",
      kind: 'permanent',
      conditions: [{ donGiven: 2 }],
      apply: [
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: {
              cannotBeKOd: {
                cause: 'battle',
                by: { all: [{ category: ['Character'] }, { attribute: 'Strike' }] },
              },
            },
          },
        },
      ],
    },
    {
      id: 'activate',
      label: '[Activate: Main][Once Per Turn] Give this Character up to 2 rested DON!! cards',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          do: {
            giveDon: {
              n: 2,
              state: 'rested',
              each: true,
              upTo: true,
              to: { from: 'characters', owner: 'you', filter: { isSelf: true } },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q18: only a battle K.O. by a <Strike> Character is stopped; effects still K.O. it',
    'reading R7: 0 to 2 rested DON!! from your cost area, they stay rested once given',
    'reading R8: the attacker (or the blocked Character) must be a Character with <Strike> (granted attributes count); a <Strike> Leader still K.O.s it',
  ],
};
