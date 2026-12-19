/**
 * OP04-073 Mr.13 & Ms.Friday (Purple Character, cost 3, 1000, Counter +2000, {Animal}{Baroque Works}).
 * "[Activate:Main] You may trash this Character and 1 of your Characters with a type including
 *  "Baroque Works": Add up to 1 DON!! card from your DON!! deck and set it as active."
 * "[Trigger] Play this card."
 * Scenery: ST38-014 Mr.9 (Baroque Works, cost 4), OP01-023 Marco (not Baroque Works), ST01-001 Luffy.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  abilities,
  canActivate,
  chars,
  choiceCards,
  donOf,
  drive,
  kind,
  mine,
  accept,
  theirs,
  trash,
  triggerHit,
  V,
  X,
  canCounterWith,
  useCounter,
} from './helpers-op04-ind-g4.ts';

const ME = 'OP04-073';
const DON5 = { active: 5, rested: 0 };

function start(others: string[], p1: object = {}) {
  const g = mine({ characters: [ME, ...others], costArea: DON5, ...p1 });
  return g;
}

function use(g: ReturnType<typeof start>, want: string[] = []) {
  const me = g.find('p1', 'characters', ME);
  act(g, { type: 'activate', card: me, ability: abilities(g, me)[0]! });
  drive(g, 'p1', { want });
}

describe('OP04-073 Mr.13 & Ms.Friday: [Activate:Main] trash this and a Baroque Works Character: add 1 DON!! active', () => {
  it('trashes itself and the chosen Baroque Works Character, then adds 1 DON!! from the deck as active', () => {
    const g = start([X.mr9]);
    use(g, [g.find('p1', 'characters', X.mr9)]);
    expect(chars(g)).toEqual([]);
    expect(trash(g).sort()).toEqual([ME, X.mr9].sort());
    expect(donOf(g, 'p1')).toMatchObject({ active: 6, rested: 0, deck: 4 });
  });

  it('is available on the turn it is played (no [Activate:Main] summoning restriction in the text)', () => {
    const g = mine({
      characters: [{ card: ME, playedThisTurn: true }, X.mr9],
      costArea: DON5,
    });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(true);
  });

  it('a Character without "Baroque Works" in its type cannot pay: not offered with only Marco', () => {
    const g = start([V.c3]);
    const me = g.find('p1', 'characters', ME);
    if (canActivate(g, me)) {
      use(g);
    }
    expect(chars(g).sort()).toEqual([ME, V.c3].sort());
    expect(donOf(g, 'p1').deck).toBe(5);
  });

  it('alone on the field: the second Character cannot be found, so nothing happens', () => {
    const g = start([]);
    const me = g.find('p1', 'characters', ME);
    if (canActivate(g, me)) use(g);
    expect(chars(g)).toEqual([ME]);
    expect(donOf(g, 'p1').deck).toBe(5);
  });

  it('only Baroque Works Characters are offered for the second trash', () => {
    const g = start([V.c3, X.mr9, X.mr9]);
    const me = g.find('p1', 'characters', ME);
    act(g, { type: 'activate', card: me, ability: abilities(g, me)[0]! });
    if (kind(g) === 'optional') accept(g);
    expect(choiceCards(g)).toEqual([X.mr9, X.mr9]);
  });

  it('two copies of Mr.13 & Ms.Friday can pay for each other', () => {
    const g = start([ME]);
    use(g);
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([ME, ME]);
    expect(donOf(g, 'p1').active).toBe(6);
  });

  it('"up to 1": adding 0 DON!! still pays the cost (both Characters are trashed)', () => {
    const g = start([X.mr9]);
    const me = g.find('p1', 'characters', ME);
    act(g, { type: 'activate', card: me, ability: abilities(g, me)[0]! });
    drive(g, 'p1', { option: 'None' });
    expect(donOf(g, 'p1')).toMatchObject({ active: 5, deck: 5 });
    expect(chars(g)).toEqual([]);
  });

  it('the added DON!! is active, not rested', () => {
    const g = start([X.mr9], { costArea: { active: 3, rested: 2 } });
    use(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, rested: 2 });
  });

  it('with an empty DON!! deck the cost can still be paid and nothing is added', () => {
    const g = start([X.mr9], { costArea: { active: 10, rested: 0 } });
    const before = donOf(g, 'p1').active;
    use(g);
    expect(donOf(g, 'p1').active).toBe(before);
    expect(chars(g)).toEqual([]);
  });

  it('[Trigger]: activating it from Life plays this card', () => {
    const g = triggerHit({ life: [ME, V.gordon, V.gordon, V.gordon] }, {});
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g)).toEqual([ME]);
    expect(g.life('p1')).toBe(3);
  });

  it('Character Counter +2000: counters an attack on the Leader', () => {
    const g = theirs({ hand: [ME] }, { characters: [V.c3] });
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    passBlock(g);
    expect(canCounterWith(g, g.find('p1', 'hand', ME))).toBe(true);
    useCounter(g, g.find('p1', 'hand', ME), g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
  });
});
