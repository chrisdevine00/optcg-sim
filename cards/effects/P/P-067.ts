import type { CardScript } from '../../src/dsl.ts';

/** P-067 Eustass"Captain"Kid. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_067: CardScript = {
  cardId: 'P-067',
  textHash: '086df3b74434a6',
  verified: {
    source: 'cards/overrides/P-067.json (card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'attack-lock',
      label:
        'If this Character is rested, your opponent can attack only the Character [Eustass"Captain"Kid]',
      kind: 'permanent',
      conditions: [
        {
          self: {
            state: 'rested',
          },
        },
      ],
      apply: [
        {
          lockAttackTarget: {
            attacker: 'opponent',
            only: {
              from: 'characters',
              owner: 'you',
              filter: {
                name: 'Eustass"Captain"Kid',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP17 Q17: with a rested [Captain John] (OP17-044) as well, the opponent may attack either of them',
    'reading (OP01-051 wording): any of your Characters with the name counts, this one included; the Leader cannot be attacked while the lock holds; read continuously, both turns',
  ],
};
