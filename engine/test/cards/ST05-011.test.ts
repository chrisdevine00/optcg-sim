/** ST05-011 Douglas Bullet. QA-ST05 Q5. */
import { describe, expect, it } from 'vitest';
import { canPick, canUse, don, mk, none, payDon, pick, use, V } from './helpers-st0109g3.ts';

const ID = 'ST05-011';
const start = (active = 10, opp: string[] = [V.c3, V.c6, V.c7, V.c1]) =>
  mk({ characters: [ID], costArea: { active, rested: 0 } }, { characters: opp });
const bullet = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);
const dbl = (g: ReturnType<typeof start>) => g.card(bullet(g)).keywords.includes('Double Attack');

describe('ST05-011 Douglas Bullet', () => {
  it('[Activate: Main] DON!! -4: rests up to 2 Characters with a cost of 6 or less, then gains [Double Attack]', () => {
    const g = start();
    use(g, bullet(g), 'activate');
    payDon(g);
    expect(don(g, 'p1').deck).toBe(4);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3), g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c6)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(false);
    expect(dbl(g)).toBe(true);
  });

  it('"up to 2": at most 2 can be chosen', () => {
    const g = start();
    use(g, bullet(g), 'activate');
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c3), g.find('p2', 'characters', V.c6)]);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(false);
  });

  it('Q5: with no opposing Character it still gains [Double Attack]', () => {
    const g = start(10, []);
    use(g, bullet(g), 'activate');
    payDon(g);
    if (g.legal().some((a) => a.type === 'done')) none(g);
    expect(dbl(g)).toBe(true);
  });

  it('[Double Attack] lasts this turn only', () => {
    const g = start();
    use(g, bullet(g), 'activate');
    payDon(g);
    none(g);
    expect(dbl(g)).toBe(true);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(dbl(g)).toBe(false);
  });

  it('[Once Per Turn], and not with fewer than 4 DON!! on the field', () => {
    const g = start();
    use(g, bullet(g), 'activate');
    payDon(g);
    none(g);
    expect(canUse(g, bullet(g), 'activate')).toBe(false);
    const h = start(3);
    expect(canUse(h, bullet(h), 'activate')).toBe(false);
  });
});
