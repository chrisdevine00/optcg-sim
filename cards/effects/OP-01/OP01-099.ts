import type { CardScript } from '../../src/dsl.ts';

/** OP01-099 Kurozumi Semimaru. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_099: CardScript = {
  cardId: 'OP01-099',
  textHash: '0e1d898cd2754f',
  verified: {
    source:
      'cards/overrides/OP01-099.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'ko-guard',
      label:
        "{Kurozumi Clan} type Characters other than your [Kurozumi Semimaru] cannot be K.O.'d in battle",
      kind: 'permanent',
      apply: [
        {
          restrict: {
            target: {
              from: 'characters',
              owner: 'you',
              filter: { all: [{ type: 'Kurozumi Clan' }, { not: { name: 'Kurozumi Semimaru' } }] },
            },
            what: { cannotBeKOd: { cause: 'battle' } },
          },
        },
        {
          restrict: {
            target: { from: 'characters', owner: 'opponent', filter: { type: 'Kurozumi Clan' } },
            what: { cannotBeKOd: { cause: 'battle' } },
          },
        },
      ],
    },
  ],
  rulings: [
    "reading (audit R17): both players' {Kurozumi Clan} Characters are protected; only YOUR [Kurozumi Semimaru] is excluded (an opposing Semimaru is protected like any other); effects can still K.O. them",
  ],
};
