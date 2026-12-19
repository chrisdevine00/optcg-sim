/** OP01-003 Monkey.D.Luffy (Leader). */
import { describe, expect, it } from 'vitest';
import { dec, pick, none, V, don } from './helpers.ts';
import { activate, canPick, mk, offeredAb, rested } from './helpers-a09g1.ts';

const ID = 'OP01-003';
const AB = 'activate';
const SHC3 = 'OP02-028'; // Straw Hat Crew, cost 3
const SHC5 = 'OP02-039'; // Straw Hat Crew, cost 5

const start = (chars: (string | object)[] = [rested(SHC3), SHC5, V.c3]) =>
  mk({ leader: ID, characters: chars as string[] }, {});

describe('OP01-003 Monkey.D.Luffy', () => {
  it('(4): sets up to 1 {Straw Hat Crew} Character cost 5 or less as active and gives it +1000 power this turn', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'characters', SHC3)]);
    const c = g.card(g.find('p1', 'characters', SHC3));
    expect(c.rested).toBe(false);
    expect(g.power(g.find('p1', 'characters', SHC3))).toBe(6000);
    expect(don(g, 'p1').rested).toBe(4);
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', SHC3))).toBe(5000);
  });

  it('QA-OP01 Q3 / reading R2: an already active Character may be chosen and still gains +1000', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    pick(g, [g.find('p1', 'characters', SHC5)]);
    expect(g.power(g.find('p1', 'characters', SHC5))).toBe(8000);
  });

  it('only {Supernovas} or {Straw Hat Crew} Characters of cost 5 or less are candidates', () => {
    const g = start([SHC3, V.c3]);
    activate(g, g.leader('p1'), AB);
    expect(canPick(g, g.find('p1', 'characters', SHC3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.leader('p1'))).toBe(false);
  });

  it('"up to 1": may choose nobody (the DON!! stay rested, the ability is spent)', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    none(g);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
    expect(g.power(g.find('p1', 'characters', SHC5))).toBe(7000);
  });

  it('is not offered with fewer than 4 active DON!!', () => {
    const g = mk({ leader: ID, characters: [SHC3], costArea: { active: 3, rested: 0 } });
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);
    expect(dec(g)?.kind).toBe('main');
  });

  it('QA-OP01 Q3: a Character set as active by this effect can attack again', () => {
    const g = start();
    const c = g.find('p1', 'characters', SHC3);
    expect(g.isLegal({ type: 'attack', attacker: c, target: g.leader('p2'), player: 'p1' })).toBe(
      false,
    );
    activate(g, g.leader('p1'), AB);
    pick(g, [c]);
    expect(g.isLegal({ type: 'attack', attacker: c, target: g.leader('p2'), player: 'p1' })).toBe(
      true,
    );
  });
});
