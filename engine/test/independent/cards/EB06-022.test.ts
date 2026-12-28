/**
 * EB06-022 Arlong (Blue Character, cost 7, 8000, {Fish-Man}/{East Blue}/{Arlong Pirates}).
 * "If your Leader has the {Fish-Man} type, this Character gains [Rush].
 *  [On Play] Draw 3 cards and play up to 1 {Fish-Man} type Character card with a cost of 1 from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  chars,
  choose,
  chooseNone,
  deck,
  hand,
  kind,
  offered,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st37-38.ts';
import { canAttack } from '../helpers.ts';

const ME = 'EB06-022';
const FL = 'OP14-040'; // Jinbe, {Fish-Man} Leader, [Activate: Main] only
const F1 = 'OP16-023'; // Arlong, vanilla {Fish-Man}, cost 1
const F2 = 'OP02-033'; // Jinbe, vanilla {Fish-Man}, cost 2
const FEV = 'EB04-020'; // {Fish-Man} Event, cost 1
const CHEW = 'OP14-050'; // {Fish-Man} cost 1, [On Play] draw 1 with a {Fish-Man} Leader
const C1 = VN.c1; // cost 1, not Fish-Man

const filler = Array.from({ length: 8 }, () => VN.gordon);

describe('EB06-022 [On Play]', () => {
  it('draws exactly 3 and offers only {Fish-Man} cost 1 Characters, old or newly drawn', () => {
    const g = pos({ leader: FL, hand: [ME, F1, F2, FEV, C1], deck: [F1, F2, VN.c2, ...filler] });
    playFromHand(g, ME);
    expect(deck(g).length).toBe(filler.length);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([F1, F1]);
    choose(g, [at(g, 'p1', 'hand', F1, 1)]);
    expect(chars(g).sort()).toEqual([ME, F1].sort());
    expect(hand(g).sort()).toEqual([F1, F2, F2, FEV, C1, VN.c2].sort());
    expect(atMain(g)).toBe(true);
  });

  it('"up to 1": may play nothing', () => {
    const g = pos({ leader: FL, hand: [ME, F1], deck: filler });
    playFromHand(g, ME);
    chooseNone(g);
    expect(chars(g)).toEqual([ME]);
    expect(hand(g).length).toBe(4);
    expect(atMain(g)).toBe(true);
  });

  it('plays at most one, at no cost', () => {
    const g = pos({ leader: FL, hand: [ME, F1, F1], deck: filler });
    playFromHand(g, ME);
    choose(g, [at(g, 'p1', 'hand', F1)]);
    expect(atMain(g)).toBe(true);
    expect(chars(g).filter((c) => c === F1).length).toBe(1);
    expect(g.zone('p1', 'characters').length).toBe(2);
  });

  it('works without a {Fish-Man} Leader (only the [Rush] is conditional)', () => {
    const g = pos({ hand: [ME, F1], deck: filler });
    playFromHand(g, ME);
    expect(hand(g).length).toBe(4);
    choose(g, [at(g, 'p1', 'hand', F1)]);
    expect(chars(g).sort()).toEqual([ME, F1].sort());
  });

  it("the played card's own [On Play] then resolves", () => {
    const g = pos({ leader: FL, hand: [ME, CHEW], deck: filler });
    playFromHand(g, ME);
    choose(g, [at(g, 'p1', 'hand', CHEW)]);
    expect(atMain(g)).toBe(true);
    expect(deck(g).length).toBe(filler.length - 4);
  });

  it('with a full Character area, playing the second card makes me trash one (CR 3-7-6-1)', () => {
    const others = [VN.c2, VN.c3, VN.c4, VN.c5];
    const g = pos({ leader: FL, hand: [ME, F1], characters: others, deck: filler });
    playFromHand(g, ME);
    choose(g, [at(g, 'p1', 'hand', F1)]);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'characters', VN.c2)]);
    expect(chars(g).length).toBe(5);
    expect(chars(g)).toContain(F1);
    expect(trash(g)).toEqual([VN.c2]);
  });
});

describe('EB06-022 [Rush]', () => {
  it('{Fish-Man} Leader: may attack the Leader on the turn played', () => {
    const g = pos({ leader: FL, hand: [ME], deck: filler });
    playFromHand(g, ME);
    if (kind(g) === 'choose') chooseNone(g);
    expect(canAttack(g, at(g, 'p1', 'characters', ME), g.leader('p2'))).toBe(true);
  });

  it('{Fish-Man} Leader: may attack a rested Character on the turn played', () => {
    const g = pos(
      { leader: FL, hand: [ME], deck: filler },
      { characters: [{ card: VN.c2, rested: true }] },
    );
    playFromHand(g, ME);
    if (kind(g) === 'choose') chooseNone(g);
    expect(canAttack(g, at(g, 'p1', 'characters', ME), at(g, 'p2', 'characters', VN.c2))).toBe(
      true,
    );
  });

  it('other Leader: no [Rush], cannot attack on the turn played', () => {
    const g = pos({ hand: [ME], deck: filler }, { characters: [{ card: VN.c2, rested: true }] });
    playFromHand(g, ME);
    if (kind(g) === 'choose') chooseNone(g);
    const me = at(g, 'p1', 'characters', ME);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === me)).toBe(false);
  });

  it('[Rush] is only for this Character, not the card it plays', () => {
    const g = pos({ leader: FL, hand: [ME, F1], deck: filler });
    playFromHand(g, ME);
    choose(g, [at(g, 'p1', 'hand', F1)]);
    const f = at(g, 'p1', 'characters', F1);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === f)).toBe(false);
  });
});
