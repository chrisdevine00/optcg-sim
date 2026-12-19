/** ST10-013 Eustass"Captain"Kid. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, none, play, pick } from './helpers.ts';
import { attackLeader, mk, payDon, PLAIN_PURPLE } from './helpers-st1011g1.ts';

const ID = 'ST10-013';
const base = (g: ReturnType<typeof mk>) => g.power(g.leader('p1'));

describe('ST10-013 Eustass"Captain"Kid', () => {
  it('[On Play] DON!! -1: up to 1 of your Leader gains +1000 power until the start of your next turn', () => {
    const g = mk({ hand: [ID], costArea: { active: 7, rested: 0 } });
    const before = base(g);
    play(g, ID);
    accept(g);
    payDon(g);
    if (dec(g)?.kind === 'choose') pick(g, [g.leader('p1')]);
    expect(base(g)).toBe(before! + 1000);
    expect(don(g, 'p1').deck).toBe(4);
  });

  it('[When Attacking]: the same', () => {
    const g = mk({ characters: [ID] });
    const before = base(g);
    attackLeader(g, g.find('p1', 'characters', ID));
    accept(g);
    payDon(g);
    if (dec(g)?.kind === 'choose') pick(g, [g.leader('p1')]);
    expect(base(g)).toBe(before! + 1000);
  });

  it('the DON!! -1 cost may be declined', () => {
    const g = mk({ characters: [ID] });
    attackLeader(g, g.find('p1', 'characters', ID));
    decline(g);
    expect(don(g, 'p1').deck).toBe(5);
  });

  it('"up to 1": the Leader may be left alone after the cost was paid', () => {
    const g = mk({ characters: [ID] });
    const before = base(g);
    attackLeader(g, g.find('p1', 'characters', ID));
    accept(g);
    payDon(g);
    if (dec(g)?.kind === 'choose') none(g);
    expect(base(g)).toBe(before);
    expect(don(g, 'p1').deck).toBe(6);
  });

  it('only the Leader gains the power, not the Character', () => {
    const g = mk({ characters: [ID], leader: PLAIN_PURPLE });
    attackLeader(g, g.find('p1', 'characters', ID));
    accept(g);
    payDon(g);
    if (dec(g)?.kind === 'choose') pick(g, [g.leader('p1')]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(8000);
  });
});
