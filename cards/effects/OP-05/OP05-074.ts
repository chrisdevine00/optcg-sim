import type { CardScript } from '../../src/dsl.ts';

/** OP05-074 Eustass"Captain"Kid. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_074: CardScript = {
  cardId: 'OP05-074',
  textHash: '1d880737e27feb',
  verified: {
    source: 'cards/overrides/OP05-074.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'don-returned',
      label:
        '[Your Turn] [Once Per Turn] When a DON!! card on your field is returned to your DON!! deck, add up to 1 DON!! card and set it as active',
      kind: 'auto',
      when: [{ event: 'donReturned', owner: 'you' }],
      oncePerTurn: true,
      conditions: [{ yourTurn: true }],
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
  ],
  rulings: [
    "As OP08-067: any return of your DON!! to the DON!! deck on your turn counts (a DON!! -N cost, your effect or the opponent's), once per turn",
  ],
};
