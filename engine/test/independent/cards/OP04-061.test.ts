/**
 * OP04-061 Tom (Purple Character, cost 3, 4000, Counter +1000, {Fish-Man}/{Water Seven}).
 * "[Activate:Main] You may trash this Character: If your Leader has the [Water Seven] type, add up to
 * 1 DON!! card from your DON!! deck and rest it."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  accept,
  act,
  activate,
  canActivate,
  charIds,
  decline,
  donOf,
  LD,
  mine,
  trashIds,
  drive,
  takeMost,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-061';
const go = (leader: string = LD.waterSeven, me: object = { card: ME }, active = 5) =>
  mine({ characters: [me as never], costArea: { active, rested: 0 } }, {}, leader);

describe('OP04-061 Tom', () => {
  it('Water Seven Leader: trash Tom, add 1 DON!! from the DON!! deck, rested', () => {
    const g = go();
    activate(g, g.find('p1', 'characters', ME));
    takeMost(g);
    drive(g);
    expect(trashIds(g)).toEqual([ME]);
    expect(charIds(g)).toEqual([]);
    const d = donOf(g, 'p1');
    expect(d.rested).toBe(1);
    expect(d.active).toBe(5);
    expect(d.deck).toBe(4);
  });

  it('the added DON!! is rested, not active (it cannot pay a cost this turn)', () => {
    const g = go();
    activate(g, g.find('p1', 'characters', ME));
    takeMost(g);
    drive(g);
    expect(donOf(g, 'p1').active).toBe(5);
  });

  it('Leader without the [Water Seven] type: Tom is trashed (cost) but no DON!! is added', () => {
    const g = go(LD.akpPurple);
    activate(g, g.find('p1', 'characters', ME));
    takeMost(g);
    drive(g);
    expect(trashIds(g)).toEqual([ME]);
    const d = donOf(g, 'p1');
    expect(d.rested).toBe(0);
    expect(d.deck).toBe(5);
  });

  it('"You may": declining the trash cost keeps Tom and adds nothing', () => {
    const g = go();
    const c = g.find('p1', 'characters', ME);
    const [ability] = abilities(g, c);
    act(g, { type: 'activate', card: c, ability: ability! });
    if (g.legal().some((a) => a.type === 'optional')) {
      decline(g);
      expect(charIds(g)).toEqual([ME]);
      expect(donOf(g, 'p1').deck).toBe(5);
    } else {
      // no question: the activation itself was the choice to pay
      expect(trashIds(g)).toEqual([ME]);
    }
    void accept;
  });

  it('DON!! deck empty: Tom is still trashed, nothing can be added', () => {
    // 10 DON!! on the field leaves the DON!! deck empty
    const g = go(LD.waterSeven, { card: ME }, 10);
    activate(g, g.find('p1', 'characters', ME));
    takeMost(g);
    drive(g);
    expect(trashIds(g)).toEqual([ME]);
    const d = donOf(g, 'p1');
    expect(d.active + d.rested).toBe(10);
    expect(d.deck).toBe(0);
  });

  it('adds only 1 DON!! ("up to 1")', () => {
    const g = go();
    activate(g, g.find('p1', 'characters', ME));
    takeMost(g);
    drive(g);
    expect(donOf(g, 'p1').deck).toBe(4);
  });

  it('can be activated the turn it was played (trashing is not resting)', () => {
    const g = go(LD.waterSeven, { card: ME, playedThisTurn: true });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(true);
  });

  it('with Tom rested it can still be activated (the cost is trashing, not resting)', () => {
    const g = go(LD.waterSeven, { card: ME, rested: true });
    expect(canActivate(g, g.find('p1', 'characters', ME))).toBe(true);
  });
});
