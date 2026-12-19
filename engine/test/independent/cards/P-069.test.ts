/**
 * P-069 Koala (Red Character, cost 1, 1000, Counter +1000, {Revolutionary Army}).
 * "[Activate:Main] [Once Per Turn] Give up to 1 rested DON!! card to your Leader or 1 of your Characters."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  at,
  atMain,
  canActivate,
  chooseNone,
  decision,
  endTurn,
  kind,
  offered,
  pos,
  VN,
  LD,
  activeDon,
  restedDon,
} from './helpers-p2-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const K = 'P-069';
const koala = (g: TestGame) => at(g, 'p1', 'characters', K);

function game(rested: number, active = 10 - rested, extra: Parameters<typeof pos>[0] = {}) {
  return pos(
    { characters: [K, VN.c3], costArea: { active, rested }, ...extra },
    { characters: [VN.c2] },
  );
}

/** Answer the pending decisions: card target as given, DON!! pick (rested class if asked). */
function settle(g: TestGame, target?: string) {
  for (let i = 0; i < 6; i++) {
    const d = decision(g);
    if (!d || d.player !== 'p1' || d.kind === 'main') return;
    if (d.kind === 'choose') {
      const pick = g
        .legal()
        .find(
          (a) =>
            a.type === 'pick' &&
            ((target && a.choice === target) ||
              (typeof a.choice === 'object' &&
                'from' in a.choice &&
                a.choice.from === 'costRested')),
        );
      if (pick) g.act(pick);
      else if (g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
      else return;
    } else if (d.kind === 'optional') act(g, { type: 'optional', accept: true });
    else return;
  }
}

describe('P-069 Koala', () => {
  it('gives 1 rested DON!! to my Leader: Leader has 1 DON!!, rested DON!! down by one', () => {
    const g = game(3);
    activate(g, koala(g));
    settle(g, g.leader('p1'));
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(restedDon(g, 'p1')).toBe(2);
    expect(activeDon(g, 'p1')).toBe(7);
  });

  it('can give it to one of my Characters instead', () => {
    const g = game(3);
    const c3 = at(g, 'p1', 'characters', VN.c3);
    activate(g, koala(g));
    settle(g, c3);
    expect(g.card(c3).don).toBe(1);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(g.power(c3)).toBe(6000);
  });

  it('may give it to Koala herself (she is one of my Characters)', () => {
    const g = game(2);
    activate(g, koala(g));
    settle(g, koala(g));
    expect(g.card(koala(g)).don).toBe(1);
  });

  it('only my Leader and my Characters are offered, never the opponent\u2019s', () => {
    const g = game(2);
    activate(g, koala(g));
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([LD.luffy, K, VN.c3].sort());
  });

  it('"up to 1": choosing nothing gives no DON!!', () => {
    const g = game(3);
    activate(g, koala(g));
    chooseNone(g);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(restedDon(g, 'p1')).toBe(3);
  });

  it('"up to 1": exactly 1 DON!! moves even with many rested DON!!', () => {
    const g = game(6);
    activate(g, koala(g));
    settle(g, g.leader('p1'));
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(restedDon(g, 'p1')).toBe(5);
  });

  it('[Once Per Turn]: not again in the same turn', () => {
    const g = game(4);
    activate(g, koala(g));
    settle(g, g.leader('p1'));
    expect(atMain(g, 'p1')).toBe(true);
    expect(canActivate(g, koala(g))).toBe(false);
  });

  it('it is available again in my next turn', () => {
    const g = game(4);
    activate(g, koala(g));
    settle(g, g.leader('p1'));
    endTurn(g);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(canActivate(g, koala(g))).toBe(true);
  });

  it('only rested DON!! can be given: with all DON!! active nothing is given', () => {
    const g = game(0, 10);
    if (canActivate(g, koala(g))) {
      activate(g, koala(g));
      if (kind(g) === 'choose') {
        const pick = g.legal().find((a) => a.type === 'pick');
        if (pick) g.act(pick);
        else chooseNone(g);
      }
    }
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(g.card(at(g, 'p1', 'characters', VN.c3)).don).toBe(0);
    expect(g.card(koala(g)).don).toBe(0);
    expect(activeDon(g, 'p1')).toBe(10);
  });

  it('the given DON!! adds +1000 to the Leader in my turn', () => {
    const g = game(3);
    activate(g, koala(g));
    settle(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(6000);
  });
});
