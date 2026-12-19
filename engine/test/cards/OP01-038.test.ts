/** OP01-038 Kanjuro. */
import { describe, expect, it } from 'vitest';
import { dec, hand, none, pick, trash, V } from './helpers.ts';
import { applyOp } from '../../src/testing.ts';
import { attackLeader, canPick, finishBattle, mk, restedCard } from './helpers-op01g2.ts';

const ID = 'OP01-038';
const start = (don = 1, p1hand: string[] = []) =>
  mk(
    { characters: [{ card: ID, don }], hand: p1hand },
    { characters: [restedCard(V.c1), restedCard(V.c2), restedCard(V.c3), V.c1] },
  );
const me = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP01-038 Kanjuro', () => {
  it('[DON!! x1][When Attacking]: K.O.s up to 1 opposing rested Character with a cost of 2 or less', () => {
    const g = start();
    attackLeader(g, me(g));
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true); // cost 2: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false); // rested, but cost 3
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).not.toContain(V.c2);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('an active Character is not a candidate (only the active cost-1 Character is left out)', () => {
    const g = mk({ characters: [{ card: ID, don: 1 }] }, { characters: [V.c1, restedCard(V.c3)] });
    attackLeader(g, g.find('p1', 'characters', ID));
    // No candidate: the pick is asked at max 0 (or not at all).
    if (dec(g)?.kind === 'choose') none(g);
    finishBattle(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": may choose nobody; without a DON!! card given nothing happens', () => {
    const g = start();
    attackLeader(g, me(g));
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
    const h = start(0);
    attackLeader(h, me(h));
    expect(dec(h)?.kind).toBe('block');
  });

  it('[On K.O.]: the opponent chooses 1 card from your hand (face-down: at random) and it is trashed', () => {
    const g = start(0, [V.c1, V.c2, V.c3]);
    g.state = applyOp(g.state, { op: 'ko', card: me(g), by: 'p2' }).state;
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(trash(g, 'p1')).toHaveLength(2); // Kanjuro and the chosen card
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
  });

  it('[On K.O.] with an empty hand does nothing', () => {
    const g = start(0);
    g.state = applyOp(g.state, { op: 'ko', card: me(g), by: 'p2' }).state;
    expect(hand(g, 'p1')).toHaveLength(0);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('[On K.O.] also fires when it is K.O.d in battle, and trashes exactly 1', () => {
    const g = start(0, [V.c1, V.c2]);
    // The opponent attacks Kanjuro (rested) with a 9000 Character on their turn.
    g.state = applyOp(g.state, { op: 'rest', card: me(g) }).state;
    g.act({ type: 'endTurn' });
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c1, 1),
      target: me(g),
    });
    // A 3000 attacker does not beat 3000? It ties and K.O.s (attacker >= defender).
    finishBattle(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).not.toContain(ID);
    expect(hand(g, 'p1')).toHaveLength(1);
  });
});
