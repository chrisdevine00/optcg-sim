/** ST03-004 Gecko Moria. */
import { describe, expect, it } from 'vitest';
import { canPick, hand, mk, none, pick, play, V } from './helpers-st0109g2.ts';

const ID = 'ST03-004';
const TSW = 'ST03-014'; // {The Seven Warlords of the Sea}, cost 4
const TBP = 'OP06-094'; // Lola {Thriller Bark Pirates}, cost 4
const start = (trash: string[]) => mk({ hand: [ID], trash });

describe('ST03-004 Gecko Moria', () => {
  it('[On Play]: adds a {Seven Warlords} or {Thriller Bark Pirates} Character with a cost of 4 or less from the trash', () => {
    const g = start([TSW, TBP, V.c2, 'ST03-009', 'ST03-015']);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'trash', TSW))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', TBP))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', V.c2))).toBe(false); // other types
    expect(canPick(g, g.find('p1', 'trash', 'ST03-009'))).toBe(false); // cost 7
    expect(canPick(g, g.find('p1', 'trash', 'ST03-015'))).toBe(false); // an Event
    pick(g, [g.find('p1', 'trash', TBP)]);
    expect(hand(g, 'p1')).toEqual([TBP]);
  });

  it('Q43: no card named [Gecko Moria] at all may be added', () => {
    const g = start([ID, 'OP02-054', TSW]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'trash', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'trash', 'OP02-054'))).toBe(false); // another Gecko Moria
    expect(canPick(g, g.find('p1', 'trash', TSW))).toBe(true);
  });

  it('"up to 1": may add nothing', () => {
    const g = start([TSW]);
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });

  it('cost 4 is allowed, cost 5 is not', () => {
    const g = start([TSW, 'ST03-003']);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'trash', TSW))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', 'ST03-003'))).toBe(false);
  });

  it('with an empty trash nothing happens', () => {
    const g = start([]);
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
