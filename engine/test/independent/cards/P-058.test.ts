/**
 * P-058 Where the Wind Blows (Green Event, cost 2, {FILM}/{Music}).
 * "[Main] If your Leader is [Uta], set all of your [FILM] type Characters as active at the end of this turn."
 * "[Trigger] Set all of your [FILM] type Characters as active."
 * Q&A: a {FILM} Character played this turn and rested at the end of the turn does become active.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  endBattle,
  endTurn,
  kind,
  LD,
  passBlock,
  playFromHand,
  pos,
  S,
  VN,
} from './helpers-p2-ind-g2.ts';

const EV = 'P-058';
const rest = (card: string, extra: object = {}) => ({ card, rested: true, ...extra });
const isRested = (g: ReturnType<typeof pos>, p: 'p1' | 'p2', card: string, nth = 0) =>
  g.card(at(g, p, 'characters', card, nth)).rested;

function played(leader: string = S.utaLeader) {
  const g = pos(
    { leader, hand: [EV], characters: [rest(S.film3), rest(S.film2), rest(VN.c3)] },
    { characters: [rest(S.film4)] },
  );
  playFromHand(g, EV);
  return g;
}

describe('P-058 Where the Wind Blows', () => {
  it('is not immediate: the {FILM} Characters are still rested right after the Event resolves', () => {
    const g = played();
    expect(atMain(g, 'p1')).toBe(true);
    expect(isRested(g, 'p1', S.film3)).toBe(true);
    expect(isRested(g, 'p1', S.film2)).toBe(true);
  });

  it('at the end of the turn all my {FILM} Characters are set active', () => {
    const g = played();
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(isRested(g, 'p1', S.film3)).toBe(false);
    expect(isRested(g, 'p1', S.film2)).toBe(false);
  });

  it('a Character that is not {FILM} stays rested', () => {
    const g = played();
    endTurn(g);
    expect(isRested(g, 'p1', VN.c3)).toBe(true);
  });

  it('no {FILM} Characters at all: the Event still resolves and nothing else changes', () => {
    const g = pos({ leader: S.utaLeader, hand: [EV], characters: [rest(VN.c3)] }, {});
    playFromHand(g, EV);
    expect(atMain(g, 'p1')).toBe(true);
    endTurn(g);
    expect(isRested(g, 'p1', VN.c3)).toBe(true);
  });

  it('a {FILM} Character that attacks after the Event is active again at the end of the turn', () => {
    const g = pos({ leader: S.utaLeader, hand: [EV], characters: [S.film5] }, {});
    playFromHand(g, EV);
    const c = at(g, 'p1', 'characters', S.film5);
    act(g, { type: 'attack', attacker: c, target: g.leader('p2') });
    endBattle(g);
    expect(g.card(c).rested).toBe(true);
    endTurn(g);
    expect(g.card(c).rested).toBe(false);
  });

  it('Q&A: a {FILM} Character played this turn and rested at the end of it becomes active', () => {
    const g = pos(
      {
        leader: S.utaLeader,
        hand: [EV],
        characters: [rest(S.film3, { playedThisTurn: true })],
      },
      {},
    );
    playFromHand(g, EV);
    endTurn(g);
    expect(isRested(g, 'p1', S.film3)).toBe(false);
  });

  it('the Leader is not [Uta]: nothing is set active at the end of the turn', () => {
    const g = played(LD.luffy);
    endTurn(g);
    expect(isRested(g, 'p1', S.film3)).toBe(true);
    expect(isRested(g, 'p1', S.film2)).toBe(true);
  });

  it('the effect lasts one turn only: a {FILM} Character rested later is not set active at the next end of turn', () => {
    const g = pos({ leader: S.utaLeader, hand: [EV], characters: [S.film5] }, {});
    playFromHand(g, EV);
    endTurn(g);
    endTurn(g); // p2 ends; p1's turn 5
    const c = at(g, 'p1', 'characters', S.film5);
    act(g, { type: 'attack', attacker: c, target: g.leader('p2') });
    endBattle(g);
    endTurn(g);
    expect(g.card(c).rested).toBe(true);
  });

  it('[Trigger] sets all my {FILM} Characters active at once, whatever my Leader is', () => {
    const g = pos(
      {
        leader: LD.luffy,
        life: [EV, VN.mohji, VN.mohji],
        characters: [rest(S.film3), rest(S.film2), rest(VN.c3)],
      },
      { characters: [VN.c3] },
      'p2',
    );
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c3), target: g.leader('p1') });
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(isRested(g, 'p1', S.film3)).toBe(false);
    expect(isRested(g, 'p1', S.film2)).toBe(false);
    expect(isRested(g, 'p1', VN.c3)).toBe(true);
  });
});
