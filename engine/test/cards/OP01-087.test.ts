/** OP01-087 Officer Agents. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, trash } from './helpers.ts';
import {
  BW,
  BW_EVENT,
  BW_L,
  canPick,
  counterVs,
  FORMER_BW,
  inert,
  OTHER_L,
  triggerVs,
  useCounter,
  V,
} from './helpers-op01g4.ts';

const ID = 'OP01-087';
const chars = (g: ReturnType<typeof counterVs>) => g.zone('p1', 'characters').map((c) => c.card);
const start = (handCards: string[] = [BW.c3, BW.c4, V.c1, BW_EVENT, FORMER_BW], leader = BW_L) =>
  counterVs({ leader, hand: [ID, ...handCards] }, V.c5, {}, (g) => inert(g, BW_EVENT));

describe('OP01-087 Officer Agents', () => {
  it('[Counter]: plays up to 1 {Baroque Works} Character with a cost of 3 or less from your hand', () => {
    const g = start();
    useCounter(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'hand', BW.c3))).toBe(true); // cost 3: the boundary
    expect(canPick(g, g.find('p1', 'hand', BW.c4))).toBe(false); // cost 4
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false); // not {Baroque Works}
    expect(canPick(g, g.find('p1', 'hand', BW_EVENT))).toBe(false); // an Event cannot be played
    expect(canPick(g, g.find('p1', 'hand', FORMER_BW))).toBe(false); // {Former Baroque Works}: not the exact type
    pick(g, [g.find('p1', 'hand', BW.c3)]);
    expect(chars(g)).toEqual([BW.c3]);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('QA-OP01 Q69: a played [Blocker] cannot block this battle (the Block Step is over)', () => {
    const g = start();
    useCounter(g, ID);
    pick(g, [g.find('p1', 'hand', BW.c3)]);
    expect(g.card(g.find('p1', 'characters', BW.c3)).keywords).toContain('Blocker');
    expect(g.legal().some((a) => a.type === 'block')).toBe(false);
  });

  it('"up to 1": may play nothing', () => {
    const g = start();
    useCounter(g, ID);
    none(g);
    expect(chars(g)).toEqual([]);
    expect(hand(g, 'p1')).toContain(BW.c3);
  });

  it('works with any Leader: the type is on the played card, not on the Leader', () => {
    const g = start([BW.c3], OTHER_L);
    useCounter(g, ID);
    pick(g, [g.find('p1', 'hand', BW.c3)]);
    expect(chars(g)).toEqual([BW.c3]);
  });

  it("[Trigger]: activates this card's [Counter] effect", () => {
    const g = triggerVs(ID, { leader: BW_L, hand: [BW.c3, V.c1] });
    inert(g, BW.c3);
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'hand', BW.c3))).toBe(true);
    pick(g, [g.find('p1', 'hand', BW.c3)]);
    expect(chars(g as never)).toEqual([BW.c3]);
  });
});
