/** OP05-039 Stick-Stickem Meteora. */
import { describe, expect, it } from 'vitest';
import {
  at,
  canPick,
  cardsIn,
  damageWithP2,
  dec,
  endCounter,
  expectDecision,
  game,
  isRested,
  none,
  passBlock,
  pick,
  PLAIN_BLUE,
  rested,
  V,
} from './helpers-op05g2.ts';

const ID = 'OP05-039';

describe('OP05-039 Stick-Stickem Meteora', () => {
  /** p2's `attacker` (cost 3, 5000) attacks p1's Leader; p1 holds the Event with 2 active DON!!. */
  const counter = (others: Parameters<typeof game>[1]['characters'] = []) => {
    const g = game(
      { leader: 'ST01-001', hand: [ID], costArea: { active: 2, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c3, ...(others ?? [])] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
    passBlock(g);
    expectDecision(g, 'counter', 'p1');
    g.act({ type: 'activate', card: g.find('p1', 'hand', ID), ability: 'counter' });
    return g;
  };

  it("[Counter]: +4000 power during this battle; then K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less", () => {
    const g = counter([rested(V.c2), V.c1, rested(V.c4)]);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(canPick(g, at(g, 'p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c1))).toBe(false); // active
    expect(canPick(g, at(g, 'p2', 'characters', V.c4))).toBe(false); // cost 4
    pick(g, [at(g, 'p2', 'characters', V.c2)]);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([V.c2]);
  });

  it('Q18: K.O.ing the attacking Character (rested by attacking) ends the battle with no Damage Step', () => {
    const g = counter();
    pick(g, [g.leader('p1')]);
    pick(g, [at(g, 'p2', 'characters', V.c3)]);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([V.c3]);
    expectDecision(g, 'counter', 'p1'); // the Counter Step carries on
    endCounter(g);
    expect(cardsIn(g, 'p1', 'life')).toHaveLength(3); // no Damage Step
    expect(dec(g)?.kind).toBe('main');
    expect(dec(g)?.player).toBe('p2');
  });

  it('"up to 1": the K.O. may be skipped (the +4000 stays)', () => {
    const g = counter([rested(V.c2)]);
    pick(g, [g.leader('p1')]);
    none(g);
    expect(cardsIn(g, 'p2', 'characters')).toContain(V.c2);
    expect(g.power(g.leader('p1'))).toBe(9000);
    endCounter(g);
  });

  it('with no rested Character of cost 3 or less only the power is given', () => {
    const g = counter([V.c2]);
    pick(g, [g.leader('p1')]);
    // the attacker (cost 3, rested) is the only candidate; it may be left alone
    none(g);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([]);
  });

  it("[Trigger]: K.O. up to 1 of your opponent's rested Characters with a cost of 5 or less", () => {
    const g = damageWithP2(ID, {}, [V.c7, rested(V.c5), rested(V.c6), V.c4]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, at(g, 'p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c6))).toBe(false); // cost 6
    expect(canPick(g, at(g, 'p2', 'characters', V.c4))).toBe(false); // active
    expect(isRested(g, at(g, 'p2', 'characters', V.c5))).toBe(true);
    pick(g, [at(g, 'p2', 'characters', V.c5)]);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([V.c5]);
  });
});
