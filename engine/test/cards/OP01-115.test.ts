/** OP01-115 Elephant's Marchoo. */
import { describe, expect, it } from 'vitest';
import {
  addMost,
  don,
  endCounter,
  expectDecision,
  game,
  KAIDO,
  none,
  passBlock,
  pick,
  PLAIN_BLUE,
  play,
  PURPLE,
  trash,
  V,
} from './helpers.ts';
import { canPick, dn, mk } from './helpers-op06g3.ts';

const ID = 'OP01-115';
const start = (active = 10) =>
  mk({ hand: [ID], costArea: dn(active) }, { characters: [V.c1, V.c2, V.c3] });
const oppChars = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe("OP01-115 Elephant's Marchoo", () => {
  it('[Main] K.O.s up to 1 opposing Character with a cost of 2 or less, then adds 1 active DON!!', () => {
    const g = start(5);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    addMost(g);
    expect(oppChars(g)).toEqual([V.c1, V.c3]);
    // the Event costs 4 of 5 active DON!!; the added DON!! enters active
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 4, deck: 4 });
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('"up to 1": with nobody K.O.\'d the DON!! is still added ("then" is sequential)', () => {
    const g = start(5);
    play(g, ID);
    none(g);
    addMost(g);
    expect(oppChars(g)).toHaveLength(3);
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 4 });
  });

  it('QA-OP01 Q94: usable with an empty DON!! deck (the K.O. still happens)', () => {
    const g = start(10);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(oppChars(g)).toEqual([V.c2, V.c3]);
    expect(don(g, 'p1').deck).toBe(0);
    expectDecision(g, 'main', 'p1');
  });

  it('[Trigger] activates its [Main] effect: K.O. a cost 2 or less Character, then add active DON!!', () => {
    const g = game(
      { leader: KAIDO, life: [ID, PURPLE], costArea: dn(3) },
      { leader: PLAIN_BLUE, characters: [V.c7, V.c1] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    if (g.legal().some((a) => a.type === 'optional')) g.act({ type: 'optional', accept: false });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p2', 'characters', V.c1)]);
    addMost(g);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7]);
    expect(don(g, 'p1')).toMatchObject({ active: 4, deck: 6 });
    expect(trash(g, 'p1')).toEqual([ID]);
  });
});
