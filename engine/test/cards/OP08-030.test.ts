/** OP08-030 Pedro. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, option, V } from './helpers.ts';
import { canPick, choose, kind, RED, rested } from './helpers-op08g2.ts';
import { canBlockWith, koedInBattle } from './helpers-op15g2.ts';
import { p2AttackBoard } from './helpers-rgl-penel.ts';
import { don } from './helpers.ts';

const ID = 'OP08-030';
const modeOf = (g: ReturnType<typeof koed>, n: number) =>
  expectDecision(g, 'choose', 'p1').options![n]!.id;
// p2 (turn 4) attacks the rested Pedro with a 9000 Character and K.O.s him; p1 then has [On K.O.].
const koed = (p2: Parameters<typeof koedInBattle>[2] = {}) =>
  koedInBattle(ID, { leader: RED, costArea: { active: 0, rested: 0 } }, p2);

describe('OP08-030 Pedro', () => {
  it('has [Blocker] (a block is offered against an attack on the Leader)', () => {
    const g = p2AttackBoard({ leader: RED, characters: [ID] });
    if (g.legal().some((a) => a.type === 'optional')) g.act({ type: 'optional', accept: false });
    expect(canBlockWith(g, g.find('p1', 'characters', ID))).toBe(true);
  });

  it('[On K.O.] choose one: rest up to 1 of your opponent DON!!', () => {
    const g = koed({ costArea: { active: 4, rested: 0 } });
    expectDecision(g, 'choose', 'p1');
    option(g, modeOf(g, 0));
    const donPick = g
      .legal()
      .find((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice);
    expect(donPick).toBeDefined();
    g.act(donPick!);
    expect(don(g, 'p2')).toMatchObject({ active: 3, rested: 1 });
  });

  it('[On K.O.] choose one: K.O. up to 1 opposing rested Character with cost 6 or less', () => {
    const g = koed({ characters: [rested(V.c6), rested(V.c7), V.c3] });
    option(g, modeOf(g, 1));
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false); // cost 7 (also the attacker)
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false); // active
    choose(g, g.find('p2', 'characters', V.c6));
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c6]);
  });

  it('"up to 1": a mode may be chosen and nothing picked', () => {
    const g = koed({ costArea: { active: 2, rested: 0 } });
    option(g, modeOf(g, 0));
    if (kind(g) === 'choose') none(g);
    expect(dec(g)?.kind).not.toBe('choose');
    expect(don(g, 'p2')).toMatchObject({ active: 2, rested: 0 });
  });
});
