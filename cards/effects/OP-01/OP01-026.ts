import type { CardScript } from '../../src/dsl.ts';

/** OP01-026 Gum-Gum Fire-Fist Pistol Red Hawk. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_026: CardScript = {
  cardId: 'OP01-026',
  textHash: '031007a4c8f7e1',
  verified: {
    source: 'cards/overrides/OP01-026.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle; then K.O. up to 1 of your opponent's Characters with 4000 power or less",
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 4000,
              duration: 'battle',
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 4000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'opponent', pick: { upTo: 1 } },
              amount: -10000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q19: if the K.O. removes the attacker the battle ends without a Damage Step',
    'QA-OP01 Q20: another [Counter] may be activated afterwards',
    'reading: the K.O. is a separate step, so declining the +4000 still allows it',
  ],
};
