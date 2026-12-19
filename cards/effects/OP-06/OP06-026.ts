import type { CardScript } from '../../src/dsl.ts';

/** OP06-026 Koushirou. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_026: CardScript = {
  cardId: 'OP06-026',
  textHash: '02d9e87db96309',
  verified: {
    source: 'cards/overrides/OP06-026.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Set up to 1 of your <Slash> Characters with a cost of 4 or less as active; then you cannot attack a Leader this turn',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            setActive: {
              from: 'characters',
              owner: 'you',
              filter: { all: [{ attribute: 'Slash' }, { cost: { lte: 4 } }] },
              pick: { upTo: 1 },
            },
          },
        },
        {
          do: {
            restrict: {
              target: 'you',
              what: { cannotAttackTarget: { category: ['Leader'] } },
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP06 Q12: none of your Leader or Characters may attack the Leader that turn, the one set active included (a restriction on the player, OP-06 wave G3)',
    'QA-OP06 Q13: usable after you have already attacked the Leader',
    'reading: the restriction applies even when no Character was set active ("Then," with nothing conditional)',
  ],
};
