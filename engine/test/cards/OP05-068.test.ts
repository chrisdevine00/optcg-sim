/** OP05-068 Chopa-Emon. */
import { describe, expect, it } from 'vitest';
import { boost, ca, canPick, dec, mk, pick, play, rested, V } from './helpers-op05g3.ts';

const ID = 'OP05-068';
const SHC_PURPLE_5K = 'OP05-070'; // {Straw Hat Crew}, purple, 4000 power
const start = (don: number, chars: unknown[]) =>
  mk({ hand: [ID], characters: chars as string[], costArea: ca(don) });

describe('OP05-068 Chopa-Emon', () => {
  it('[On Play] with 8 or more DON!!: sets up to 1 purple {Straw Hat Crew} Character with 6000 power or less as active', () => {
    const g = start(10, [rested(SHC_PURPLE_5K), rested(V.c1)]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false); // no {Straw Hat Crew} type
    pick(g, [g.find('p1', 'characters', SHC_PURPLE_5K)]);
    expect(g.card(g.find('p1', 'characters', SHC_PURPLE_5K)).rested).toBe(false);
  });
  it('Chopa-Emon himself ({Straw Hat Crew}, 3000) is a candidate', () => {
    const g = start(10, []);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true);
  });
  it('boundary: 6000 power qualifies, 7000 (current power) does not', () => {
    const g = start(10, [rested(SHC_PURPLE_5K)]);
    const id = g.find('p1', 'characters', SHC_PURPLE_5K);
    boost(g, id, 2000);
    play(g, ID);
    expect(canPick(g, id)).toBe(true); // 6000
    g.act({ type: 'done' });
    const h = start(10, [rested(SHC_PURPLE_5K)]);
    const id2 = h.find('p1', 'characters', SHC_PURPLE_5K);
    boost(h, id2, 3000);
    play(h, ID);
    expect(canPick(h, id2)).toBe(false);
  });
  it('with 7 DON!! nothing happens', () => {
    const g = start(7, [rested(SHC_PURPLE_5K)]);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.card(g.find('p1', 'characters', SHC_PURPLE_5K)).rested).toBe(true);
  });
});
