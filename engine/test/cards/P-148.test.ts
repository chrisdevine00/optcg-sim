/** P-148 Mr.3(Galdino). */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, V } from './helpers.ts';
import { activate, C8, canPick, costMod, endTurn, mk, offeredAb } from './helpers-prestg2.ts';

const ID = 'P-148';
const start = (p1chars: string[] = [], p2chars: string[] = []) =>
  mk({ characters: [ID, ...p1chars], costArea: { active: 2, rested: 3 } }, { characters: p2chars });

describe('P-148 Mr.3(Galdino)', () => {
  it('has [Blocker]', () => {
    const g = start();
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[Activate: Main] [Once Per Turn]: with a Character of cost 8 or more on the field, gives 1 rested DON!!', () => {
    const g = start([C8]);
    const me = g.find('p1', 'characters', ID);
    activate(g, me, 'give-don');
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(offeredAb(g, me, 'give-don')).toBe(false); // once per turn
  });

  it("the opponent's Character of cost 8 or more satisfies the condition", () => {
    const g = start([], [C8]);
    activate(g, g.find('p1', 'characters', ID), 'give-don');
    pick(g, [g.find('p1', 'characters', ID)]);
    expect(g.card(g.find('p1', 'characters', ID)).don).toBe(1);
  });

  it('a Character with a cost of 0 satisfies it too', () => {
    const g = start([V.c1]);
    costMod(g, 'p1', V.c1, -1);
    activate(g, g.find('p1', 'characters', ID), 'give-don');
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
  });

  it('no colon before the "If": without a cost 0 or 8+ Character it is still offered, spends its Once Per Turn and gives nothing', () => {
    const g = start([V.c4]);
    const me = g.find('p1', 'characters', ID);
    expect(offeredAb(g, me, 'give-don')).toBe(true);
    activate(g, me, 'give-don');
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(offeredAb(g, me, 'give-don')).toBe(false);
  });

  it('"up to 1": the DON!! may be left ungiven', () => {
    const g = start([C8]);
    activate(g, g.find('p1', 'characters', ID), 'give-don');
    none(g);
    expect(g.card(g.leader('p1')).don).toBe(0);
    endTurn(g);
  });
});
