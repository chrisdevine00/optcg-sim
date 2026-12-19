/**
 * EB01-053 Gastino (Character, Yellow, cost 3, 5000, no Counter, {Special}, {Scientist}).
 * "[On Play] Place up to 1 of your opponent's Characters with a cost of 3 or less at the top or
 *  bottom of your opponent's Life cards face-up.
 *  [Trigger] Give up to a total of 2 of your opponent's Leader or Character cards −3000 power
 *  during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  chars,
  choose,
  chooseNone,
  game,
  gameTheirs,
  hand,
  kind,
  LD,
  life,
  maxOf,
  offeredCards,
  optionChoices,
  passBlock,
  play,
  trash,
  VN,
} from './helpers-eb01-ind-g2.ts';

const G = 'EB01-053';

function onPlay(p2: string[] = [VN.c3, VN.c4]) {
  const g = game(
    LD.yamato,
    { hand: [G] },
    { characters: p2, life: [VN.mohji, VN.mohji, VN.mohji] },
  );
  play(g, g.find('p1', 'hand', G));
  return g;
}

/** Choose "top" or "bottom" if the engine asks for the position. */
function position(g: ReturnType<typeof onPlay>, where: 'top' | 'bottom') {
  if (kind(g) === 'choose' && optionChoices(g).length) {
    act(g, { type: 'pick', choice: { option: where } });
  }
}

function triggered(p2: Record<string, unknown> = { characters: [VN.c4, VN.c5] }) {
  const g = gameTheirs(LD.yamato, { life: [G, VN.mohji, VN.mohji] }, p2);
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  return g;
}

describe('EB01-053 Gastino', () => {
  it("[On Play]: places a cost 3 Character on the top of the opponent's Life, face-up", () => {
    const g = onPlay();
    choose(g, [g.find('p2', 'characters', VN.c3)]);
    position(g, 'top');
    expect(chars(g, 'p2')).toEqual([VN.c4]);
    const l = g.zone('p2', 'life');
    expect(l).toHaveLength(4);
    expect(l[0]!.card).toBe(VN.c3);
    expect(l[0]!.faceUp).toBe(true);
  });

  it("[On Play]: or at the bottom of the opponent's Life, face-up", () => {
    const g = onPlay();
    choose(g, [g.find('p2', 'characters', VN.c3)]);
    position(g, 'bottom');
    const l = g.zone('p2', 'life');
    expect(l).toHaveLength(4);
    expect(l[3]!.card).toBe(VN.c3);
    expect(l[3]!.faceUp).toBe(true);
    expect(l[0]!.card).toBe(VN.mohji);
  });

  it('both positions, top and bottom, are offered', () => {
    const g = onPlay();
    choose(g, [g.find('p2', 'characters', VN.c3)]);
    expect(optionChoices(g).sort()).toEqual(['bottom', 'top']);
  });

  it('only cost 3 or less is offered (not cost 4)', () => {
    const g = onPlay([VN.c1, VN.c3, VN.c4]);
    expect(offeredCards(g)).toEqual([VN.c1, VN.c3].sort());
  });

  it('"up to 1": may place nothing', () => {
    const g = onPlay();
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(life(g, 'p2')).toHaveLength(3);
  });

  it('the Character goes to the Life, not the trash or hand', () => {
    const g = onPlay();
    choose(g, [g.find('p2', 'characters', VN.c3)]);
    position(g, 'top');
    expect(trash(g, 'p2')).toEqual([]);
    expect(hand(g, 'p2')).toEqual([]);
  });

  it('no Character with cost 3 or less: nothing is asked', () => {
    const g = onPlay([VN.c4, VN.c5]);
    expect(kind(g)).toBe('main');
    expect(life(g, 'p2')).toHaveLength(3);
  });

  it("[Trigger]: gives up to 2 of the opponent's Leader/Characters −3000 power this turn", () => {
    const g = triggered();
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(maxOf(g)).toBe(2);
    choose(g, [g.leader('p2'), g.find('p2', 'characters', VN.c4)]);
    expect(g.power(g.leader('p2'))).toBe(2000);
    expect(g.power(g.find('p2', 'characters', VN.c4))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', VN.c5))).toBe(7000);
  });

  it('[Trigger]: "a total of 2": one target gets −3000 only once (not twice)', () => {
    const g = triggered();
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', VN.c5)]);
    expect(g.power(g.find('p2', 'characters', VN.c5))).toBe(4000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('[Trigger]: the −3000 lasts only this turn', () => {
    const g = triggered();
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(2000);
    // the attack has ended; p2's turn goes on, ending it restores the power
    act(g, { type: 'endTurn' });
    expect(g.power(g.leader('p2'))).toBe(5000);
  });
});
