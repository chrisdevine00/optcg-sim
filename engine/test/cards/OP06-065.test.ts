/** OP06-065 Vinsmoke Niji (cost 5). */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play, expectDecision } from './helpers.ts';
import { canPick, dn, mk, V } from './helpers-op06g3.ts';
import type { TestGame } from '../fixtures/index.ts';

const ID = 'OP06-065';
const start = (mine = 5, theirs = 5) =>
  mk(
    { hand: [ID], costArea: dn(mine) },
    { costArea: dn(theirs), characters: [V.c2, V.c3, V.c4, V.c5] },
  );
/** The mode whose label starts with `text`. */
const mode = (g: TestGame, text: string) => {
  const d = expectDecision(g, 'choose', 'p1');
  const o = d.options!.find((x) => String(x.label).startsWith(text));
  if (!o) throw new Error(`no mode ${text}: ${JSON.stringify(d.options)}`);
  g.act({ type: 'pick', choice: { option: o.id } });
};
const KO = 'K.O.';
const BOUNCE = 'Return';

describe('OP06-065 Vinsmoke Niji', () => {
  it('[On Play] with no more DON!! than the opponent: K.O. up to 1 Character with a cost of 2 or less', () => {
    const g = start();
    play(g, ID);
    mode(g, KO);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c2]);
  });

  it('or returns up to 1 Character with a cost of 4 or less to the hand (QA-OP06 Q30: a cost of 2 or less may be chosen)', () => {
    const g = start();
    play(g, ID);
    mode(g, BOUNCE);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([V.c4]);
    expect(g.find('p2', 'characters', V.c2)).toBeTruthy();
  });

  it('QA-OP06 Q30: the cost-2 Character may be returned to the hand', () => {
    const g = start();
    play(g, ID);
    mode(g, BOUNCE);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'hand').map((c) => c.card)).toEqual([V.c2]);
  });

  it('with more DON!! than the opponent nothing is asked', () => {
    const g = start(6, 5);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(4);
  });

  it('"up to 1": may choose nobody in either mode', () => {
    const g = start();
    play(g, ID);
    mode(g, KO);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
  });
});
