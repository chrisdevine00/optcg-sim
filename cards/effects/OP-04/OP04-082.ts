import type { CardScript } from '../../src/dsl.ts';

/** OP04-082 Kyros. */
export const OP04_082: CardScript = {
  cardId: 'OP04-082',
  textHash: '1ca209296cf14b',
  verified: {
    source: 'cards/overrides/OP04-082.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'shield',
      label:
        "If this Character would be K.O.'d, you may rest your Leader or 1 [Corrida Coliseum] instead",
      kind: 'replacement',
      replaces: { ko: { from: 'characters', owner: 'you', filter: { isSelf: true } } },
      optional: true,
      instead: [
        {
          rest: {
            from: ['leader', 'stage'],
            owner: 'you',
            filter: { any: [{ category: ['Leader'] }, { name: 'Corrida Coliseum' }] },
            pick: { exactly: 1 },
          },
        },
      ],
    },
    {
      id: 'on-play',
      label:
        "If your Leader is [Rebecca], K.O. up to 1 of your opponent's Characters with a cost of 1 or less; then trash 1 card from the top of your deck",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { leader: { name: 'Rebecca' } },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { cost: { lte: 1 } },
                  pick: { upTo: 1 },
                },
              },
            },
            { do: { mill: { player: 'you', n: 1 } } },
          ],
        },
      ],
    },
  ],
  rulings: [
    'Reading R20: any K.O. cause (battle included), no Once Per Turn; an active Leader or an active [Corrida Coliseum] is rested instead',
    'QA-OP04 Q49: the mill is mandatory once the condition holds (Reading R21 style)',
  ],
};
