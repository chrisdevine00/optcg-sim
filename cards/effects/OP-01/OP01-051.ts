import type { CardScript } from '../../src/dsl.ts';

/** OP01-051 Eustass"Captain"Kid. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_051: CardScript = {
  cardId: 'OP01-051',
  textHash: '1e17c14a15fad5',
  verified: {
    source: 'cards/overrides/OP01-051.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'attack-lock',
      label:
        '[DON!! x1][Opponent\'s Turn] If this Character is rested, your opponent cannot attack any card other than the Character [Eustass"Captain"Kid]',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }, { opponentsTurn: true }, { self: { state: 'rested' } }],
      apply: [
        {
          lockAttackTarget: {
            attacker: 'opponent',
            only: { from: 'characters', owner: 'you', filter: { name: 'Eustass"Captain"Kid' } },
          },
        },
      ],
    },
    {
      id: 'activate',
      label:
        '[Activate: Main][Once Per Turn] You may rest this Character: play up to 1 Character card with a cost of 3 or less from your hand',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ restSelf: true }],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: { all: [{ category: ['Character'] }, { cost: { lte: 3 } }] },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q34: the rest cost can be paid the turn it is played',
    'QA-OP01 Q35: with 2 [Eustass"Captain"Kid] on the field the opponent may attack either',
    'QA-OP01 Q36: usable with no Character of cost 3 or less in hand (the cost is paid, nothing is played)',
    'reading R22: read at each attack declaration (as P-067); it also stops attacks on your Leader',
  ],
};
