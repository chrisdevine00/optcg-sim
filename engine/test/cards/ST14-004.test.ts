/** ST14-004 Jinbe. */
import { describe, expect, it } from 'vitest';
import { expectDecision, pick } from './helpers.ts';
import { activate, canPick, mk, offeredAb, SHC, V } from './helpers-st1214g2.ts';

const ID = 'ST14-004';
const start = () => mk({ characters: [ID, SHC.c3, SHC.c5, V.c3, 'OP02-107'] });

describe('ST14-004 Jinbe', () => {
  it('[Activate: Main][Once Per Turn]: a black {Straw Hat Crew} Character gains +2 cost', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p1', 'characters', SHC.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', SHC.c5))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false); // purple
    expect(canPick(g, g.find('p1', 'characters', 'OP02-107'))).toBe(false); // black, not {Straw Hat Crew}
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false); // Jinbe is not {Straw Hat Crew}
    pick(g, [g.find('p1', 'characters', SHC.c3)]);
    expect(g.card(g.find('p1', 'characters', SHC.c3)).cost).toBe(5);
    expect(g.card(g.find('p1', 'characters', SHC.c5)).cost).toBe(5);
  });

  it('is once per turn, and has no rest cost', () => {
    const g = start();
    const j = g.find('p1', 'characters', ID);
    activate(g, j, 'activate');
    pick(g, [g.find('p1', 'characters', SHC.c3)]);
    expect(g.card(j).rested).toBe(false);
    expect(offeredAb(g, j, 'activate')).toBe(false);
  });

  it('"up to 1": may choose nothing', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    g.act({ type: 'done' });
    expect(g.card(g.find('p1', 'characters', SHC.c3)).cost).toBe(3);
  });

  it("R20: the +2 cost lasts through the opponent's next turn and ends after it", () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'characters', SHC.c3)]);
    const c = g.find('p1', 'characters', SHC.c3);
    g.act({ type: 'endTurn' });
    expectDecision(g, 'main', 'p2');
    expect(g.card(c).cost).toBe(5);
    g.act({ type: 'endTurn' });
    expect(g.card(c).cost).toBe(3);
  });
});
