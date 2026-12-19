import type { CardScript } from '../../src/dsl.ts';

/** OP02-085 Magellan. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_085: CardScript = {
  cardId: 'OP02-085',
  textHash: '16217ecd368fb5',
  verified: {
    source:
      'cards/overrides/OP02-085.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: 'DON!! -1: your opponent returns 1 DON!! from their field to their DON!! deck',
      cost: [{ donMinus: 1 }],
      effect: [{ do: { returnDon: { n: 1, player: 'opponent' } } }],
    },
    {
      id: 'on-ko',
      kind: 'auto',
      when: ['onKO'],
      conditions: [{ opponentsTurn: true }],
      label:
        "Opponent's Turn: when this Character is K.O.'d, your opponent returns 2 DON!! from their field to their DON!! deck",
      effect: [{ do: { returnDon: { n: 2, player: 'opponent' } } }],
    },
  ],
  rulings: [
    'QA-OP02 Q60: a DON!! given to a Leader or Character may be returned',
    'QA-OP02 Q61: the opponent chooses which DON!! to return',
    "reading (audit R14): [Opponent's Turn] K.O. by any cause, battle included, resolves from the trash as an [On K.O.]; the opponent returns as many as they have, up to 2",
  ],
};
