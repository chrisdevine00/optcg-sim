/** ST13-009 Shanks (Character, cost 7). */
import { describe, expect, it } from 'vitest';
import { accept, dec, decline, mk, play, times, trash, V } from './helpers-a09g4.ts';
import type { TestGame } from '../fixtures/index.ts';

const ID = 'ST13-009';
const up = (card: string) => ({ card, faceUp: true });
const start = (life: (string | { card: string; faceUp: boolean })[], oppHand = 7) =>
  mk(
    { hand: [ID], life, costArea: { active: 7, rested: 0 } },
    { hand: times(oppHand, V.c1), life: [V.c2, V.c3] },
  );
const faces = (g: TestGame) => g.zone('p1', 'life').map((c) => c.faceUp);

describe('ST13-009 Shanks [On Play]', () => {
  it('QA-ST13 Q9: the face-up card in the middle may be turned; with 7 cards in the opponent hand their top Life card is trashed', () => {
    const g = start([V.c1, up(V.c4), V.c5]);
    play(g, ID);
    accept(g);
    expect(faces(g)).toEqual([false, false, false]);
    if (dec(g)?.kind === 'optional') accept(g);
    expect(trash(g, 'p2')).toEqual([V.c2]);
    expect(g.life('p2')).toBe(1);
  });

  it('with two face-up Life cards you choose which to turn', () => {
    const g = start([up(V.c1), V.c4, up(V.c5)]);
    play(g, ID);
    accept(g);
    expect(dec(g)?.kind).toBe('choose');
    g.act({ type: 'pick', choice: g.find('p1', 'life', V.c5) });
    expect(faces(g)).toEqual([true, false, false]);
  });

  it('R15: "up to 1": the Life trash may be declined', () => {
    const g = start([up(V.c1)]);
    play(g, ID);
    accept(g);
    decline(g);
    expect(g.life('p2')).toBe(2);
  });

  it('with 6 cards in the opponent hand the cost is paid and nothing is trashed', () => {
    const g = start([up(V.c1)], 6);
    play(g, ID);
    accept(g);
    expect(faces(g)).toEqual([false]);
    expect(g.life('p2')).toBe(2);
    expect(dec(g)?.kind).toBe('main');
  });

  it('with no face-up Life card the cost cannot be paid', () => {
    const g = start([V.c1, V.c4]);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.life('p2')).toBe(2);
  });
});
