import type { CardScript } from '../../src/dsl.ts';

/** OP01-040 Kin'emon. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_040: CardScript = {
  cardId: 'OP01-040',
  textHash: '0802e6c344afd5',
  verified: {
    source: 'cards/overrides/OP01-040.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] If your Leader is [Kouzuki Oden], play up to 1 {The Akazaya Nine} Character card with a cost of 3 or less from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { leader: { name: 'Kouzuki Oden' } },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: 'hand',
                    owner: 'you',
                    filter: {
                      all: [
                        { category: ['Character'] },
                        { type: 'The Akazaya Nine' },
                        { cost: { lte: 3 } },
                      ],
                    },
                    pick: { upTo: 1 },
                  },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'when-attacking',
      label:
        '[DON!! x1][When Attacking][Once Per Turn] Set up to 1 of your {The Akazaya Nine} Characters with a cost of 3 or less as active',
      kind: 'auto',
      when: ['whenAttacking'],
      oncePerTurn: true,
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            setActive: {
              from: 'characters',
              owner: 'you',
              filter: { all: [{ type: 'The Akazaya Nine' }, { cost: { lte: 3 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP01 Q26: playable with another Leader; the [On Play] then does nothing'],
};
