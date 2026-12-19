/** OP03-117 Napoleon. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, pick, V } from './helpers.ts';
import { activate, canPick, inert, mk, offeredAb, triggerGame, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-117';
const AB = 'activate';
const LINLIN_LEADER = 'ST07-001'; // [Charlotte Linlin] Leader
const LINLIN = 'OP03-114'; // [Charlotte Linlin] Character
const start = (extra = {}) =>
  inert(mk({ leader: LINLIN_LEADER, characters: [ID, LINLIN, V.c3], ...extra }));

describe('OP03-117 Napoleon', () => {
  it('[Activate: Main] rest this Character: up to 1 of your [Charlotte Linlin] cards gains +1000 power until the start of your next turn', () => {
    const g = start();
    const t = g.find('p1', 'characters', LINLIN);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    pick(g, [t]);
    expect(g.power(t)).toBe(13000);
    g.act({ type: 'endTurn' });
    expect(g.power(t)).toBe(13000); // still on the opponent's turn
  });

  it('QA-OP03 Q46: both your Leader [Charlotte Linlin] and your Character [Charlotte Linlin] are candidates; other cards are not', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', LINLIN))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('"up to 1": the Napoleon is still rested when no target is chosen', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    g.act({ type: 'done' });
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.power(g.find('p1', 'characters', LINLIN))).toBe(12000);
    expectDecision(g, 'main', 'p1');
  });

  it('a rested Napoleon cannot pay the cost', () => {
    const g = start({ characters: [{ card: ID, rested: true }, LINLIN] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('[Trigger]: play this card', () => {
    const g = triggerGame(ID, { hand: [V.c1] });
    g.act({ type: 'trigger', activate: true });
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
    const h = triggerGame(ID, { hand: [] });
    h.act({ type: 'trigger', activate: false });
    expect(hand(h, 'p1')).toEqual([ID]);
  });
});
