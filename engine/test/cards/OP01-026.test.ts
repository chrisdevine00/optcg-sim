/** OP01-026 Gum-Gum Fire-Fist Pistol Red Hawk. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none } from './helpers.ts';
import {
  canPick,
  choose,
  counterVs,
  shrinkLeader,
  triggerVs,
  useCounter,
  V,
} from './helpers-op01g2.ts';

const ID = 'OP01-026';

describe('OP01-026 Gum-Gum Fire-Fist Pistol Red Hawk', () => {
  it('[Counter]: +4000 to your Leader this battle, then K.O. an opposing Character with 4000 power or less', () => {
    const g = counterVs({ hand: [ID] }, V.c3, { characters: [V.c1, V.c5] });
    const small = g.find('p2', 'characters', V.c1);
    useCounter(g, ID);
    choose(g, g.leader('p1'));
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, small)).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // 7000
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false); // the 5000 attacker
    expect(canPick(g, g.leader('p2'))).toBe(false);
    choose(g, small);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(g.zone('p2', 'characters').map((c) => c.card)).not.toContain(V.c1);
    g.act({ type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('QA-OP01 Q19: if the attacker is K.O.d by it, the battle ends without a Damage Step', () => {
    // p1's Leader is lowered to 2000 so the 3000 attacker would hit it.
    const g = counterVs({ hand: [ID] }, V.c1, {}, (x) => shrinkLeader(x, 'p1', 3000, 4));
    expect(g.power(g.leader('p1'))).toBe(2000);
    useCounter(g, ID);
    none(g); // no +4000: the K.O. is a separate step
    choose(g, g.find('p2', 'characters', V.c1));
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    // The Counter Step is still open for p1, then the battle ends with no damage.
    expect(dec(g)?.kind).toBe('counter');
    g.act({ type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(dec(g)?.kind).toBe('main');
  });

  it('QA-OP01 Q20: another [Counter] can be activated after the attacker is K.O.d', () => {
    const g = counterVs({ hand: [ID, ID] }, V.c1, {});
    useCounter(g, ID);
    none(g);
    choose(g, g.find('p2', 'characters', V.c1));
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expectDecision(g, 'counter', 'p1');
    expect(g.legal().some((a) => a.type === 'activate' && a.ability === 'counter')).toBe(true);
  });

  it('"up to 1": the +4000 may be declined and the K.O. too', () => {
    const g = counterVs({ hand: [ID] }, V.c3, { characters: [V.c1] });
    useCounter(g, ID);
    none(g);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('[Trigger]: up to 1 opposing Leader or Character gets -10000 power during this turn', () => {
    const g = triggerVs(ID);
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    choose(g, g.leader('p2'));
    expect(g.power(g.leader('p2'))).toBe(-5000);
  });
});
