/**
 * ST07-013 Prometheus (Yellow Character, cost 3, 3000, Counter +1000, {Big Mom Pirates}/{Homies}).
 * "[Activate: Main] You may rest this Character: Up to 1 of your [Charlotte Linlin] cards gains [Double Attack]
 *  during this turn. [Trigger] Play this card."
 * Official Q&A: "your [Charlotte Linlin]" means both your Leader and your Character [Charlotte Linlin] cards.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  accept,
  act,
  at,
  attack,
  canActivate,
  chars,
  choose,
  chooseNone,
  endTurn,
  hand,
  kind,
  LINLIN_C,
  LINLIN_L,
  offered,
  passBlock,
  pos,
  resolveHits,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST07-013';
const hasDA = (g: ReturnType<typeof pos>, id: string) =>
  g.card(id).keywords.includes('Double Attack');

function game(p1: Parameters<typeof pos>[0] = {}) {
  return pos(
    { leader: LINLIN_L, characters: [U, LINLIN_C, VN.c3], ...p1 },
    { life: [VN.c1, VN.c2, VN.c3] },
  );
}

function use(g: ReturnType<typeof pos>) {
  const c = at(g, 'p1', 'characters', U);
  act(g, { type: 'activate', card: c, ability: abilities(g, c)[0]! });
  if (kind(g) === 'optional') accept(g);
}

describe('ST07-013 Prometheus', () => {
  it('Q&A: offers both the Leader [Charlotte Linlin] and the Character [Charlotte Linlin], nothing else', () => {
    const g = game();
    use(g);
    expect(kind(g)).toBe('choose');
    const picks = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(picks.sort()).toEqual([g.leader('p1'), at(g, 'p1', 'characters', LINLIN_C)].sort());
    expect(offered(g)).toEqual([LINLIN_L, LINLIN_C].sort());
  });

  it('gives the Leader [Double Attack]', () => {
    const g = game();
    use(g);
    choose(g, [g.leader('p1')]);
    expect(hasDA(g, g.leader('p1'))).toBe(true);
    expect(hasDA(g, at(g, 'p1', 'characters', LINLIN_C))).toBe(false);
  });

  it('gives the Character [Charlotte Linlin] [Double Attack] instead, when chosen', () => {
    const g = game();
    use(g);
    choose(g, [at(g, 'p1', 'characters', LINLIN_C)]);
    expect(hasDA(g, at(g, 'p1', 'characters', LINLIN_C))).toBe(true);
    expect(hasDA(g, g.leader('p1'))).toBe(false);
  });

  it('rests Prometheus as the cost', () => {
    const g = game();
    use(g);
    choose(g, [g.leader('p1')]);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
  });

  it('Double Attack in play: the Leader hit deals 2 damage (2 Life cards go to hand)', () => {
    const g = pos({ leader: LINLIN_L, characters: [U, LINLIN_C] }, { life: [VN.c1, VN.c2, VN.c3] });
    use(g);
    choose(g, [g.leader('p1')]);
    attack(g, g.leader('p1'), g.leader('p2'));
    resolveHits(g, false);
    expect(g.life('p2')).toBe(1);
    expect(hand(g, 'p2').sort()).toEqual([VN.c1, VN.c2].sort());
  });

  it('control: without Prometheus the same hit takes only 1 Life card', () => {
    const g = pos({ leader: LINLIN_L }, { life: [VN.c1, VN.c2, VN.c3] });
    attack(g, g.leader('p1'), g.leader('p2'));
    resolveHits(g, false);
    expect(g.life('p2')).toBe(2);
  });

  it('Double Attack on the Character [Charlotte Linlin] when it is the one chosen', () => {
    const g = pos({ leader: LINLIN_L, characters: [U, LINLIN_C] }, { life: [VN.c1, VN.c2, VN.c3] });
    use(g);
    choose(g, [at(g, 'p1', 'characters', LINLIN_C)]);
    attack(g, at(g, 'p1', 'characters', LINLIN_C), g.leader('p2'));
    resolveHits(g, false);
    expect(g.life('p2')).toBe(1);
  });

  it('"up to 1": may choose nobody, but Prometheus is rested anyway', () => {
    const g = game();
    use(g);
    chooseNone(g);
    expect(hasDA(g, g.leader('p1'))).toBe(false);
    expect(hasDA(g, at(g, 'p1', 'characters', LINLIN_C))).toBe(false);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
  });

  it('[Double Attack] lasts only "during this turn"', () => {
    const g = game();
    use(g);
    choose(g, [g.leader('p1')]);
    expect(hasDA(g, g.leader('p1'))).toBe(true);
    endTurn(g);
    expect(hasDA(g, g.leader('p1'))).toBe(false);
  });

  it('can be activated the turn it was played, but not while rested', () => {
    const fresh = game({ characters: [{ card: U, playedThisTurn: true }, LINLIN_C] });
    expect(canActivate(fresh, at(fresh, 'p1', 'characters', U))).toBe(true);
    const tired = game({ characters: [{ card: U, rested: true }, LINLIN_C] });
    expect(canActivate(tired, at(tired, 'p1', 'characters', U))).toBe(false);
  });

  it('only a [Charlotte Linlin] can be chosen: with a non-Linlin Leader only the Character is offered', () => {
    const g = pos({ characters: [U, LINLIN_C, VN.c3] }, {});
    use(g);
    expect(offered(g)).toEqual([LINLIN_C]);
  });

  it('[Trigger] Play this card: from Life it is played to the field', () => {
    const g = pos({ life: [U, VN.c1, VN.c2] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(chars(g, 'p1')).toEqual([U]);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
