/** ST13-016 Yamato (Character, cost 5, [Rush]). */
import { describe, expect, it } from 'vitest';
import { dec, mk, play, V } from './helpers-a09g4.ts';
import type { TestGame } from '../fixtures/index.ts';

const ID = 'ST13-016';
const up = (card: string) => ({ card, faceUp: true });
const start = (life: (string | { card: string; faceUp: boolean })[]) =>
  mk({ hand: [ID], life, costArea: { active: 5, rested: 0 } }, {});
const faces = (g: TestGame) => g.zone('p1', 'life').map((c) => [c.card, c.faceUp]);

describe('ST13-016 Yamato', () => {
  it('[On Play] 1 Life card to the top of the deck face-down, the rest back in the order chosen', () => {
    const g = start([V.c1, up(V.c2), V.c3]);
    play(g, ID);
    g.act({ type: 'pick', choice: g.find('p1', 'life', V.c2) });
    expect(g.zone('p1', 'deck')[0]).toMatchObject({ card: V.c2, faceUp: false });
    g.act({ type: 'order', first: g.find('p1', 'life', V.c3) });
    expect(faces(g)).toEqual([
      [V.c3, false],
      [V.c1, false],
    ]);
  });

  it('QA-ST13 Q12: face-up Life cards go back face-up, face-down ones face-down', () => {
    const g = start([up(V.c1), V.c2, up(V.c3), V.c4]);
    play(g, ID);
    g.act({ type: 'pick', choice: g.find('p1', 'life', V.c4) });
    g.act({ type: 'order', first: g.find('p1', 'life', V.c3) });
    g.act({ type: 'order', first: g.find('p1', 'life', V.c2) });
    expect(faces(g)).toEqual([
      [V.c3, true],
      [V.c2, false],
      [V.c1, true],
    ]);
  });

  it('R11: with 1 Life card it goes to the deck without a question', () => {
    const g = start([V.c1]);
    play(g, ID);
    expect(g.life('p1')).toBe(0);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c1);
    expect(dec(g)?.kind).toBe('main');
  });

  it('with 0 Life nothing happens', () => {
    const g = start([]);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
  });

  it('[Rush]: it can attack the turn it is played', () => {
    const g = start([]);
    play(g, ID);
    const me = g.find('p1', 'characters', ID);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === me)).toBe(true);
  });
});
