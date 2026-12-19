/** ST01-014 Guard Point. */
import { describe, expect, it } from 'vitest';
import { dec, pick, V } from './helpers.ts';
import { counterGame, finish, start, trigGame } from './helpers-a10g4.ts';

const ID = 'ST01-014';

describe('ST01-014 Guard Point', () => {
  it('[Counter]: +3000 to your Leader during this battle', () => {
    const g = counterGame(ID, { leader: 'ST04-001', characters: [V.c1] });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    finish(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Counter]: +3000 to a Character, which ends with the battle', () => {
    const g = counterGame(ID, { leader: 'ST04-001', characters: [V.c1] });
    const c = g.find('p1', 'characters', V.c1);
    pick(g, [c]);
    expect(g.power(c)).toBe(6000);
    finish(g);
    expect(g.power(c)).toBe(3000);
  });

  it('[Counter] "up to 1": may boost nothing', () => {
    const g = counterGame(ID, { leader: 'ST04-001', characters: [V.c1] });
    g.act({ type: 'done' });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(dec(g)?.kind).toBe('counter');
  });

  it('[Trigger]: +1000 to your Leader or a Character during this turn', () => {
    const g = trigGame(ID, { characters: [V.c1] }, [V.c1]);
    g.act({ type: 'trigger', activate: true });
    const c = g.find('p1', 'characters', V.c1);
    pick(g, [c]);
    expect(g.power(c)).toBe(4000);
  });

  it('is not usable from the Main Phase (counter only)', () => {
    const g = start({ hand: [ID] });
    expect(
      g.legal().some((a) => a.type === 'playCard' && a.card === g.find('p1', 'hand', ID)),
    ).toBe(false);
  });
});
