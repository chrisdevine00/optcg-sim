/** OP05-067 Zoro-Juurou. */
import { describe, expect, it } from 'vitest';
import { addMost, attackLeader, ca, don, mk, V } from './helpers-op05g3.ts';

const ID = 'OP05-067';
const start = (life: number) =>
  mk({ characters: [ID], life: Array.from({ length: life }, () => V.c1), costArea: ca(2) });

describe('OP05-067 Zoro-Juurou', () => {
  it('[When Attacking] with 3 or less Life: adds 1 DON!! from the DON!! deck, active', () => {
    const g = start(3);
    attackLeader(g, g.find('p1', 'characters', ID));
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
  });
  it('with fewer Life (0 included) it also fires', () => {
    const g = start(1);
    attackLeader(g, g.find('p1', 'characters', ID));
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3 });
  });
  it('boundary: with 4 Life nothing is added', () => {
    const g = start(4);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(don(g, 'p1')).toMatchObject({ active: 2 });
  });
  it('"up to 1": the DON!! count may be 0', () => {
    const g = start(3);
    attackLeader(g, g.find('p1', 'characters', ID));
    g.act({
      type: 'pick',
      choice: {
        option: g
          .legal()
          .filter((a) => a.type === 'pick')
          .map((a) => (a as { choice: { option: string } }).choice.option)
          .at(-1)!,
      },
    });
    expect(don(g, 'p1')).toMatchObject({ active: 2 });
  });
});
