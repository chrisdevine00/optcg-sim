import type { CardScript } from '../../src/dsl.ts';

/** OP05-002 Belo Betty. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_002: CardScript = {
  cardId: 'OP05-002',
  textHash: '1faf41a180dada',
  verified: {
    source: 'cards/overrides/OP05-002.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may trash 1 {Revolutionary Army} card from your hand: up to 3 of your {Revolutionary Army} Characters or Characters with a [Trigger] gain +3000 power this turn',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: { exactly: 1 },
            filter: { type: 'Revolutionary Army' },
          },
        },
      ],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: { any: [{ type: 'Revolutionary Army' }, { hasTrigger: true }] },
                pick: { upTo: 3 },
              },
              amount: 3000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'Reading: "Characters with a [Trigger]" is a printed [Trigger] read through negation (QA-OP05 Q48); a Character with both qualifies once; the Leader is never a target (Q3); 0 to 3 are chosen',
  ],
};
