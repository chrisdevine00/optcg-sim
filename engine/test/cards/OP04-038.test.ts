/** OP04-038 The Weak Do Not Have the Right to Choose How They Die!!!. */
import { describe, expect, it } from 'vitest';
import {
  at,
  canPick,
  counterStep,
  dec,
  don,
  endCounter,
  mk,
  none,
  option,
  pick,
  play,
  rested,
  takeDamage,
  trash,
  triggerGame,
  useCounter,
  V,
  type Chars,
} from './helpers-op04g2.ts';

const ID = 'OP04-038';

describe('OP04-038 The Weak Do Not Have the Right to Choose How They Die!!!', () => {
  const main = (p2chars: Chars) => mk({ hand: [ID] }, { characters: p2chars });

  it('[Main]: rests a Leader or Character, then K.O.s a rested Character with a cost of 6 or less', () => {
    const g = main([V.c3, rested(V.c6), rested(V.c7)]);
    play(g, ID);
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    expect(g.card(at(g, 'p2', 'characters', V.c3)).rested).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c6))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c7))).toBe(false); // cost 7
    pick(g, [at(g, 'p2', 'characters', V.c6)]);
    expect(trash(g, 'p2')).toEqual([V.c6]);
  });

  it('Q29: the Character just rested may be the one K.O.d', () => {
    const g = main([V.c4]);
    play(g, ID);
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    pick(g, [at(g, 'p2', 'characters', V.c4)]);
    expect(trash(g, 'p2')).toEqual([V.c4]);
  });

  it('the Leader may be rested (and is never K.O.d)', () => {
    const g = main([rested(V.c2)]);
    play(g, ID);
    pick(g, [g.leader('p2')]);
    expect(g.card(g.leader('p2')).rested).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [at(g, 'p2', 'characters', V.c2)]);
    expect(trash(g, 'p2')).toEqual([V.c2]);
  });

  it('"up to 1": the rest may be skipped; the K.O. is still asked for an already rested Character', () => {
    const g = main([rested(V.c5)]);
    play(g, ID);
    none(g);
    expect(canPick(g, at(g, 'p2', 'characters', V.c5))).toBe(true);
    none(g);
    expect(trash(g, 'p2')).toEqual([]);
  });

  it('[Counter]: rests and K.O.s the attacker (rested when it attacks, cost 6 or less)', () => {
    const g = counterStep(
      { leader: 'ST03-001', hand: [ID], costArea: { active: 5, rested: 0 } },
      { characters: [V.c2] },
      V.c6,
    );
    useCounter(g, ID, 'main');
    none(g); // rest nothing
    pick(g, [g.find('p2', 'characters', V.c6)]);
    if (dec(g)?.kind === 'counter') endCounter(g);
    takeDamage(g);
    expect(g.life('p1')).toBe(3);
    expect(trash(g, 'p2')).toEqual([V.c6]);
  });

  it('[Trigger]: sets up to 5 of your DON!! cards as active', () => {
    const g = triggerGame(ID, { costArea: { active: 0, rested: 8 } });
    g.act({ type: 'trigger', activate: true });
    option(g, '5');
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 3 });
  });
});
