/** ST38-012 Mr.4(Babe). */
import { describe, expect, it } from 'vitest';
import { dec, pick, PLAIN_BLUE, trash, V } from './helpers.ts';
import { canActivate, char, mine, MR9, orderAll, WEDNESDAY } from './helpers-st37.ts';

const ID = 'ST38-012';

describe('ST38-012 Mr.4(Babe)', () => {
  const start = (pile: string[]) => mine({ leader: PLAIN_BLUE, characters: [ID], trash: pile });
  it("2 Baroque Works cards from the trash to the deck bottom: +2000 power through the opponent's next turn", () => {
    const g = start([MR9, WEDNESDAY, V.c1]);
    g.act({ type: 'activate', card: char(g, 'p1', ID), ability: 'activate' });
    if (dec(g)?.kind === 'choose')
      pick(g, [g.find('p1', 'trash', MR9), g.find('p1', 'trash', WEDNESDAY)]);
    orderAll(g);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([MR9, WEDNESDAY].sort());
    expect(g.power(char(g, 'p1', ID))).toBe(8000);
    expect(canActivate(g, char(g, 'p1', ID), 'activate')).toBe(false);
    g.act({ type: 'endTurn' });
    expect(g.power(char(g, 'p1', ID))).toBe(8000);
    g.act({ type: 'endTurn' });
    expect(g.power(char(g, 'p1', ID))).toBe(6000);
  });
  it('needs 2 such cards; an Event with the type counts', () => {
    const short = start([MR9, V.c1]);
    expect(canActivate(short, char(short, 'p1', ID), 'activate')).toBe(false);
    const g = start([MR9, 'ST38-017']);
    expect(canActivate(g, char(g, 'p1', ID), 'activate')).toBe(true);
  });
});
