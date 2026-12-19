/** OP06-086 Gecko Moria (cost 8). */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, option, pick, play, times } from './helpers.ts';
import { canPick, dn, mk, V } from './helpers-op06g3.ts';
import { finishOrder } from './helpers-luffyace.ts';
import type { TestGame } from '../fixtures/index.ts';

const ID = 'OP06-086';
const start = (trash: string[] = [V.c4, V.c2, V.c1, V.c5], p1: object = {}) =>
  mk({ hand: [ID], trash, costArea: dn(10), ...p1 }, {});
const field = (g: TestGame) => g.zone('p1', 'characters').filter((c) => c.card !== ID);
const mode = (g: TestGame, text: string) => {
  const d = expectDecision(g, 'choose', 'p1');
  const o = d.options!.find((x) => String(x.label).includes(text));
  if (!o) throw new Error(`no mode ${text}: ${JSON.stringify(d.options)}`);
  g.act({ type: 'pick', choice: { option: o.id } });
};

describe('OP06-086 Gecko Moria', () => {
  it('[On Play] chooses a cost-4-or-less and a cost-2-or-less Character from the trash and plays one active, the other rested (cost-4 card active)', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'trash', V.c5))).toBe(false); // cost 5
    pick(g, [g.find('p1', 'trash', V.c4)]);
    expect(canPick(g, g.find('p1', 'trash', V.c4))).toBe(false); // already chosen
    expect(canPick(g, g.find('p1', 'trash', V.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', V.c1))).toBe(true);
    pick(g, [g.find('p1', 'trash', V.c2)]);
    mode(g, 'cost-4');
    const f = field(g);
    expect(f.map((c) => c.card).sort()).toEqual([V.c4, V.c2].sort());
    expect(g.card(g.find('p1', 'characters', V.c4)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', V.c2)).rested).toBe(true);
  });

  it('R11: the player may play the cost-2 card active and the cost-4 card rested instead', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'trash', V.c4)]);
    pick(g, [g.find('p1', 'trash', V.c2)]);
    mode(g, 'cost-2');
    expect(g.card(g.find('p1', 'characters', V.c4)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', V.c2)).rested).toBe(false);
  });

  it('QA-OP06 Q44: with only one card chosen it is played active', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'trash', V.c4)]);
    none(g);
    expect(dec(g)?.kind).toBe('main');
    expect(g.card(g.find('p1', 'characters', V.c4)).rested).toBe(false);
    expect(field(g)).toHaveLength(1);
  });

  it('only the cost-2 card chosen: played active too', () => {
    const g = start([V.c2]);
    play(g, ID);
    none(g);
    pick(g, [g.find('p1', 'trash', V.c2)]);
    expect(g.card(g.find('p1', 'characters', V.c2)).rested).toBe(false);
  });

  it('a cost-2 card chosen first is not offered again as the second card; "up to": nothing chosen plays nothing', () => {
    const g = start([V.c2, V.c1]);
    play(g, ID);
    pick(g, [g.find('p1', 'trash', V.c2)]);
    expect(canPick(g, g.find('p1', 'trash', V.c2))).toBe(false);
    none(g);
    const h = start();
    play(h, ID);
    none(h);
    none(h);
    expect(field(h)).toHaveLength(0);
    expect(h.zone('p1', 'trash')).toHaveLength(4);
  });

  it('QA-OP06 Q58: a Character trashed by the 5-Character rule before its [On Play] resolves does not resolve it', () => {
    // 3 vanillas + Moria = 4 Characters. Playing a 5th then a 6th trashes one: the first ([Vinsmoke Reiju], draws 2) is chosen.
    const REIJU = 'OP06-069';
    const g = mk(
      { hand: [ID, V.c1], trash: [REIJU, V.c2], characters: times(3, V.c1), costArea: dn(10) },
      { costArea: dn(15 - 5) },
    );
    play(g, ID);
    pick(g, [g.find('p1', 'trash', REIJU)]);
    pick(g, [g.find('p1', 'trash', V.c2)]);
    mode(g, 'cost-4');
    // The sixth Character forces a trash; choose [Vinsmoke Reiju].
    const d = dec(g);
    expect(d?.kind).toBe('choose');
    pick(g, [g.find('p1', 'characters', REIJU)]);
    finishOrder(g);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(REIJU);
    expect(g.zone('p1', 'hand')).toHaveLength(1); // no draw 2 from the trashed Reiju
  });

  it("QA-OP06 Q57: both played Characters' [On Play] effects are ordered by their player", () => {
    const REIJU = 'OP06-069'; // [On Play] draw 2 (DON!! condition holds)
    const SANJI = 'OP06-082'; // cost 2, [On Play] (its condition is inside the effect, so it is queued)
    const g = mk({ hand: [ID], trash: [REIJU, SANJI], costArea: dn(10) }, { costArea: dn(10) });
    play(g, ID);
    pick(g, [g.find('p1', 'trash', REIJU)]);
    pick(g, [g.find('p1', 'trash', SANJI)]);
    mode(g, 'cost-4');
    expect(dec(g)?.kind).toBe('order');
    expect(dec(g)?.player).toBe('p1');
  });
});
