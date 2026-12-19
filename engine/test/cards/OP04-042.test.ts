/** OP04-042 Ipponmatsu. */
import { describe, expect, it } from 'vitest';
import { at, canPick, dec, mk, none, pick, play, SLASH2, trash, V } from './helpers-op04g2.ts';

const ID = 'OP04-042';

describe('OP04-042 Ipponmatsu', () => {
  const start = (mine: string[] = [SLASH2, V.c2], theirs: string[] = [SLASH2]) =>
    mk({ hand: [ID], characters: mine, deck: [V.c3, V.c4, V.c5] }, { characters: theirs });

  it('[On Play]: +3000 to one of your <Slash> Characters during this turn, then trashes the top card of your deck', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', SLASH2))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false); // not <Slash>
    expect(canPick(g, at(g, 'p1', 'characters', ID))).toBe(false); // Ipponmatsu is <Wisdom>
    expect(canPick(g, g.find('p2', 'characters', SLASH2))).toBe(false); // not yours
    pick(g, [g.find('p1', 'characters', SLASH2)]);
    expect(g.power(g.find('p1', 'characters', SLASH2))).toBe(7000);
    expect(trash(g, 'p1')).toEqual([V.c3]);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });

  it('the +3000 lasts only this turn', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'characters', SLASH2)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', SLASH2))).toBe(4000);
  });

  it('R12 "up to 1": choosing no Character still trashes the top card', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(g.power(g.find('p1', 'characters', SLASH2))).toBe(4000);
    expect(trash(g, 'p1')).toEqual([V.c3]);
  });

  it('with no <Slash> Character of yours nothing is asked and the top card is still trashed', () => {
    const g = start([V.c2]);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(trash(g, 'p1')).toEqual([V.c3]);
  });
});
