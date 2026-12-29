/** The drills' options: what was used last is kept, and what the address asks for wins over it. */
import { describe, expect, it } from 'vitest';
import { openingOptions, readOptions, runPath } from '../src/drills/DrillsRoute.tsx';
import { drillOfPath, queryOf } from '../src/drills/query.ts';

const FIRST = { archetype: '', seat: '', source: 'mine', count: 10, factor: null };

describe('the options used last', () => {
  it('are the defaults the first time, and for anything that cannot be read', () => {
    for (const raw of [null, '', 'null', '{', '[]', '7', '{"count":"many","seat":3,"factor":99}'])
      expect(readOptions(raw), String(raw)).toEqual(FIRST);
  });
  it('are kept value by value', () => {
    expect(readOptions('{"seat":"second","source":"bank","count":5,"archetype":"gone"}')).toEqual({
      ...FIRST,
      seat: 'second',
      source: 'bank',
      count: 5,
    });
  });
});

describe('the address', () => {
  it('wins over them', () => {
    const last = readOptions('{"seat":"second","count":5}');
    expect(openingOptions(queryOf('?seat=first'), last)).toMatchObject({ seat: 'first', count: 5 });
    expect(openingOptions(queryOf(''), last)).toEqual(last);
  });
  it('goes on to the run, with the deck and the matchup it came with', () => {
    const q = queryOf('?deck=franky-base&source=bank');
    const to = new URL(runPath('mulligan', openingOptions(q, readOptions(null)), q), 'http://x');
    expect(to.pathname).toBe('/drills/mulligan/run');
    expect(Object.fromEntries(to.searchParams)).toEqual({
      deck: 'franky-base',
      source: 'bank',
      count: '10',
    });
  });
  it('names the drill on the stage', () => {
    expect(drillOfPath('/drills/lethal')).toBe('lethal');
    expect(drillOfPath('/drills')).toBeNull();
    expect(drillOfPath('/drills/nope')).toBeNull();
  });
});
