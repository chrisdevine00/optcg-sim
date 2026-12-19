/**
 * OP04-076 Weakness...Is an Unforgivable Sin. (Purple Event, cost 1, {Baroque Works}{The Seven Warlords
 * of the Sea}).
 * "[Counter] DON!! -1 (You may return the specified number of DON!! cards from your field to your
 *  DON!! deck.): Up to 1 of your Leader or Character cards gains +1000 power during this turn."
 * "[Trigger] Add up to 1 DON!! card from your DON!! deck and set it as active."
 * Scenery: ST04-001 Kaido (my Leader, 5000), ST01-001 Luffy (opponent Leader, 5000), vanilla Characters.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, endTurn, passBlock, passCounter } from '../helpers.ts';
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

const EV = 'OP04-076';

function game(p1: object = {}, p2: object = {}) {
  const g = theirs({ hand: [EV], costArea: { active: 5, rested: 0 }, ...p1 }, p2);
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  return g;
}

function use(g: ReturnType<typeof game>, target = g.leader('p1')) {
  useCounter(g, g.find('p1', 'hand', EV), target);
  drive(g, 'p1', { want: [target] });
}

describe('OP04-076 Weakness...Is an Unforgivable Sin.: [Counter] DON!! -1: +1000 during this turn', () => {
  it('gives the Leader +1000 so a 5000 attack no longer hits', () => {
    const g = game();
    expect(canCounterWith(g, g.find('p1', 'hand', EV))).toBe(true);
    use(g);
    expect(g.power(g.leader('p1'))).toBe(6000);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('"during this turn": the +1000 is still there after the battle ends', () => {
    const g = game();
    use(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('main');
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('the +1000 ended with the turn: my own next turn starts at 5000', () => {
    const g = game();
    use(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('a Character may be boosted instead; the Leader is unchanged', () => {
    const g = game({ characters: [V.c3] });
    const c = g.find('p1', 'characters', V.c3);
    useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
    drive(g, 'p1', { stopAtTarget: true });
    expect(choices(g)).toContain(c);
    choose(g, [c]);
    expect(g.power(c)).toBe(6000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('pays cost 1 and DON!! -1: 4 DON!! stay on the field and 6 are in the DON!! deck', () => {
    const g = game();
    use(g);
    const d = donOf(g, 'p1');
    expect(d.deck).toBe(6);
    expect(d.active + d.rested).toBe(4);
  });

  it('RL-52: the DON!! -1 may be declined; the Event is spent and the Leader gets nothing', () => {
    const g = game();
    const ev = g.find('p1', 'hand', EV);
    g.act(g.legal().filter((a) => a.type === 'activate' && a.card === ev)[0]!);
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: false });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(donOf(g, 'p1').deck).toBe(5);
  });

  it('two uses stack: another copy gives +2000 in total', () => {
    const g = game({ hand: [EV, EV] });
    const copies = g.zone('p1', 'hand').map((c) => c.instance);
    useCounter(g, copies[0]!, g.leader('p1'));
    drive(g, 'p1', { want: [g.leader('p1')] });
    useCounter(g, copies[1]!, g.leader('p1'));
    drive(g, 'p1', { want: [g.leader('p1')] });
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('boosting the attacked Character saves it: 5000 + 1000 beats the 5000 attacker', () => {
    const g = theirs(
      {
        hand: [EV],
        characters: [{ card: V.c3, rested: true }],
        costArea: { active: 5, rested: 0 },
      },
      {},
    );
    attack(g, g.leader('p2'), g.find('p1', 'characters', V.c3));
    passBlock(g);
    use(g, g.find('p1', 'characters', V.c3));
    passCounter(g);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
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
