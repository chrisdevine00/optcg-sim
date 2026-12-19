/**
 * OP06-096 ...Nothing...at All!!! (Black Event, cost 3, {Straw Hat Crew}).
 * Text: "[Counter] You may add 1 card from the top of your Life cards to your hand.: Your Characters with a cost of
 * 7 or less cannot be K.O.'d in battle during this turn.
 * [Trigger] Activate this card's [Counter] effect."
 * Rules: "You may A: B" - B only happens if A is paid; "in battle" means battle K.O. only; "during this turn".
 */
import { describe, expect, it } from 'vitest';
import { act, attack } from '../helpers.ts';
import {
  C,
  EV,
  mine,
  theirs,
  zone,
  counterEvent,
  canCounter,
  kind,
  drive,
  hitAndTrigger,
  blockStep,
  counterStep,
} from './helpers-op06-ind-g4.ts';

const NAT = 'OP06-096';
const LIFE = [C.c1, C.c2, C.c3, C.c4];

/** p1 defends with a rested Marco (5000, cost 3); p2 attacks it with Thatch (8000). */
function game(p1: Parameters<typeof theirs>[0] = {}, p2: Parameters<typeof theirs>[1] = {}) {
  return theirs(
    { hand: [NAT], characters: [{ card: C.c3, rested: true }], life: LIFE, ...p1 },
    { characters: [C.c6], ...p2 },
  );
}
function attackMarco(g: ReturnType<typeof game>, atk: string = C.c6, target: string = C.c3) {
  attack(g, g.find('p2', 'characters', atk), g.find('p1', 'characters', target));
  blockStep(g);
}

describe('OP06-096 ...Nothing...at All!!!: pay 1 Life to protect cost-7-or-less Characters from battle K.O.', () => {
  it('paying the Life: the attacked Character survives, 1 Life goes to the hand', () => {
    const g = game();
    attackMarco(g);
    expect(kind(g)).toBe('counter');
    counterEvent(g, g.find('p1', 'hand', NAT), { use: [true] });
    act(g, { type: 'endCounter' });
    expect(zone(g, 'p1', 'characters')).toEqual([C.c3]);
    expect(g.life('p1')).toBe(3);
    expect(zone(g, 'p1', 'hand')).toEqual([C.c1]); // the top Life card
    expect(zone(g, 'p1', 'trash')).toEqual([NAT]);
  });

  it("declining to pay: the effect is not applied and the Character is K.O.'d", () => {
    const g = game();
    attackMarco(g);
    counterEvent(g, g.find('p1', 'hand', NAT), { use: [false] });
    act(g, { type: 'endCounter' });
    expect(zone(g, 'p1', 'characters')).toEqual([]);
    expect(g.life('p1')).toBe(4);
  });

  it('a Character with cost 8 is not protected', () => {
    const g = game(
      { characters: [{ card: C.c8, rested: true }] },
      { characters: [{ card: C.c6, don: 3 }] }, // 8000 + 3000 = 11000 vs 10000
    );
    attackMarco(g, C.c6, C.c8);
    counterEvent(g, g.find('p1', 'hand', NAT), { use: [true] });
    act(g, { type: 'endCounter' });
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });

  it('a cost-7 Character is protected (7 or less)', () => {
    const g = game(
      { characters: [{ card: C.c7, rested: true }] },
      { characters: [{ card: C.c6, don: 3 }] }, // 11000 vs 9000
    );
    attackMarco(g, C.c6, C.c7);
    counterEvent(g, g.find('p1', 'hand', NAT), { use: [true] });
    act(g, { type: 'endCounter' });
    expect(zone(g, 'p1', 'characters')).toEqual([C.c7]);
  });

  it('with no Life card the cost cannot be paid: the Character is not protected', () => {
    const g = game({ life: [] });
    attackMarco(g);
    if (canCounter(g, g.find('p1', 'hand', NAT)))
      counterEvent(g, g.find('p1', 'hand', NAT), { use: [true] });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });

  it('"during this turn": a second attack later in the turn on another Character is also stopped', () => {
    const g = game(
      {
        characters: [
          { card: C.c3, rested: true },
          { card: C.c2, rested: true },
        ],
      },
      { characters: [C.c6, C.c5] },
    );
    attackMarco(g, C.c6, C.c3);
    counterEvent(g, g.find('p1', 'hand', NAT), { use: [true] });
    act(g, { type: 'endCounter' });
    attack(g, g.find('p2', 'characters', C.c5), g.find('p1', 'characters', C.c2));
    blockStep(g);
    counterStep(g);
    expect(zone(g, 'p1', 'characters').sort()).toEqual([C.c2, C.c3].sort());
  });

  it('"in battle" only: an effect K.O. later that turn still works', () => {
    const g = game({}, { hand: [EV.koPower5] });
    attackMarco(g);
    counterEvent(g, g.find('p1', 'hand', NAT), { use: [true] });
    act(g, { type: 'endCounter' });
    expect(zone(g, 'p1', 'characters')).toEqual([C.c3]);
    act(g, { type: 'playCard', card: g.find('p2', 'hand', EV.koPower5) });
    drive(g, 'p2', { picks: [[g.find('p1', 'characters', C.c3)]] });
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });

  it('it is a [Counter] only: it cannot be played from the hand during our Main Phase', () => {
    const g = mine({ hand: [NAT] });
    expect(
      g.legal().some((a) => a.type === 'playCard' && a.card === g.find('p1', 'hand', NAT)),
    ).toBe(false);
  });

  it('[Trigger]: activating it from Life applies the [Counter] effect for the rest of the turn', () => {
    const g = theirs(
      { life: [NAT, C.c1, C.c2, C.c3], characters: [{ card: C.c3, rested: true }] },
      { characters: [C.c6, C.c5] },
    );
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    drive(g, 'p1', { use: [true] });
    expect(zone(g, 'p1', 'trash')).toContain(NAT);
    // the Leader's attack is over; now a Character attack on the rested Marco
    if (kind(g) !== 'main') drive(g, 'p1');
    attack(g, g.find('p2', 'characters', C.c6), g.find('p1', 'characters', C.c3));
    blockStep(g);
    counterStep(g);
    expect(zone(g, 'p1', 'characters')).toEqual([C.c3]);
  });
});
