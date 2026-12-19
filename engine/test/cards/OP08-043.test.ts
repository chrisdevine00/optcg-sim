/** OP08-043 Edward.Newgate. */
import { describe, expect, it } from 'vitest';
import { whyNot } from '@optcg/engine';
import { applyOp, withKeywords } from '../../src/testing.ts';
import {
  dec,
  game,
  hand,
  payDon,
  pick,
  play,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  PURPLE,
  trash,
  V,
} from './helpers.ts';

const NEWGATE = 'OP08-043';
/** ST22-001 Ace & Newgate: a Blue {Whitebeard Pirates} Leader with only an [Activate: Main]. */
const WB_LEADER = 'ST22-001';

const setup = (o: { leader?: string; life?: number; p2Hand?: string[] } = {}) =>
  game(
    {
      leader: o.leader ?? WB_LEADER,
      hand: [NEWGATE],
      life: Array.from({ length: o.life ?? 2 }, () => PURPLE),
      costArea: { active: 10, rested: 0 },
    },
    {
      leader: PLAIN_PURPLE,
      characters: [V.c2],
      hand: o.p2Hand ?? [PURPLE],
      costArea: { active: 8, rested: 0 },
    },
  );
type G = ReturnType<typeof setup>;
const playNewgate = (g: G) => {
  play(g, NEWGATE);
  payDon(g);
};
const toP2 = (g: G) => {
  g.act({ type: 'endTurn' });
  expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
};
const canAttack = (g: G, id: string) =>
  g.legal().some((a) => a.type === 'attack' && a.attacker === id);
const c2 = (g: G) => g.find('p2', 'characters', V.c2);

describe('OP08-043 Edward.Newgate', () => {
  it('[On Play] with a Whitebeard Pirates Leader and 2 Life: the opponent’s Characters attack only by trashing 2', () => {
    const g = setup();
    playNewgate(g);
    toP2(g);
    expect(g.card(c2(g)).attackCost?.hand).toBe(2);
    expect(hand(g, 'p2')).toHaveLength(2); // 1 + the draw
    g.act({ type: 'attack', attacker: c2(g), target: g.leader('p1') });
    pick(
      g,
      g.zone('p2', 'hand').map((c) => c.instance),
    );
    expect(hand(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toHaveLength(2);
    expect(dec(g)?.kind).toBe('block');
  });

  it('with fewer than 2 cards in hand the Character cannot attack at all (OP11-058 Q29)', () => {
    const g = setup({ p2Hand: [] });
    playNewgate(g);
    toP2(g);
    expect(canAttack(g, c2(g))).toBe(false);
    expect(
      whyNot(g.state, 'p2', { type: 'attack', attacker: c2(g), target: g.leader('p1') })?.text,
    ).toMatch(/trash 2 cards/);
    expect(canAttack(g, g.leader('p2'))).toBe(true); // the Leader is not selected
  });

  it('does nothing with 3 Life, even if the Life drops to 2 later (QA-OP08 Q10)', () => {
    const g = setup({ life: 3, p2Hand: [] });
    playNewgate(g);
    g.state = applyOp(g.state, { op: 'lifeToHand', player: 'p1', n: 1 }).state;
    expect(g.life('p1')).toBe(2);
    toP2(g);
    expect(g.card(c2(g)).attackCost).toBeUndefined();
    expect(canAttack(g, c2(g))).toBe(true);
  });

  it('does nothing without a Whitebeard Pirates Leader', () => {
    const g = setup({ leader: PLAIN_BLUE, p2Hand: [] });
    playNewgate(g);
    toP2(g);
    expect(canAttack(g, c2(g))).toBe(true);
  });

  it('a Character played afterwards attacks without trashing (QA-OP08 Q9)', () => {
    const g = setup({ p2Hand: [V.c3] });
    g.state = withKeywords(g.state, V.c3, ['Rush']);
    playNewgate(g);
    toP2(g);
    play(g, V.c3);
    payDon(g);
    const late = g.find('p2', 'characters', V.c3);
    expect(g.card(late).attackCost).toBeUndefined();
    const before = hand(g, 'p2').length;
    g.act({ type: 'attack', attacker: late, target: g.leader('p1') });
    expect(dec(g)?.kind).toBe('block');
    expect(hand(g, 'p2')).toHaveLength(before);
  });

  it('lasts until the end of the opponent’s next turn only', () => {
    const g = setup({ p2Hand: [] });
    playNewgate(g);
    toP2(g);
    expect(canAttack(g, c2(g))).toBe(false);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(g.card(c2(g)).attackCost).toBeUndefined();
    expect(canAttack(g, c2(g))).toBe(true);
  });
});
