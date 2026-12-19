/** OP01-047 Trafalgar Law. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, hand, none, pick, play } from './helpers.ts';
import { canPick, mk, V } from './helpers-op01g3.ts';

const ID = 'OP01-047';
const names = (g: ReturnType<typeof mk>) => g.zone('p1', 'characters').map((c) => c.card);

describe('OP01-047 Trafalgar Law', () => {
  it('has [Blocker] (printed)', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Play] return 1 Character to your hand: plays a Character with a cost of 3 or less from hand', () => {
    const g = mk({ hand: [ID, V.c3, V.c4], characters: [V.c1] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c4))).toBe(false); // cost 4
    pick(g, [g.find('p1', 'hand', V.c3)]);
    expect(names(g).sort()).toEqual([ID, V.c3].sort());
    expect(hand(g, 'p1')).toContain(V.c1);
  });

  it('QA-OP01 Q32: the Character returned by the cost can be the one played', () => {
    const g = mk({ hand: [ID], characters: [V.c2] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(names(g).sort()).toEqual([ID, V.c2].sort());
  });

  it('the cost may be Law himself (a Character of yours); he cannot be played again (cost 5)', () => {
    const g = mk({ hand: [ID, V.c1] });
    play(g, ID);
    accept(g); // Law is the only Character: he is returned without a choice
    expect(canPick(g, g.find('p1', 'hand', ID))).toBe(false);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(names(g)).toEqual([V.c1]);
  });

  it('"You may": declining the cost does nothing', () => {
    const g = mk({ hand: [ID, V.c3], characters: [V.c1] });
    play(g, ID);
    decline(g);
    expect(names(g).sort()).toEqual([ID, V.c1].sort());
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('"up to 1": may play nothing after paying the cost', () => {
    const g = mk({ hand: [ID, V.c3], characters: [V.c1] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    none(g);
    expect(names(g)).toEqual([ID]);
  });
});
