/**
 * OP07-115 I Re-Quasar Helllp!! (Event, Yellow, cost 1, types Scientist / Egghead).
 *
 * Card text (cards/data):
 *   "[Counter] If you have 2 or less Life cards, up to 1 of your Leader or Character cards gains
 *    +3000 power during this battle."
 *   "[Trigger] Play up to 1 of your {Egghead} type Character cards with a cost of 5 or less from
 *    your trash."
 *
 * Rules: the Life condition is read when the effect resolves (CR 8-4-1-1); "up to 1" allows 0
 * (CR 8-4-4-1); "during this battle" ends with the battle (RL-08). A [Trigger] costs nothing and the
 * card is trashed after (RL-25).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, fill, passBlock } from '../helpers.ts';
import {
  chooseIfAsked,
  choose,
  chooseNone,
  LEAD,
  RED,
  reachablePickSets,
  side,
  theirTurn,
  useCounter,
  VAN,
} from './kit.ts';
import { C, LD, theirs } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

function counterGame(life: number, p1: Partial<PlayerSpec> = {}) {
  const g = theirs(
    { hand: [C.requasar], costArea: { active: 1, rested: 0 }, life: fill(VAN.mohji, life), ...p1 },
    { characters: [VAN.sai] },
  );
  attack(g, g.find('p2', 'characters', VAN.sai), g.leader('p1'));
  passBlock(g);
  return g;
}

function use(g: ReturnType<typeof counterGame>, target: string) {
  useCounter(g, g.find('p1', 'hand', C.requasar), target);
  chooseIfAsked(g, [target]);
}

describe('OP07-115 Re-Quasar Helllp!!: [Counter] with 2 or less Life, +3000 this battle', () => {
  it('happy path (2 Life): the Leader gains +3000 (5000 to 8000)', () => {
    const g = counterGame(2);
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('a Character can be the target', () => {
    const g = counterGame(2, { characters: [VAN.marco] });
    const marco = g.find('p1', 'characters', VAN.marco);
    use(g, marco);
    expect(g.power(marco)).toBe(8000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('1 Life and 0 Life also work', () => {
    for (const life of [1, 0]) {
      const g = counterGame(life);
      use(g, g.leader('p1'));
      expect(g.power(g.leader('p1'))).toBe(8000);
    }
  });

  it('3 Life: the condition fails and no power is gained', () => {
    const g = counterGame(3);
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the +3000 ends with the battle', () => {
    const g = counterGame(2);
    use(g, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the Event is trashed after use', () => {
    const g = counterGame(2);
    use(g, g.leader('p1'));
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.requasar]);
  });
});

describe('OP07-115 Re-Quasar Helllp!!: [Trigger] play an {Egghead} Character cost 5 or less from the trash', () => {
  function trig(trash: string[]) {
    const g = theirTurn(
      side(LD.vegapunk, VAN.mohji, { life: [C.requasar, ...fill(VAN.mohji, 2)], trash }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('happy path: the {Egghead} Character is played from the trash (active)', () => {
    const g = trig([C.zoro, VAN.sai]);
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p1', 'trash', C.zoro)]);
    const zoro = g.find('p1', 'characters', C.zoro);
    expect(g.card(zoro).rested).toBe(false);
    expect(
      g
        .zone('p1', 'trash')
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.requasar, VAN.sai].sort());
  });

  it('only {Egghead} Characters with cost 5 or less are offered (not non-Egghead, not cost 6+, not Events)', () => {
    const g = trig([C.zoro, C.chopper, VAN.sai, VAN.thatch, C.brilliant]);
    act(g, { type: 'trigger', activate: true });
    const sets = [...reachablePickSets(g)].filter((x) => x !== '').sort();
    expect(sets).toEqual([C.chopper, C.zoro].sort());
  });

  it('"up to 1": nothing needs to be played', () => {
    const g = trig([C.zoro]);
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('no eligible card in the trash: nothing happens and the Event is trashed', () => {
    const g = trig([VAN.sai]);
    act(g, { type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(
      g
        .zone('p1', 'trash')
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.requasar, VAN.sai].sort());
  });
});
