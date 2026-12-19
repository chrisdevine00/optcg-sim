/** OP02-031 Kouzuki Toki. */
import { describe, expect, it } from 'vitest';
import { mk, RED } from './helpers-op08g2.ts';
import { V } from './helpers.ts';
import { koByEffect } from './helpers-op14g4.ts';

const ID = 'OP02-031';
const ODEN = 'OP02-030';
const YAMATO = 'OP02-042'; // also named [Kouzuki Oden]
const has = (g: ReturnType<typeof mk>) =>
  g.card(g.find('p1', 'characters', ID)).keywords.includes('Blocker');

describe('OP02-031 Kouzuki Toki', () => {
  it('gains [Blocker] while you have a [Kouzuki Oden] Character', () => {
    expect(has(mk(RED, { characters: [ID, ODEN] }))).toBe(true);
  });

  it('has no [Blocker] without one', () => {
    expect(has(mk(RED, { characters: [ID, V.c1] }))).toBe(false);
  });

  it('[Yamato], treated as [Kouzuki Oden], counts (Q30)', () => {
    expect(has(mk(RED, { characters: [ID, YAMATO] }))).toBe(true);
  });

  it('loses it when the [Kouzuki Oden] leaves the field', () => {
    const g = mk(RED, { characters: [ID, ODEN] });
    koByEffect(g, 'p1', ODEN);
    // Oden's [On K.O.] may ask for a pick; the Blocker check is on the board either way.
    expect(has(g)).toBe(false);
  });

  it('a [Kouzuki Oden] of the opponent does not count', () => {
    expect(has(mk(RED, { characters: [ID] }, { characters: [ODEN] }))).toBe(false);
  });
});
