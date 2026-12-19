/** ST13-015 Monkey.D.Luffy (Character, cost 5, 6000 power). */
import { describe, expect, it } from 'vitest';
import { activate, dec, hand, idsOf, mk, offeredAb, trash, V } from './helpers-a09g4.ts';

const ID = 'ST13-015';
const TRIG = 'OP01-082'; // a card with a [Trigger]
const start = (life: string[]) => mk({ characters: [ID], life }, {});
const luffy = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('ST13-015 Monkey.D.Luffy [Activate: Main] [Once Per Turn]', () => {
  it('gains +2000 power until the start of your next turn, then with 1+ Life draws 1 and trashes the top Life card', () => {
    const g = start([V.c1, V.c2, V.c3]);
    const handBefore = hand(g, 'p1').length;
    activate(g, luffy(g), 'activate');
    expect(g.power(luffy(g))).toBe(8000);
    expect(hand(g, 'p1')).toHaveLength(handBefore + 1);
    expect(idsOf(g, 'p1', 'life')).toEqual([V.c2, V.c3]);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(dec(g)?.kind).toBe('main');
    expect(g.eventsOfType('Anomaly')).toHaveLength(0);
    g.act({ type: 'endTurn' });
    expect(g.power(luffy(g))).toBe(8000); // still, on the opponent's turn
    g.act({ type: 'endTurn' });
    expect(g.power(luffy(g))).toBe(6000); // gone at the start of your next turn
  });

  it('with 0 Life cards it still gains +2000 but draws nothing and trashes nothing', () => {
    const g = start([]);
    const handBefore = hand(g, 'p1').length;
    activate(g, luffy(g), 'activate');
    expect(g.power(luffy(g))).toBe(8000);
    expect(hand(g, 'p1')).toHaveLength(handBefore);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('boundary: with exactly 1 Life card it is trashed and Life becomes 0', () => {
    const g = start([V.c1]);
    activate(g, luffy(g), 'activate');
    expect(g.life('p1')).toBe(0);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });

  it('the Life trash is not damage: a [Trigger] card on top is not offered, and it goes face up to the trash', () => {
    const g = start([TRIG, V.c1]);
    activate(g, luffy(g), 'activate');
    expect(dec(g)?.kind).toBe('main');
    expect(trash(g, 'p1')).toEqual([TRIG]);
    expect(g.zone('p1', 'trash')[0]!.faceUp).toBe(true);
    expect(g.eventsOfType('DamageDealt')).toHaveLength(0);
  });

  it('once per turn: it is not offered a second time', () => {
    const g = start([V.c1, V.c2, V.c3]);
    expect(offeredAb(g, luffy(g), 'activate')).toBe(true);
    activate(g, luffy(g), 'activate');
    expect(offeredAb(g, luffy(g), 'activate')).toBe(false);
  });
});
