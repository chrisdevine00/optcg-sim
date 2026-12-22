/** P-011 Uta (Leader). */
import { describe, expect, it } from 'vitest';
import { P_011 } from '../../../cards/effects/P/P-011.ts';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { activate, dn, game, none, offeredAb, pick, PLAIN_BLUE, V } from './helpers-st0109g6.ts';
import {
  canPick,
  inert,
  KEYWORD_ONLY,
  pickableCards,
  TRIGGER_ONLY,
  WITH_ON_PLAY,
  WITH_WHEN_ATTACKING,
} from './helpers-w6c1.ts';
import { addPower } from './helpers-a09g4.ts';
import { don } from './helpers.ts';

const ID = 'P-011';
const AB = 'activate';
const start = (chars: string[], active = 3) => {
  const g = game({ leader: ID, characters: chars, costArea: dn(active) }, { leader: PLAIN_BLUE });
  inert(g, WITH_ON_PLAY, TRIGGER_ONLY);
  return g;
};
const go = (g: ReturnType<typeof start>) => activate(g, g.leader('p1'), AB);

describe('P-011 Uta (Leader)', () => {
  it('[Activate: Main] [Once Per Turn] (1): up to 1 of your Characters with no base effect gains +2000 power', () => {
    const g = start([V.c2, WITH_ON_PLAY]);
    go(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1 });
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', WITH_ON_PLAY))).toBe(1000);
  });

  it('Characters with a base effect are not targets', () => {
    const g = start([V.c2, WITH_ON_PLAY, TRIGGER_ONLY]);
    go(g);
    expect(pickableCards(g)).toEqual([V.c2]);
  });

  it('QA-PROMO Q9: a Character with only a [Trigger] and no card text has a base effect (not a target)', () => {
    const g = start([TRIGGER_ONLY, V.c2]);
    go(g);
    expect(canPick(g, g.find('p1', 'characters', TRIGGER_ONLY))).toBe(false);
  });

  it('QA-PROMO Q10: a Character with only a Counter value and no card text is a target', () => {
    // Every vanilla here prints a Counter (V.c2 is Counter +1000) and no text. A keyword-only one
    // has a base effect (owner, OP-02.6, 2026-12-21), so it is not a target.
    const g = start([V.c2, KEYWORD_ONLY]);
    go(g);
    expect(pickableCards(g).sort()).toEqual([V.c2]);
  });

  it('QA-PROMO Q11: a Character already powered by another effect still has no base effect', () => {
    const g = start([V.c2]);
    addPower(g, g.find('p1', 'characters', V.c2), 1000);
    go(g);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(true);
  });

  it('QA-PROMO Q12: negating a Character with a base effect does not make it a target', () => {
    const g = start([V.c2, WITH_WHEN_ATTACKING]);
    g.state = withAbilities(g.state, ID, [
      ...(P_011.abilities as Ability[]),
      {
        id: 'neg',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          {
            do: {
              negate: {
                target: { from: 'characters', owner: 'you', pick: { any: true } },
                duration: 'thisTurn',
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    activate(g, g.leader('p1'), 'neg');
    pick(g, [g.find('p1', 'characters', WITH_WHEN_ATTACKING)]);
    go(g);
    expect(canPick(g, g.find('p1', 'characters', WITH_WHEN_ATTACKING))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(true);
  });

  it('[Once Per Turn]: not offered a second time; the Leader itself is never a target', () => {
    const g = start([V.c2]);
    go(g);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
  });

  it('"up to 1": may choose nobody (the DON!! is still rested); not offered with no active DON!!', () => {
    const g = start([V.c2]);
    go(g);
    none(g);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(4000);
    expect(don(g, 'p1').rested).toBe(1);
    const h = start([V.c2], 0);
    expect(offeredAb(h, h.leader('p1'), AB)).toBe(false);
  });
});
