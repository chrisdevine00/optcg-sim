/** ST10-015 Gum-Gum Giant Sumo Slap. */
import { describe, expect, it } from 'vitest';
import { dec, endCounter, none, passBlock, pick, V } from './helpers.ts';
import { canPick, mk, BLK2 } from './helpers-st1011g1.ts';

const ID = 'ST10-015';
/** p2 attacks p1's Leader with a 6000 Character; p1 has the Event and 1 active DON!!. */
const counter = (p1chars: string[] = [], p2chars: string[] = [V.c4, BLK2]) => {
  const g = mk(
    { hand: [ID], characters: p1chars, costArea: { active: 1, rested: 0 } },
    { characters: p2chars },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
  passBlock(g);
  g.act({ type: 'activate', card: g.find('p1', 'hand', ID), ability: 'counter' });
  return g;
};

describe('ST10-015 Gum-Gum Giant Sumo Slap', () => {
  it('[Counter]: +2000 power to your Leader this battle, and K.O. an opponent Character with 2000 power or less', () => {
    const g = counter();
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    pick(g, [g.find('p2', 'characters', BLK2)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([BLK2]);
    endCounter(g);
    // 7000 against the 6000 attacker: no damage.
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('the +2000 may go to a Character instead, and only 2000 power or less can be K.O.d', () => {
    const g = counter([V.c3]);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(7000);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', BLK2))).toBe(true);
  });

  it('both parts are "up to 1": either may be left alone', () => {
    const g = counter();
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    pick(g, [g.find('p2', 'characters', BLK2)]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    const h = counter();
    pick(h, [h.leader('p1')]);
    none(h);
    expect(h.zone('p2', 'characters')).toHaveLength(2);
    expect(h.power(h.leader('p1'))).toBe(7000);
  });

  it('the power boost lasts only this battle', () => {
    const g = counter();
    pick(g, [g.leader('p1')]);
    none(g);
    endCounter(g);
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
