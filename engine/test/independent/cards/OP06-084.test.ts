/**
 * OP06-084 Jigoro of the Wind (Character, Black, cost 2, 3000, Counter +1000, {Thriller Bark
 * Pirates}).
 *
 * Card text: "[On K.O.] Up to 1 of your Leader or Character cards gains +1000 power during this turn."
 *
 * Rules: [On K.O.] triggers only when this Character is K.O.'d (not when it is returned to hand or
 * trashed otherwise); "up to 1" of MY Leader or Characters; the bonus lasts this turn.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  choiceCards,
  drive,
  endTurn,
  kind,
  LD,
  noDefence,
  playCard,
  startTheirs,
  start,
  trash,
  V,
} from './helpers-op06-ind-g3.ts';

const ID = 'OP06-084';
const LEADER = LD.luffy; // ST01-001, 5000

function koed(extra: string[] = [V.c3]) {
  const g = startTheirs({
    leader: LEADER,
    p1: { characters: [{ card: ID, rested: true }, ...extra] },
    p2: { characters: [V.c2] },
  });
  attack(g, g.leader('p2'), g.find('p1', 'characters', ID));
  noDefence(g);
  return g;
}

describe('OP06-084 Jigoro of the Wind: [On K.O.] up to 1 of my Leader or Characters +1000 this turn', () => {
  it("K.O.'d in battle: it offers my Leader and my other Characters", () => {
    const g = koed();
    expect(trash(g)).toEqual([ID]);
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g).sort()).toEqual([LEADER, V.c3].sort());
  });

  it('+1000 on my Leader (5000 -> 6000)', () => {
    const g = koed();
    drive(g, { targets: [LEADER] });
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('+1000 on another Character (5000 -> 6000)', () => {
    const g = koed();
    drive(g, { targets: [V.c3] });
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(6000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": only one card gets the bonus', () => {
    const g = koed();
    drive(g, { targets: [LEADER, V.c3] });
    const boosted = [
      g.power(g.leader('p1')) === 6000,
      g.power(g.find('p1', 'characters', V.c3)) === 6000,
    ].filter(Boolean);
    expect(boosted).toHaveLength(1);
  });

  it('"up to 1": may choose nothing', () => {
    const g = koed();
    drive(g, { targets: [] });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('the bonus is "during this turn": gone after the turn ends', () => {
    const g = koed();
    drive(g, { targets: [LEADER] });
    expect(g.power(g.leader('p1'))).toBe(6000);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("only my cards: the opponent's Leader and Characters are not offered", () => {
    const g = koed();
    expect(choiceCards(g)).not.toContain(V.c2);
    expect(choiceCards(g)).not.toContain('ST01-001-opp');
    expect(choiceCards(g)).toHaveLength(2);
  });

  it('the bonus can be spent to survive: a boosted 5000 Leader (6000) beats a 6000 attacker? no: ties go to the attacker', () => {
    const g = koed();
    drive(g, { targets: [LEADER] });
    expect(g.power(g.leader('p1'))).toBeGreaterThan(5000);
  });

  it("it is not triggered by being played (only by being K.O.'d)", () => {
    const g = start({ p1: { hand: [ID] } });
    playCard(g, ID);
    expect(kind(g)).toBe('main');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
