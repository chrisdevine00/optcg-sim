import type { CardScript } from '../../src/dsl.ts';

/** OP04-111 Hera. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_111: CardScript = {
  cardId: 'OP04-111',
  textHash: '03cee94ae1da00',
  verified: {
    source: 'cards/overrides/OP04-111.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      label:
        'Trash 1 of your other {Homies} Characters and rest this Character: set up to 1 of your [Charlotte Linlin] Characters as active',
      cost: [
        {
          trash: {
            from: 'characters',
            owner: 'you',
            filter: {
              all: [
                {
                  type: 'Homies',
                },
                {
                  isSelf: false,
                },
              ],
            },
            pick: {
              exactly: 1,
            },
          },
        },
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          do: {
            setActive: {
              from: 'characters',
              owner: 'you',
              filter: {
                name: 'Charlotte Linlin',
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Play this card',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q58: two Heras may trash each other; [Olin] counts as [Charlotte Linlin] (alsoNamed)',
  ],
};
