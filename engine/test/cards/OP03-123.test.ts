/** OP03-123 Charlotte Katakuri. */
import { describe, expect, it } from 'vitest';
import { expectDecision, option, none, pick, play, V } from './helpers.ts';
import { ca, canPick, mk, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-123';
const BIG = 'OP03-114'; // [Charlotte Linlin], cost 10
const start = (mine: string[] = [V.c4], theirs: string[] = [V.c5, BIG]) => {
  const g = mk(
    { hand: [ID], costArea: ca(8), characters: mine, life: [V.c1, V.c2] },
    { characters: theirs, life: [V.c3, V.c4] },
  );
  play(g, ID);
  return g;
};

describe('OP03-123 Charlotte Katakuri', () => {
  it("[On Play] adds up to 1 opposing Character with cost 8 or less to the top of its owner's Life, face-up", () => {
    const g = start();
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', BIG))).toBe(false); // cost 10
    pick(g, [g.find('p2', 'characters', V.c5)]);
    option(g, 'top');
    expect(zoneIds(g, 'p2', 'characters')).toEqual([BIG]);
    expect(zoneIds(g, 'p2', 'life')).toEqual([V.c5, V.c3, V.c4]);
    const top = g.zone('p2', 'life')[0]!;
    expect(top.faceUp).toBe(true);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c1, V.c2]);
  });

  it('it can go to the bottom of the Life instead', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', V.c5)]);
    option(g, 'bottom');
    expect(zoneIds(g, 'p2', 'life')).toEqual([V.c3, V.c4, V.c5]);
    expect(g.zone('p2', 'life')[2]!.faceUp).toBe(true);
  });

  it('QA-OP03 Q50: your own Character can be added to your own Life', () => {
    const g = start();
    expect(canPick(g, g.find('p1', 'characters', V.c4))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c4)]);
    option(g, 'top');
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([V.c4, V.c1, V.c2]);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(true);
  });

  it('"up to 1": may add nothing', () => {
    const g = start();
    none(g);
    expectDecision(g, 'main', 'p1');
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c5, BIG]);
    expect(zoneIds(g, 'p2', 'life')).toEqual([V.c3, V.c4]);
  });

  it('a Character with cost 9 or more is not a candidate, whoever controls it', () => {
    const g = start([BIG], [BIG]);
    expect(canPick(g, g.find('p1', 'characters', BIG))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', BIG))).toBe(false);
  });

  it('reading: Katakuri himself (cost 8, no "other") is a legal choice and goes to your Life face-up', () => {
    const g = start();
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true);
    pick(g, [g.find('p1', 'characters', ID)]);
    option(g, 'top');
    expect(zoneIds(g, 'p1', 'characters')).toEqual([V.c4]);
    expect(zoneIds(g, 'p1', 'life')).toEqual([ID, V.c1, V.c2]);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(true);
  });
});
