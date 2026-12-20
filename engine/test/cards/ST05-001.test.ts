/** ST05-001 Shanks. QA-ST05 Q1. */
import { describe, expect, it } from 'vitest';
import { canUse, don, FILM1, FILM_LEADER, mk, payDon, play, use, V } from './helpers-st0109g3.ts';

const start = (active = 10) =>
  mk({
    leader: FILM_LEADER,
    characters: [FILM1, V.c1, FILM1],
    hand: [FILM1],
    costArea: { active, rested: 0 },
  });

describe('ST05-001 Shanks', () => {
  it('[Activate: Main] DON!! -3: all your {FILM} Characters gain +2000 this turn', () => {
    const g = start();
    use(g, g.leader('p1'), 'activate');
    payDon(g);
    expect(don(g, 'p1').deck).toBe(3);
    const films = g.zone('p1', 'characters').filter((c) => c.card === FILM1);
    expect(films).toHaveLength(2);
    for (const c of films) expect(g.power(c.instance)).toBe(5000);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
  });

  it('Q1: the Leader gets no +2000 and a non-{FILM} Character gets none', () => {
    const g = start();
    const lead = g.power(g.leader('p1'));
    const other = g.power(g.find('p1', 'characters', V.c1));
    use(g, g.leader('p1'), 'activate');
    payDon(g);
    expect(g.power(g.leader('p1'))).toBe(lead);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(other);
  });

  it('only Characters on the field now: one played afterwards is not boosted', () => {
    const g = start();
    use(g, g.leader('p1'), 'activate');
    payDon(g);
    play(g, FILM1);
    const played = g.zone('p1', 'characters').filter((c) => c.card === FILM1);
    expect(g.power(played[2]!.instance)).toBe(3000);
  });

  it('[Once Per Turn]: it cannot be activated twice', () => {
    const g = start();
    use(g, g.leader('p1'), 'activate');
    payDon(g);
    expect(canUse(g, g.leader('p1'), 'activate')).toBe(false);
  });

  it('with fewer than 3 DON!! on the field the cost cannot be paid', () => {
    const g = start(2);
    expect(canUse(g, g.leader('p1'), 'activate')).toBe(false);
  });
});
