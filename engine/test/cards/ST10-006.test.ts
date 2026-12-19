/** ST10-006 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { dec, endCounter, expectDecision, passBlock, pick, V } from './helpers.ts';
import { attackLeader, BLK2, BLK6, canPick, mk } from './helpers-st1011g1.ts';

const ID = 'ST10-006';
const block = (g: ReturnType<typeof mk>, card: string) =>
  g.act({ type: 'block', blocker: g.find('p2', 'characters', card) });

describe('ST10-006 Monkey.D.Luffy', () => {
  it('is printed [Rush]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Rush');
  });

  it('when the opponent activates a [Blocker]: K.O. up to 1 of their Characters with 8000 power or less', () => {
    const g = mk({ characters: [ID] }, { characters: [BLK2, V.c6] });
    attackLeader(g, g.find('p1', 'characters', ID));
    block(g, BLK2);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c6]);
  });

  it('only power 8000 or less is a candidate (9000 is not)', () => {
    const g = mk({ characters: [ID] }, { characters: [BLK2, V.c7] });
    attackLeader(g, g.find('p1', 'characters', ID));
    block(g, BLK2);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
  });

  it('QA-ST10 Q6: any opponent Character may be K.O.d, not only the one that blocked', () => {
    const g = mk({ characters: [ID] }, { characters: [BLK2, V.c3] });
    attackLeader(g, g.find('p1', 'characters', ID));
    block(g, BLK2);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([BLK2]);
    // The battle goes on against the blocker: the Counter Step follows.
    expectDecision(g, 'counter', 'p2');
  });

  it('QA-ST10 Q7: K.O.ing the blocker ends the battle without the Counter Step', () => {
    const g = mk({ characters: [ID] }, { characters: [BLK2] });
    attackLeader(g, g.find('p1', 'characters', ID));
    block(g, BLK2);
    pick(g, [g.find('p2', 'characters', BLK2)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });

  it('"up to 1": may be declined', () => {
    const g = mk({ characters: [ID] }, { characters: [BLK2] });
    attackLeader(g, g.find('p1', 'characters', ID));
    block(g, BLK2);
    g.act({ type: 'done' });
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('[Once Per Turn]: a second blocked attack in the same turn does not K.O.', () => {
    const g = mk({ characters: [ID, V.c4] }, { characters: [BLK2, BLK6] });
    attackLeader(g, g.find('p1', 'characters', ID));
    block(g, BLK2);
    pick(g, [g.find('p2', 'characters', BLK2)]);
    attackLeader(g, g.find('p1', 'characters', V.c4));
    block(g, BLK6);
    expect(dec(g)?.kind).toBe('counter');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    endCounter(g);
  });

  it('does not fire when no [Blocker] is activated', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c3] });
    attackLeader(g, g.find('p1', 'characters', ID));
    passBlock(g);
    expect(dec(g)?.kind).toBe('counter');
  });
});
