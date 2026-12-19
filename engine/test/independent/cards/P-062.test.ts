/**
 * P-062 Hody & Hyouzou (Green Character, cost 4, 6000, no Counter, {Fish-Man}/{Merfolk}/{New Fish-Man Pirates}).
 * "[Activate:Main] [Once Per Turn] Rest up to 1 of your opponent's Characters with a cost of 4 or
 *  less and this Character gains +1000 power during this turn. Then, add 1 card from the top of
 *  your Life cards to your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  canActivate,
  activate,
  choose,
  chooseNone,
  endTurn,
  hand,
  kind,
  LD,
  offered,
  pos,
  VN,
  atMain,
} from './helpers-p2-ind-g2.ts';

const H = 'P-062';
const LIFE = ['OP02-060', 'ST05-007', 'OP01-023']; // top first

function game(extra: Parameters<typeof pos>[1] = {}, mine: Parameters<typeof pos>[0] = {}) {
  return pos(
    { characters: [H], life: LIFE, ...mine },
    { characters: [VN.c1, VN.c4, VN.c5], ...extra },
  );
}
const me = (g: ReturnType<typeof game>) => at(g, 'p1', 'characters', H);
const isRested = (g: ReturnType<typeof game>, c: string) =>
  g.card(at(g, 'p2', 'characters', c)).rested;

describe('P-062 Hody & Hyouzou', () => {
  it('offers only opposing Characters with cost 4 or less (the cost 5 one is not offered)', () => {
    const g = game();
    activate(g, me(g));
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c4].sort());
  });

  it('rests the chosen Character (cost 4 is the boundary), gains +1000 and adds the top Life card to hand', () => {
    const g = game();
    activate(g, me(g));
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(isRested(g, VN.c4)).toBe(true);
    expect(isRested(g, VN.c1)).toBe(false);
    expect(g.power(me(g))).toBe(7000);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([LIFE[1], LIFE[2]]);
    expect(hand(g, 'p1')).toEqual([LIFE[0]]);
  });

  it('only 1 Character is rested', () => {
    const g = game();
    activate(g, me(g));
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(isRested(g, VN.c1)).toBe(true);
    expect(isRested(g, VN.c4)).toBe(false);
  });

  it('[Once Per Turn]: it cannot be activated a second time in the same turn', () => {
    const g = game();
    activate(g, me(g));
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(atMain(g, 'p1')).toBe(true);
    expect(canActivate(g, me(g))).toBe(false);
  });

  it('it can be used again in my next turn', () => {
    const g = game();
    activate(g, me(g));
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    endTurn(g);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(canActivate(g, me(g))).toBe(true);
  });

  it('"up to 1": choosing no Character still gives +1000 and adds the Life card to hand', () => {
    const g = game();
    activate(g, me(g));
    chooseNone(g);
    expect(isRested(g, VN.c1)).toBe(false);
    expect(isRested(g, VN.c4)).toBe(false);
    expect(g.power(me(g))).toBe(7000);
    expect(hand(g, 'p1')).toEqual([LIFE[0]]);
  });

  it('the +1000 lasts this turn only', () => {
    const g = game();
    activate(g, me(g));
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(g.power(me(g))).toBe(7000);
    endTurn(g);
    expect(g.power(me(g))).toBe(6000);
  });

  it('with only Characters of cost 5 or more on their side: no target, but the rest still happens', () => {
    const g = pos({ characters: [H], life: LIFE }, { characters: [VN.c5] });
    activate(g, me(g));
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.power(me(g))).toBe(7000);
    expect(hand(g, 'p1')).toEqual([LIFE[0]]);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).rested).toBe(false);
  });

  it('with no Life cards there is nothing to add: the Character is rested and gains +1000 anyway', () => {
    const g = pos({ characters: [H], life: [] }, { characters: [VN.c1] });
    activate(g, me(g));
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(isRested(g, VN.c1)).toBe(true);
    expect(g.power(me(g))).toBe(7000);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('the opposing Leader is not a target', () => {
    const g = game({ leader: LD.luffy });
    activate(g, me(g));
    expect(offered(g)).not.toContain(LD.luffy);
  });
});
