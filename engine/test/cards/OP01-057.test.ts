/** OP01-057 Paradise Waterfall. */
import { describe, expect, it } from 'vitest';
import { none, pick } from './helpers.ts';
import {
  canPick,
  choose,
  counterVs,
  finishBattle,
  mk,
  restedCard,
  trigVs,
  useCounter,
  V,
} from './helpers-op01g3.ts';

const ID = 'OP01-057';
const LAW = 'OP01-047';

describe('OP01-057 Paradise Waterfall', () => {
  it('[Counter] +2000 power during this battle, then sets up to 1 of your Characters as active', () => {
    const g = counterVs({ hand: [ID], characters: [restedCard(V.c2)] }, V.c5);
    useCounter(g, ID);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    choose(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
    expect(canPick(g, g.leader('p1'))).toBe(false); // Characters only for the set
    choose(g, g.find('p1', 'characters', V.c2));
    expect(g.card(g.find('p1', 'characters', V.c2)).rested).toBe(false);
  });

  it('"Then" is independent: the set-active still happens when nobody is given the +2000', () => {
    const g = counterVs({ hand: [ID], characters: [restedCard(V.c2)] }, V.c5);
    useCounter(g, ID);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    choose(g, g.find('p1', 'characters', V.c2));
    expect(g.card(g.find('p1', 'characters', V.c2)).rested).toBe(false);
  });

  it('QA-OP01 Q40: setting the attacked Character active does not invalidate the attack', () => {
    const g = mk(
      { hand: [ID], characters: [restedCard(V.c2)], costArea: { active: 10, rested: 0 } },
      { characters: [V.c5] },
      { turn: 4, activePlayer: 'p2' },
    );
    const target = g.find('p1', 'characters', V.c2);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c5), target });
    g.act({ type: 'block', blocker: null });
    useCounter(g, ID);
    none(g);
    choose(g, target);
    expect(g.card(target).rested).toBe(false);
    finishBattle(g);
    // 7000 against 4000: still K.O.'d.
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('QA-OP01 Q41: a [Blocker] set active by it cannot block (the Block Step is over)', () => {
    const g = counterVs({ hand: [ID], characters: [restedCard(LAW)] }, V.c5);
    useCounter(g, ID);
    none(g);
    choose(g, g.find('p1', 'characters', LAW));
    expect(g.card(g.find('p1', 'characters', LAW)).rested).toBe(false);
    expect(g.legal().some((a) => a.type === 'block')).toBe(false);
  });

  it("[Trigger] K.O.s up to 1 of the opponent's rested Characters with a cost of 4 or less", () => {
    const g = trigVs(ID, {}, { characters: [restedCard(V.c4), restedCard(V.c6), V.c3] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.zone('p2', 'characters').some((c) => c.card === V.c4)).toBe(false);
  });
});
