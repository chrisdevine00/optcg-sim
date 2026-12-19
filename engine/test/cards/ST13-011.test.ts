/** ST13-011 Portgas.D.Ace (Character, cost 5, 7000 power). */
import { describe, expect, it } from 'vitest';
import { activate, dec, mk, none, pick, play, PURPLE, V } from './helpers-a09g4.ts';

const ID = 'ST13-011';
const CA = { active: 5, rested: 0 };
const start = (life: string[], p1: object = {}) =>
  mk({ hand: [ID], life, costArea: CA, ...p1 }, {});
const canHit = (g: ReturnType<typeof start>) =>
  g.legal().some((a) => a.type === 'attack' && a.attacker === g.find('p1', 'characters', ID));

describe('ST13-011 Portgas.D.Ace [On Play]', () => {
  it('with 2 Life cards it gains [Rush] and can attack the turn it is played', () => {
    const g = start([PURPLE, PURPLE]);
    play(g, ID);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Rush');
    expect(canHit(g)).toBe(true);
  });

  it('boundary: 2 or less means 1 and 0 Life too, but 3 Life does not', () => {
    for (const n of [0, 1, 2]) {
      const g = start(Array.from({ length: n }, () => PURPLE));
      play(g, ID);
      expect(canHit(g), `${n} Life`).toBe(true);
    }
    const three = start([PURPLE, PURPLE, PURPLE]);
    play(three, ID);
    expect(three.card(three.find('p1', 'characters', ID)).keywords).not.toContain('Rush');
    expect(canHit(three)).toBe(false);
  });

  it('QA-ST13 Q10: [Rush] is kept when the Life count rises to 3 afterwards', () => {
    // ST13-001 Sabo as the Leader adds a Character to the top of Life (Life 2 -> 3) after Ace is played.
    const g = start([PURPLE, PURPLE], { leader: { card: 'ST13-001', don: 1 }, characters: [V.c7] });
    play(g, ID);
    expect(canHit(g)).toBe(true);
    activate(g, g.leader('p1'), 'activate');
    pick(g, [g.find('p1', 'characters', V.c7)]);
    while (dec(g)?.kind === 'choose') none(g);
    expect(g.life('p1')).toBe(3);
    expect(canHit(g)).toBe(true);
  });

  it('the [Rush] lasts only for the turn it was granted', () => {
    const g = start([PURPLE, PURPLE]);
    play(g, ID);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Rush');
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Rush');
  });
});
