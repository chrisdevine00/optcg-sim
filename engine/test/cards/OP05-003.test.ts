/** OP05-003 Inazuma. */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { dec, V } from './helpers.ts';
import { attackLeader, boost, canHit, mk, shrink } from './helpers-a09g1.ts';

const ID = 'OP05-003';
const BIG = 'OP13-090'; // {Revolutionary Army}, 7000
const start = (chars: PlayerSpec['characters'], playedThisTurn = true) =>
  mk({ characters: [{ card: ID, playedThisTurn }, ...(chars ?? [])] });
const hits = (g: ReturnType<typeof start>) =>
  canHit(g, g.find('p1', 'characters', ID), g.leader('p2'));

describe('OP05-003 Inazuma', () => {
  it('with another Character of 7000 power or more, gains [Rush]: attacks the turn it is played', () => {
    expect(hits(start([BIG]))).toBe(true);
  });

  it('boundary: another Character of 6000 power does not give [Rush]', () => {
    expect(hits(start([V.c4]))).toBe(false);
    expect(hits(start([]))).toBe(false);
  });

  it('Inazuma itself does not count, even at 7000 power ("other than this Character")', () => {
    const g = start([]);
    boost(g, g.find('p1', 'characters', ID), 3000);
    expect(hits(g)).toBe(false);
  });

  it('Q6: a 7000 Character gained later in the turn gives [Rush] (a buff counts: current power)', () => {
    const g = start([V.c4]);
    expect(hits(g)).toBe(false);
    boost(g, g.find('p1', 'characters', V.c4), 1000);
    expect(hits(g)).toBe(true);
  });

  it('Q4: when the 7000 Character is lost before attacking, [Rush] is lost and it cannot attack', () => {
    const g = start([BIG]);
    expect(hits(g)).toBe(true);
    shrink(g, g.find('p1', 'characters', BIG), 1000, 'p2');
    expect(hits(g)).toBe(false);
  });

  it('Q5: if the condition stops holding during the battle, the battle proceeds as is', () => {
    const g = start([BIG]);
    attackLeader(g, g.find('p1', 'characters', ID));
    shrink(g, g.find('p1', 'characters', BIG), 2000, 'p2');
    expect(dec(g)?.kind).toBe('block');
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('without the played-this-turn restriction nothing changes: an older Inazuma attacks anyway', () => {
    expect(hits(start([], false))).toBe(true);
  });
});
