/** OP03-043 Gaimon. */
import { describe, expect, it } from 'vitest';
import { applyOp, withKeywords } from '../../src/testing.ts';
import {
  accept,
  dec,
  decline,
  expectDecision,
  game,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  times,
  trash,
  V,
} from './helpers.ts';

const ID = 'OP03-043'; // cost 2, 0 power
const mk = (deck = 10) =>
  game(
    { leader: PLAIN_PURPLE, characters: [ID, V.c7], deck: times(deck, V.c1) },
    { leader: PLAIN_BLUE },
  );
type G = ReturnType<typeof mk>;
const attack = (g: G, attacker: string | null) => {
  g.act({
    type: 'attack',
    attacker: attacker ? g.find('p1', 'characters', attacker) : g.leader('p1'),
    target: g.leader('p2'),
  });
  g.act({ type: 'block', blocker: null });
  g.act({ type: 'endCounter' });
};
const onField = (g: G) => g.zone('p1', 'characters').some((c) => c.card === ID);

describe('OP03-043 Gaimon', () => {
  it("QA-OP03 Q18, Q21: another Character's attack deals damage: trash 3, then this Character, before the [Trigger]", () => {
    const g = mk();
    attack(g, V.c7);
    accept(g);
    expect(g.zone('p1', 'deck')).toHaveLength(7);
    expect(onField(g)).toBe(false);
    expect(trash(g, 'p1')).toContain(ID);
    expect(trash(g, 'p1')).toHaveLength(4);
    expectDecision(g, 'trigger', 'p2');
  });

  it("QA-OP03 Q18: the Leader's attack counts too; declined, nothing happens", () => {
    const g = mk();
    attack(g, null);
    decline(g);
    expect(onField(g)).toBe(true);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
    expectDecision(g, 'trigger', 'p2');
  });

  it('QA-OP03 Q19: a Life card moved by an effect does not activate it', () => {
    const g = mk();
    g.state = applyOp(g.state, { op: 'damage', player: 'p2', n: 1, by: 'p1' }).state;
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: false });
    g.state = applyOp(g.state, { op: 'lifeToHand', player: 'p2', n: 1 }).state;
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(onField(g)).toBe(true);
  });

  it('QA-OP03 Q20: a [Double Attack] dealing 2 damage activates it once', () => {
    const g = mk();
    g.state = withKeywords(g.state, V.c7, ['Double Attack']);
    attack(g, V.c7);
    decline(g);
    g.act({ type: 'trigger', activate: false });
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: false });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('R16: with an empty deck nothing is trashed, so this Character stays', () => {
    const g = mk(0);
    attack(g, V.c7);
    accept(g);
    expect(onField(g)).toBe(true);
    expectDecision(g, 'trigger', 'p2');
  });
});
