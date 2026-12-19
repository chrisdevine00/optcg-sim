import type { CardScript } from '../../src/dsl.ts';

/** OP02-070 New Kama Land. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_070: CardScript = {
  cardId: 'OP02-070',
  textHash: '0cfd0df217757e',
  verified: {
    source:
      'cards/overrides/OP02-070.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      label:
        '[Activate: Main] You may rest this Stage: if your Leader is [Emporio.Ivankov], draw 1 card and trash 1 card from your hand; then trash up to 3 cards from your hand',
      cost: [{ restSelf: true }],
      effect: [
        {
          if: { leader: { name: 'Emporio.Ivankov' } },
          then: [
            { do: { draw: 1 } },
            { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
            { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { upTo: 3 } } } },
          ],
        },
      ],
    },
  ],
};
