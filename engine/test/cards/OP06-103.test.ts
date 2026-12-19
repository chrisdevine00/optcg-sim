/** OP06-103 Kawamatsu. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  dec,
  expectDecision,
  option,
  pick,
  PLAIN_BLUE,
  PURPLE,
  V,
} from './helpers.ts';
import { damageGame } from './helpers-hancock-rosi.ts';
import { attackLeader, canPick, fill, mk, names, shrink } from './helpers-op06g4.ts';

const ID = 'OP06-103';

/** Kawamatsu attacks; p1's Characters are Kawamatsu and `others`; the 0 power one is the first of them. */
const start = (others: string[], zeroFirst = true) => {
  const g = mk({ characters: [ID, ...others], hand: [V.c1, V.c2, V.c3], life: [V.c4, V.c5] });
  if (zeroFirst) shrink(g, g.find('p1', 'characters', others[0]!), 3000, 'p2');
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP06-103 Kawamatsu', () => {
  it('[When Attacking]: trashes 2 cards, then adds a 0 power Character to the top of your Life face-up', () => {
    const g = start([V.c1]);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    option(g, dec(g)!.options!.find((o) => /top/i.test(o.label))!.id);
    const life = g.zone('p1', 'life');
    expect(life.map((c) => c.card)).toEqual([V.c1, V.c4, V.c5]);
    expect(life[0]!.faceUp).toBe(true);
    expect(names(g, 'p1', 'characters')).toEqual([ID]);
    expect(g.zone('p1', 'trash')).toHaveLength(2);
  });
  it('may go to the bottom of the Life cards', () => {
    const g = start([V.c1]);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    option(g, dec(g)!.options!.find((o) => /bottom/i.test(o.label))!.id);
    expect(names(g, 'p1', 'life')).toEqual([V.c4, V.c5, V.c1]);
  });
  it('only a Character with exactly 0 power qualifies (Kawamatsu himself at 5000 and a 3000 one do not)', () => {
    const g = start([V.c1, V.c2]);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
  });
  it('a power below 0 is not 0 (Q&A OP06 Q49)', () => {
    const g = mk({ characters: [ID, V.c1], hand: [V.c1, V.c2, V.c3], life: [V.c4, V.c5] });
    shrink(g, g.find('p1', 'characters', V.c1), 4000, 'p2');
    attackLeader(g, g.find('p1', 'characters', ID));
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(g.zone('p1', 'life')).toHaveLength(2);
    expect(names(g, 'p1', 'characters')).toEqual([ID, V.c1]);
  });
  it('the cost is optional and needs 2 cards in hand', () => {
    const g = start([V.c1]);
    decline(g);
    expect(g.zone('p1', 'hand')).toHaveLength(3);
    const h = mk({ characters: [ID, V.c1], hand: [V.c1], life: [V.c4] });
    attackLeader(h, h.find('p1', 'characters', ID));
    expect(h.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
  });
  it('[Trigger]: plays this card when the opponent has 3 or less Life', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE }, { life: fill(3, PURPLE) });
    g.act({ type: 'trigger', activate: true });
    expect(names(g, 'p1', 'characters')).toEqual([ID]);
    expectDecision(g, 'main');
  });
  it('[Trigger]: nothing with 4 Life on the opponent side', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE }, { life: fill(4, PURPLE) });
    g.act({ type: 'trigger', activate: true });
    expect(names(g, 'p1', 'characters')).toEqual([]);
  });
});
