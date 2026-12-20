/** ST07-013 Prometheus. QA-ST07 Q8. */
import { describe, expect, it } from 'vitest';
import {
  canPick,
  canUse,
  ids,
  mk,
  none,
  p2Attacks,
  pick,
  toLife,
  use,
  V,
} from './helpers-st0109g5.ts';

const ID = 'ST07-013';
const AB = 'activate';
const LINLIN_LEADER = 'ST07-001'; // [Charlotte Linlin] Leader
const LINLIN = 'OP03-114'; // [Charlotte Linlin] Character
const KW = 'Double Attack';
const start = (p1: object = {}) =>
  mk({ leader: LINLIN_LEADER, characters: [ID, LINLIN, V.c3], ...p1 });
const kws = (g: ReturnType<typeof start>, id: string) => g.card(id).keywords;

describe('ST07-013 Prometheus', () => {
  it('[Activate: Main] rest this Character: up to 1 of your [Charlotte Linlin] cards gains [Double Attack] during this turn', () => {
    const g = start();
    const t = g.find('p1', 'characters', LINLIN);
    use(g, g.find('p1', 'characters', ID), AB);
    pick(g, [t]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(kws(g, t)).toContain(KW);
    g.act({ type: 'endTurn' });
    expect(kws(g, t)).not.toContain(KW);
  });

  it('Q8: your Leader [Charlotte Linlin] and your Character [Charlotte Linlin] are both candidates; other cards are not', () => {
    const g = start();
    g.act({ type: 'activate', card: g.find('p1', 'characters', ID), ability: AB });
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', LINLIN))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
    pick(g, [g.leader('p1')]);
    expect(kws(g, g.leader('p1'))).toContain(KW);
  });

  it('"up to 1": may choose none, the Character is still rested', () => {
    const g = start();
    use(g, g.find('p1', 'characters', ID), AB);
    none(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(kws(g, g.find('p1', 'characters', LINLIN))).not.toContain(KW);
  });

  it('a rested Prometheus cannot pay the cost', () => {
    const g = start({ characters: [{ card: ID, rested: true }, LINLIN] });
    expect(canUse(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('[Trigger]: play this card', () => {
    const g = p2Attacks({ life: [ID, V.c1, V.c1] });
    toLife(g);
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });
});
