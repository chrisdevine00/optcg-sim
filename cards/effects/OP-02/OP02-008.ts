import type { CardScript } from '../../src/dsl.ts';

/** OP02-008 Jozu. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_008: CardScript = {
  cardId: 'OP02-008',
  textHash: '06a0d145ae666f',
  verified: {
    source: 'cards/overrides/OP02-008.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'rush',
      label:
        '[DON!! x1] With 2 or less Life cards and a "Whitebeard Pirates" Leader, this Character gains [Rush]',
      kind: 'permanent',
      conditions: [
        { donGiven: 1 },
        { cmp: [{ life: 'you' }, '<=', 2] },
        { leader: { typeIncludes: 'Whitebeard Pirates' } },
      ],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Rush' } }],
    },
  ],
};
