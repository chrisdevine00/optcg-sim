/** OP05-031 Buffalo. */
import { describe, expect, it } from 'vitest';
import {
  at,
  attackLeader,
  canPick,
  dec,
  finishBattle,
  isRested,
  mk,
  none,
  pick,
  pickIf,
  rested,
  V,
} from './helpers-op05g2.ts';

const ID = 'OP05-031';

describe('OP05-031 Buffalo', () => {
  it('[When Attacking] [Once Per Turn]: with 2 or more rested Characters, sets up to 1 rested cost-1 Character as active', () => {
    const g = mk({ characters: [ID, rested(V.c1), rested(V.c2)] });
    attackLeader(g, at(g, 'p1', 'characters', ID));
    expect(canPick(g, at(g, 'p1', 'characters', V.c1))).toBe(true);
    expect(canPick(g, at(g, 'p1', 'characters', V.c2))).toBe(false); // cost 2
    pick(g, [at(g, 'p1', 'characters', V.c1)]);
    expect(isRested(g, at(g, 'p1', 'characters', V.c1))).toBe(false);
    expect(isRested(g, at(g, 'p1', 'characters', V.c2))).toBe(true);
  });

  it('Q16: the attacking Buffalo (rested by attacking) counts: Buffalo + 1 other rested Character is 2', () => {
    const g = mk({ characters: [ID, rested(V.c1)] });
    attackLeader(g, at(g, 'p1', 'characters', ID));
    pick(g, [at(g, 'p1', 'characters', V.c1)]);
    expect(isRested(g, at(g, 'p1', 'characters', V.c1))).toBe(false);
  });

  it('fewer than 2 rested Characters (Buffalo alone): nothing happens and no pick is asked', () => {
    const g = mk({ characters: [ID, V.c1] });
    attackLeader(g, at(g, 'p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
  });

  it('with 2 rested Characters but none of cost 1, nothing is set active', () => {
    const g = mk({ characters: [ID, rested(V.c2)] });
    attackLeader(g, at(g, 'p1', 'characters', ID));
    pickIf(g, []);
    if (dec(g)?.kind === 'choose') none(g);
    finishBattle(g);
    expect(isRested(g, at(g, 'p1', 'characters', V.c2))).toBe(true);
  });

  it('"up to 1": only one of two rested cost-1 Characters is set active, and it may be skipped', () => {
    const g = mk({ characters: [ID, rested(V.c1), rested('OP02-060')] });
    attackLeader(g, at(g, 'p1', 'characters', ID));
    pick(g, [at(g, 'p1', 'characters', V.c1)]);
    expect(isRested(g, at(g, 'p1', 'characters', V.c1))).toBe(false);
    expect(isRested(g, at(g, 'p1', 'characters', 'OP02-060'))).toBe(true);

    const h = mk({ characters: [ID, rested(V.c1)] });
    attackLeader(h, at(h, 'p1', 'characters', ID));
    none(h);
    expect(isRested(h, at(h, 'p1', 'characters', V.c1))).toBe(true);
  });

  it("must not fire when Buffalo is not attacking (the opponent's attack)", () => {
    const g = mk(
      { characters: [ID, rested(V.c1), rested(V.c2)] },
      { characters: [V.c4] },
      {
        turn: 4,
        activePlayer: 'p2',
      },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    expect(dec(g)?.kind).toBe('block');
    expect(isRested(g, at(g, 'p1', 'characters', V.c1))).toBe(true);
  });
});
