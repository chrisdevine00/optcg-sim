/**
 * OP04-075 Nez-Palm Cannon (Purple Event, cost 3, {Baroque Works}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +6000 power during this battle. Then,
 *  if you have 2 or less Life cards, add up to 1 DON!! card from your DON!! deck and rest it."
 * "[Trigger] Add up to 1 DON!! card from your DON!! deck and set it as active."
 * Scenery: ST04-001 Kaido (my Leader, 5000), ST01-001 Luffy (opponent Leader, 5000), vanilla Characters.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  canCounterWith,
  choices,
  choose,
  donOf,
  drive,
  kind,
  settleYes,
  theirs,
  triggerHit,
  useCounter,
  V,
} from './helpers-op04-ind-g4.ts';

const EV = 'OP04-075';
const DON = { active: 5, rested: 0 };

function game(lifeCount: number, p1: object = {}, p2: object = {}) {
  const g = theirs(
    {
      hand: [EV],
      costArea: DON,
      life: Array.from({ length: lifeCount }, () => V.gordon),
      ...p1,
    },
    p2,
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  return g;
}

function use(g: ReturnType<typeof game>) {
  useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
  drive(g, 'p1', { want: [g.leader('p1')] });
}

describe('OP04-075 Nez-Palm Cannon: [Counter] +6000; with 2 or less Life, add a rested DON!!', () => {
  it('gives +6000 to the Leader, so a 5000 attack no longer hits (11000)', () => {
    const g = game(3);
    expect(canCounterWith(g, g.find('p1', 'hand', EV))).toBe(true);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(11000);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(3);
  });

  it('can boost a Character that is not in the battle', () => {
    const g = game(3, { characters: [V.c3] });
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    drive(g, 'p1', { stopAtTarget: true });
    const c = g.find('p1', 'characters', V.c3);
    expect(choices(g)).toContain(c);
    choose(g, [c]);
    expect(g.power(c)).toBe(11000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with exactly 2 Life: adds 1 DON!! from the DON!! deck, rested', () => {
    const g = game(2);
    use(g);
    settleYes(g, 'p1');
    const d = donOf(g, 'p1');
    expect(d.deck).toBe(4);
    expect(d.rested).toBe(3 + 1); // 3 paid for the Event, plus the added one
    expect(d.active).toBe(2);
  });

  it('with 1 Life the DON!! is added too', () => {
    const g = game(1);
    use(g);
    settleYes(g, 'p1');
    expect(donOf(g, 'p1').deck).toBe(4);
  });

  it('with 3 Life no DON!! is added (the +6000 still applies)', () => {
    const g = game(3);
    use(g);
    settleYes(g, 'p1');
    expect(donOf(g, 'p1').deck).toBe(5);
    expect(g.power(g.leader('p1'))).toBe(11000);
  });

  it('the Life check happens when the effect resolves, before the damage: 3 Life, no DON!! even though damage would make it 2', () => {
    const g = game(3);
    use(g);
    settleYes(g, 'p1');
    expect(donOf(g, 'p1').rested).toBe(3);
  });

  it('the DON!! is added rested, not active', () => {
    const g = game(2);
    use(g);
    settleYes(g, 'p1');
    expect(donOf(g, 'p1').active).toBe(2);
  });

  it('+6000 lasts only during this battle', () => {
    const g = game(3);
    use(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('main');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: adds 1 DON!! from the DON!! deck as active', () => {
    const g = triggerHit(
      { life: [EV, V.gordon, V.gordon, V.gordon], costArea: { active: 3, rested: 0 } },
      {},
    );
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, rested: 0, deck: 6 });
  });
});
