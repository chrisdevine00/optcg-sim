import type { CardScript } from '../../src/dsl.ts';

/** OP03-037 Tooth Attack. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_037: CardScript = {
  cardId: 'OP03-037',
  textHash: '1ff852fedfb465',
  verified: {
    source: 'cards/overrides/OP03-037.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "[Main] You may rest 1 of your {East Blue} type Characters: K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less",
      kind: 'activate',
      when: 'main',
      costOptional: true,
      cost: [
        {
          rest: {
            from: 'characters',
            owner: 'you',
            filter: { type: 'East Blue' },
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 3 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        '[Trigger] Play up to 1 Character card with a cost of 4 or less and a [Trigger] from your hand',
      kind: 'trigger',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [{ category: ['Character'] }, { cost: { lte: 4 } }, { hasTrigger: true }],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: the [Trigger] pick is asked on public facts (Character, cost 4 or less, has a [Trigger]) with "up to 1", so it is asked at max 0 when nothing qualifies',
  ],
};
