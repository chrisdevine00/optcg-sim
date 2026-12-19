/**
 * OP06-016 Raise Max (Red Character, cost 1, 2000, {FILM}/{Revolutionary Army}).
 * "[Activate: Main] You may place this Character at the bottom of the owner's deck: Give up to 1 of
 * your opponent's Characters -3000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canActivate,
  chars,
  choose,
  chooseNone,
  deck,
  endTurn,
  kind,
  NF,
  offered,
  playFromHand,
  pos,
  pw,
  run,
} from './helpers-op06-ind-g1.ts';

const RAISE = 'OP06-016';

describe('OP06-016 Raise Max', () => {
  it('places itself at the bottom of my deck and gives the chosen opposing Character -3000', () => {
    const g = pos({ characters: [RAISE] }, { characters: [NF.p5000, NF.p4000] });
    activate(g, at(g, 'p1', 'characters', RAISE));
    choose(g, [at(g, 'p2', 'characters', NF.p5000)]);
    expect(chars(g)).toEqual([]);
    expect(deck(g).at(-1)).toBe(RAISE);
    expect(pw(g, at(g, 'p2', 'characters', NF.p5000))).toBe(2000);
    expect(pw(g, at(g, 'p2', 'characters', NF.p4000))).toBe(4000);
  });

  it('it goes to the BOTTOM: the previous top of the deck is unchanged', () => {
    const g = pos(
      { characters: [RAISE], deck: [NF.p3000, NF.p4000, NF.p5000] },
      { characters: [NF.p5000] },
    );
    activate(g, at(g, 'p1', 'characters', RAISE));
    run(g);
    expect(deck(g)).toEqual([NF.p3000, NF.p4000, NF.p5000, RAISE]);
  });

  it("only the opponent's Characters are offered, not their Leader or my own Characters", () => {
    const g = pos({ characters: [RAISE, NF.p3000] }, { characters: [NF.p5000, NF.p4000] });
    activate(g, at(g, 'p1', 'characters', RAISE));
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([NF.p4000, NF.p5000].sort());
  });

  it('"up to 1": the target may be left empty, but the cost was still paid', () => {
    const g = pos({ characters: [RAISE] }, { characters: [NF.p5000] });
    activate(g, at(g, 'p1', 'characters', RAISE));
    chooseNone(g);
    expect(pw(g, at(g, 'p2', 'characters', NF.p5000))).toBe(5000);
    expect(deck(g).at(-1)).toBe(RAISE);
  });

  it('a rested opposing Character can be chosen too', () => {
    const g = pos({ characters: [RAISE] }, { characters: [{ card: NF.p5000, rested: true }] });
    activate(g, at(g, 'p1', 'characters', RAISE));
    choose(g, [at(g, 'p2', 'characters', NF.p5000)]);
    expect(pw(g, at(g, 'p2', 'characters', NF.p5000))).toBe(2000);
  });

  it('the -3000 lasts this turn only', () => {
    const g = pos({ characters: [RAISE] }, { characters: [NF.p5000] });
    const t = at(g, 'p2', 'characters', NF.p5000);
    activate(g, at(g, 'p1', 'characters', RAISE));
    choose(g, [t]);
    expect(pw(g, t)).toBe(2000);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(pw(g, t)).toBe(5000);
  });

  it('it can be used the turn it is played (no summoning-sickness restriction on [Activate: Main])', () => {
    const g = pos({ hand: [RAISE] }, { characters: [NF.p5000] });
    playFromHand(g, RAISE);
    const r = at(g, 'p1', 'characters', RAISE);
    expect(canActivate(g, r)).toBe(true);
    activate(g, r);
    choose(g, [at(g, 'p2', 'characters', NF.p5000)]);
    expect(pw(g, at(g, 'p2', 'characters', NF.p5000))).toBe(2000);
  });

  it('a 3000 power opposing Character drops to 0 and stays on the field', () => {
    const g = pos({ characters: [RAISE] }, { characters: [NF.p3000] });
    const t = at(g, 'p2', 'characters', NF.p3000);
    activate(g, at(g, 'p1', 'characters', RAISE));
    choose(g, [t]);
    expect(pw(g, t)).toBe(0);
    expect(chars(g, 'p2')).toEqual([NF.p3000]);
  });

  it('after it is used it is gone: it cannot be activated a second time', () => {
    const g = pos({ characters: [RAISE, RAISE] }, { characters: [NF.p5000] });
    activate(g, at(g, 'p1', 'characters', RAISE, 0));
    run(g, { prefer: [at(g, 'p2', 'characters', NF.p5000)] });
    expect(chars(g)).toEqual([RAISE]);
    expect(deck(g).filter((c) => c === RAISE)).toHaveLength(1);
  });
});
