/**
 * ST07-011 Zeus (Yellow Character, cost 3, 3000, Counter +1000, {Big Mom Pirates}/{Homies}).
 * "[Activate: Main] You may rest this Character: Up to 1 of your [Charlotte Linlin] cards gains [Banish]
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
  trash,
  TRIG_PLAY,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST07-011';
const hasBanish = (g: ReturnType<typeof pos>, id: string) => g.card(id).keywords.includes('Banish');

function game(p1: Parameters<typeof pos>[0] = {}) {
  return pos(
    { leader: LINLIN_L, characters: [U, LINLIN_C, VN.c3], ...p1 },
    { life: [TRIG_PLAY, VN.c1, VN.c2] },
  );
}

function use(g: ReturnType<typeof pos>) {
  const c = at(g, 'p1', 'characters', U);
  act(g, { type: 'activate', card: c, ability: abilities(g, c)[0]! });
  if (kind(g) === 'optional') accept(g);
}

describe('ST07-011 Zeus', () => {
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

  it('gives the Leader [Banish]', () => {
    const g = game();
    use(g);
    choose(g, [g.leader('p1')]);
    expect(hasBanish(g, g.leader('p1'))).toBe(true);
    expect(hasBanish(g, at(g, 'p1', 'characters', LINLIN_C))).toBe(false);
  });

  it('gives the Character [Charlotte Linlin] [Banish] instead, when chosen', () => {
    const g = game();
    use(g);
    choose(g, [at(g, 'p1', 'characters', LINLIN_C)]);
    expect(hasBanish(g, at(g, 'p1', 'characters', LINLIN_C))).toBe(true);
    expect(hasBanish(g, g.leader('p1'))).toBe(false);
  });

  it('rests Zeus as the cost', () => {
    const g = game();
    use(g);
    choose(g, [g.leader('p1')]);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
  });

  it('Banish in play: the hit Life card is trashed and its [Trigger] does not activate', () => {
    const g = game();
    use(g);
    choose(g, [g.leader('p1')]);
    attack(g, g.leader('p1'), g.leader('p2'));
    resolveHits(g, true);
    expect(trash(g, 'p2')).toEqual([TRIG_PLAY]);
    expect(hand(g, 'p2')).toEqual([]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(g.life('p2')).toBe(2);
  });

  it('control: without Zeus the same hit offers the Life card [Trigger]', () => {
    const g = pos({ leader: LINLIN_L }, { life: [TRIG_PLAY, VN.c1, VN.c2] });
    attack(g, g.leader('p1'), g.leader('p2'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
  });

  it('"up to 1": may choose nobody, but Zeus is rested anyway', () => {
    const g = game();
    use(g);
    chooseNone(g);
    expect(hasBanish(g, g.leader('p1'))).toBe(false);
    expect(hasBanish(g, at(g, 'p1', 'characters', LINLIN_C))).toBe(false);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
  });

  it('[Banish] lasts only "during this turn"', () => {
    const g = game();
    use(g);
    choose(g, [g.leader('p1')]);
    expect(hasBanish(g, g.leader('p1'))).toBe(true);
    endTurn(g);
    expect(hasBanish(g, g.leader('p1'))).toBe(false);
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
