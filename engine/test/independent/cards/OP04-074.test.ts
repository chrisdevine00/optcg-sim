/**
 * OP04-074 Colors Trap (Purple Event, cost 1, {Baroque Works}).
 * "[Counter] DON!! -1 (You may return the specified number of DON!! cards from your field to your
 *  DON!! deck.): Up to 1 of your Leader or Character cards gains +1000 power during this battle.
 *  Then, rest up to 1 of your opponent's Characters with a cost of 4 or less."
 * "[Trigger] Add up to 1 DON!! card from your DON!! deck and set it as active."
 * Scenery: ST04-001 Kaido (my Leader, 5000), ST01-001 Luffy (opponent Leader, 5000), vanilla Characters.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  canCounterWith,
  choose,
  choiceCards,
  choices,
  donOf,
  drive,
  kind,
  settleYes,
  theirs,
  triggerHit,
  useCounter,
  V,
} from './helpers-op04-ind-g4.ts';

const EV = 'OP04-074';

function game(oppChars: string[] = [V.c4], p1: object = {}) {
  const g = theirs(
    { hand: [EV], costArea: { active: 5, rested: 0 }, ...p1 },
    { characters: oppChars },
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  return g;
}

function use(g: ReturnType<typeof game>) {
  useCounter(g, g.find('p1', 'hand', EV), g.leader('p1'));
}

describe('OP04-074 Colors Trap: [Counter] DON!! -1: +1000 this battle, then rest a cost 4 or less Character', () => {
  it('+1000 on the Leader turns a 5000 vs 5000 hit into no damage, and rests the cost 4 Character', () => {
    const g = game();
    expect(kind(g)).toBe('counter');
    expect(canCounterWith(g, g.find('p1', 'hand', EV))).toBe(true);
    use(g);
    drive(g, 'p1', { want: [g.leader('p1'), g.find('p2', 'characters', V.c4)] });
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('pays cost 1 and DON!! -1: 4 DON!! stay on the field, 6 in the DON!! deck', () => {
    const g = game();
    use(g);
    drive(g, 'p1', { want: [g.leader('p1'), g.find('p2', 'characters', V.c4)] });
    const d = donOf(g, 'p1');
    expect(d.deck).toBe(6);
    expect(d.active + d.rested).toBe(4);
  });

  it('the rest target is limited to cost 4 or less: a cost 5 Character is not offered', () => {
    const g = game([V.c4, V.c5, V.c2]);
    use(g);
    drive(g, 'p1', { stopAtTarget: true });
    choose(g, [g.leader('p1')]);
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([V.c2, V.c4].sort());
  });

  it('"up to 1": only one opponent Character is rested', () => {
    const g = game([V.c4, V.c2]);
    use(g);
    drive(g, 'p1', {
      want: [g.leader('p1'), g.find('p2', 'characters', V.c4), g.find('p2', 'characters', V.c2)],
    });
    const rested = g.zone('p2', 'characters').filter((c) => c.rested);
    expect(rested).toHaveLength(1);
  });

  it('the +1000 may go to a Character instead of the Leader', () => {
    const g = game([V.c4], { characters: [V.c3] });
    use(g);
    drive(g, 'p1', { stopAtTarget: true });
    const mine = g.find('p1', 'characters', V.c3);
    expect(choices(g)).toContain(mine);
    drive(g, 'p1', { want: [mine, g.find('p2', 'characters', V.c4)] });
    expect(g.power(mine)).toBe(6000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": may choose nobody to rest, and the +1000 still applies', () => {
    const g = game([V.c4]);
    use(g);
    drive(g, 'p1', { want: [g.leader('p1')] });
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
  });

  it('RL-52: the DON!! -1 may be declined; the Event is spent and nothing happens', () => {
    const g = game();
    const ev = g.find('p1', 'hand', EV);
    const options = g.legal().filter((a) => a.type === 'activate' && a.card === ev);
    g.act(options[0]!);
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: false });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
    expect(donOf(g, 'p1').deck).toBe(5);
  });

  it('+1000 is "during this battle": after the battle the Leader is back to 5000', () => {
    const g = game();
    use(g);
    drive(g, 'p1', { want: [g.leader('p1'), g.find('p2', 'characters', V.c4)] });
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
