/**
 * ST37-013 Nefeltari Vivi & Karoo (Blue Character, cost 3, 0 power, Counter +1000, {Animal}/{Alabasta}).
 * "[On K.O.] Play up to 1 Character card with a cost of 5 or less from your hand.
 *  [Activate: Main] [Once Per Turn] You may trash 1 card from your hand: Give up to 1 rested DON!!
 *  card to your Leader or 1 of your Characters. Then, if your opponent has 5 or more cards in their
 *  hand, your opponent trashes 1 card from their hand."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import {
  abilities,
  act,
  at,
  atMain,
  canFinish,
  chars,
  choose,
  chooseNone,
  decision,
  endBattle,
  hand,
  kind,
  LD,
  offered,
  pos,
  times,
  trash,
  VN,
} from './helpers-st37-38.ts';
import { queries } from '@optcg/engine';

const VK = 'ST37-013';

/** p2's Character attacks p1's rested Vivi & Karoo (0 power) and K.O.s it. */
function koInBattle(p1hand: string[], extra: Parameters<typeof pos>[0] = {}) {
  const g = pos(
    { characters: [{ card: VK, rested: true }], hand: p1hand, ...extra },
    { characters: [VN.c1] },
    'p2',
  );
  act(g, {
    type: 'attack',
    attacker: at(g, 'p2', 'characters', VN.c1),
    target: at(g, 'p1', 'characters', VK),
  });
  endBattle(g);
  return g;
}

function useActivate(g: ReturnType<typeof pos>, pay: string) {
  const vk = at(g, 'p1', 'characters', VK);
  act(g, { type: 'activate', card: vk, ability: abilities(g, vk)[0]! });
  choose(g, [g.find('p1', 'hand', pay)]);
}

describe('ST37-013 Vivi & Karoo: [On K.O.]', () => {
  it("K.O.'d in battle: offers hand Characters with cost 5 or less (5 yes, 6 no), plays the chosen one", () => {
    const g = koInBattle([VN.c5, VN.c6, VN.c2]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([VN.c2, VN.c5].sort());
    choose(g, [g.find('p1', 'hand', VN.c5)]);
    expect(chars(g, 'p1')).toEqual([VN.c5]);
    expect(hand(g).sort()).toEqual([VN.c2, VN.c6].sort());
  });

  it('"up to 1": may play nothing', () => {
    const g = koInBattle([VN.c5]);
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g)).toEqual([VN.c5]);
  });

  it('nothing eligible in hand (only a cost 6 Character): nothing is played', () => {
    const g = koInBattle([VN.c6]);
    // The engine may ask an empty pick over the hidden hand (ADR 0005); answer it if so.
    if (kind(g) === 'choose' && canFinish(g)) chooseNone(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g)).toEqual([VN.c6]);
  });

  it("also when K.O.'d by an opponent's effect", () => {
    const g = pos(
      { characters: [VK], hand: [VN.c4] },
      { leader: LD.kaido, hand: ['OP09-077'] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', VK));
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', VN.c4)]);
    expect(chars(g, 'p1')).toEqual([VN.c4]);
  });
});

describe('ST37-013 Vivi & Karoo: [Activate: Main]', () => {
  it('trash 1: gives a rested DON!! to the Leader (rested -1, given +1)', () => {
    const g = pos(
      { characters: [VK], hand: [VN.c1], costArea: { active: 5, rested: 3 } },
      { hand: times(2, VN.c1) },
    );
    useActivate(g, VN.c1);
    expect(kind(g)).toBe('choose');
    choose(g, [g.leader('p1')]);
    expect(trash(g)).toEqual([VN.c1]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    const d = queries.don(g.state, 'p1');
    expect(d.rested).toBe(2);
    expect(d.active).toBe(5);
  });

  it('can give it to one of your Characters instead', () => {
    const g = pos(
      { characters: [VK, VN.c3], hand: [VN.c1], costArea: { active: 5, rested: 3 } },
      {},
    );
    useActivate(g, VN.c1);
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(g.card(at(g, 'p1', 'characters', VN.c3)).don).toBe(1);
  });

  it('opponent with 5 cards in hand trashes 1 of their choice (boundary: 5)', () => {
    const g = pos(
      { characters: [VK], hand: [VN.c1], costArea: { active: 5, rested: 3 } },
      { hand: [VN.c2, VN.c3, VN.c4, VN.c5, VN.c6] },
    );
    useActivate(g, VN.c1);
    choose(g, [g.leader('p1')]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
    choose(g, [g.find('p2', 'hand', VN.c6)]);
    expect(hand(g, 'p2')).toHaveLength(4);
    expect(trash(g, 'p2')).toEqual([VN.c6]);
  });

  it('opponent with 4 cards in hand trashes nothing (boundary: 4)', () => {
    const g = pos(
      { characters: [VK], hand: [VN.c1], costArea: { active: 5, rested: 3 } },
      { hand: [VN.c2, VN.c3, VN.c4, VN.c5] },
    );
    useActivate(g, VN.c1);
    choose(g, [g.leader('p1')]);
    expect(atMain(g, 'p1')).toBe(true);
    expect(hand(g, 'p2')).toHaveLength(4);
  });

  it('"up to 1" DON!!: choosing no target still lets the "Then" trash happen', () => {
    const g = pos(
      { characters: [VK], hand: [VN.c1], costArea: { active: 5, rested: 3 } },
      { hand: times(5, VN.c2) },
    );
    useActivate(g, VN.c1);
    chooseNone(g);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
  });

  it('no rested DON!! at all: nothing to give, but the opponent still trashes (a "Then" does not depend on it)', () => {
    const g = pos(
      { characters: [VK], hand: [VN.c1], costArea: { active: 8, rested: 0 } },
      { hand: times(5, VN.c2) },
    );
    useActivate(g, VN.c1);
    if (kind(g) === 'choose' && g.decider === 'p1' && canFinish(g)) chooseNone(g);
    expect(queries.don(g.state, 'p1').active).toBe(8);
    expect(g.decider).toBe('p2');
    expect(kind(g)).toBe('choose');
  });

  it('[Once Per Turn]', () => {
    const g = pos(
      { characters: [VK], hand: [VN.c1, VN.c2], costArea: { active: 5, rested: 3 } },
      { hand: [] },
    );
    useActivate(g, VN.c1);
    choose(g, [g.leader('p1')]);
    expect(abilities(g, at(g, 'p1', 'characters', VK))).toEqual([]);
  });

  it('empty hand: cannot be activated', () => {
    const g = pos({ characters: [VK], hand: [], costArea: { active: 5, rested: 3 } }, {});
    expect(abilities(g, at(g, 'p1', 'characters', VK))).toEqual([]);
    void decision;
  });
});
