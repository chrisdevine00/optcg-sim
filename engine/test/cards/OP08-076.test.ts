/** OP08-076 It's to Die For. */
import { describe, expect, it } from 'vitest';
import { addMost, don, endCounter, expectDecision, passBlock, V } from './helpers.ts';
import { mk } from './helpers-op08g1.ts';

const ID = 'OP08-076';
const start = (opp: string[]) =>
  mk(
    { hand: [ID], costArea: { active: 3, rested: 0 } },
    { characters: opp },
  );
const cast = (g: ReturnType<typeof start>) => g.act({ type: 'playCard', card: g.find('p1', 'hand', ID) });

describe("OP08-076 It's to Die For", () => {
  it('[Main]: adds up to 1 DON!! as active; with an opposing Character of 6000 power or more, 1 more', () => {
    const g = start([V.c6]);
    cast(g);
    addMost(g);
    addMost(g);
    // 3 active, minus the Event's cost of 3, plus 2 added active
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 3, deck: 5 });
  });

  it('boundary: 6000 qualifies, 5000 does not', () => {
    const g = start([V.c4]); // cost 4 / 6000
    cast(g);
    addMost(g);
    addMost(g);
    expect(don(g, 'p1').active).toBe(2);
    const h = start([V.c3]); // 5000
    cast(h);
    addMost(h);
    expectDecision(h, 'main', 'p1');
    expect(don(h, 'p1').active).toBe(1);
  });

  it('"up to 1": the first DON!! may be declined and the second still follows the condition', () => {
    const g = start([V.c6]);
    cast(g);
    const d = expectDecision(g, 'choose', 'p1');
    const none = d.options!.find((o) => /0|none/i.test(o.label ?? '') || o.id === '0');
    g.act({ type: 'pick', choice: { option: none!.id } });
    addMost(g);
    expect(don(g, 'p1').active).toBe(1);
  });

  it('only an opposing Character counts for the 6000 condition', () => {
    const g = mk({ hand: [ID], costArea: { active: 3, rested: 0 }, characters: [V.c6] }, {});
    cast(g);
    addMost(g);
    expectDecision(g, 'main', 'p1');
    expect(don(g, 'p1').active).toBe(1);
  });

  it('[Trigger]: adds up to 1 DON!! from the DON!! deck as active', () => {
    const g = mk(
      { life: [ID, V.c1, V.c1], costArea: { active: 3, rested: 0 } },
      { characters: [V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c4),
      target: g.leader('p1'),
    });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 4, deck: 6 });
  });
});
