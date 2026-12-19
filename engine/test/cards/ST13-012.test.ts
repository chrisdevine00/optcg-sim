/** ST13-012 Makino (Character, cost 1, 0 power). */
import { describe, expect, it } from 'vitest';
import { project, projectEvents, type ProjectedView } from '@optcg/engine';
import { accept, dec, decline, hand, idsOf, mk, option, play, V } from './helpers-a09g4.ts';

const ID = 'ST13-012';
const start = (life: (string | { card: string; faceUp: boolean })[] = [V.c1, V.c2, V.c3]) =>
  mk({ hand: [ID], life, costArea: { active: 3, rested: 0 } }, {});
const lifeOf = (g: ReturnType<typeof start>) => g.zone('p1', 'life').map((c) => [c.card, c.faceUp]);
const view = (g: ReturnType<typeof start>, p: 'p1' | 'p2') =>
  project(g.state, p) as unknown as ProjectedView;

describe('ST13-012 Makino [On Play]', () => {
  it('cost: add a Life card from the top to your hand; then look at the rest and place them in any order', () => {
    const g = start();
    play(g, ID);
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.life('p1')).toBe(2);
    expect(dec(g)!.kind).toBe('order');
    // The look is at the 2 Life cards left, and only you see them.
    expect(
      view(g, 'p1')
        .looking.map((c) => c.card)
        .sort(),
    ).toEqual([V.c2, V.c3].sort());
    expect(view(g, 'p2').looking).toEqual([]);
    g.act({ type: 'order', first: g.find('p1', 'life', V.c3) });
    expect(idsOf(g, 'p1', 'life')).toEqual([V.c3, V.c2]);
    expect(dec(g)?.kind).toBe('main');
    expect(g.eventsOfType('Anomaly')).toHaveLength(0);
  });

  it('the Life card may come from the bottom instead', () => {
    const g = start();
    play(g, ID);
    accept(g);
    option(g, 'bottom');
    expect(hand(g, 'p1')).toEqual([V.c3]);
    g.act({ type: 'order', first: g.find('p1', 'life', V.c2) });
    expect(idsOf(g, 'p1', 'life')).toEqual([V.c2, V.c1]);
  });

  it('QA-ST13 Q11: face-up Life cards go back face-up and face-down ones face-down', () => {
    const g = start([V.c1, { card: V.c2, faceUp: true }, V.c3, V.c4]);
    play(g, ID);
    accept(g);
    option(g, 'top'); // V.c1 (face-down) goes to the hand
    // Put the face-up V.c2 last, V.c4 first.
    g.act({ type: 'order', first: g.find('p1', 'life', V.c4) });
    g.act({ type: 'order', first: g.find('p1', 'life', V.c3) });
    expect(lifeOf(g)).toEqual([
      [V.c4, false],
      [V.c3, false],
      [V.c2, true],
    ]);
  });

  it('a face-up Life card taken as the cost goes to the hand (no [Trigger], not damage)', () => {
    const g = start([{ card: V.c1, faceUp: true }, V.c2, V.c3]);
    play(g, ID);
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.eventsOfType('DamageDealt')).toHaveLength(0);
    expect(JSON.stringify(projectEvents(g.events, 'p2'))).not.toContain(V.c2);
  });

  it('"you may": declining the cost does nothing (the Life area is not looked at)', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(lifeOf(g)).toEqual([
      [V.c1, false],
      [V.c2, false],
      [V.c3, false],
    ]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(dec(g)?.kind).toBe('main');
    expect(view(g, 'p1').looking).toEqual([]);
  });

  it('with 1 Life card the end is not asked; the card is added and there is nothing left to look at', () => {
    const g = start([V.c1]);
    play(g, ID);
    accept(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.life('p1')).toBe(0);
    expect(dec(g)?.kind).toBe('main');
  });

  it('with 0 Life cards the cost cannot be paid and nothing happens', () => {
    const g = start([]);
    play(g, ID);
    if (dec(g)?.kind === 'optional') decline(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(dec(g)?.kind).toBe('main');
    expect(g.eventsOfType('Anomaly')).toHaveLength(0);
  });
});
