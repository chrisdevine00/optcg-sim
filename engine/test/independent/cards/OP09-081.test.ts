/**
 * OP09-081 Marshall.D.Teach (Leader, Black, 5000, 5 Life, {Blackbeard Pirates}/{The Four Emperors}).
 * "Your [On Play] effects are negated.
 * [Activate: Main] You may trash 1 card from your hand: Your opponent's [On Play] effects are
 * negated until the end of your opponent's next turn."
 * Q&A (OP09): decks may hold [On Play] cards; opponent's [On Play] negated, [When Attacking] not;
 * negated Characters still count as having an [On Play] (QA-PRB01 Q6, "PRB01-001 Sanji").
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  act,
  at,
  atMain,
  COST1,
  COST3,
  endTurn,
  HELMEPPO,
  kind,
  LD,
  OTAMA,
  payWith,
  playFromHand,
  pos,
  TEACH,
  trash,
  hand,
  VN,
} from './helpers-held-ind-gB.ts';
import type { TestGame } from '../../fixtures/index.ts';

/** Teach's controller activates the [Activate: Main], trashing `discard` from hand. */
function activateTeach(g: TestGame, discard: string, nth = 0) {
  const t = g.leader(g.decider);
  const [ability] = abilities(g, t);
  expect(ability).toBeDefined();
  act(g, { type: 'activate', card: t, ability: ability! });
  if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
  payWith(g, [at(g, g.decider, 'hand', discard, nth)]);
}

/** Opponent's turn: the Teach player ends turn, p2 is in the Main Phase. */
function toP2Turn(g: TestGame) {
  endTurn(g);
  expect(atMain(g, 'p2')).toBe(true);
}

describe('OP09-081 Marshall.D.Teach', () => {
  it('own [On Play] is negated: Otama played by Teach asks for no target and changes nothing', () => {
    const g = pos({ leader: TEACH, hand: [OTAMA] }, { characters: [VN.c1] });
    playFromHand(g, OTAMA);
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(at(g, 'p2', 'characters', VN.c1))).toBe(3000);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([OTAMA]);
  });

  it('control: the same Otama under a different Leader asks for its [On Play] target', () => {
    const g = pos({ leader: LD.luffy, hand: [OTAMA] }, { characters: [VN.c1] });
    playFromHand(g, OTAMA);
    expect(kind(g)).toBe('choose');
  });

  it('own [When Attacking] is not negated (Q&A: only [On Play] is)', () => {
    const g = pos(
      { leader: TEACH, characters: [HELMEPPO] },
      { characters: [{ card: COST3, rested: true }] },
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p1', 'characters', HELMEPPO),
      target: at(g, 'p2', 'characters', COST3),
    });
    expect(kind(g)).toBe('choose');
  });

  it('[Activate: Main] costs 1 card from hand: it is trashed and the cost is mandatory', () => {
    const g = pos({ leader: TEACH, hand: [COST1, COST3] });
    activateTeach(g, COST3);
    expect(trash(g)).toEqual([COST3]);
    expect(hand(g)).toEqual([COST1]);
  });

  it('[Activate: Main] cannot be used with an empty hand', () => {
    const g = pos({ leader: TEACH, hand: [] });
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('is not once per turn: a second activation is offered after the first', () => {
    const g = pos({ leader: TEACH, hand: [COST1, COST3] });
    activateTeach(g, COST1);
    expect(atMain(g, 'p1')).toBe(true);
    expect(abilities(g, g.leader('p1'))).toHaveLength(1);
    activateTeach(g, COST3);
    expect(trash(g).sort()).toEqual([COST1, COST3].sort());
  });

  it('opponent [On Play] is not negated before the [Activate: Main] is used', () => {
    const g = pos({ leader: TEACH, characters: [COST1] }, { hand: [OTAMA] }, 'p2');
    playFromHand(g, OTAMA);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
  });

  it("opponent's [On Play] is negated on the opponent's next turn (target never asked)", () => {
    const g = pos({ leader: TEACH, hand: [COST1], characters: [COST3] }, { hand: [OTAMA] });
    activateTeach(g, COST1);
    toP2Turn(g);
    playFromHand(g, OTAMA, 0);
    expect(atMain(g, 'p2')).toBe(true);
    expect(g.power(at(g, 'p1', 'characters', COST3))).toBe(5000);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([OTAMA]);
  });

  it("opponent's [When Attacking] is not negated on that turn (Q&A)", () => {
    const g = pos(
      { leader: TEACH, hand: [COST1], characters: [{ card: COST3, rested: true }] },
      { characters: [HELMEPPO] },
    );
    activateTeach(g, COST1);
    toP2Turn(g);
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', HELMEPPO),
      target: at(g, 'p1', 'characters', COST3),
    });
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
  });

  it("the negation ends at the end of the opponent's next turn: the following turn it works", () => {
    const g = pos(
      { leader: TEACH, hand: [COST1], characters: [COST3] },
      { hand: [OTAMA, OTAMA], deck: [OTAMA, OTAMA, OTAMA, OTAMA, OTAMA, OTAMA] },
    );
    activateTeach(g, COST1);
    toP2Turn(g);
    endTurn(g); // p2 ends the negated turn without playing
    expect(atMain(g, 'p1')).toBe(true);
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    playFromHand(g, OTAMA, 0);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
  });

  it('Q&A: a negated Character still counts as one with [On Play] (Sanji cannot give it [Rush])', () => {
    const g = pos({ leader: TEACH, hand: [COST1] }, { leader: 'PRB01-001', hand: [OTAMA, COST3] });
    activateTeach(g, COST1);
    toP2Turn(g);
    playFromHand(g, OTAMA);
    playFromHand(g, COST3);
    const sanji = g.leader('p2');
    const [ab] = abilities(g, sanji);
    expect(ab).toBeDefined();
    act(g, { type: 'activate', card: sanji, ability: ab! });
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    expect(kind(g)).toBe('choose');
    const names = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(names).toContain(at(g, 'p2', 'characters', COST3));
    expect(names).not.toContain(at(g, 'p2', 'characters', OTAMA));
  });
});
