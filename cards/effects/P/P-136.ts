import type { CardScript } from '../../src/dsl.ts';

/** P-136 Usopp. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_136: CardScript = {
  cardId: 'P-136',
  textHash: '0bb83737b82054',
  verified: {
    source: 'cards/overrides/P-136.json (official Japanese card list, read by hand 2026-12-21)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'give-don',
      label:
        'You may rest this Character: give up to 1 rested DON!! card to your {Straw Hat Crew} Leader or 1 of your {Straw Hat Crew} Characters',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [
        {
          do: {
            giveDon: {
              n: 1,
              state: 'rested',
              to: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: { type: 'Straw Hat Crew' },
                pick: { exactly: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "reading (source): the Japanese official text, not optcgapi's: the cost is resting Usopp and the type is {Straw Hat Crew}; no Once Per Turn (it is spent by resting)",
  ],
};
