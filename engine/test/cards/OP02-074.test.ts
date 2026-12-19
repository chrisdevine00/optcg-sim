/** OP02-074 Saldeath. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-074';
const BLUGORI = V.c1; // OP02-084 [Blugori], no printed [Blocker]
const kw = (g: ReturnType<typeof mk>, side: 'p1' | 'p2', card: string, nth = 0) =>
  g.card(g.find(side, 'characters', card, nth)).keywords;

describe('OP02-074 Saldeath', () => {
  it('your [Blugori] gains [Blocker] while Saldeath is on the field', () => {
    const g = mk(RED, { characters: [ID, BLUGORI] });
    expect(kw(g, 'p1', BLUGORI)).toContain('Blocker');
  });

  it('without Saldeath [Blugori] has no [Blocker]', () => {
    const g = mk(RED, { characters: [BLUGORI] });
    expect(kw(g, 'p1', BLUGORI)).not.toContain('Blocker');
  });

  it('every [Blugori] of yours gains it; other Characters and Saldeath itself do not', () => {
    const g = mk(RED, { characters: [ID, BLUGORI, BLUGORI, V.c2] });
    expect(kw(g, 'p1', BLUGORI, 0)).toContain('Blocker');
    expect(kw(g, 'p1', BLUGORI, 1)).toContain('Blocker');
    expect(kw(g, 'p1', V.c2)).not.toContain('Blocker');
    expect(kw(g, 'p1', ID)).not.toContain('Blocker');
  });

  it('the opponent’s [Blugori] does not gain [Blocker]', () => {
    const g = mk(RED, { characters: [ID] }, { characters: [BLUGORI] });
    expect(kw(g, 'p2', BLUGORI)).not.toContain('Blocker');
  });
});
