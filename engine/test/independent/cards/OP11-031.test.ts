/**
 * OP11-031 Jinbe (Green Character, cost 6, 8000, no Counter, {Fish-Man}/{Fish-Man Island}/{The Sun Pirates}).
 * "[On Play] If your Leader has the "Fish-Man" or "Merfolk" type, rest up to 1 of your opponent's
 *  Characters with a cost of 5 or less.
 *  [Activate: Main] [Once Per Turn] Up to 1 of your "Fish-Man" or "Merfolk" type Characters can
 *  attack Characters on the turn in which it is played."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  atMain,
  attackTargets,
  choose,
  HL,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  type Side,
  VN,
} from './helpers-held-ind-gA.ts';

const JINBE = 'OP11-031';
/** OP13-090 Hack: Black, cost 6, 7000, {Fish-Man}/{Revolutionary Army}/{Dressrosa}; vanilla. */
const FISH = 'OP13-090';
/** OP03-101 Camie: Yellow, cost 1, 3000, {Merfolk}; vanilla. */
const MERFOLK = 'OP03-101';

const rested = (g: ReturnType<typeof pos>, card: string) =>
  g.card(at(g, 'p2', 'characters', card)).rested;

describe('OP11-031 Jinbe: [On Play]', () => {
  const play = (leader: string, p2chars: string[]) => {
    const g = pos({ leader, hand: [JINBE] }, { characters: p2chars });
    playFromHand(g, JINBE);
    return g;
  };

  it('Fish-Man Leader: rest up to 1 opponent Character with cost 5 or less (cost 5 is offered)', () => {
    const g = play(HL.fishMan, [VN.c5, VN.c3]);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(rested(g, VN.c5)).toBe(true);
    expect(rested(g, VN.c3)).toBe(false);
    expect(atMain(g)).toBe(true);
  });

  it('a Character with cost 6 is not offered', () => {
    const g = play(HL.fishMan, [VN.c6, VN.c5]);
    expect(offered(g)).toEqual([VN.c5]);
  });

  it('a Merfolk Leader works as well', () => {
    const g = play(HL.merfolk, [VN.c3]);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(rested(g, VN.c3)).toBe(true);
  });

  it('a Leader with neither type: nothing is rested and nothing is asked', () => {
    const g = play(LD.luffy, [VN.c3]);
    expect(atMain(g)).toBe(true);
    expect(rested(g, VN.c3)).toBe(false);
  });

  it('"up to 1": may rest nobody', () => {
    const g = play(HL.fishMan, [VN.c3]);
    expect(kind(g)).toBe('choose');
    // Choose nothing.
    g.act({ type: 'done' });
    expect(rested(g, VN.c3)).toBe(false);
  });

  it('no Character with cost 5 or less: nothing to rest', () => {
    const g = play(HL.fishMan, [VN.c6, VN.c7]);
    // Either nothing is asked or an empty choice is closed with done.
    if (kind(g) === 'choose') g.act({ type: 'done' });
    expect(rested(g, VN.c6)).toBe(false);
    expect(rested(g, VN.c7)).toBe(false);
  });
});

describe('OP11-031 Jinbe: [Activate: Main] [Once Per Turn]', () => {
  /** p2 has a rested Character (an attackable target for a new Character) and an active Leader. */
  const board = (p1chars: Side['characters']) =>
    pos({ characters: p1chars }, { characters: [{ card: VN.c3, rested: true }] });
  const jinbe = (g: ReturnType<typeof pos>) => at(g, 'p1', 'characters', JINBE);
  const targetChar = (g: ReturnType<typeof pos>) => at(g, 'p2', 'characters', VN.c3);

  it('without it, a Character played this turn cannot attack', () => {
    const g = board([JINBE, { card: FISH, playedThisTurn: true }]);
    expect(attackTargets(g, at(g, 'p1', 'characters', FISH))).toEqual([]);
  });

  it('a {Fish-Man} Character played this turn can then attack a Character', () => {
    const g = board([JINBE, { card: FISH, playedThisTurn: true }]);
    activate(g, jinbe(g));
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'characters', FISH)]);
    expect(attackTargets(g, at(g, 'p1', 'characters', FISH))).toEqual([targetChar(g)]);
  });

  it('it grants attacks on Characters only: the opponent Leader is still not a legal target', () => {
    const g = board([JINBE, { card: FISH, playedThisTurn: true }]);
    activate(g, jinbe(g));
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'characters', FISH)]);
    expect(attackTargets(g, at(g, 'p1', 'characters', FISH))).not.toContain(g.leader('p2'));
  });

  it('a {Merfolk} Character is a valid target of the grant', () => {
    const g = board([JINBE, { card: MERFOLK, playedThisTurn: true }]);
    activate(g, jinbe(g));
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'characters', MERFOLK)]);
    expect(attackTargets(g, at(g, 'p1', 'characters', MERFOLK))).toEqual([targetChar(g)]);
  });

  it('only {Fish-Man}/{Merfolk} Characters are offered, not other types', () => {
    const g = board([
      JINBE,
      { card: FISH, playedThisTurn: true },
      { card: VN.c4, playedThisTurn: true },
      { card: MERFOLK, playedThisTurn: true },
    ]);
    activate(g, jinbe(g));
    expect(kind(g)).toBe('choose');
    // Jinbe himself is a {Fish-Man} too.
    expect(offered(g)).toEqual([FISH, JINBE, MERFOLK].sort());
  });

  it('a Character of another type stays unable to attack', () => {
    const g = board([JINBE, { card: VN.c4, playedThisTurn: true }]);
    activate(g, jinbe(g));
    if (kind(g) === 'choose') choose(g, [jinbe(g)]);
    expect(attackTargets(g, at(g, 'p1', 'characters', VN.c4))).toEqual([]);
  });

  it('Jinbe may grant it to himself on the turn he is played', () => {
    const g = pos(
      { leader: LD.luffy, hand: [JINBE] },
      { characters: [{ card: VN.c3, rested: true }] },
    );
    playFromHand(g, JINBE);
    expect(attackTargets(g, jinbe(g))).toEqual([]);
    activate(g, jinbe(g));
    choose(g, [jinbe(g)]);
    expect(attackTargets(g, jinbe(g))).toEqual([targetChar(g)]);
  });

  it('[Once Per Turn]: after one use the ability is no longer offered', () => {
    const g = board([JINBE, { card: FISH, playedThisTurn: true }]);
    activate(g, jinbe(g));
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'characters', FISH)]);
    expect(atMain(g)).toBe(true);
    expect(abilities(g, jinbe(g))).toEqual([]);
  });

  it('"up to 1": only one Character gets the grant', () => {
    const g = board([
      JINBE,
      { card: FISH, playedThisTurn: true },
      { card: MERFOLK, playedThisTurn: true },
    ]);
    activate(g, jinbe(g));
    choose(g, [at(g, 'p1', 'characters', FISH)]);
    expect(attackTargets(g, at(g, 'p1', 'characters', FISH))).toEqual([targetChar(g)]);
    expect(attackTargets(g, at(g, 'p1', 'characters', MERFOLK))).toEqual([]);
  });
});
