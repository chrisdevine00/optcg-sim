/** OP08-063 Charlotte Katakuri. */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, dec, decline, don, option, play } from './helpers.ts';
import { addMost } from './helpers.ts';
import type { PlayerSpec } from '@optcg/engine';
import { mk } from './helpers-op08g3.ts';

const ID = 'OP08-063';
const start = (life: PlayerSpec['life']) =>
  mk({ hand: [ID], costArea: { active: 7, rested: 0 }, donDeck: 3, life });
const faceUp = (g: ReturnType<typeof start>) => g.zone('p1', 'life').map((c) => c.faceUp);

describe('OP08-063 Charlotte Katakuri', () => {
  it('[On Play] turn your top Life card face-down: add 1 DON!! from the deck as active', () => {
    const g = start([{ card: BLUE, faceUp: true }, BLUE, BLUE]);
    play(g, ID);
    accept(g);
    addMost(g);
    expect(faceUp(g)).toEqual([false, false, false]);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 6, deck: 2 });
    expect(dec(g)?.kind).toBe('main');
  });

  it('"up to 1": the DON!! may be declined (the Life card is still turned)', () => {
    const g = start([{ card: BLUE, faceUp: true }, BLUE, BLUE]);
    play(g, ID);
    accept(g);
    option(g, '0');
    expect(faceUp(g)[0]).toBe(false);
    expect(don(g, 'p1').deck).toBe(3);
  });

  it('"You may": declining leaves the Life card face-up and adds no DON!!', () => {
    const g = start([{ card: BLUE, faceUp: true }, BLUE, BLUE]);
    play(g, ID);
    decline(g);
    expect(faceUp(g)[0]).toBe(true);
    expect(don(g, 'p1').deck).toBe(3);
  });

  it('only the top card counts: a face-down top card cannot pay the cost, even with a face-up card below', () => {
    const g = start([BLUE, { card: BLUE, faceUp: true }, BLUE]);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(faceUp(g)).toEqual([false, true, false]);
    expect(don(g, 'p1').deck).toBe(3);
  });

  it('with no Life cards the cost cannot be paid', () => {
    const g = start([]);
    play(g, ID);
    expect(dec(g)?.kind).not.toBe('choose');
    expect(don(g, 'p1').deck).toBe(3);
  });
});
