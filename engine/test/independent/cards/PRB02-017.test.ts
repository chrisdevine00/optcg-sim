/**
 * PRB02-017 Boa Hancock (Yellow Character, cost 5, 7000, no Counter, {FILM}/{Kuja Pirates}/{The Seven Warlords of the Sea}).
 * "[On Play] You may trash 1 card with a [Trigger] from your hand: Your opponent's rested Leader or
 *  up to 1 of your opponent's Characters other than [Monkey.D.Luffy] cannot attack until the end of
 *  your opponent's next End Phase.
 *  [Trigger] K.O. up to 1 of your opponent's Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  atMain,
  attackers,
  choose,
  chars,
  endTurn,
  hand,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  type Side,
  trash,
  VN,
} from './helpers-held-ind-gA.ts';

const BOA = 'PRB02-017';
/** OP01-104 Speed: Purple Character, cost 2, 3000, "[Trigger] Play this card." (has a [Trigger]). */
const TRIG = 'OP01-104';
/** P-041 Monkey.D.Luffy: Purple, cost 10, 12000, vanilla, named [Monkey.D.Luffy]. */
const LUFFY = 'P-041';

/** p1 plays Boa from hand and pays the cost with Speed; stops where the target is asked. */
function playBoa(p1: Side = {}, p2: Side = {}, pay = true) {
  const g = pos({ hand: [BOA, TRIG, VN.c2], ...p1 }, p2);
  playFromHand(g, BOA);
  if (kind(g) === 'optional') {
    if (pay) accept(g);
    else act(g, { type: 'optional', accept: false });
  }
  if (pay && kind(g) === 'choose') choose(g, [at(g, 'p1', 'hand', TRIG)]);
  return g;
}

/** Everything of p2 that may declare an attack in p2's Main Phase. */
function p2Attackers(g: ReturnType<typeof pos>) {
  endTurn(g);
  expect(atMain(g, 'p2')).toBe(true);
  return attackers(g);
}

describe('PRB02-017 Boa Hancock', () => {
  it('trash a [Trigger] card: the chosen opponent Character cannot attack on their next turn', () => {
    const g = playBoa({}, { characters: [VN.c3, VN.c4] });
    expect(trash(g)).toEqual([TRIG]);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    const c3 = at(g, 'p2', 'characters', VN.c3);
    const c4 = at(g, 'p2', 'characters', VN.c4);
    const a = p2Attackers(g);
    expect(a).toContain(c3);
    expect(a).not.toContain(c4);
  });

  it('the cost is a card with a [Trigger]: a hand without one cannot pay, nothing happens', () => {
    const g = pos({ hand: [BOA, VN.c2, VN.c3] }, { characters: [VN.c4] });
    playFromHand(g, BOA);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      act(g, { type: 'optional', accept: false });
    }
    expect(trash(g)).toEqual([]);
    expect(hand(g)).toEqual([VN.c2, VN.c3]);
    expect(atMain(g)).toBe(true);
    expect(p2Attackers(g)).toContain(at(g, 'p2', 'characters', VN.c4));
  });

  it('only [Trigger] cards in hand are offered as the cost', () => {
    const g = pos({ hand: [BOA, TRIG, TRIG, VN.c2] }, { characters: [VN.c4] });
    playFromHand(g, BOA);
    if (kind(g) === 'optional') accept(g);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([TRIG, TRIG]);
  });

  it('declining the "you may" cost: no card is trashed and nothing is stopped', () => {
    const g = playBoa({}, { characters: [VN.c4] }, false);
    expect(trash(g)).toEqual([]);
    expect(hand(g)).toEqual([TRIG, VN.c2]);
    expect(p2Attackers(g)).toContain(at(g, 'p2', 'characters', VN.c4));
  });

  it('Q&A: any other Character may be chosen, but [Monkey.D.Luffy] is not offered', () => {
    const g = playBoa({}, { characters: [LUFFY, VN.c4, VN.c3] });
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c3, VN.c4].sort());
  });

  it('an active opponent Leader is not a target; a rested Leader is', () => {
    const g1 = playBoa({}, { characters: [VN.c4] });
    expect(offered(g1)).toEqual([VN.c4]);
    const g2 = playBoa({}, { leader: { card: LD.luffy, rested: true }, characters: [VN.c4] });
    expect(offered(g2)).toContain(LD.luffy);
    expect(offered(g2)).toContain(VN.c4);
  });

  it("a rested Leader chosen as target cannot attack on the opponent's next turn", () => {
    const g = playBoa({}, { leader: { card: LD.luffy, rested: true }, characters: [VN.c4] });
    choose(g, [g.leader('p2')]);
    const a = p2Attackers(g);
    expect(a).not.toContain(g.leader('p2'));
    expect(a).toContain(at(g, 'p2', 'characters', VN.c4));
  });

  it('"up to 1": choosing nobody still costs the trigger card but stops no one', () => {
    const g = playBoa({}, { characters: [VN.c4] });
    act(g, { type: 'done' });
    expect(trash(g)).toEqual([TRIG]);
    expect(p2Attackers(g)).toContain(at(g, 'p2', 'characters', VN.c4));
  });

  it("lasts until the end of the opponent's next End Phase: they attack again a turn later", () => {
    const g = playBoa({}, { characters: [VN.c4] });
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    const c4 = at(g, 'p2', 'characters', VN.c4);
    expect(p2Attackers(g)).not.toContain(c4);
    endTurn(g); // p2 ends their turn
    expect(atMain(g, 'p1')).toBe(true);
    endTurn(g); // p1 ends
    expect(atMain(g, 'p2')).toBe(true);
    expect(attackers(g)).toContain(c4);
  });

  it("[Trigger]: K.O. up to 1 of the opponent's Characters with cost 4 or less (not 5)", () => {
    const g = pos(
      { life: [BOA, VN.mohji, VN.mohji] },
      { leader: LD.luffy, characters: [VN.c4, VN.c4, VN.c5] },
      'p2',
    );
    // p2's 6000 Hajrudin hits p1's 5000 Leader; p1 reveals Boa's Trigger.
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c4), target: g.leader('p1') });
    act(g, { type: 'block', blocker: null });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    // Cost 4 Hajrudin x2 are offered, the cost 5 Kingdew is not.
    expect(offered(g)).toEqual([VN.c4, VN.c4]);
    choose(g, [at(g, 'p2', 'characters', VN.c4, 1)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c4, VN.c5].sort());
  });
});
