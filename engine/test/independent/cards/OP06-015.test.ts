/**
 * OP06-015 Lily Carnation (Red Character, cost 4, 0 power, Counter +1000, {FILM}/{Omatsuri Island}).
 * "[Activate: Main] [Once Per Turn] You may trash 1 of your Characters with 6000 power or more:
 * Play up to 1 [FILM] type Character card with 2000 to 5000 power from your trash rested."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canActivate,
  chars,
  choose,
  chooseNone,
  choices,
  FILM,
  kind,
  NF,
  offered,
  pos,
  restedOf,
  run,
  trash,
} from './helpers-op06-ind-g1.ts';

const LILY = 'OP06-015';
/** P-013 Gordon: Red, cost 1, 2000, {FILM}. [Activate: Main] only. */
const FILM2000 = 'P-013';
/** OP06-073 Shiki: Purple, cost 2, 1000, {FILM}, [Blocker]. */
const FILM1000 = 'OP06-073';

function game(p1chars: unknown[], trashCards: string[]) {
  return pos({ characters: [LILY, ...(p1chars as string[])], trash: trashCards });
}

/** The engine pays a cost with exactly one candidate on its own; otherwise the cost is picked here. */
function payCost(g: ReturnType<typeof game>, card: string) {
  const inst = g.zone('p1', 'characters').find((c) => c.card === card)?.instance;
  if (inst && kind(g) === 'choose' && choices(g).includes(inst)) choose(g, [inst]);
}

describe('OP06-015 Lily Carnation', () => {
  it('the cost can only be a Character with 6000 power or more: not Lily (0) and not a 5000 Character', () => {
    const g = game([NF.p6000, NF.p7000, NF.p5000], [FILM.p3000]);
    activate(g, at(g, 'p1', 'characters', LILY));
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([NF.p6000, NF.p7000].sort());
  });

  it('boundary: 6000 power counts, including power from DON!! (5000 with 1 DON!!)', () => {
    const g = game([{ card: NF.p5000, don: 1 }, NF.p7000, NF.p4000], [FILM.p3000]);
    activate(g, at(g, 'p1', 'characters', LILY));
    expect(offered(g)).toEqual([NF.p5000, NF.p7000].sort());
  });

  it('trashes the cost Character and plays the chosen FILM Character from the trash rested', () => {
    const g = game([NF.p6000], [FILM.p3000]);
    activate(g, at(g, 'p1', 'characters', LILY));
    run(g, { prefer: [NF.p6000, FILM.p3000] });
    expect(trash(g)).toEqual([NF.p6000]);
    expect(chars(g).sort()).toEqual([FILM.p3000, LILY].sort());
    expect(restedOf(g, at(g, 'p1', 'characters', FILM.p3000))).toBe(true);
  });

  it('offers only FILM Characters with 2000 to 5000 power: 2000 and 5000 yes; 1000, 6000 and non-FILM no', () => {
    const g = game(
      [NF.p6000],
      [FILM2000, FILM.p5000, FILM1000, FILM.p6000, NF.p3000, NF.p5000],
    );
    activate(g, at(g, 'p1', 'characters', LILY));
    payCost(g, NF.p6000);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([FILM2000, FILM.p5000].sort());
  });

  it('"up to 1": may pay the cost and play nothing', () => {
    const g = game([NF.p6000], [FILM.p3000]);
    activate(g, at(g, 'p1', 'characters', LILY));
    payCost(g, NF.p6000);
    chooseNone(g);
    expect(chars(g)).toEqual([LILY]);
    expect(trash(g).sort()).toEqual([FILM.p3000, NF.p6000].sort());
  });

  it('no resting is part of the cost: a rested Lily Carnation can still be activated', () => {
    const g = pos({
      characters: [{ card: LILY, rested: true }, NF.p6000],
      trash: [FILM.p3000],
    });
    const lily = at(g, 'p1', 'characters', LILY);
    expect(canActivate(g, lily)).toBe(true);
    activate(g, lily);
    run(g, { prefer: [NF.p6000, FILM.p3000] });
    expect(chars(g).sort()).toEqual([FILM.p3000, LILY].sort());
  });

  it('[Once Per Turn]: a second activation is not offered', () => {
    const g = game([NF.p6000, NF.p7000], [FILM.p3000, FILM.p5000]);
    const lily = at(g, 'p1', 'characters', LILY);
    activate(g, lily);
    run(g, { prefer: [NF.p6000, FILM.p3000] });
    expect(kind(g)).toBe('main');
    expect(canActivate(g, lily)).toBe(false);
  });

  it('with no Character of 6000 power or more nothing can be paid and nothing is played', () => {
    const g = game([NF.p5000], [FILM.p3000]);
    const lily = at(g, 'p1', 'characters', LILY);
    if (canActivate(g, lily)) {
      activate(g, lily);
      run(g);
    }
    expect(chars(g).sort()).toEqual([LILY, NF.p5000].sort());
    expect(trash(g)).toEqual([FILM.p3000]);
  });

  it('a FILM Character in the trash that is not in range (6000) is not played even when it is the only one', () => {
    const g = game([NF.p6000], [FILM.p6000]);
    activate(g, at(g, 'p1', 'characters', LILY));
    run(g, { prefer: [NF.p6000] });
    expect(chars(g)).toEqual([LILY]);
    expect(trash(g).sort()).toEqual([FILM.p6000, NF.p6000].sort());
  });
});
