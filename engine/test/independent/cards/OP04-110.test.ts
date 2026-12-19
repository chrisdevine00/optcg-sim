/**
 * OP04-110 Pound (Yellow Character, cost 3, 3000, Counter +1000, {Whole Cake Island}, <Wisdom>).
 * "[Blocker]"  "[On K.O.] Add up to 1 of your opponent's Characters with a cost of 3 or less to the
 * top or bottom of your opponent's Life cards face-up."
 * No official Q&A names this card.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers } from '../helpers.ts';
import {
  chars,
  choices,
  choose,
  chooseNone,
  kind,
  lifeCards,
  mine,
  optionIds,
  pickOpt,
  theirs,
  V,
} from './helpers-op04-ind-g5.ts';

const POUND = 'OP04-110';

/** p2's 5000 Character (Marco, cost 3) attacks p1's Leader; Pound (3000) blocks and is K.O.'d. */
function pounded(p1: Parameters<typeof theirs>[0] = {}, p2chars: string[] = []) {
  const g = theirs(
    { characters: [POUND], ...p1 },
    { characters: [V.c3, ...p2chars], life: [V.c1, V.c2] },
  );
  attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
  act(g, { type: 'block', blocker: g.find('p1', 'characters', POUND) });
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  return g;
}

describe('OP04-110 Pound: [Blocker]; [On K.O.] put an opposing cost-3-or-less Character into their Life face-up', () => {
  it('[Blocker]: Pound can block', () => {
    const g = theirs({ characters: [POUND] }, { characters: [V.c3] });
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', POUND)]);
  });

  it('[On K.O.] after being K.O.’d in battle: offers the cost-3-or-less Characters only', () => {
    const g = pounded({}, [V.c2, V.c4]);
    expect(chars(g)).toEqual([]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([V.c2, V.c3].sort());
  });

  it('top: the chosen Character becomes the top of the opponent’s Life, face-up', () => {
    const g = pounded({}, [V.c2]);
    choose(g, [g.find('p2', 'characters', V.c2)]);
    expect(optionIds(g).sort()).toEqual(['bottom', 'top']);
    pickOpt(g, 'top');
    expect(lifeCards(g, 'p2')).toEqual([V.c2, V.c1, V.c2]);
    expect(g.zone('p2', 'life')[0]!.faceUp).toBe(true);
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });

  it('bottom: the chosen Character becomes the bottom of the opponent’s Life, face-up', () => {
    const g = pounded({}, [V.c2]);
    choose(g, [g.find('p2', 'characters', V.c2)]);
    pickOpt(g, 'bottom');
    expect(lifeCards(g, 'p2')).toEqual([V.c1, V.c2, V.c2]);
    expect(g.zone('p2', 'life')[2]!.faceUp).toBe(true);
  });

  it('may even take the attacker (cost 3) that K.O.’d Pound', () => {
    const g = pounded();
    choose(g, [g.find('p2', 'characters', V.c3)]);
    pickOpt(g, 'top');
    expect(chars(g, 'p2')).toEqual([]);
    expect(g.life('p2')).toBe(3);
  });

  it('"up to 1": may choose nobody', () => {
    const g = pounded({}, [V.c2]);
    chooseNone(g);
    expect(g.life('p2')).toBe(2);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('only one Character is moved', () => {
    const g = pounded({}, [V.c1, V.c2]);
    choose(g, [g.find('p2', 'characters', V.c1)]);
    pickOpt(g, 'top');
    expect(g.life('p2')).toBe(3);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('no cost-3-or-less Character to take: nothing is asked', () => {
    const g = theirs({ characters: [POUND] }, { characters: [V.c5], life: [V.c1] });
    attack(g, g.find('p2', 'characters', V.c5), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', POUND) });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('main');
    expect(g.life('p2')).toBe(1);
  });

  it('does not fire when Pound survives the battle', () => {
    const g = theirs({ characters: [POUND] }, { characters: ['OP04-097', V.c2], life: [V.c1] });
    attack(g, g.find('p2', 'characters', 'OP04-097'), g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', POUND) });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(chars(g)).toEqual([POUND]);
    expect(g.life('p2')).toBe(1);
    expect(kind(g)).toBe('main');
  });

  it('is not an [On Play]: playing Pound from hand asks nothing', () => {
    const g = mine({ hand: [POUND] }, { characters: [V.c2] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', POUND) });
    expect(kind(g)).toBe('main');
    expect(g.life('p2')).toBe(4);
  });
});
